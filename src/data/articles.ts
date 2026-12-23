export type Block = string | { heading: string } | { list: string[] } | { steps: string[] };

export interface Article {
  slug: string;
  title: string;
  /** One or two sentences: the search preview and the assistant's short answer. */
  answer: string;
  keywords: string;
  body: Block[];
}

export interface Collection {
  id: "orders" | "returns" | "payments" | "account";
  title: string;
  description: string;
  articles: Article[];
}

export const collections: Collection[] = [
  {
    id: "orders",
    title: "Orders & delivery",
    description: "Track, change or cancel an order",
    articles: [
      {
        slug: "track-your-order",
        title: "Track your order",
        answer: "You can follow any order from the link in your delivery email, or ask here in chat with your order number.",
        keywords: "track tracking where package parcel late missing arrive",
        body: [
          "As soon as your order leaves us, we email you a tracking link. You can open it at any time to see where your package is.",
          { heading: "Find your tracking link" },
          { steps: ["Open the email called “Your Halden order is on its way”.", "Select Track package.", "You'll see each step, from packed to delivered."] },
          { heading: "Can't find the email?" },
          "Start a chat and tell us your order number. We'll show you where it is right away.",
          { heading: "If your order is late" },
          "Most late packages arrive within one extra day. If yours hasn't, let us know and we'll send a new one or give you your money back.",
        ],
      },
      {
        slug: "change-address-or-cancel",
        title: "Change your address or cancel an order",
        answer: "You can change the address or cancel for free until your order leaves us, usually within one business day.",
        keywords: "address cancel cancellation change edit wrong moved moving stop",
        body: [
          "You can change where your order is going, or cancel it, at any time before it leaves us. This is usually within one business day.",
          { heading: "Change your delivery address" },
          { steps: ["Start a chat and say you'd like to change your address.", "Type the new address and select Save address.", "We'll email you to confirm."] },
          { heading: "Cancel your order" },
          "Start a chat and ask us to cancel. You'll get a full refund to the card you paid with.",
          { heading: "Already on its way?" },
          "We can't change an order once it has left us. You can refuse the delivery or send it back for free within 30 days.",
        ],
      },
      {
        slug: "delivery-times-and-costs",
        title: "Delivery times and costs",
        answer: "We deliver across the United States and Canada in 2 to 4 business days. It's free over $50, or $6 under that. Saturday delivery is available in most cities.",
        keywords: "delivery deliver shipping ship cost price long days weekend saturday international canada free fast",
        body: [
          "We deliver anywhere in the United States and Canada.",
          { list: ["Standard: 2 to 4 business days. Free over $50, or $6.", "Next day: order before 2 PM. $14.", "Large furniture: we'll call you to agree on a day. $49."] },
          { heading: "Weekends" },
          "Saturday delivery is available in most cities at no extra cost. You'll see the option at checkout.",
          { heading: "Do I need to be home?" },
          "Only for large furniture. For everything else, you can choose a safe place or a neighbor at checkout.",
        ],
      },
    ],
  },
  {
    id: "returns",
    title: "Returns & refunds",
    description: "Send something back or get a refund",
    articles: [
      {
        slug: "return-an-item",
        title: "Return an item",
        answer: "You have 30 days to send something back, and returns are free. We can make your return label right here in chat.",
        keywords: "return returns back exchange policy window label swap days",
        body: [
          "Changed your mind? You have 30 days from delivery to send almost anything back. Returns are free.",
          { heading: "How to return something" },
          { steps: ["Start a chat and tell us what you'd like to return.", "Choose a reason and select Create return label.", "Pack the item, stick on the label and drop it off at any post office."] },
          { heading: "What we can't take back" },
          { list: ["Candles that have been lit", "Items made to order", "Gift cards"] },
          "If something arrived damaged, you can always return it, whatever it is.",
        ],
      },
      {
        slug: "when-your-refund-arrives",
        title: "When your refund arrives",
        answer: "Refunds go back to the card you paid with and take 3 to 5 business days to show up.",
        keywords: "refund refunds money long when arrive",
        body: [
          "We send your refund as soon as your return reaches us. Your bank then takes 3 to 5 business days to show it.",
          { heading: "Where the money goes" },
          "Refunds always go back to the way you paid. If you used a gift card, we'll add the money back to it.",
          { heading: "It's been longer than 5 days" },
          "Check your statement for a payment from Halden. If you can't see it, start a chat and we'll look into it with you.",
        ],
      },
      {
        slug: "damaged-or-wrong-item",
        title: "Damaged or wrong item",
        answer: "If something arrives damaged or isn't what you ordered, we'll replace it or refund you in full. Your choice.",
        keywords: "damaged broken scratched cracked wrong faulty defective missing part chipped",
        body: [
          "We're sorry when this happens, and we'll put it right quickly.",
          { steps: ["Start a chat and tell us what's wrong.", "Add a photo if you can. It helps us find the right part.", "Choose a replacement or a full refund."] },
          { heading: "Do I have to send it back?" },
          "Usually not for small items. For furniture, we'll arrange a free pickup when we deliver the replacement.",
        ],
      },
    ],
  },
  {
    id: "payments",
    title: "Payments",
    description: "Cards, receipts and gift cards",
    articles: [
      {
        slug: "charged-twice",
        title: "I was charged twice",
        answer: "If you see two payments for one order, tell us and we'll check it and send the extra one back right away.",
        keywords: "charged twice double duplicate payment pending",
        body: [
          "Seeing two payments for one order is worrying, but it's quick to fix.",
          { heading: "First, check if one is pending" },
          "Banks sometimes show a pending payment next to the real one. Pending payments disappear by themselves within 3 days.",
          { heading: "If both payments went through" },
          { steps: ["Start a chat and tell us you were charged twice.", "We'll find both payments.", "Select Approve refund, and the extra payment goes back to your card."] },
          "You'll see the money in 3 to 5 business days.",
        ],
      },
      {
        slug: "ways-to-pay",
        title: "Ways to pay",
        answer: "We take Visa, Mastercard, American Express, Apple Pay, Google Pay and PayPal, plus Halden gift cards.",
        keywords: "pay payment card cards visa mastercard amex apple google paypal installments receipt invoice",
        body: [
          "You can pay with any of these:",
          { list: ["Visa, Mastercard and American Express", "Apple Pay and Google Pay", "PayPal", "Halden gift cards"] },
          { heading: "When you'll be charged" },
          "We take payment when you place your order. For furniture made to order, you pay half now and half before delivery.",
          { heading: "Receipts" },
          "We email a receipt for every order. Need one with your business name? Start a chat and we'll make it for you.",
        ],
      },
      {
        slug: "gift-cards",
        title: "Use a gift card",
        answer: "Type your gift card code at checkout. Anything left over stays on the card, and gift cards never expire.",
        keywords: "gift card cards voucher code balance discount expire present",
        body: [
          "Gift cards arrive by email and never expire.",
          { steps: ["Add what you'd like to your cart.", "At checkout, select Add a gift card.", "Type the code from your email."] },
          "If your order costs less than the card, the rest stays on it for next time. If it costs more, you can pay the difference another way.",
        ],
      },
    ],
  },
  {
    id: "account",
    title: "Account",
    description: "Sign in and manage your details",
    articles: [
      {
        slug: "reset-your-password",
        title: "Reset your password",
        answer: "Select “Forgot password?” where you sign in and we'll email you a link to choose a new one.",
        keywords: "password reset forgot login log sign locked access",
        body: [
          { steps: ["Where you sign in, select Forgot password?", "Type your email address.", "Open the email from us and select the link.", "Choose a new password."] },
          { heading: "No email?" },
          "Check your spam folder first. If it isn't there after 5 minutes, start a chat and we'll help you get back in.",
        ],
      },
      {
        slug: "update-your-details",
        title: "Update your details",
        answer: "Open your account and select Details to change your name, email or phone number.",
        keywords: "email address name phone details account change update profile newsletter unsubscribe",
        body: [
          "Keep your details up to date so your deliveries and receipts reach you.",
          { steps: ["Open your account and select Details.", "Change your name, email or phone number.", "Select Save."] },
          { heading: "Emails from us" },
          "You can choose which emails you get in the same place. We'll always email you about your orders.",
        ],
      },
      {
        slug: "close-your-account",
        title: "Close your account",
        answer: "Ask us to close your account at any time, and we'll remove your details within 7 days.",
        keywords: "close delete remove account data privacy",
        body: [
          "We're sorry to see you go. Start a chat and ask us to close your account, and we'll remove your details within 7 days.",
          { heading: "Before you go" },
          { list: ["Use any gift card balance", "Wait for open orders to arrive", "Save any receipts you need"] },
          "You can still order as a guest at any time.",
        ],
      },
    ],
  },
];

