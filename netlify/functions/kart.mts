// Tournament Maker storage for landhllc.com/tournament (formerly /kart). The /api/kart path is kept so existing phones keep working.
//
// GET    /api/kart        list every saved tournament (public, read-only)
// GET    /api/kart/:id    one tournament (public, read-only)
// PUT    /api/kart/:id    create or replace a tournament (host only)
// DELETE /api/kart/:id    delete a tournament (host only)
// POST   /api/kart/host   claim, ping or release the host role
// GET    /api/kart/signup open sign-up session and who has joined (host only)
// POST   /api/kart/signup open, close or remove a name from sign-ups (host only)
// GET    /api/kart/join?c=CODE   who has joined (anyone with the code)
// POST   /api/kart/join   add yourself: { code, name } (anyone with the code)
// POST   /api/kart/vote   cast or change a ballot in a voting tournament: { t, r, voter, picks }
// GET    /api/kart/votes?t=ID&r=N   vote counts (the host while voting is open; anyone after)
// POST   /api/kart/crew   join a voting tournament's crew: { t, voter } (works before it starts)
// GET    /api/kart/crew?t=ID   how many are in the crew
// POST   /api/kart/speak  make a movie-voice announcement clip with ElevenLabs: { text } (host only)
// GET    /api/kart/speak?h=HASH   a saved announcement clip (anyone; 202 while it does not exist yet)
//
// Only one device can host at a time. A device becomes host by sending the
// passcode (x-kart-key, must match the KART_ADMIN_KEY environment variable)
// to POST /api/kart/host, which returns a host token. Writes need both the
// passcode and the current host token (x-kart-host). Claiming while another
// device is active is refused unless the caller asks to take over, which
// makes the other device's token stop working.
import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import { createHash, randomInt, randomUUID, timingSafeEqual } from "node:crypto";

const STORE = "kart-tournaments";
const PREFIX = "t/";
const LOCK_KEY = "host-lock";
const SIGNUP_KEY = "signup-session";
const SIGNUP_MAX = 128;
const ACTIVE_MS = 10 * 60 * 1000; // a host idle longer than this can be replaced without a takeover
const ID_RE = /^[a-z0-9-]{4,60}$/;
const MAX_BYTES = 1_000_000;

type Lock = { token: string; device: string; since: number; lastSeen: number };
type Session = { sid: string; code: string; open: boolean; openedAt: number; closedReason?: string };

const store = () => getStore({ name: STORE, consistency: "strong" });

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

const sha = (v: string) => createHash("sha256").update(v).digest();

function keyStatus(req: Request): "unset" | "ok" | "bad" | "none" {
  const expected = Netlify.env.get("KART_ADMIN_KEY");
  if (!expected) return "unset";
  const given = req.headers.get("x-kart-key");
  if (!given) return "none";
  return timingSafeEqual(sha(given), sha(expected)) ? "ok" : "bad";
}

function holdsLock(lock: Lock | null, req: Request): boolean {
  const given = req.headers.get("x-kart-host");
  return !!(lock && given && timingSafeEqual(sha(given), sha(lock.token)));
}

const publicLock = (l: Lock) => ({ device: l.device, since: l.since, lastSeen: l.lastSeen });

function validate(doc: any, id: string): string | null {
  if (!doc || typeof doc !== "object") return "Body must be a tournament object.";
  if (doc.id !== id) return "Tournament id does not match the URL.";
  if (typeof doc.name !== "string" || !doc.name.trim() || doc.name.length > 120) return "Tournament name is required (120 characters max).";
  if (!Array.isArray(doc.players) || doc.players.length > 256) return "Players must be a list (256 max).";
  if (!doc.players.every((p: any) => p && typeof p.id === "string" && typeof p.name === "string" && p.name.length <= 80)) return "Each player needs an id and a name (80 characters max).";
  if (!Array.isArray(doc.rounds) || doc.rounds.length > 40) return "Rounds must be a list.";
  if (doc.lb !== undefined && (!Array.isArray(doc.lb) || doc.lb.length > 40)) return "Losers bracket rounds must be a list.";
  if (!doc.cfg || typeof doc.cfg !== "object") return "Settings are missing.";
  return null;
}

