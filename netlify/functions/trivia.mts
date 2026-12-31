// Trivia Showdown for landhllc.com/trivia: one big screen (the host) runs the game, and
// players join on their own phones by scanning a QR code.
//
// POST /api/trivia/new            create a game: { cfg, deck } -> { code, token }
// POST /api/trivia/join           join or rename: { code, pid, name }
// GET  /api/trivia/state?code=&pid=   game state for a player (answers stay hidden until reveal)
// GET  /api/trivia/state?code=&host=1 (x-trivia-host: token) state for the big screen
// POST /api/trivia/answer         lock in an answer: { code, pid, qi, k, ms }
// POST /api/trivia/host           big screen controls (x-trivia-host: token): { action: start | open | reveal | next | end | remove | restart, pid?, deck? }
//
// Only the big screen writes the game record, so there are no write races on it. Players and
// answers are separate records; an answer can be written once.
//
// Screens check in on a schedule set here (waitFor), so the pace can change without touching the
// pages. A phone check-in costs one record read, whatever the size of the game.
//
// A device id (pid) works like a password for that phone, so it is never sent to other devices.
// Everyone else sees pub(code, pid) instead.
import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";
import { saveGame, whoAmI, type GameResult } from "../lib/trivia-history.mts";
import { createHash, randomInt, randomUUID, timingSafeEqual } from "node:crypto";

const store = () => getStore({ name: "trivia-games", consistency: "strong" });
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const sha = (v: string) => createHash("sha256").update(v).digest();
const CODE_RE = /^[A-Z]{4}$/;
const PID_RE = /^[a-z0-9]{8,40}$/;
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const COLORS = ["#ffcf33", "#5cc8ff", "#ff8a65", "#7ee081", "#d4a5ff", "#ffffff", "#ff6fae", "#4fe0c8", "#c9a36b", "#9fb3ff", "#f5f06b", "#ff9f43"];
const MAX_PLAYERS = 24;
const PTS: Record<string, number> = { easy: 100, medium: 200, hard: 300, expert: 500 };

type Q = { lv: string; q: string; opts: string[]; ans: number; fact?: string };
type Score = { score: number; right: number; fast: number | null; last?: { k: number | null; pts: number; ms: number | null; first?: boolean } };
type Game = {
  code: string; token: string; created: number; updated: number; hostUid?: string;
  cfg: { secs: number; level: string; topic?: string };
  deck: Q[]; state: "lobby" | "reading" | "question" | "reveal" | "end"; qi: number; qStart: number;
  scores: Record<string, Score>; names: Record<string, { name: string; color: string }>;
  removed: string[]; tally?: number[]; firstPid?: string | null; round?: number;
};
type Player = { name: string; joined: number; uid?: string }; // uid: the signed-in account, if any
type Answer = { k: number; ms: number; at: number };

const gKey = (c: string) => `g/${c}`;
const pPre = (c: string) => `p/${c}/`;
// Each restart gets a new round number, so last game's answers don't block this game's.
const aPre = (c: string, qi: number, round = 0) => `a/${c}/${round}-${qi}/`;

const pub = (code: string, pid: string) => createHash("sha256").update(`${code}:${pid}`).digest("hex").slice(0, 12);