export const articles = collections.flatMap((c) => c.articles);
export const findArticle = (slug: string) => articles.find((a) => a.slug === slug);
export const collectionOf = (slug: string) => collections.find((c) => c.articles.some((a) => a.slug === slug))!;
export const popular = ["track-your-order", "return-an-item", "when-your-refund-arrives"].map((s) => findArticle(s)!);

const bodyText = (a: Article) =>
  a.body.map((b) => (typeof b === "string" ? b : "heading" in b ? b.heading : ("list" in b ? b.list : b.steps).join(" "))).join(" ");

export const articleText = (a: Article) => `${a.title}\n${a.answer}\n${bodyText(a)}`;

const words = (s: string): string[] => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const STOP = new Set("a an and are at be can could did do does for from get have how i if in is it me my of on or our please the there this to up was what when where which will with would you your".split(" "));

const index = articles.map((article) => ({
  article,
  strong: words(`${article.title} ${article.keywords}`),
  all: words(articleText(article)),
}));

/** Every word must match the start of a word in the article. Titles and keywords rank first. */
export function searchArticles(query: string): Article[] {
  const all = words(query);
  const terms = all.filter((w) => !STOP.has(w));
  const used = terms.length ? terms : all;
  if (!used.length) return [];
  return index
    .filter(({ strong, all }) => used.every((t) => strong.some((w) => w.startsWith(t)) || all.some((w) => w.startsWith(t))))
    .map((e) => ({ ...e, score: used.filter((t) => e.strong.some((w) => w.startsWith(t))).length }))
    .sort((a, b) => b.score - a.score)
    .map((e) => e.article);
}

/**
 * The best article for a question in someone's own words, or null when nothing fits well.
 * At least a third of the words must fit, so "price match" isn't answered with delivery prices.
 */
export function bestArticle(question: string): Article | null {
  const terms = [...new Set(words(question).filter((w) => w.length > 2 && !STOP.has(w)))];
  let best: Article | null = null;
  let top = 0;
  for (const { article, strong, all } of index) {
    if (terms.filter((t) => strong.includes(t) || all.includes(t)).length < terms.length / 3) continue;
    const score = terms.reduce((n, t) => n + (strong.includes(t) ? 3 : all.includes(t) ? 1 : 0), 0);
    if (score > top) [best, top] = [article, score];
  }
  return top >= 3 ? best : null;
}
