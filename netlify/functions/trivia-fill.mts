// POST /api/trivia-fill { id }: have AI write questions for one topic on the list. Runs in the background
// (the browser gets a 202 right away) and saves to Blobs; the big screen watches /api/trivia-topics.
//
// Anyone can reach this URL, so spending is capped here: only listed topics, at most two tries per topic
// per month, only when its questions are over 30 days old, and monthly limits on topics and on dollars.
import Anthropic from "@anthropic-ai/sdk";
import type { Config } from "@netlify/functions";
import { randomUUID } from "node:crypto";
import { aiMode, bankKey, builtIn, findTopic, isStale, isWriting, LEVELS, month, monthlyDollars, monthlyLimit, statusKey, topicStore, type Bank, type Row, type Status } from "../lib/trivia-topics.mts";

const PER_LEVEL = 20;
const MODELS = ["claude-opus-5-6", "claude-opus-5-5"]; // the second is used only if the account can't use the first
const PRICE = { in: 4 / 1e6, out: 20 / 1e6 }; // dollars per token, the same for both models
const MAX_TOKENS = 32000;
const CALL_MAX = 0.75; // the most one call can cost: MAX_TOKENS out, plus a long prompt
type Meter = { cost: number };
const str = { type: "string" };
const obj = (properties: Record<string, unknown>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const arr = (items: unknown) => ({ type: "array", items });

async function ask(client: Anthropic, meter: Meter, schema: Record<string, unknown>, prompt: string) {
  for (const [i, model] of MODELS.entries()) {
    let counted = false;
    try {
      const msg = await client.messages.stream({
        model, max_tokens: MAX_TOKENS,
        output_config: { effort: "medium", format: { type: "json_schema", schema } },
        messages: [{ role: "user", content: prompt }],
      }).finalMessage();
      const u = msg.usage;
      meter.cost += (u.input_tokens + (u.cache_creation_input_tokens || 0) * 1.25 + (u.cache_read_input_tokens || 0)) * PRICE.in + u.output_tokens * PRICE.out;
      counted = true;
      if (msg.stop_reason !== "end_turn") throw new Error(`AI stopped early: ${msg.stop_reason}`);
      return JSON.parse(msg.content.map((b) => (b.type === "text" ? b.text : "")).join(""));
    } catch (e) {
      // A call that broke off partway may still be billed, so count it at the most it could cost.
      if (!counted && !(e instanceof Anthropic.APIError && e.status)) meter.cost += CALL_MAX;
      if (e instanceof Anthropic.APIError && [400, 403, 404].includes(e.status as number) && i + 1 < MODELS.length) continue;
      throw e;
    }
  }
}
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

export async function writeQuestions(client: Anthropic, meter: Meter, t: { name: string; desc: string }, known: string[]) {
  const item = obj({ question: str, answer: str, wrong: arr(str), fact: str });
  const drafted = await ask(client, meter, obj({ easy: arr(item), medium: arr(item), hard: arr(item) }),
    `Write multiple choice trivia questions for a family party game. Topic: ${t.name} (${t.desc})

Write ${PER_LEVEL} questions at each level: easy (most people know it), medium (fans know it), hard (only experts know it).

- Every question has exactly one answer that is clearly right and won't change over time. Skip anything you aren't sure of, even if that means fewer questions.
- "wrong" holds exactly three believable answers that are definitely wrong, in the same style and about the same length as the right one.
- Keep each question under 150 characters and each answer under 60. The question is read out loud, so it must make sense without seeing the answers and must not give the answer away.
- "fact" is one short, interesting sentence about the answer, or an empty string.
- For movies, shows and games, cover many different titles, with at most two questions about any one title or series.
- Don't quote song lyrics. Song titles, artists and dates are fine.
- Keep it suitable for kids.
- Don't repeat or reword any of these questions:
${known.map((q) => `  - ${q}`).join("\n") || "  (none yet)"}`);

  const seen = new Set(known.map(norm)), rows: { lv: string; row: Row }[] = [];
  for (const lv of LEVELS) for (const d of drafted[lv] || []) {
    const row = [d.question, d.answer, ...(d.wrong || [])].map((x: unknown) => String(x ?? "").trim());
    if (row.length !== 5 || row.some((x) => !x) || row[0].length > 300 || row.slice(1).some((x) => x.length > 120)) continue;
    if (new Set(row.slice(1).map(norm)).size !== 4 || seen.has(norm(row[0]))) continue;
    seen.add(norm(row[0]));
    if (d.fact) row.push(String(d.fact).slice(0, 300));
    rows.push({ lv, row });
  }
  // Second look: answer each question fresh, without being told which choice was marked right. Drop any that disagree.
  const quiz = rows.map(({ row }) => ({ row, opts: shuffle(row.slice(1, 5)) }));
  const check = await ask(client, meter, obj({ answers: arr(obj({ number: { type: "integer" }, choice: { type: "string", enum: ["A", "B", "C", "D", "unsure"] } })) }),
    `Answer each trivia question. Choose "unsure" if you aren't certain, if more than one choice could be right, or if the question has a mistake.\n\n${quiz.map((q, i) => `${i + 1}. ${q.row[0]}\n${q.opts.map((o, k) => `   ${"ABCD"[k]}. ${o}`).join("\n")}`).join("\n")}`);
  const picked = new Map<number, string>((check.answers || []).map((a: any) => [a.number, a.choice]));
  const levels: Record<string, Row[]> = { easy: [], medium: [], hard: [] };
  quiz.forEach((q, i) => { if (q.opts["ABCD".indexOf(picked.get(i + 1) || "?")] === q.row[1]) levels[rows[i].lv].push(q.row); });
  return levels;
}

export default async (req: Request) => {
  const s = topicStore();
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  const t = typeof id === "string" ? findTopic(id) : null, mode = aiMode();
  if (!t || !mode) return;
  const [bank, status] = await Promise.all([
    s.get(bankKey(t.id), { type: "json" }) as Promise<Bank | null>, s.get(statusKey(t.id), { type: "json" }) as Promise<Status | null>]);
  if (!isStale(bank, t.id) || isWriting(status)) return;

  const claim = async (keys: string[]) => {
    for (const k of keys) if ((await s.setJSON(k, { at: Date.now() }, { onlyIfNew: true })).modified) return true;
    return false;
  };
  const set = (v: Omit<Status, "at">) => s.setJSON(statusKey(t.id), { ...v, at: Date.now() });
  // Set aside the most this topic could cost before spending anything, then swap in the real cost at the end.
  // Topics started at the same moment each see the other's amount, so together they can't pass the limit.
  const spendKey = `spend/${month()}/${randomUUID()}`, meter: Meter = { cost: 0 };
  await s.setJSON(spendKey, { cost: CALL_MAX * 2 });
  const { blobs } = await s.list({ prefix: `spend/${month()}/` });
  const spent = (await Promise.all(blobs.map((b) => s.get(b.key, { type: "json" }) as Promise<Meter | null>))).reduce((a, x) => a + (x?.cost || 0), 0);
  const stop = async (error: string) => { await s.setJSON(spendKey, { cost: 0 }); await set({ state: "failed", error }); };
  if (spent > monthlyDollars()) return void (await stop("The AI budget for this month is used up. It starts over next month."));
  const tries = [1, 2].map((n) => `try/${month()}/${t.id}/${n}`);
  if (!(await claim(tries))) return void (await stop("This topic already had two tries this month."));
  if (!(await claim(Array.from({ length: monthlyLimit() }, (_, n) => `month/${month()}/${n + 1}`))))
    return void (await stop("The AI limit for this month is used up. It starts over next month."));

  await set({ state: "writing" });
  try {
    // An explicit base URL keeps your own key from going to the gateway, which Netlify sets up by default.
    const client = mode === "key"
      ? new Anthropic({ apiKey: Netlify.env.get("TRIVIA_AI_KEY"), authToken: null, baseURL: "https://api.anthropic.com" })
      : new Anthropic();
    const old = bank ? Object.values(bank.levels).flat() : [];
    const fresh = await writeQuestions(client, meter, t, [...builtIn(t.id), ...old].map((r) => r[0]));
    const added = Object.values(fresh).flat().length;
    if (added < 15 && !bank) throw new Error(`only ${added} usable questions`);
    // Keep what was there and add the new ones, up to 200 a level.
    const levels = Object.fromEntries(LEVELS.map((lv) => [lv, [...(bank?.levels[lv] || []), ...fresh[lv]].slice(-200)]));
    await s.setJSON(bankKey(t.id), { updated: Date.now(), levels } satisfies Bank);
    await set({ state: "done" });
    console.log(`trivia fill ${t.id}: ${added} questions`);
  } catch (e) {
    console.log("trivia fill failed", t.id, e);
    await set({ state: "failed", error: "The AI couldn't write these questions. Try again later." });
  } finally {
    await s.setJSON(spendKey, { cost: meter.cost });
    console.log(`trivia fill ${t.id}: about $${meter.cost.toFixed(2)}`);
  }
};

export const config: Config = { path: "/api/trivia-fill", method: "POST", background: true };
