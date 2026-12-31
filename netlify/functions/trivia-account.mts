// A signed-in player's own Trivia Showdown data.
//
// GET    /api/trivia-account   { games, total }: finished games, newest first
// DELETE /api/trivia-account   delete the account and every saved game
import type { Config } from "@netlify/functions";
import { admin, verifyRequestOrigin } from "@netlify/identity";
import { deleteGames, listGames, whoAmI } from "../lib/trivia-history.mts";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export default async (req: Request) => {
  try {
    if (req.method === "DELETE") {
      try { verifyRequestOrigin(req); } catch { return json({ error: "That request didn't come from the app." }, 403); }
    }
    const uid = await whoAmI(req);
    if (!uid) return json({ error: "Sign in to see your games." }, 401);
    if (req.method === "DELETE") {
      await deleteGames(uid);
      await admin.deleteUser(uid);
      return json({ ok: true });
    }
    return json(await listGames(uid));
  } catch (e) {
    console.log("trivia account error", e);
    return json({ error: "Something went wrong. Try again." }, 500);
  }
};

export const config: Config = { path: "/api/trivia-account", method: ["GET", "DELETE"] };
