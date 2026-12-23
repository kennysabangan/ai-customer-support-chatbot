/**
 * Captures every route and state in docs/SCREEN_MAP.md from a running production build, and
 * checks each one. Needs Playwright with Chromium, which is not a dependency of the app:
 *
 *   npm run build && npm run start
 *   npm i --no-save playwright && npx playwright install chromium
 *   node scripts/screen-map.mjs [state-id ...]
 *
 * BASE_URL (default http://localhost:3000) and OUT (default docs/screen-map) can be overridden.
 */
import { createRequire } from "node:module";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? "docs/screen-map";
const VIEWPORTS = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };

/* ---------- Steps shared by several states ---------- */

const chat = (p) => p.getByRole("dialog", { name: "Halden Support chat" });
const button = (scope, name, exact = true) => scope.getByRole("button", { name, exact }).first();

/** The chat opens by itself on larger screens. On phones it opens from the round button. */
async function openChat(p, m) {
  if (m) await button(p, /^Open chat/).click();
  await chat(p).waitFor();
  await p.waitForTimeout(400);
}
async function closeChat(p, m) {
  await openChat(p, m);
  await button(chat(p), "Close chat window").click();
  await chat(p).waitFor({ state: "detached" });
}
const tab = async (p, name) => chat(p).getByRole("navigation").getByRole("button", { name }).click();
const says = (p, text) => chat(p).getByRole("log").getByText(text).last().waitFor({ timeout: 15000 });
async function send(p, text) {
  await chat(p).getByRole("textbox", { name: "Write a message" }).fill(text);
  await button(chat(p), "Send message").click();
}
async function ask(p, m, text, answer) {
  await openChat(p, m);
  await button(chat(p), /^Send us a message/).click();
  await chat(p).getByRole("log").waitFor();
  await p.waitForTimeout(250);
  await send(p, text);
  if (answer) await says(p, answer);
  await p.waitForTimeout(700);
}
const askRefund = (p, m) => ask(p, m, "I was charged twice for my order", "Refund $49.00 to your card");
const askAddress = (p, m) => ask(p, m, "Can I change my delivery address?", "Update delivery address");
const askReturn = (p, m) => ask(p, m, "How do I return an item?", "Start a return");
async function handOff(p, m) {
  await askRefund(p, m);
  await button(chat(p), "Approve refund").click();
  await says(p, "Is there anything else I can help with?");
  await p.waitForTimeout(400);
  await send(p, "Can I talk to a person?");
  await says(p, "Maya has your conversation");
  await p.waitForTimeout(400);
}
async function view(p, m, name) {
  if (m && (await chat(p).isVisible())) await button(chat(p), "Close chat window").click();
  await p.getByRole("navigation", { name: "Switch view" }).locator("visible=true").getByRole("link", { name }).click();
  await p.waitForTimeout(500);
}
async function handOffToInbox(p, m) {
  await handOff(p, m);
  await view(p, m, /Team Inbox/);
  await p.getByRole("region", { name: "Conversations" }).getByRole("button", { name: /Emma Carter/ }).click();
  await p.waitForTimeout(300);
}
const pick = (name) => async (p) => {
  await p.getByRole("region", { name: "Conversations" }).getByRole("button", { name }).first().click();
  await p.waitForTimeout(300);
};
const marcus = pick(/Marcus/);
async function inboxView(p, m, name, value) {
  if (m) await p.getByLabel("Choose a view").selectOption(value);
  else await p.getByRole("navigation", { name: "Inbox views" }).getByRole("button", { name, exact: true }).click();
}

/* ---------- Every route and state ---------- */

const ARTICLES = [
  "track-your-order", "change-address-or-cancel", "delivery-times-and-costs",
  "return-an-item", "when-your-refund-arrives", "damaged-or-wrong-item",
  "charged-twice", "ways-to-pay", "gift-cards",
  "reset-your-password", "update-your-details", "close-your-account",
];

