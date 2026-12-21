import { articles, type KbArticle, type KbSection } from "./knowledge-base";

/**
 * Lightweight retrieval over the knowledge base: tokenize, normalize synonyms, light
 * stemming, then BM25 per section. No API key and no vector database needed, so the demo
 * always works. In production the same interface can be backed by embeddings.
 */

const STOPWORDS = new Set(
  "a an and each every are as at be but by can could do does for from get got had has have how i i'm im if in into is it it's its just me my of on or our out please so that the their them then there this to us was we what what's when where which who why will with would you your yours hi hello hey thanks thank about any some been am being yes no not dont don't".split(
    " ",
  ),
);

/** Map customer words to one canonical term so "overcharged" and "charge" match. */
const SYNONYMS: Record<string, string> = {
  overcharged: "charge",
  billed: "charge",
  prorated: "prorate",
  proration: "prorate",
  prorating: "prorate",
  timeout: "timeout",
  timeouts: "timeout",
  timing: "timeout",
  timed: "timeout",
  hook: "webhook",
  hooks: "webhook",
  resend: "replay",
  redeliver: "replay",
  saml: "sso",
  "sign-on": "sso",
  login: "signin",
  "sign-in": "signin",
  price: "price",
  pricing: "price",
  cost: "price",
  costs: "price",
  much: "price",
  yearly: "annual",
  annually: "annual",
  users: "seat",
  user: "seat",
  teammates: "seat",
  people: "seat",
  cancellation: "cancel",
};

function stem(word: string): string {
  if (word.length <= 4) return word;
  for (const suffix of ["ing", "ies", "ed", "es", "ly", "s"]) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) {
      return suffix === "ies" ? word.slice(0, -3) + "y" : word.slice(0, -suffix.length);
    }
  }
  return word.endsWith("e") ? word.slice(0, -1) : word;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/sign[- ]on/g, "sso")
    .replace(/sign[- ]in/g, "login")
    .replace(/[^a-z0-9'\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ""))
    .filter((w) => w && !STOPWORDS.has(w))
    .map((w) => stem(SYNONYMS[w] ?? w));
}

interface Chunk {
  article: KbArticle;
  section: KbSection;
  tf: Map<string, number>;
  length: number;
}

const index: Chunk[] = articles.flatMap((article) =>
  article.sections.map((section) => {
    // Headings weigh more than body text; titles and keywords are shared by every section.
    const tokens = tokenize(
      [article.title, article.keywords, section.heading, section.heading, section.body].join(" "),
    );
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { article, section, tf, length: tokens.length };
  }),
);

const avgLength = index.reduce((s, d) => s + d.length, 0) / index.length;
const docFreq = new Map<string, number>();
for (const d of index) for (const t of d.tf.keys()) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);

function idf(term: string) {
  const n = docFreq.get(term) ?? 0;
  return Math.log(1 + (index.length - n + 0.5) / (n + 0.5));
}

export interface Hit {
  article: KbArticle;
  section: KbSection;
  /** 0–100: BM25 strength blended with how much of the query's meaning is covered. */
  relevance: number;
}

const K1 = 1.4;
const B = 0.7;

/** Best-matching section per article, strongest first. */
export function retrieve(query: string, k = 4): Hit[] {
  const terms = [...new Set(tokenize(query))];
  if (!terms.length) return [];
  const totalIdf = terms.reduce((s, t) => s + idf(t), 0);
  const best = new Map<string, Hit & { score: number }>();
  for (const doc of index) {
    let score = 0;
    let matchedIdf = 0;
    for (const t of terms) {
      const f = doc.tf.get(t) ?? 0;
      if (!f) continue;
      matchedIdf += idf(t);
      score += (idf(t) * (f * (K1 + 1))) / (f + K1 * (1 - B + (B * doc.length) / avgLength));
    }
    if (!score) continue;
    const relevance = Math.round(100 * (0.55 * (1 - Math.exp(-score / 5)) + 0.45 * (matchedIdf / totalIdf)));
    const current = best.get(doc.article.id);
    if (!current || score > current.score) {
      best.set(doc.article.id, { article: doc.article, section: doc.section, relevance, score });
    }
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map(({ article, section, relevance }) => ({ article, section, relevance }));
}

/** Below this, the assistant says it isn't sure instead of guessing. */
export const CONFIDENT = 48;