// Sign-ups. Each name is its own blob (keyed by the lowercased name) so many
// people joining at the same moment never overwrite each other.
const cleanName = (v: unknown) =>
  String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);
const slug = (name: string) => encodeURIComponent(name.toLowerCase());
const entryPrefix = (sid: string) => `s/${sid}/`;

async function listEntries(s: ReturnType<typeof store>, sid: string) {
  const { blobs } = await s.list({ prefix: entryPrefix(sid) });
  const rows = await Promise.all(blobs.map(async (b) => {
    const v = (await s.get(b.key, { type: "json" })) as { name: string; at: number } | null;
    return v ? { id: b.key.slice(entryPrefix(sid).length), name: v.name, at: v.at } : null;
  }));
  return rows.filter((r): r is { id: string; name: string; at: number } => r !== null).sort((a, b) => a.at - b.at);
}

async function signupRoute(req: Request, s: ReturnType<typeof store>) {
  const auth = keyStatus(req);
  if (auth === "unset") return json({ error: "Saving is turned off: KART_ADMIN_KEY is not set on the site." }, 503);
  if (auth !== "ok") return json({ error: "Wrong or missing host passcode." }, 401);
  const lock = (await s.get(LOCK_KEY, { type: "json" })) as Lock | null;
  if (!holdsLock(lock, req)) return json({ error: "Another device is hosting. This device is view only." }, 409);
  let session = (await s.get(SIGNUP_KEY, { type: "json" })) as Session | null;

  if (req.method === "GET") {
    return json({ session, entries: session ? await listEntries(s, session.sid) : [] });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let body: any = {};
  try { body = await req.json(); } catch { /* empty body */ }

  if (body.action === "open") {
    if (session) {
      const { blobs } = await s.list({ prefix: entryPrefix(session.sid) });
      await Promise.all(blobs.map((b) => s.delete(b.key)));
    }
    session = { sid: randomUUID().slice(0, 8), code: String(randomInt(1000, 10000)), open: true, openedAt: Date.now() };
    await s.setJSON(SIGNUP_KEY, session);
    return json({ session, entries: [] });
  }
  if (!session) return json({ error: "Sign-ups have not been opened." }, 409);
  if (body.action === "close" || body.action === "reopen") {
    session = { ...session, open: body.action === "reopen", closedReason: body.action === "close" && body.reason === "started" ? "started" : undefined };
    await s.setJSON(SIGNUP_KEY, session);
    return json({ session });
  }
  if (body.action === "remove") {
    await s.delete(entryPrefix(session.sid) + String(body.id || ""));
    return json({ ok: true });
  }
  return json({ error: "Unknown action." }, 400);
}

const STARTED_MSG = "This tournament has already started, so no more players can join.";

// Backstop for a host phone that missed closing sign-ups: any cup created after
// this sign-up list opened means the cup is under way.
async function cupStartedSince(s: ReturnType<typeof store>, session: Session) {
  const { blobs } = await s.list({ prefix: PREFIX });
  const docs = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" }) as Promise<any>));
  return docs.some((d) => d && Date.parse(d.createdAt) > session.openedAt);
}

async function joinRoute(req: Request, s: ReturnType<typeof store>) {
  const session = (await s.get(SIGNUP_KEY, { type: "json" })) as Session | null;
  const url = new URL(req.url);
  let body: any = {};
  if (req.method === "POST") { try { body = await req.json(); } catch { /* empty body */ } }
  const code = String(req.method === "POST" ? body.code ?? "" : url.searchParams.get("c") ?? "").trim();
  if (!session || code !== session.code) return json({ error: "That code does not match. Check the code on the host's screen." }, 400);

  if (req.method === "GET") {
    const entries = await listEntries(s, session.sid);
    return json({ open: session.open, started: session.closedReason === "started", openedAt: session.openedAt, count: entries.length, names: entries.map((e) => e.name) });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!session.open || await cupStartedSince(s, session)) {
    if (session.open) await s.setJSON(SIGNUP_KEY, { ...session, open: false, closedReason: "started" });
    const started = !session.open ? session.closedReason === "started" : true;
    return json({ error: started ? STARTED_MSG : "Sign-ups are closed.", started }, 409);
  }
  const name = cleanName(body.name);
  if (!name) return json({ error: "Enter your name." }, 400);
  const { blobs } = await s.list({ prefix: entryPrefix(session.sid) });
  const key = entryPrefix(session.sid) + slug(name);
  if (blobs.length >= SIGNUP_MAX && !blobs.some((b) => b.key === key)) return json({ error: "Sign-ups are full." }, 409);
  const { modified } = await s.setJSON(key, { name, at: Date.now() }, { onlyIfNew: true });
  return json({ ok: true, name, already: !modified, count: blobs.length + (modified ? 1 : 0) });
}

// Voting tournaments. The audience votes for a contender in each game of the round the host
// opened. Each phone has its own ballot blob (keyed by a random voter id it keeps), so many
// people voting at once never overwrite each other, and a voter can change picks until close.
const VOTER_RE = /^[a-z0-9]{8,40}$/;
const ballotPrefix = (t: string, r: number) => `v/${t}/${r}/`;

async function tally(s: ReturnType<typeof store>, t: string, r: number) {
  const { blobs } = await s.list({ prefix: ballotPrefix(t, r) });
  const ballots = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" }) as Promise<any>));
  const counts: Record<string, Record<string, number>> = {};
  let voters = 0;
  for (const b of ballots) {
    if (!b || !b.picks) continue;
    voters++;
    for (const [hi, pid] of Object.entries(b.picks)) {
      (counts[hi] ||= {})[String(pid)] = ((counts[hi] || {})[String(pid)] || 0) + 1;
    }
  }
  return { voters, counts };
}

// The voting crew: everyone who scanned the tournament's QR code. They can join before the
// host starts (the setup screen shows the code), so the tournament may not exist yet.
const crewPrefix = (t: string) => `c/${t}/`;
async function crewCount(s: ReturnType<typeof store>, t: string) {
  const { blobs } = await s.list({ prefix: crewPrefix(t) });
  return blobs.length;
}
// Movie-voice announcements. The host's device asks for a clip once (it spends ElevenLabs
// credits); the clip is saved under the SHA-256 of its text, so every device that wants to play
// the same announcement fetches the saved copy. Needs ELEVENLABS_API_KEY in the site's settings.
const DEFAULT_VOICE = "JJCR1UICgHnHljtvu5uF"; // "Don": a deep movie-trailer voice from the ElevenLabs library
const voiceId = () => Netlify.env.get("ELEVENLABS_VOICE_ID") || DEFAULT_VOICE;
const clipKey = (h: string) => `a/${voiceId()}/${h}`;
const sha256hex = (t: string) => createHash("sha256").update(t).digest("hex");

async function speakRoute(req: Request, s: ReturnType<typeof store>) {
  if (req.method === "GET") {
    const h = String(new URL(req.url).searchParams.get("h") || "");
    if (!/^[0-9a-f]{64}$/.test(h)) return json({ error: "Not found" }, 400);
    const clip = await s.get(clipKey(h), { type: "arrayBuffer" });
    if (!clip) return json({ pending: true }, 202);
    return new Response(clip, { headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=31536000, immutable" } });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const auth = keyStatus(req);
  if (auth !== "ok") return json({ error: "Only the host can make announcements." }, 401);
  const lock = (await s.get(LOCK_KEY, { type: "json" })) as Lock | null;
  if (!holdsLock(lock, req)) return json({ error: "Another device is hosting." }, 409);
  let body: any = {};
  try { body = await req.json(); } catch { /* empty body */ }
  const text = String(body.text || "").trim().slice(0, 400);
  if (!text) return json({ error: "Nothing to say." }, 400);
  const h = sha256hex(text);
  if (await s.getMetadata(clipKey(h))) return json({ h });
  const apiKey = Netlify.env.get("ELEVENLABS_API_KEY");
  if (!apiKey) return json({ error: "The movie voice is not set up: ELEVENLABS_API_KEY is missing.", fallback: true }, 503);
  const base = Netlify.env.get("ELEVENLABS_API_BASE") || "https://api.elevenlabs.io";
  const res = await fetch(`${base}/v1/text-to-speech/${voiceId()}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": apiKey, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: Netlify.env.get("ELEVENLABS_MODEL_ID") || "eleven_multilingual_v2" }),
  });
  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    console.log("ElevenLabs error", res.status, detail);
    return json({ error: `ElevenLabs refused the request (${res.status}).`, detail, fallback: true }, 502);
  }
  await s.set(clipKey(h), await res.arrayBuffer());
  return json({ h });
}

async function crewRoute(req: Request, s: ReturnType<typeof store>) {
  const url = new URL(req.url);
  if (req.method === "GET") {
    const t = String(url.searchParams.get("t") || "");
    if (!ID_RE.test(t)) return json({ error: "Not found" }, 400);
    return json({ crew: await crewCount(s, t) });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let body: any = {};
  try { body = await req.json(); } catch { /* empty body */ }
  const t = String(body.t || ""), voter = String(body.voter || "");
  if (!ID_RE.test(t) || !VOTER_RE.test(voter)) return json({ error: "This voting link is not valid." }, 400);
  const doc = (await s.get(PREFIX + t, { type: "json" })) as any;
  if (doc && (!doc.cfg || doc.cfg.mode !== "vote")) return json({ error: "This voting link is not valid." }, 400);
  if ((await crewCount(s, t)) >= 500) return json({ error: "This voting crew is full." }, 409);
  await s.setJSON(crewPrefix(t) + voter, { at: Date.now() }, { onlyIfNew: true });
  return json({ ok: true, crew: await crewCount(s, t) });
}

async function voteRoute(req: Request, s: ReturnType<typeof store>) {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let body: any = {};
  try { body = await req.json(); } catch { /* empty body */ }
  const t = String(body.t || ""), r = Number(body.r), voter = String(body.voter || "");
  if (!ID_RE.test(t) || !Number.isInteger(r) || r < 0 || !VOTER_RE.test(voter)) return json({ error: "This voting link is not valid." }, 400);
  const doc = (await s.get(PREFIX + t, { type: "json" })) as any;
  const round = doc && doc.rounds && doc.rounds[r];
  if (!doc || !doc.cfg || doc.cfg.mode !== "vote" || !round) return json({ error: "This voting link is not valid." }, 400);
  if (round.voting !== "open") return json({ error: "Voting for this round is closed.", closed: true }, 409);
  const picks: Record<string, string> = {};
  for (const [hi, pid] of Object.entries(body.picks || {})) {
    const heat = round.heats[Number(hi)];
    if (heat && heat.players.includes(String(pid))) picks[String(Number(hi))] = String(pid);
  }
  if (!Object.keys(picks).length) return json({ error: "Pick at least one." }, 400);
  await s.setJSON(ballotPrefix(t, r) + voter, { picks, at: Date.now() });
  await s.setJSON(crewPrefix(t) + voter, { at: Date.now() }, { onlyIfNew: true });
  return json({ ok: true, picks });
}

async function votesRoute(req: Request, s: ReturnType<typeof store>) {
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const url = new URL(req.url);
  const t = String(url.searchParams.get("t") || ""), r = Number(url.searchParams.get("r"));
  if (!ID_RE.test(t) || !Number.isInteger(r) || r < 0) return json({ error: "Not found" }, 400);
  const doc = (await s.get(PREFIX + t, { type: "json" })) as any;
  const round = doc && doc.rounds && doc.rounds[r];
  if (!round) return json({ error: "Not found" }, 400);
  const { voters, counts } = await tally(s, t, r);
  // While voting is open, only the host sees the counts, so nobody votes with the crowd.
  let isHost = false;
  if (round.voting === "open" && keyStatus(req) === "ok") {
    const lock = (await s.get(LOCK_KEY, { type: "json" })) as Lock | null;
    isHost = holdsLock(lock, req);
  }
  const crew = await crewCount(s, t);
  if (round.voting === "open" && !isHost) return json({ voters, crew, voting: round.voting });
  return json({ voters, crew, counts, voting: round.voting || null });
}

async function hostRoute(req: Request, s: ReturnType<typeof store>) {
  const auth = keyStatus(req);
  if (auth === "unset") return json({ error: "Saving is turned off: KART_ADMIN_KEY is not set on the site." }, 503);
  if (auth !== "ok") return json({ error: "Wrong or missing host passcode." }, 401);

  let body: any = {};
  try { body = await req.json(); } catch { /* empty body */ }
  const lock = (await s.get(LOCK_KEY, { type: "json" })) as Lock | null;
  const now = Date.now();

  if (body.action === "claim") {
    const mine = holdsLock(lock, req);
    const active = lock && now - lock.lastSeen < ACTIVE_MS;
    if (active && !mine && !body.force) {
      return json({ error: "Another device is hosting.", holder: publicLock(lock!) }, 409);
    }
    const device = String(body.device || "Host device").slice(0, 60);
    const next: Lock = { token: randomUUID(), device, since: now, lastSeen: now };
    await s.setJSON(LOCK_KEY, next);
    return json({ token: next.token });
  }
  if (body.action === "ping") {
    if (!holdsLock(lock, req)) return json({ error: "This device is no longer the host." }, 409);
    await s.setJSON(LOCK_KEY, { ...lock!, lastSeen: now });
    return json({ ok: true });
  }
  if (body.action === "release") {
    if (holdsLock(lock, req)) await s.delete(LOCK_KEY);
    return json({ ok: true });
  }
  return json({ error: "Unknown action." }, 400);
}

export default async (req: Request, context: Context) => {
  const id = context.params.id as string | undefined;
  const s = store();

  if (id === "host") {
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
    return hostRoute(req, s);
  }
  if (id === "signup") return signupRoute(req, s);
  if (id === "join") return joinRoute(req, s);
  if (id === "vote") return voteRoute(req, s);
  if (id === "votes") return votesRoute(req, s);
  if (id === "crew") return crewRoute(req, s);
  if (id === "speak") return speakRoute(req, s);

  if (req.method === "GET") {
    const auth = keyStatus(req);
    const lock = auth === "ok" ? ((await s.get(LOCK_KEY, { type: "json" })) as Lock | null) : null;
    const meta = { canWrite: auth === "ok" && holdsLock(lock, req), keyConfigured: auth !== "unset" };
    if (id) {
      // 410 rather than 404: a 404 from a function can fall through to static files.
      if (!ID_RE.test(id)) return json({ error: "Not found" }, 410);
      const doc = await s.get(PREFIX + id, { type: "json" });
      if (doc === null) return json({ error: "Not found" }, 410);
      return json({ ...meta, tournament: doc });
    }
    const { blobs } = await s.list({ prefix: PREFIX });
    const docs = await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" })));
    const tournaments = docs
      .filter((d): d is any => d !== null)
      .sort((a, b) => String(b.date || b.createdAt).localeCompare(String(a.date || a.createdAt)));
    return json({ ...meta, tournaments });
  }

  if (req.method === "PUT" || req.method === "DELETE") {
    const auth = keyStatus(req);
    if (auth === "unset") return json({ error: "Saving is turned off: KART_ADMIN_KEY is not set on the site." }, 503);
    if (auth !== "ok") return json({ error: "Wrong or missing host passcode." }, 401);
    const lock = (await s.get(LOCK_KEY, { type: "json" })) as Lock | null;
    if (!holdsLock(lock, req)) return json({ error: "Another device is hosting. This device is view only." }, 409);
    if (!id || !ID_RE.test(id)) return json({ error: "Invalid tournament id." }, 400);

    if (req.method === "DELETE") {
      await s.delete(PREFIX + id);
      return json({ ok: true });
    }

    const text = await req.text();
    if (text.length > MAX_BYTES) return json({ error: "Tournament is too large to save." }, 413);
    let doc: any;
    try { doc = JSON.parse(text); } catch { return json({ error: "Body is not valid JSON." }, 400); }
    const problem = validate(doc, id);
    if (problem) return json({ error: problem }, 400);
    doc.updatedAt = new Date().toISOString();
    await s.setJSON(PREFIX + id, doc);
    return json({ ok: true, updatedAt: doc.updatedAt });
  }

  return json({ error: "Method not allowed" }, 405);
};

export const config: Config = {
  path: ["/api/kart", "/api/kart/:id"],
  method: ["GET", "PUT", "DELETE", "POST"],
};