export const STATES = [
  { id: "store", path: "/", run: closeChat },
  { id: "store-menu", path: "/", only: "mobile", run: async (p) => button(p, "Open menu").click() },
  { id: "chat-home", path: "/", run: openChat },
  { id: "chat-messages", path: "/", run: async (p, m) => { await openChat(p, m); await tab(p, "Messages"); } },
  { id: "chat-help", path: "/", run: async (p, m) => { await openChat(p, m); await tab(p, "Help"); } },
  { id: "chat-help-results", path: "/", run: async (p, m) => { await openChat(p, m); await tab(p, "Help"); await chat(p).getByRole("searchbox").fill("refund"); } },
  { id: "chat-help-empty", path: "/", run: async (p, m) => { await openChat(p, m); await tab(p, "Help"); await chat(p).getByRole("searchbox").fill("spaceship"); } },
  { id: "chat-help-article", path: "/", run: async (p, m) => { await openChat(p, m); await tab(p, "Help"); await p.waitForTimeout(300); await chat(p).getByRole("button", { name: /Track/ }).first().click(); } },
  { id: "chat-new", path: "/", run: async (p, m) => { await openChat(p, m); await button(chat(p), /^Send us a message/).click(); } },
  { id: "chat-typing", path: "/", settle: 0, run: async (p, m) => {
    await openChat(p, m);
    await button(chat(p), /^Send us a message/).click();
    await chat(p).getByRole("log").waitFor();
    await p.waitForTimeout(250);
    await p.clock.install();
    await send(p, "I was charged twice for my order");
    await p.clock.runFor(700);
    await p.getByText("Typing").waitFor();
  } },
  { id: "chat-refund", path: "/", run: askRefund },
  { id: "chat-refund-approved", path: "/", run: async (p, m) => { await askRefund(p, m); await button(chat(p), "Approve refund").click(); await says(p, "Resolved instantly"); } },
  { id: "chat-refund-declined", path: "/", run: async (p, m) => { await askRefund(p, m); await button(chat(p), "Not now").click(); await says(p, "left everything as it is"); } },
  { id: "chat-order", path: "/", run: (p, m) => ask(p, m, "Where is my order #4821?", "Arriving today by 6 PM") },
  { id: "chat-order-tracking", path: "/", run: async (p, m) => { await ask(p, m, "Where is my order #4821?", "Arriving today by 6 PM"); await button(chat(p), "Track package").click(); await says(p, "Resolved instantly"); } },
  { id: "chat-address", path: "/", run: askAddress },
  { id: "chat-address-errors", path: "/", run: async (p, m) => { await askAddress(p, m); await chat(p).getByLabel("City").fill(""); await chat(p).getByLabel("ZIP code").fill("12"); await button(chat(p), "Save address").click(); } },
  { id: "chat-address-saved", path: "/", run: async (p, m) => { await askAddress(p, m); await button(chat(p), "Save address").click(); await says(p, "Resolved instantly"); } },
  { id: "chat-return", path: "/", run: askReturn },
  { id: "chat-return-error", path: "/", run: async (p, m) => { await askReturn(p, m); await button(chat(p), "Create return label").click(); } },
  { id: "chat-return-label", path: "/", run: async (p, m) => { await askReturn(p, m); await chat(p).getByRole("combobox").selectOption({ index: 2 }); await button(chat(p), "Create return label").click(); await says(p, "Resolved instantly"); } },
  { id: "chat-question", path: "/", run: (p, m) => ask(p, m, "How long does shipping to Canada take?", "We deliver across the United States and Canada") },
  { id: "chat-unsure", path: "/", run: (p, m) => ask(p, m, "Do you price match other stores?", "Would you like to talk to a person") },
  { id: "chat-photo", path: "/", run: async (p, m) => { await openChat(p, m); await button(chat(p), /^Send us a message/).click(); await chat(p).getByRole("log").waitFor(); await chat(p).locator("input[type=file]").setInputFiles("public/photos/product-mugs.jpg"); await says(p, "Thanks for the photo"); } },
  { id: "chat-handoff", path: "/", run: handOff },
  { id: "store-unread", path: "/", run: async (p, m) => {
    await handOffToInbox(p, m);
    await p.getByLabel("Reply to Emma").fill("Hi Emma, Maya here. I can see the refund went through. What else can I help with?");
    await button(p, "Send").click();
    await view(p, m, "Customer Chat");
    if (!m) await button(chat(p), "Close chat window").click().catch(() => {});
  } },
  { id: "chat-agent-reply", path: "/", run: async (p, m) => {
    await handOffToInbox(p, m);
    await p.getByLabel("Reply to Emma").fill("Hi Emma, Maya here. I can see the refund went through. What else can I help with?");
    await button(p, "Send").click();
    await view(p, m, "Customer Chat");
    if (m) await button(p, /^Open chat/).click();
    await says(p, "Maya here");
  } },
  { id: "inbox", path: "/inbox" },
  { id: "inbox-conversation", path: "/inbox", run: marcus },
  { id: "inbox-handoff", path: "/", run: handOffToInbox },
  { id: "inbox-assign", path: "/inbox", run: async (p) => { await marcus(p); await button(p, /^Assigned to/).click(); } },
  { id: "inbox-details", path: "/inbox", run: async (p, m) => { await marcus(p); await p.locator('button[aria-label="Show customer details"]:visible, button[aria-label="Hide customer details"]:visible').first().click(); await p.waitForTimeout(m ? 300 : 0); } },
  { id: "inbox-note", path: "/inbox", run: async (p) => { await marcus(p); await button(p, /^note$/i).click(); await p.getByLabel("Write a note").fill("Replacement leg is on the bench, ready to ship today."); } },
  { id: "inbox-replied", path: "/inbox", run: async (p) => { await marcus(p); await p.getByLabel("Reply to Marcus").fill("Hi Marcus, Maya here. It's two screws and takes about five minutes. I'll put the right screwdriver in the box."); await button(p, "Send").click(); } },
  { id: "inbox-closed", path: "/inbox", run: async (p) => { await marcus(p); await button(p, "Close").click(); } },
  { id: "inbox-resolved", path: "/inbox", run: async (p) => button(p, /^resolved/i, false).click() },
  { id: "inbox-ai-resolved", path: "/inbox", run: async (p, m) => { await inboxView(p, m, "AI resolved", "ai"); if (!m) await pick(/Leo/)(p); } },
  { id: "inbox-search", path: "/inbox", run: async (p) => p.getByLabel("Search conversations").fill("lamp") },
  { id: "inbox-no-results", path: "/inbox", run: async (p) => p.getByLabel("Search conversations").fill("spaceship") },
  { id: "inbox-empty", path: "/inbox", run: async (p, m) => inboxView(p, m, "Daniel Reyes", "daniel") },
  { id: "inbox-nav-collapsed", path: "/inbox", only: "desktop", run: async (p) => button(p, "Hide menu").click() },
  { id: "reports", path: "/reports" },
  { id: "reports-7", path: "/reports", run: async (p) => button(p, /7 days/).click() },
  { id: "reports-90", path: "/reports", run: async (p) => button(p, /90 days/).click() },
  { id: "reports-chart-day", path: "/reports", run: async (p) => { const c = p.getByRole("group", { name: /chart/ }); await c.focus(); for (let i = 0; i < 6; i++) await p.keyboard.press("ArrowLeft"); } },
  { id: "help", path: "/help" },
  { id: "help-results", path: "/help", run: async (p) => p.getByRole("searchbox").fill("refund") },
  { id: "help-no-results", path: "/help", run: async (p) => p.getByRole("searchbox").fill("spaceship") },
  { id: "help-chat", path: "/help/return-an-item", run: async (p) => { await button(p, "Start a chat").click(); await chat(p).waitFor(); } },
  { id: "help-feedback-yes", path: "/help/return-an-item", run: async (p) => { await button(p, /^yes$/i).click(); await p.getByText("Great, thanks").scrollIntoViewIfNeeded(); } },
  { id: "help-feedback-no", path: "/help/return-an-item", run: async (p) => { await button(p, /^no$/i).click(); await p.getByText("Sorry about that").scrollIntoViewIfNeeded(); } },
  { id: "keyboard-focus", path: "/help", run: async (p) => { for (let i = 0; i < 3; i++) await p.keyboard.press("Tab"); } },
  { id: "not-found", path: "/no-such-page", missing: true },
  ...ARTICLES.map((slug) => ({ id: `article-${slug}`, path: `/help/${slug}` })),
];

