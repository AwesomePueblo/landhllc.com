// The AI topic list for Trivia Showdown, and where its questions are saved.
import "../../trivia/bank.js";
import { getStore } from "@netlify/blobs";

export type Row = string[]; // question, right answer, three wrong answers, optional fact
export type Bank = { updated: number; levels: Record<string, Row[]> };
export const LEVELS = ["easy", "medium", "hard"] as const;
export const REFRESH_DAYS = 30;

const topic = (id: string, name: string, desc: string) => ({ id, name, desc });
// Topics with no built-in questions. AI writes them after a host starts a game with one and says yes.
export const AI_TOPICS = [
  topic("disney", "Disney and Pixar", "Animated favorites, songs and characters."),
  topic("harrypotter", "Harry Potter", "Books and movies."),
  topic("starwars", "Star Wars", "The movies and shows."),
  topic("marvel", "Marvel movies", "Heroes, villains and Infinity Stones."),
  topic("lotr", "The Lord of the Rings", "Hobbits, rings and Middle-earth."),
  topic("sitcoms", "TV sitcoms", "The Office, Friends, Seinfeld and more."),
  topic("music80s", "80s and 90s music", "Artists, songs and one-hit wonders."),
  topic("country", "Country music", "Classic and modern country."),
  topic("football", "Football", "The NFL and college football."),
  topic("basketball", "Basketball", "The NBA and college basketball."),
  topic("ushistory", "U.S. history", "Presidents, wars and big moments."),
  topic("geography", "Geography", "Countries, capitals and landmarks."),
  topic("science", "Science and nature", "Space, animals and the human body."),
  topic("food", "Food and drink", "Cooking, candy and restaurants."),
  topic("bible", "The Bible", "People, places and stories."),
  topic("videogames", "Video games", "Mario, Zelda and beyond."),
  topic("cars", "Cars and trucks", "Makes, models and how they run."),
  topic("outdoors", "Hunting and fishing", "Game, gear and the great outdoors."),
];
const PACKS = (globalThis as any).TRIVIA_PACKS as Record<string, { name: string; desc: string; levels: Record<string, { qs: Row[] }> }>;
export const findTopic = (id: string) =>
  AI_TOPICS.find((t) => t.id === id) || (Object.hasOwn(PACKS, id) ? { id, name: PACKS[id].name, desc: PACKS[id].desc } : null);
export const builtIn = (id: string): Row[] => (Object.hasOwn(PACKS, id) ? Object.values(PACKS[id].levels).flatMap((l) => l.qs) : []);
export const isBuiltIn = (id: string) => Object.hasOwn(PACKS, id);

export const topicStore = () => getStore({ name: "trivia-topics", consistency: "strong" });
export const bankKey = (id: string) => `bank/${id}`;
export const statusKey = (id: string) => `status/${id}`;
export type Status = { state: "writing" | "failed" | "done"; at: number; error?: string };
export const month = () => new Date().toISOString().slice(0, 7);

// Off until someone chooses who pays. TRIVIA_AI_KEY is an Anthropic API key used only here;
// TRIVIA_AI=netlify uses Netlify's AI Gateway, which spends the Netlify account's credits.
export const aiMode = () => (Netlify.env.get("TRIVIA_AI_KEY") ? "key" : Netlify.env.get("TRIVIA_AI") === "netlify" ? "netlify" : null);
export const monthlyLimit = () => {
  const n = Number(Netlify.env.get("TRIVIA_AI_MONTHLY_LIMIT") || 10);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.floor(n))) : 10;
};
// Most the AI may cost in a calendar month, in dollars. Change it with TRIVIA_AI_MONTHLY_DOLLARS.
export const monthlyDollars = () => {
  const n = Number(Netlify.env.get("TRIVIA_AI_MONTHLY_DOLLARS") || 5);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 5;
};
// Due for new questions: a month since the last ones. A topic with no questions at all is always due.
const BUILT_IN_WRITTEN = Date.UTC(2026, 11, 29); // when the questions in trivia/bank.js were written
export const isStale = (b: Bank | null, id: string) => Date.now() - (b?.updated ?? (isBuiltIn(id) ? BUILT_IN_WRITTEN : 0)) > REFRESH_DAYS * 864e5;
export const isWriting = (s: Status | null) => s?.state === "writing" && Date.now() - s.at < 16 * 60e3;
