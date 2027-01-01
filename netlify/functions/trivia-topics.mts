// GET /api/trivia-topics           the topic list, with how many AI questions each one has
// GET /api/trivia-topics?id=TOPIC  one topic's AI-written questions
import type { Config } from "@netlify/functions";
import { AI_TOPICS, aiMode, bankKey, findTopic, isStale, isWriting, statusKey, topicStore, type Bank, type Status } from "../lib/trivia-topics.mts";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export default async (req: Request) => {
  try {
    const s = topicStore();
    // ONE-TIME CLEANUP (removed right after it runs): erase saved questions for topics no longer on the list.
    if (new URL(req.url).searchParams.has("cleanup")) {
      const gone: string[] = [];
      for (const { key } of (await s.list()).blobs) {
        const tid = key.startsWith("bank/") || key.startsWith("status/") ? key.split("/")[1] : key.startsWith("try/") ? key.split("/")[2] : null;
        if (tid && !findTopic(tid)) { await s.delete(key); gone.push(key); }
      }
      return json({ gone, left: (await s.list()).blobs.map((x) => x.key) });
    }
    const id = new URL(req.url).searchParams.get("id");
    const read = async (tid: string) => {
      const [bank, status] = await Promise.all([
        s.get(bankKey(tid), { type: "json" }) as Promise<Bank | null>,
        s.get(statusKey(tid), { type: "json" }) as Promise<Status | null>,
      ]);
      const writing = isWriting(status);
      return { bank, info: { count: bank ? Object.values(bank.levels).flat().length : 0, stale: isStale(bank, tid), writing, at: status?.at || 0, error: !writing && status?.state !== "done" && status ? status.error || "Writing the questions didn't finish. Try again." : null } };
    };
    if (id) {
      if (!findTopic(id)) return json({ error: "That topic isn't on the list." }, 404);
      const { bank, info } = await read(id);
      const t = findTopic(id)!;
      return json({ id, name: t.name, desc: t.desc, ...info, ai: !!aiMode(), levels: bank?.levels || null });
    }
    const topics = await Promise.all(AI_TOPICS.map(async (t) => ({ ...t, ...(await read(t.id)).info })));
    return json({ ai: !!aiMode(), topics });
  } catch (e) {
    console.log("trivia topics error", e);
    return json({ error: "Something went wrong. Try again." }, 500);
  }
};

export const config: Config = { path: "/api/trivia-topics", method: "GET" };
