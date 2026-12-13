import { faq, type FaqEntry } from "./knowledge-base";

/**
 * Lightweight retrieval over the FAQ: tokenize, normalize synonyms, light stemming,
 * then BM25 scoring. No API key and no vector database needed, so the demo always works.
 * In production the same interface can be backed by embeddings (pgvector, Pinecone, etc.).
 */

const STOPWORDS = new Set(
  "a an and are as at be but by can could do does for from get got had has have how i i'm im if in into is it it's its just me my of on or our out please so that the their them then there this to up us was we what when where which who why will with would you your yours hi hello hey thanks thank about any some been am being yes no not dont don't".split(
    " ",
  ),
);

/** Map customer words to one canonical term so "AC", "A/C" and "air conditioner" match. */
const SYNONYMS: Record<string, string> = {
  ac: "aircon",
  "a/c": "aircon",
  aircon: "aircon",
  conditioner: "aircon",
  conditioning: "aircon",
  cooling: "cool",
  cooler: "cool",
  cold: "cold",
  furnace: "furnace",
  heater: "furnace",
  heating: "heat",
  warm: "warm",
  hot: "warm",
  cost: "price",
  costs: "price",
  pricing: "price",
  prices: "price",
  fee: "price",
  fees: "price",
  charge: "price",
  expensive: "price",
  much: "price",
  quote: "estimate",
  appointment: "book",
  appointments: "book",
  schedule: "book",
  booking: "book",
  reserve: "book",
  tuneup: "tune",
  maintenance: "tune",
  broken: "repair",
  fix: "repair",
  fixed: "repair",
  fixing: "repair",
  repairs: "repair",
  leaking: "leak",
  leaks: "leak",
  dripping: "leak",
  smells: "smell",
  smelling: "smell",
  odor: "smell",
  install: "install",
  installation: "install",
  installing: "install",
  replace: "replace",
  replacement: "replace",
  replacing: "replace",
  new: "replace",
  financing: "finance",
  loan: "finance",
  installments: "finance",
  hours: "open",
  opening: "open",
  closed: "open",
  noisy: "noise",
  loud: "noise",
  sound: "noise",
  sounds: "noise",
  vents: "duct",
  vent: "duct",
  ductwork: "duct",
  ducts: "duct",
  minisplit: "ductless",
  frozen: "ice",
  freezing: "ice",
  iced: "ice",
  frost: "ice",
};

function stem(word: string): string {
  if (word.length <= 4) return word;
  for (const suffix of ["ing", "ers", "ies", "ed", "es", "er", "ly", "s"]) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) {
      return suffix === "ies" ? word.slice(0, -3) + "y" : word.slice(0, -suffix.length);
    }
  }
  return word;
}

export function tokenize(text: string): string[] {
  const raw = text
    .toLowerCase()
    .replace(/a\/c/g, "ac")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/[\s-]+/)
    .map((w) => w.replace(/^'+|'+$/g, ""))
    .filter(Boolean);
  const out: string[] = [];
  for (const w of raw) {
    if (STOPWORDS.has(w)) continue;
    const canonical = SYNONYMS[w] ?? SYNONYMS[stem(w)] ?? stem(w);
    out.push(canonical);
  }
  return out;
}

interface IndexedDoc {
  entry: FaqEntry;
  tf: Map<string, number>;
  length: number;
}

const index: IndexedDoc[] = faq.map((entry) => {
  // Questions and keywords are weighted higher than answer text.
  const tokens = [
    ...tokenize(entry.question),
    ...tokenize(entry.question),
    ...tokenize(entry.keywords.join(" ")),
    ...tokenize(entry.keywords.join(" ")),
    ...tokenize(entry.answer),
  ];
  const tf = new Map<string, number>();
  for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
  return { entry, tf, length: tokens.length };
});

const avgLength = index.reduce((s, d) => s + d.length, 0) / index.length;
const docFreq = new Map<string, number>();
for (const d of index) for (const t of d.tf.keys()) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);

function idf(term: string) {
  const n = docFreq.get(term) ?? 0;
  return Math.log(1 + (index.length - n + 0.5) / (n + 0.5));
}

export interface RetrievalHit {
  entry: FaqEntry;
  score: number;
  /** Share of the query's meaningful terms found in this entry (0–1). */
  coverage: number;
}

export function retrieve(query: string, k = 4): RetrievalHit[] {
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return [];
  const k1 = 1.4;
  const b = 0.7;
  return index
    .map((doc) => {
      let score = 0;
      let matched = 0;
      for (const t of terms) {
        const f = doc.tf.get(t) ?? 0;
        if (!f) continue;
        matched++;
        score += (idf(t) * (f * (k1 + 1))) / (f + k1 * (1 - b + (b * doc.length) / avgLength));
      }
      return { entry: doc.entry, score, coverage: matched / terms.length };
    })
    .filter((h) => h.score > 0)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, k);
}

/** A hit is "confident" when it is strong in absolute terms and covers the question. */
export function isConfident(hit: RetrievalHit | undefined): hit is RetrievalHit {
  if (!hit) return false;
  return hit.score >= 2.2 && hit.coverage >= 0.34;
}