/* ---------- Checks that run in the page ---------- */

function inspect(mobile) {
  const issues = [];
  const add = (kind, el, extra = "") => issues.push(`${kind}: <${el.tagName.toLowerCase()}> "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 50)}" ${extra}`.trim());
  const doc = document.documentElement;
  if (doc.scrollWidth > innerWidth) issues.push(`overflow: page is ${doc.scrollWidth}px wide in a ${innerWidth}px window`);
  for (const img of document.images) if (!img.naturalWidth) issues.push(`broken image: ${img.currentSrc || img.src}`);

  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest(".sr-only");
  // Only the layer on top matters: a full-screen chat hides the page under it.
  const dialog = document.querySelector("[role=dialog]");
  const full = dialog && dialog.getBoundingClientRect().width >= innerWidth;
  const inScope = (el) => !full || dialog.contains(el);

  const rgb = (c) => { const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return m.length < 4 ? [...m, 1] : m; };
  const lum = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const behind = (el) => {
    for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 0.9) return c; }
    return [255, 255, 255, 1];
  };

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    if (!walker.currentNode.data.trim() || seen.has(el) || !shown(el) || !inScope(el) || el.closest("script,style,option,noscript")) continue;
    seen.add(el);
    const css = getComputedStyle(el);
    const size = parseFloat(css.fontSize);
    if (size < 11) add("small text", el, `${size}px`);
    if (/\d/.test(walker.currentNode.data) && !css.fontVariantNumeric.includes("tabular-nums")) add("not tabular-nums", el);
    if (/\p{Extended_Pictographic}/u.test(walker.currentNode.data)) add("emoji", el);
    if (!el.closest(":disabled")) {
      const color = rgb(el instanceof SVGElement ? css.fill : css.color);
      const [a, b] = [lum(color), lum(behind(el))].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      const need = size >= 24 || (size >= 18.66 && +css.fontWeight >= 700) ? 3 : 4.5;
      if (ratio < need) add("low contrast", el, `${ratio.toFixed(2)}:1`);
    }
    if (css.textOverflow !== "ellipsis" && ["hidden", "clip"].includes(css.overflowX) && el.scrollWidth > el.clientWidth + 1) add("cut-off text", el);
  }

  for (const h of document.querySelectorAll("h1,h2")) {
    if (!shown(h) || !inScope(h)) continue;
    const range = document.createRange();
    const text = [...h.childNodes].findLast((n) => n.nodeType === 3);
    const words = text?.data.trim().split(/\s+/) ?? [];
    if (words.length < 3) continue;
    const top = (from, to) => { range.setStart(text, from); range.setEnd(text, to); return range.getClientRects()[0]?.top; };
    const lastAt = text.data.lastIndexOf(words.at(-1));
    const prevAt = text.data.lastIndexOf(words.at(-2), lastAt - 1);
    if (top(lastAt, lastAt + 1) > top(prevAt, prevAt + 1) + 4) add("orphan heading", h);
  }

  for (const svg of document.querySelectorAll("svg.lucide")) {
    if (!shown(svg) || !inScope(svg)) continue;
    const { width } = svg.getBoundingClientRect();
    const stroke = parseFloat(getComputedStyle(svg).strokeWidth);
    const launcher = svg.closest(".size-14"); // The one icon alone in a 56px circle is 24px.
    if (stroke !== 1.5 || (launcher ? width !== 24 : width < 15.5 || width > 18.5)) issues.push(`icon: ${svg.classList[1]} ${Math.round(width)}px, stroke ${stroke}`);
  }

  if (mobile) {
    for (const el of document.querySelectorAll("a[href],button,select,input:not([type=file]),textarea")) {
      if (!shown(el) || !inScope(el) || el.tabIndex < 0 || el.closest("p")) continue; // Links inside a sentence are exempt.
      const field = el.closest(".field-within");
      const r = (field && !el.matches("button") ? field : el).getBoundingClientRect();
      if (r.height < 43.5 || r.width < 43.5) add("small tap target", el, `${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }
  return [...new Set(issues)];
}

/* ---------- Capture ---------- */

async function capture(browser, state, device) {
  const mobile = device === "mobile";
  const context = await browser.newContext({ viewport: VIEWPORTS[device], hasTouch: mobile, isMobile: mobile, reducedMotion: process.env.REDUCED ? "reduce" : "no-preference" });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const issues = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && !(state.missing && /404/.test(m.text())) && issues.push(`console ${m.type()}: ${m.text()}`));
  page.on("pageerror", (e) => issues.push(`page error: ${e.message}`));
  // Next.js cancels prefetches it no longer needs. Those are not failures.
  page.on("requestfailed", (r) => r.failure()?.errorText !== "net::ERR_ABORTED" && issues.push(`request failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on("response", (r) => r.status() >= 400 && !(state.missing && r.url().endsWith(state.path)) && issues.push(`HTTP ${r.status()}: ${r.url()}`));
  try {
    await page.goto(BASE + state.path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await state.run?.(page, mobile);
    await page.waitForTimeout(state.settle ?? 700);

    const file = (kind) => path.join(OUT, device, `${state.id}.${kind}.jpg`);
    const shot = { type: "jpeg", quality: 78 };
    const fold = await page.screenshot({ ...shot, path: file("fold") });
    const scrolls = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight);
    if (scrolls) {
      // Lazy images only load once they come near the window.
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(requestAnimationFrame); }
        scrollTo(0, 0);
        await Promise.all([...document.images].map((i) => i.complete || new Promise((r) => { i.onload = i.onerror = r; })));
      });
      await page.screenshot({ ...shot, fullPage: true, path: file("full") });
    } else await writeFile(file("full"), fold); // The page fits the window, so both are the same picture.
    issues.push(...(await page.evaluate(inspect, mobile)));
  } catch (e) {
    issues.push(`could not capture: ${e.message.split("\n").slice(0, 4).join(" ")}`);
    await page.screenshot({ path: path.join(OUT, device, `${state.id}.failed.png`) }).catch(() => {});
  }
  await context.close();
  return { id: state.id, device, path: state.path, issues };
}

const wanted = process.argv.slice(2);
const jobs = STATES.filter((s) => !wanted.length || wanted.includes(s.id)).flatMap((s) => Object.keys(VIEWPORTS).filter((d) => !s.only || s.only === d).map((d) => [s, d]));
for (const d of Object.keys(VIEWPORTS)) await mkdir(path.join(OUT, d), { recursive: true });
const browser = await chromium.launch();
const results = [];
await Promise.all(Array.from({ length: 12 }, async () => { while (jobs.length) { const [s, d] = jobs.shift(); results.push(await capture(browser, s, d)); } }));
await browser.close();

const bad = results.filter((r) => r.issues.length);
for (const r of bad) console.log(`\n${r.id} (${r.device})\n  ${r.issues.join("\n  ")}`);
const files = (await Promise.all(Object.keys(VIEWPORTS).map((d) => readdir(path.join(OUT, d))))).flat();
console.log(`\n${results.length} captures, ${files.length} files, ${bad.length} captures with issues.`);
process.exitCode = bad.length ? 1 : 0;
