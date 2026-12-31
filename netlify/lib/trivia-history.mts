// Finished Trivia Showdown games, saved per signed-in account. Playing without an account saves nothing here.
import { getStore } from "@netlify/blobs";
import { getUser } from "@netlify/identity";

export type GameResult = {
  at: number; topic: string; level: string; asked: number; players: number; winner: string; top: number;
  hosted: boolean; name?: string; place?: number; score?: number; right?: number; fast?: number | null;
};
const store = () => getStore({ name: "trivia-history", consistency: "strong" });
const pre = (uid: string) => `u/${uid}/`;
const UID_RE = /^[\w-]{8,64}$/;

// The signed-in account, or null. Never stops a game: a login problem just means the game isn't saved.
export async function whoAmI(req: Request) {
  if (!/(^|;\s*)nf_jwt=/.test(req.headers.get("cookie") || "")) return null;
  try { const u = await getUser(); return u && UID_RE.test(u.id) ? u.id : null; } catch (e) { console.log("trivia sign-in check failed", e); return null; }
}
export async function saveGame(id: string, results: Record<string, GameResult>) {
  const s = store();
  const done = await Promise.allSettled(Object.entries(results).map(([uid, r]) => s.setJSON(pre(uid) + id, r)));
  for (const d of done) if (d.status === "rejected") console.log("trivia history not saved", d.reason);
}
// Newest first. Ids start with the time the game was made, so they sort by date.
export async function listGames(uid: string, max = 100) {
  const s = store();
  const keys = (await s.list({ prefix: pre(uid) })).blobs.map((b) => b.key).sort().reverse();
  const games = (await Promise.all(keys.slice(0, max).map((k) => s.get(k, { type: "json" })))).filter(Boolean) as GameResult[];
  return { games, total: keys.length };
}
export async function deleteGames(uid: string) {
  const s = store();
  await Promise.all((await s.list({ prefix: pre(uid) })).blobs.map((b) => s.delete(b.key)));
}