// Player records already read by this copy of the server. The etag changes when a record does.
const seen = new Map<string, { etag: string; p: Player }>();
async function players(s: ReturnType<typeof store>, code: string) {
  const { blobs } = await s.list({ prefix: pPre(code) });
  const out: Record<string, Player> = {};
  await Promise.all(blobs.map(async (b) => {
    const had = seen.get(b.key);
    let p = had && b.etag && had.etag === b.etag ? had.p : null;
    if (!p) {
      p = (await s.get(b.key, { type: "json" })) as Player | null;
      if (p && b.etag) { if (seen.size > 5000) seen.clear(); seen.set(b.key, { etag: b.etag, p }); }
    }
    if (p) out[b.key.slice(pPre(code).length)] = p;
  }));
  return out;
}
async function answers(s: ReturnType<typeof store>, code: string, qi: number, round = 0) {
  const { blobs } = await s.list({ prefix: aPre(code, qi, round) });
  const out: Record<string, Answer> = {};
  await Promise.all(blobs.map(async (b) => {
    const a = (await s.get(b.key, { type: "json" })) as Answer | null;
    if (a) out[b.key.slice(aPre(code, qi, round).length)] = a;
  }));
  return out;
}
// Who has answered, without opening the answers.
async function answeredPids(s: ReturnType<typeof store>, code: string, qi: number, round = 0) {
  const pre = aPre(code, qi, round);
  return (await s.list({ prefix: pre })).blobs.map((b) => b.key.slice(pre.length));
}
// How long a screen should wait before it checks in again, in ms. Phones only hurry when the next
// thing to show can't wait: the answer choices. The big screen makes every change itself, so it only
// hurries to count answers. A slow check-in never costs points: speed is timed on the phone.
function waitFor(g: Game, host: boolean, mine: boolean) {
  const idle = Date.now() - g.updated > 30 * 60e3; // nobody has touched this game in a while
  if (g.state === "question") {
    if (host) return 1000;
    const left = g.cfg.secs * 1000 - (Date.now() - g.qStart);
    const pace = mine ? 2000 : 3000;
    return left > 0 ? Math.max(1000, Math.min(pace, left + 400)) : idle ? 10000 : 1500;
  }
  if (idle) return 10000;
  if (host) return g.state === "lobby" ? 2000 : 10000;
  return { lobby: 3000, reading: 1000, reveal: 2500, end: 8000 }[g.state];
}
// Give every joined player a stable color and name in the game record.
function syncNames(g: Game, ps: Record<string, Player>) {
  for (const [pid, p] of Object.entries(ps)) {
    if (g.removed.includes(pid)) continue;
    const used = Object.values(g.names).map((n) => n.color);
    const color = g.names[pid]?.color || COLORS.find((c) => !used.includes(c)) || COLORS[Object.keys(g.names).length % COLORS.length];
    g.names[pid] = { name: p.name, color };
    if (!g.scores[pid]) g.scores[pid] = { score: 0, right: 0, fast: null };
  }
}
const isHost = (g: Game, req: Request) => {
  const t = req.headers.get("x-trivia-host");
  return !!(t && timingSafeEqual(sha(t), sha(g.token)));
};
const cleanQ = (q: any): Q | null => {
  if (!q || typeof q.q !== "string" || !Array.isArray(q.opts) || q.opts.length !== 4 || !(q.ans >= 0 && q.ans < 4) || !PTS[q.lv]) return null;
  return { lv: q.lv, q: q.q.slice(0, 300), opts: q.opts.map((o: any) => String(o).slice(0, 120)), ans: q.ans | 0, fact: q.fact ? String(q.fact).slice(0, 300) : "" };
};

function publicState(g: Game, host: boolean, pid: string | null, extra: Record<string, unknown> = {}) {
  const q = g.deck[g.qi];
  const board = Object.entries(g.names).filter(([id]) => !g.removed.includes(id))
    .map(([id, n]) => ({ id: pub(g.code, id), name: n.name, color: n.color, score: g.scores[id]?.score || 0, right: g.scores[id]?.right || 0, fast: g.scores[id]?.fast ?? null, last: g.state === "reveal" || g.state === "end" ? g.scores[id]?.last || null : null }))
    .sort((a, b) => b.score - a.score);
  const out: any = {
    code: g.code, state: g.state, qi: g.qi, total: g.deck.length, secs: g.cfg.secs,
    elapsed: g.state === "question" ? Date.now() - g.qStart : null,
    board, ...extra,
  };
  if (q && g.state !== "lobby") {
    out.question = g.state === "reading" ? { lv: q.lv, pts: PTS[q.lv], q: q.q } : { lv: q.lv, pts: PTS[q.lv], q: q.q, opts: q.opts };
    if (g.state === "reveal" || g.state === "end") { out.question.ans = q.ans; out.question.fact = q.fact; out.tally = g.tally; out.firstPid = g.firstPid ? pub(g.code, g.firstPid) : null; }
  }
  if (pid) {
    out.you = g.names[pid] ? { id: pub(g.code, pid), ...g.names[pid], removed: g.removed.includes(pid), score: g.scores[pid]?.score || 0, last: out.question?.ans != null ? g.scores[pid]?.last || null : null } : null;
    // Tied players share a place: 1st, 1st, 3rd.
    const mine = board.find((b) => b.id === pub(g.code, pid));
    out.rank = mine ? board.filter((b) => b.score > mine.score).length + 1 : null;
  }
  if (host) out.host = true;
  out.wait = waitFor(g, host, extra.mine != null);
  return out;
}

// When a game ends, save the result for everyone who is signed in.
async function record(g: Game, ps: Record<string, Player>, asked: number) {
  const board = Object.keys(g.names).filter((id) => !g.removed.includes(id)).map((id) => ({ id, name: g.names[id].name, ...g.scores[id] })).sort((a, b) => b.score - a.score);
  if (!asked || !board.length) return;
  const top = board[0].score;
  const base = { at: Date.now(), topic: g.cfg.topic || "", level: g.cfg.level, asked, players: board.length, winner: board.filter((b) => b.score === top).map((b) => b.name).join(" and ").slice(0, 80), top };
  const out: Record<string, GameResult> = {};
  for (const b of board) {
    const uid = ps[b.id]?.uid;
    if (uid && !(out[uid] && out[uid].score! >= b.score)) out[uid] = { ...base, hosted: uid === g.hostUid, name: b.name, place: board.filter((x) => x.score > b.score).length + 1, score: b.score, right: b.right, fast: b.fast };
  }
  if (g.hostUid && !out[g.hostUid]) out[g.hostUid] = { ...base, hosted: true };
  await saveGame(`${g.created}-${g.code}-${g.round || 0}`, out);
}

// Questions finished so far.
const asked = (g: Game) => (g.state === "reveal" ? g.qi + 1 : Math.max(0, g.qi));

async function handle(req: Request) {
  const s = store();
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/api\/trivia\/?/, "");
  let body: any = {};
  if (req.method === "POST") { try { body = await req.json(); } catch { /* empty */ } }

  if (route === "new" && req.method === "POST") {
    const deck = (Array.isArray(body.deck) ? body.deck : []).slice(0, 40).map(cleanQ).filter(Boolean) as Q[];
    if (!deck.length) return json({ error: "No questions." }, 400);
    let code = "";
    for (let i = 0; i < 20; i++) {
      code = Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
      if (!(await s.getMetadata(gKey(code)))) break;
    }
    const secs = Math.min(60, Math.max(5, Number(body.cfg?.secs) || 20));
    const g: Game = { code, token: randomUUID(), created: Date.now(), updated: Date.now(), hostUid: (await whoAmI(req)) || undefined, cfg: { secs, level: String(body.cfg?.level || "").slice(0, 20), topic: String(body.cfg?.topic || "").slice(0, 60) }, deck, state: "lobby", qi: -1, qStart: 0, scores: {}, names: {}, removed: [] };
    await s.setJSON(gKey(code), g);
    return json({ code, token: g.token });
  }

  const code = String(body.code || url.searchParams.get("code") || "").toUpperCase();
  if (!CODE_RE.test(code)) return json({ error: "That game code isn't right." }, 400);
  const g = (await s.get(gKey(code), { type: "json" })) as Game | null;
  if (!g) return json({ error: "That game wasn't found. Check the code on the big screen.", gone: true }, 410);

  if (route === "join" && req.method === "POST") {
    const pid = String(body.pid || ""), name = String(body.name || "").replace(/\s+/g, " ").trim().slice(0, 18);
    if (!PID_RE.test(pid) || !name) return json({ error: "Type your name to join." }, 400);
    if (g.removed.includes(pid)) return json({ error: "The host removed you from this game." }, 409);
    const ps = await players(s, code);
    if (!ps[pid] && Object.keys(ps).length >= MAX_PLAYERS) return json({ error: "This game is full." }, 409);
    const clash = Object.entries(ps).find(([id, p]) => id !== pid && p.name.toLowerCase() === name.toLowerCase());
    if (clash) return json({ error: "Someone already has that name. Try another." }, 409);
    const uid = await whoAmI(req);
    await s.setJSON(pPre(code) + pid, { name, joined: ps[pid]?.joined || Date.now(), ...(uid ? { uid } : {}) });
    return json({ ok: true });
  }

  if (route === "state" && req.method === "GET") {
    const host = isHost(g, req);
    const pid = url.searchParams.get("pid");
    const extra: Record<string, unknown> = {};
    if (host) {
      const ps = await players(s, code);
      extra.lobby = Object.entries(ps).filter(([id]) => !g.removed.includes(id)).sort((a, b) => a[1].joined - b[1].joined || (a[0] < b[0] ? -1 : 1)) // join order, so names hold still between polls
        .map(([id, p]) => ({ id: pub(code, id), name: p.name, color: g.names[id]?.color || null }));
      if (g.state === "question") extra.answered = (await answeredPids(s, code, g.qi, g.round)).filter((id) => !g.removed.includes(id)).length;
    }
    if (pid && PID_RE.test(pid)) {
      // A phone remembers its own answer. It only asks after a reload.
      if (g.state === "question" && url.searchParams.get("k") != null) {
        extra.mine = Number(url.searchParams.get("k"));
      } else if (g.state === "question" && url.searchParams.get("mine") !== "0") {
        const mine = (await s.get(aPre(code, g.qi, g.round) + pid, { type: "json" })) as Answer | null;
        extra.mine = mine ? mine.k : null;
      }
      if (!g.names[pid]) {
        const p = (await s.get(pPre(code) + pid, { type: "json" })) as Player | null;
        extra.joinedName = p ? p.name : null;
      }
    }
    return json(publicState(g, host, pid && PID_RE.test(pid) ? pid : null, extra));
  }

  if (route === "answer" && req.method === "POST") {
    const pid = String(body.pid || ""), k = Number(body.k), qi = Number(body.qi);
    if (!PID_RE.test(pid) || !(k >= 0 && k < 4)) return json({ error: "Bad answer." }, 400);
    if (g.removed.includes(pid)) return json({ error: "The host removed you from this game." }, 409);
    if (g.state !== "question" || qi !== g.qi) return json({ error: "Too late, that question is closed.", closed: true }, 409);
    const serverMs = Date.now() - g.qStart;
    if (serverMs > g.cfg.secs * 1000 + 2500) return json({ error: "Time's up!", closed: true }, 409);
    if (!(await s.getMetadata(pPre(code) + pid))) return json({ error: "Join the game first." }, 400);
    // Time from when the question showed on this phone, so slow polling doesn't cost anyone.
    const clientMs = Number(body.ms);
    const ms = Math.max(0, Math.min(serverMs, Number.isFinite(clientMs) && clientMs >= 0 ? clientMs : serverMs));
    const r = await s.setJSON(aPre(code, qi, g.round) + pid, { k: k | 0, ms, at: Date.now() }, { onlyIfNew: true });
    if (!r.modified) return json({ error: "You already locked in an answer.", locked: true }, 409);
    return json({ ok: true });
  }

  if (route === "host" && req.method === "POST") {
    if (!isHost(g, req)) return json({ error: "Only the big screen can do that." }, 400);
    const action = String(body.action || "");
    if (action === "remove") {
      const pid = Object.keys(await players(s, code)).find((id) => pub(code, id) === String(body.pid || ""));
      if (pid && !g.removed.includes(pid)) g.removed.push(pid);
    } else if (action === "start" || action === "next") {
      if (g.state === "end") return json(publicState(g, true, null));
      const ps = await players(s, code);
      syncNames(g, ps);
      if (action === "start" && !g.hostUid) g.hostUid = (await whoAmI(req)) || undefined;
      if (g.qi + 1 >= g.deck.length) { await record(g, ps, asked(g)); g.state = "end"; }
      // The host reads the question aloud first; the choices go to the phones when they tap Show the answers.
      else { g.qi += 1; g.state = "reading"; g.qStart = 0; g.tally = undefined; g.firstPid = null; }
    } else if (action === "open") {
      if (g.state !== "reading") return json(publicState(g, true, null));
      g.state = "question"; g.qStart = Date.now();
    } else if (action === "reveal") {
      if (g.state !== "question") return json(publicState(g, true, null));
      syncNames(g, await players(s, code));
      const q = g.deck[g.qi], base = PTS[q.lv], limit = g.cfg.secs * 1000;
      const ans = await answers(s, code, g.qi, g.round);
      g.tally = [0, 0, 0, 0];
      let first: [string, number] | null = null;
      for (const pid of Object.keys(g.names)) {
        if (g.removed.includes(pid)) continue;
        const a = ans[pid], sc = g.scores[pid];
        if (!a) { sc.last = { k: null, pts: 0, ms: null }; continue; }
        g.tally[a.k]++;
        if (a.k === q.ans) {
          const pts = base + Math.round((base * Math.max(0, 1 - a.ms / limit)) / 10) * 10;
          sc.score += pts; sc.right++; const t = a.ms / 1000; if (sc.fast == null || t < sc.fast) sc.fast = t;
          sc.last = { k: a.k, pts, ms: a.ms };
          if (!first || a.ms < first[1]) first = [pid, a.ms];
        } else sc.last = { k: a.k, pts: 0, ms: a.ms };
      }
      if (first) { g.firstPid = first[0]; g.scores[first[0]].last!.first = true; }
      g.state = "reveal";
    } else if (action === "restart") {
      // Same players and code, fresh questions and scores.
      const deck = (Array.isArray(body.deck) ? body.deck : []).slice(0, 40).map(cleanQ).filter(Boolean) as Q[];
      if (!deck.length) return json({ error: "No questions." }, 400);
      g.deck = deck; g.round = (g.round || 0) + 1; g.qi = -1; g.state = "lobby"; g.tally = undefined; g.firstPid = null;
      for (const sc of Object.values(g.scores)) { sc.score = 0; sc.right = 0; sc.fast = null; sc.last = undefined; }
      if (body.cfg?.secs) g.cfg.secs = Math.min(60, Math.max(5, Number(body.cfg.secs) || 20));
    } else if (action === "end") {
      if (g.state === "end") return json(publicState(g, true, null));
      await record(g, await players(s, code), asked(g));
      g.state = "end";
    } else return json({ error: "Unknown action." }, 400);
    g.updated = Date.now();
    await s.setJSON(gKey(code), g);
    return json(publicState(g, true, null));
  }
  return json({ error: "Not found." }, 400);
}

export default async (req: Request) => {
  try { return await handle(req); } catch (e) { console.log("trivia error", e); return json({ error: "Something went wrong. Try again." }, 500); }
};

export const config: Config = { path: ["/api/trivia/:route"] };
