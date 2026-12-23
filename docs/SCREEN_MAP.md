# Screen map

Every page and state in the app, with screenshots from a production build.

| | |
| --- | --- |
| Pages | 16: the storefront, Team Inbox, Reports, Help Center and 12 articles. Plus the 404 page |
| States | 65: 63 at both sizes, 1 on desktop only, 1 on phones only |
| Screenshots | 256: 128 captures, each saved above the fold (`.fold.jpg`) and full page (`.full.jpg`) |
| Status | 65 FIXED, 0 NEEDS FIX. All 128 captures pass every automated check |

Before the audit, 127 of the 128 captures had at least one issue. Only the 404 page on desktop was clean.

The API routes (`/api/chat`, `/api/whatsapp`) have no screens. The app has no `sitemap.xml`. No model key was set, so the assistant's replies come from its built-in answers and the Help Center articles.

## How people move through the app

```mermaid
flowchart TD
  subgraph Entry
    store["Storefront /"]
    help["Help Center /help"]
    article["Article /help/..."]
    lost["404 page"]
  end

  subgraph Chat["Chat window"]
    home["Home tab"]
    helptab["Help tab and search"]
    messages["Messages tab"]
    thread["Conversation with the AI assistant"]
    unsure["Assistant isn't sure"]
  end

  subgraph Action["One-tap actions"]
    refund["Approve refund"]
    track["Track package"]
    address["Save address"]
    label["Create return label"]
  end

  subgraph Done["Confirmation"]
    resolved["Resolved instantly"]
    reply["Maya's reply in the chat"]
    closed["Conversation closed"]
  end

  subgraph Team["Team side"]
    inbox["Team Inbox /inbox"]
    convo["Conversation with handoff note"]
    reports["Reports /reports"]
  end

  store -->|"Chat with us"| home
  store -->|"Pick a question"| thread
  store --> help
  lost --> help
  help -->|"Search or browse"| article
  help -->|"No match"| thread
  article -->|"Start a chat"| thread
  home -->|"Send us a message"| thread
  home --> helptab
  home --> messages --> thread
  helptab -->|"Still need help"| thread
  thread --> refund --> resolved
  thread --> track --> resolved
  thread --> address --> resolved
  thread --> label --> resolved
  thread --> unsure -->|"Yes, please"| convo
  thread -->|"Talk to a person"| convo
  inbox --> convo
  convo -->|"Reply"| reply
  convo -->|"Close"| closed
  reports <--> inbox
```

## What the nine passes found

| Pass | Found and fixed |
| --- | --- |
| **1. Spacing** | Buttons, links, chips, fields and menu rows under 44px on phones. Uneven gaps in the store menu |
| **2. Color** | Text on the selected Inbox row was 4.43:1, now above 4.5:1. Warm greys mixed with cool ones |
| **3. Icons** | Sizes from 12 to 28px and strokes from 1.75 to 3.5, now 16 to 18px at 1.5. Sparkle and filled icons replaced |
| **4. Copy** | Dots and arrows used as separators. "3–5" and "3 to 5" both used. A price match question answered with delivery prices |
| **5. Typography** | Figures that didn't line up, now tabular everywhere. Uneven line breaks |
| **6. Layout** | Four stat cards on Reports, now one strip. Boxed Help Center cards, now open lists |
| **7. Details** | Two searches with no way forward. Inbox counts that ignored the search. Escape didn't close the phone menu |
| **8. Visuals** | A teammate's photo shown while the AI was answering. An out-of-date share image and README screenshots. Every photo is real and none are unused |
| **9. Motion** | Springs, hover scaling, a spinning launcher, looping typing dots and a chart animation that left stray dots |

**One exception:** the round chat button uses a 24px icon, because 18px looks lost in a 56px circle.

On phones, that button floats over the page and can cover a few words until you scroll. The last lines of every page scroll clear of it.

## How each capture is checked

`scripts/screen-map.mjs` opens every state at both sizes and fails a capture if it finds:

- a console or page error, a failed request or a broken image
- sideways scrolling or cut-off text
- text under 11px, or contrast below 4.5:1 (3:1 for large text)
- an icon outside the size and stroke rules, or figures that aren't tabular
- a tap target under 44px on phones

The same run with reduced motion turned on also passes. Each screenshot was then looked at by eye.

To run it again, build and start the app:

```bash
npm run build && npm run start
```

Then, in a second terminal:

```bash
npm i --no-save playwright && npx playwright install chromium
```

```bash
node scripts/screen-map.mjs
```

Add state names to capture only those, for example `node scripts/screen-map.mjs inbox reports`.

## Every page and state

### Storefront

| Route and state | Main action | Desktop 1280×800 | Mobile 390×844 | Status | Found and fixed |
| --- | --- | --- | --- | --- | --- |
| `/`, chat closed | Shop new arrivals | [store.fold.jpg](screen-map/desktop/store.fold.jpg)<br>[store.full.jpg](screen-map/desktop/store.full.jpg) | [store.fold.jpg](screen-map/mobile/store.fold.jpg)<br>[store.full.jpg](screen-map/mobile/store.full.jpg) | FIXED | Second action was a text link beside a button, now an outlined button; store nav links 20px tall on phones; figures weren't tabular; mixed icon sizes and strokes |
| `/`, phone menu open | Help Center or Reports | Not shown here | [store-menu.fold.jpg](screen-map/mobile/store-menu.fold.jpg)<br>[store-menu.full.jpg](screen-map/mobile/store-menu.full.jpg) | FIXED | Menu rows and view switcher under 44px; Escape didn't close the menu; mixed icon sizes and strokes |
| `/`, unread reply | Open chat | [store-unread.fold.jpg](screen-map/desktop/store-unread.fold.jpg)<br>[store-unread.full.jpg](screen-map/desktop/store-unread.full.jpg) | [store-unread.fold.jpg](screen-map/mobile/store-unread.fold.jpg)<br>[store-unread.full.jpg](screen-map/mobile/store-unread.full.jpg) | FIXED | Launcher scaled on hover and spun when toggled; mobile tap targets under 44px; figures weren't tabular |

### Chat window

| Route and state | Main action | Desktop 1280×800 | Mobile 390×844 | Status | Found and fixed |
| --- | --- | --- | --- | --- | --- |
| `/`, Home tab | Send us a message | [chat-home.fold.jpg](screen-map/desktop/chat-home.fold.jpg)<br>[chat-home.full.jpg](screen-map/desktop/chat-home.full.jpg) | [chat-home.fold.jpg](screen-map/mobile/chat-home.fold.jpg)<br>[chat-home.full.jpg](screen-map/mobile/chat-home.full.jpg) | FIXED | Filled send icon among outline icons; mobile tap targets under 44px; figures weren't tabular |
| `/`, Messages tab | Send us a message | [chat-messages.fold.jpg](screen-map/desktop/chat-messages.fold.jpg)<br>[chat-messages.full.jpg](screen-map/desktop/chat-messages.full.jpg) | [chat-messages.fold.jpg](screen-map/mobile/chat-messages.fold.jpg)<br>[chat-messages.full.jpg](screen-map/mobile/chat-messages.full.jpg) | FIXED | "Halden Support · 1w" dot separator; mixed icon sizes and strokes; mobile tap targets under 44px |
| `/`, Help tab | Pick an article | [chat-help.fold.jpg](screen-map/desktop/chat-help.fold.jpg)<br>[chat-help.full.jpg](screen-map/desktop/chat-help.full.jpg) | [chat-help.fold.jpg](screen-map/mobile/chat-help.fold.jpg)<br>[chat-help.full.jpg](screen-map/mobile/chat-help.full.jpg) | FIXED | Article rows under 44px on phones; mixed icon sizes and strokes |
| `/`, Help search | Pick an article | [chat-help-results.fold.jpg](screen-map/desktop/chat-help-results.fold.jpg)<br>[chat-help-results.full.jpg](screen-map/desktop/chat-help-results.full.jpg) | [chat-help-results.fold.jpg](screen-map/mobile/chat-help-results.fold.jpg)<br>[chat-help-results.full.jpg](screen-map/mobile/chat-help-results.full.jpg) | FIXED | Rows under 44px on phones; mixed icon sizes and strokes |
| `/`, Help search, no match | Send us a message | [chat-help-empty.fold.jpg](screen-map/desktop/chat-help-empty.fold.jpg)<br>[chat-help-empty.full.jpg](screen-map/desktop/chat-help-empty.full.jpg) | [chat-help-empty.fold.jpg](screen-map/mobile/chat-help-empty.fold.jpg)<br>[chat-help-empty.full.jpg](screen-map/mobile/chat-help-empty.full.jpg) | FIXED | Dead end: the message told people to write in but had no button |
| `/`, article in chat | Still need help? Send us a message | [chat-help-article.fold.jpg](screen-map/desktop/chat-help-article.fold.jpg)<br>[chat-help-article.full.jpg](screen-map/desktop/chat-help-article.full.jpg) | [chat-help-article.fold.jpg](screen-map/mobile/chat-help-article.fold.jpg)<br>[chat-help-article.full.jpg](screen-map/mobile/chat-help-article.full.jpg) | FIXED | Small back and close targets on phones; mixed icon sizes and strokes |
| `/`, new conversation | Pick a question or type | [chat-new.fold.jpg](screen-map/desktop/chat-new.fold.jpg)<br>[chat-new.full.jpg](screen-map/desktop/chat-new.full.jpg) | [chat-new.fold.jpg](screen-map/mobile/chat-new.fold.jpg)<br>[chat-new.full.jpg](screen-map/mobile/chat-new.full.jpg) | FIXED | Maya's photo and online dot shown while the AI answers, now the logo; chips under 44px on phones |
| `/`, reply on its way | Wait | [chat-typing.fold.jpg](screen-map/desktop/chat-typing.fold.jpg)<br>[chat-typing.full.jpg](screen-map/desktop/chat-typing.full.jpg) | [chat-typing.fold.jpg](screen-map/mobile/chat-typing.fold.jpg)<br>[chat-typing.full.jpg](screen-map/mobile/chat-typing.full.jpg) | FIXED | Looping bouncing dots, now a still "Typing…" |
| `/`, AI answers "I was charged twice for my order" | Approve refund | [chat-refund.fold.jpg](screen-map/desktop/chat-refund.fold.jpg)<br>[chat-refund.full.jpg](screen-map/desktop/chat-refund.full.jpg) | [chat-refund.fold.jpg](screen-map/mobile/chat-refund.fold.jpg)<br>[chat-refund.full.jpg](screen-map/mobile/chat-refund.full.jpg) | FIXED | Dot separator between sender and time; "3–5" here but "3 to 5" in articles; springy card; figures weren't tabular; mobile tap targets under 44px |
| `/`, refund confirmed | Confirmation | [chat-refund-approved.fold.jpg](screen-map/desktop/chat-refund-approved.fold.jpg)<br>[chat-refund-approved.full.jpg](screen-map/desktop/chat-refund-approved.full.jpg) | [chat-refund-approved.fold.jpg](screen-map/mobile/chat-refund-approved.fold.jpg)<br>[chat-refund-approved.full.jpg](screen-map/mobile/chat-refund-approved.full.jpg) | FIXED | Bouncing filled tick, now an outline tick; "3–5" wording; mobile tap targets under 44px |
| `/`, refund declined | Thanks or Talk to a person | [chat-refund-declined.fold.jpg](screen-map/desktop/chat-refund-declined.fold.jpg)<br>[chat-refund-declined.full.jpg](screen-map/desktop/chat-refund-declined.full.jpg) | [chat-refund-declined.fold.jpg](screen-map/mobile/chat-refund-declined.fold.jpg)<br>[chat-refund-declined.full.jpg](screen-map/mobile/chat-refund-declined.full.jpg) | FIXED | Warm grey clashed with cool neutrals; figures weren't tabular; mobile tap targets under 44px |
| `/`, AI answers "Where is my order #4821?" | Track package | [chat-order.fold.jpg](screen-map/desktop/chat-order.fold.jpg)<br>[chat-order.full.jpg](screen-map/desktop/chat-order.full.jpg) | [chat-order.fold.jpg](screen-map/mobile/chat-order.fold.jpg)<br>[chat-order.full.jpg](screen-map/mobile/chat-order.full.jpg) | FIXED | "Order #4821 · Out for delivery" now reads as a sentence; figures weren't tabular; mobile tap targets under 44px |
| `/`, tracking open | Hide tracking | [chat-order-tracking.fold.jpg](screen-map/desktop/chat-order-tracking.fold.jpg)<br>[chat-order-tracking.full.jpg](screen-map/desktop/chat-order-tracking.full.jpg) | [chat-order-tracking.fold.jpg](screen-map/mobile/chat-order-tracking.fold.jpg)<br>[chat-order-tracking.full.jpg](screen-map/mobile/chat-order-tracking.full.jpg) | FIXED | Same title fix; figures weren't tabular; mixed icon sizes and strokes |
| `/`, address form | Save address | [chat-address.fold.jpg](screen-map/desktop/chat-address.fold.jpg)<br>[chat-address.full.jpg](screen-map/desktop/chat-address.full.jpg) | [chat-address.fold.jpg](screen-map/mobile/chat-address.fold.jpg)<br>[chat-address.full.jpg](screen-map/mobile/chat-address.full.jpg) | FIXED | "Order #4836 · Being packed" dot separator; fields and chips under 44px on phones; figures weren't tabular |
| `/`, form errors | Save address | [chat-address-errors.fold.jpg](screen-map/desktop/chat-address-errors.fold.jpg)<br>[chat-address-errors.full.jpg](screen-map/desktop/chat-address-errors.full.jpg) | [chat-address-errors.fold.jpg](screen-map/mobile/chat-address-errors.fold.jpg)<br>[chat-address-errors.full.jpg](screen-map/mobile/chat-address-errors.full.jpg) | FIXED | Fields under 44px on phones; figures weren't tabular |
| `/`, address confirmed | Confirmation | [chat-address-saved.fold.jpg](screen-map/desktop/chat-address-saved.fold.jpg)<br>[chat-address-saved.full.jpg](screen-map/desktop/chat-address-saved.full.jpg) | [chat-address-saved.fold.jpg](screen-map/mobile/chat-address-saved.fold.jpg)<br>[chat-address-saved.full.jpg](screen-map/mobile/chat-address-saved.full.jpg) | FIXED | Bouncing filled tick; figures weren't tabular; mobile tap targets under 44px |
| `/`, return form | Create return label | [chat-return.fold.jpg](screen-map/desktop/chat-return.fold.jpg)<br>[chat-return.full.jpg](screen-map/desktop/chat-return.full.jpg) | [chat-return.fold.jpg](screen-map/mobile/chat-return.fold.jpg)<br>[chat-return.full.jpg](screen-map/mobile/chat-return.full.jpg) | FIXED | "Stoneware cup set · Order #4790" dot separator; mixed icon sizes and strokes; mobile tap targets under 44px |
| `/`, no reason chosen | Create return label | [chat-return-error.fold.jpg](screen-map/desktop/chat-return-error.fold.jpg)<br>[chat-return-error.full.jpg](screen-map/desktop/chat-return-error.full.jpg) | [chat-return-error.fold.jpg](screen-map/mobile/chat-return-error.fold.jpg)<br>[chat-return-error.full.jpg](screen-map/mobile/chat-return-error.full.jpg) | FIXED | Same as the return form |
| `/`, label confirmed | Confirmation | [chat-return-label.fold.jpg](screen-map/desktop/chat-return-label.fold.jpg)<br>[chat-return-label.full.jpg](screen-map/desktop/chat-return-label.full.jpg) | [chat-return-label.fold.jpg](screen-map/mobile/chat-return-label.fold.jpg)<br>[chat-return-label.full.jpg](screen-map/mobile/chat-return-label.full.jpg) | FIXED | Bouncing filled tick; figures weren't tabular; mobile tap targets under 44px |
| `/`, AI answers "How long does shipping to Canada take?" | Thanks or Talk to a person | [chat-question.fold.jpg](screen-map/desktop/chat-question.fold.jpg)<br>[chat-question.full.jpg](screen-map/desktop/chat-question.full.jpg) | [chat-question.fold.jpg](screen-map/mobile/chat-question.fold.jpg)<br>[chat-question.full.jpg](screen-map/mobile/chat-question.full.jpg) | FIXED | Figures weren't tabular; mobile tap targets under 44px; mixed icon sizes and strokes |
| `/`, AI doesn't know | Yes, please (get a person) | [chat-unsure.fold.jpg](screen-map/desktop/chat-unsure.fold.jpg)<br>[chat-unsure.full.jpg](screen-map/desktop/chat-unsure.full.jpg) | [chat-unsure.fold.jpg](screen-map/mobile/chat-unsure.fold.jpg)<br>[chat-unsure.full.jpg](screen-map/mobile/chat-unsure.full.jpg) | FIXED | "Do you price match other stores?" was wrongly answered with delivery prices, now it offers a person |
| `/`, photo sent | It arrived damaged | [chat-photo.fold.jpg](screen-map/desktop/chat-photo.fold.jpg)<br>[chat-photo.full.jpg](screen-map/desktop/chat-photo.full.jpg) | [chat-photo.fold.jpg](screen-map/mobile/chat-photo.fold.jpg)<br>[chat-photo.full.jpg](screen-map/mobile/chat-photo.full.jpg) | FIXED | Chips under 44px on phones; mixed icon sizes and strokes |
| `/`, passed to a person | Write a message | [chat-handoff.fold.jpg](screen-map/desktop/chat-handoff.fold.jpg)<br>[chat-handoff.full.jpg](screen-map/desktop/chat-handoff.full.jpg) | [chat-handoff.fold.jpg](screen-map/mobile/chat-handoff.fold.jpg)<br>[chat-handoff.full.jpg](screen-map/mobile/chat-handoff.full.jpg) | FIXED | Header never changed at handoff, now it switches from the logo to Maya; figures weren't tabular |
| `/`, Maya replies | Write a message | [chat-agent-reply.fold.jpg](screen-map/desktop/chat-agent-reply.fold.jpg)<br>[chat-agent-reply.full.jpg](screen-map/desktop/chat-agent-reply.full.jpg) | [chat-agent-reply.fold.jpg](screen-map/mobile/chat-agent-reply.fold.jpg)<br>[chat-agent-reply.full.jpg](screen-map/mobile/chat-agent-reply.full.jpg) | FIXED | Dot separator between sender and time; figures weren't tabular; mixed icon sizes and strokes |

### Team Inbox

| Route and state | Main action | Desktop 1280×800 | Mobile 390×844 | Status | Found and fixed |
| --- | --- | --- | --- | --- | --- |
| `/inbox` | Open a conversation | [inbox.fold.jpg](screen-map/desktop/inbox.fold.jpg)<br>[inbox.full.jpg](screen-map/desktop/inbox.full.jpg) | [inbox.fold.jpg](screen-map/mobile/inbox.fold.jpg)<br>[inbox.full.jpg](screen-map/mobile/inbox.full.jpg) | FIXED | Low contrast (4.43:1) on the selected row; sparkle icon for "AI resolved"; figures weren't tabular; mixed icon sizes and strokes |
| `/inbox`, conversation selected | Reply | [inbox-conversation.fold.jpg](screen-map/desktop/inbox-conversation.fold.jpg)<br>[inbox-conversation.full.jpg](screen-map/desktop/inbox-conversation.full.jpg) | [inbox-conversation.fold.jpg](screen-map/mobile/inbox-conversation.fold.jpg)<br>[inbox-conversation.full.jpg](screen-map/mobile/inbox-conversation.full.jpg) | FIXED | Low contrast (4.43:1) on the selected row; "AI Assistant → Maya" arrow; order number and status joined by a dot; mobile tap targets under 44px |
| `/inbox`, handed over from the chat | Reply | [inbox-handoff.fold.jpg](screen-map/desktop/inbox-handoff.fold.jpg)<br>[inbox-handoff.full.jpg](screen-map/desktop/inbox-handoff.full.jpg) | [inbox-handoff.fold.jpg](screen-map/mobile/inbox-handoff.fold.jpg)<br>[inbox-handoff.full.jpg](screen-map/mobile/inbox-handoff.full.jpg) | FIXED | Low contrast (4.43:1) on the selected row; arrow and dot separators; mobile tap targets under 44px |
| `/inbox`, assign menu | Choose a teammate | [inbox-assign.fold.jpg](screen-map/desktop/inbox-assign.fold.jpg)<br>[inbox-assign.full.jpg](screen-map/desktop/inbox-assign.full.jpg) | [inbox-assign.fold.jpg](screen-map/mobile/inbox-assign.fold.jpg)<br>[inbox-assign.full.jpg](screen-map/mobile/inbox-assign.full.jpg) | FIXED | Menu rows under 44px on phones; mixed icon sizes and strokes |
| `/inbox`, details panel toggled | Back to the conversation | [inbox-details.fold.jpg](screen-map/desktop/inbox-details.fold.jpg)<br>[inbox-details.full.jpg](screen-map/desktop/inbox-details.full.jpg) | [inbox-details.fold.jpg](screen-map/mobile/inbox-details.fold.jpg)<br>[inbox-details.full.jpg](screen-map/mobile/inbox-details.full.jpg) | FIXED | Panel slid in on a spring; order number and status joined by a dot; mobile tap targets under 44px |
| `/inbox`, team note | Add note | [inbox-note.fold.jpg](screen-map/desktop/inbox-note.fold.jpg)<br>[inbox-note.full.jpg](screen-map/desktop/inbox-note.full.jpg) | [inbox-note.fold.jpg](screen-map/mobile/inbox-note.fold.jpg)<br>[inbox-note.full.jpg](screen-map/mobile/inbox-note.full.jpg) | FIXED | Mixed icon sizes and strokes; mobile tap targets under 44px; figures weren't tabular |
| `/inbox`, reply sent | Close | [inbox-replied.fold.jpg](screen-map/desktop/inbox-replied.fold.jpg)<br>[inbox-replied.full.jpg](screen-map/desktop/inbox-replied.full.jpg) | [inbox-replied.fold.jpg](screen-map/mobile/inbox-replied.fold.jpg)<br>[inbox-replied.full.jpg](screen-map/mobile/inbox-replied.full.jpg) | FIXED | Low contrast (4.43:1) on the selected row; sender and time joined by a dot |
| `/inbox`, conversation closed | Reopen | [inbox-closed.fold.jpg](screen-map/desktop/inbox-closed.fold.jpg)<br>[inbox-closed.full.jpg](screen-map/desktop/inbox-closed.full.jpg) | [inbox-closed.fold.jpg](screen-map/mobile/inbox-closed.fold.jpg)<br>[inbox-closed.full.jpg](screen-map/mobile/inbox-closed.full.jpg) | FIXED | Low contrast (4.43:1) on the selected row; mobile tap targets under 44px |
| `/inbox`, Resolved tab | Open a conversation | [inbox-resolved.fold.jpg](screen-map/desktop/inbox-resolved.fold.jpg)<br>[inbox-resolved.full.jpg](screen-map/desktop/inbox-resolved.full.jpg) | [inbox-resolved.fold.jpg](screen-map/mobile/inbox-resolved.fold.jpg)<br>[inbox-resolved.full.jpg](screen-map/mobile/inbox-resolved.full.jpg) | FIXED | Low contrast (4.43:1) on the selected row; mobile tap targets under 44px; mixed icon sizes and strokes |
| `/inbox`, AI resolved view | Open a conversation | [inbox-ai-resolved.fold.jpg](screen-map/desktop/inbox-ai-resolved.fold.jpg)<br>[inbox-ai-resolved.full.jpg](screen-map/desktop/inbox-ai-resolved.full.jpg) | [inbox-ai-resolved.fold.jpg](screen-map/mobile/inbox-ai-resolved.fold.jpg)<br>[inbox-ai-resolved.full.jpg](screen-map/mobile/inbox-ai-resolved.full.jpg) | FIXED | Sparkle icon, now a tick; low contrast (4.43:1) on the selected row |
| `/inbox`, search | Open a conversation | [inbox-search.fold.jpg](screen-map/desktop/inbox-search.fold.jpg)<br>[inbox-search.full.jpg](screen-map/desktop/inbox-search.full.jpg) | [inbox-search.fold.jpg](screen-map/mobile/inbox-search.fold.jpg)<br>[inbox-search.full.jpg](screen-map/mobile/inbox-search.full.jpg) | FIXED | Open and Resolved counts ignored the search |
| `/inbox`, search, no match | Clear search | [inbox-no-results.fold.jpg](screen-map/desktop/inbox-no-results.fold.jpg)<br>[inbox-no-results.full.jpg](screen-map/desktop/inbox-no-results.full.jpg) | [inbox-no-results.fold.jpg](screen-map/mobile/inbox-no-results.fold.jpg)<br>[inbox-no-results.full.jpg](screen-map/mobile/inbox-no-results.full.jpg) | FIXED | Dead end: no way back, and counts still showed conversations |
| `/inbox`, nothing open | Resolved tab | [inbox-empty.fold.jpg](screen-map/desktop/inbox-empty.fold.jpg)<br>[inbox-empty.full.jpg](screen-map/desktop/inbox-empty.full.jpg) | [inbox-empty.fold.jpg](screen-map/mobile/inbox-empty.fold.jpg)<br>[inbox-empty.full.jpg](screen-map/mobile/inbox-empty.full.jpg) | FIXED | Mixed icon sizes and strokes; mobile tap targets under 44px |
| `/inbox`, sidebar hidden | Open a conversation | [inbox-nav-collapsed.fold.jpg](screen-map/desktop/inbox-nav-collapsed.fold.jpg)<br>[inbox-nav-collapsed.full.jpg](screen-map/desktop/inbox-nav-collapsed.full.jpg) | Not shown here | FIXED | Low contrast (4.43:1) on the selected row; mixed icon sizes and strokes |

### Reports

| Route and state | Main action | Desktop 1280×800 | Mobile 390×844 | Status | Found and fixed |
| --- | --- | --- | --- | --- | --- |
| `/reports`, 30 days | Choose a period | [reports.fold.jpg](screen-map/desktop/reports.fold.jpg)<br>[reports.full.jpg](screen-map/desktop/reports.full.jpg) | [reports.fold.jpg](screen-map/mobile/reports.fold.jpg)<br>[reports.full.jpg](screen-map/mobile/reports.full.jpg) | FIXED | Four identical stat cards above boxed panels, now one metric strip with open panels; figures weren't tabular |
| `/reports`, 7 days | Choose a period | [reports-7.fold.jpg](screen-map/desktop/reports-7.fold.jpg)<br>[reports-7.full.jpg](screen-map/desktop/reports-7.full.jpg) | [reports-7.fold.jpg](screen-map/mobile/reports-7.fold.jpg)<br>[reports-7.full.jpg](screen-map/mobile/reports-7.full.jpg) | FIXED | Four identical stat cards above boxed panels, now one metric strip with open panels; date labels unevenly spaced |
| `/reports`, 90 days | Choose a period | [reports-90.fold.jpg](screen-map/desktop/reports-90.fold.jpg)<br>[reports-90.full.jpg](screen-map/desktop/reports-90.full.jpg) | [reports-90.fold.jpg](screen-map/mobile/reports-90.fold.jpg)<br>[reports-90.full.jpg](screen-map/mobile/reports-90.full.jpg) | FIXED | Four identical stat cards above boxed panels, now one metric strip with open panels; drawing animation left stray dots on the line |
| `/reports`, one day selected | Read the day | [reports-chart-day.fold.jpg](screen-map/desktop/reports-chart-day.fold.jpg)<br>[reports-chart-day.full.jpg](screen-map/desktop/reports-chart-day.full.jpg) | [reports-chart-day.fold.jpg](screen-map/mobile/reports-chart-day.fold.jpg)<br>[reports-chart-day.full.jpg](screen-map/mobile/reports-chart-day.full.jpg) | FIXED | Four identical stat cards above boxed panels, now one metric strip with open panels; figures weren't tabular |

### Help Center

| Route and state | Main action | Desktop 1280×800 | Mobile 390×844 | Status | Found and fixed |
| --- | --- | --- | --- | --- | --- |
| `/help` | Search or pick an article | [help.fold.jpg](screen-map/desktop/help.fold.jpg)<br>[help.full.jpg](screen-map/desktop/help.full.jpg) | [help.fold.jpg](screen-map/mobile/help.fold.jpg)<br>[help.full.jpg](screen-map/mobile/help.full.jpg) | FIXED | Four boxed icon cards, now open lists; collection copy; rows under 44px on phones |
| `/help`, search | Pick an article | [help-results.fold.jpg](screen-map/desktop/help-results.fold.jpg)<br>[help-results.full.jpg](screen-map/desktop/help-results.full.jpg) | [help-results.fold.jpg](screen-map/mobile/help-results.fold.jpg)<br>[help-results.full.jpg](screen-map/mobile/help-results.full.jpg) | FIXED | Figures weren't tabular; mobile tap targets under 44px |
| `/help`, search, no match | Start a chat | [help-no-results.fold.jpg](screen-map/desktop/help-no-results.fold.jpg)<br>[help-no-results.full.jpg](screen-map/desktop/help-no-results.full.jpg) | [help-no-results.fold.jpg](screen-map/mobile/help-no-results.fold.jpg)<br>[help-no-results.full.jpg](screen-map/mobile/help-no-results.full.jpg) | FIXED | Mixed icon sizes and strokes; mobile tap targets under 44px |
| `/help/return-an-item`, chat open | Pick a question or type | [help-chat.fold.jpg](screen-map/desktop/help-chat.fold.jpg)<br>[help-chat.full.jpg](screen-map/desktop/help-chat.full.jpg) | [help-chat.fold.jpg](screen-map/mobile/help-chat.fold.jpg)<br>[help-chat.full.jpg](screen-map/mobile/help-chat.full.jpg) | FIXED | Maya's photo shown while the AI answers; chips under 44px on phones |
| `/help/return-an-item`, answered | Confirmation | [help-feedback-yes.fold.jpg](screen-map/desktop/help-feedback-yes.fold.jpg)<br>[help-feedback-yes.full.jpg](screen-map/desktop/help-feedback-yes.full.jpg) | [help-feedback-yes.fold.jpg](screen-map/mobile/help-feedback-yes.fold.jpg)<br>[help-feedback-yes.full.jpg](screen-map/mobile/help-feedback-yes.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes |
| `/help/return-an-item`, not answered | Start a chat | [help-feedback-no.fold.jpg](screen-map/desktop/help-feedback-no.fold.jpg)<br>[help-feedback-no.full.jpg](screen-map/desktop/help-feedback-no.full.jpg) | [help-feedback-no.fold.jpg](screen-map/mobile/help-feedback-no.fold.jpg)<br>[help-feedback-no.full.jpg](screen-map/mobile/help-feedback-no.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes |
| `/help`, moving by keyboard | Any focused control | [keyboard-focus.fold.jpg](screen-map/desktop/keyboard-focus.fold.jpg)<br>[keyboard-focus.full.jpg](screen-map/desktop/keyboard-focus.full.jpg) | [keyboard-focus.fold.jpg](screen-map/mobile/keyboard-focus.fold.jpg)<br>[keyboard-focus.full.jpg](screen-map/mobile/keyboard-focus.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes |
| Any unknown address (404) | Go to the Help Center | [not-found.fold.jpg](screen-map/desktop/not-found.fold.jpg)<br>[not-found.full.jpg](screen-map/desktop/not-found.full.jpg) | [not-found.fold.jpg](screen-map/mobile/not-found.fold.jpg)<br>[not-found.full.jpg](screen-map/mobile/not-found.full.jpg) | FIXED | Desktop was already clean. Phone: button under 44px |

### Help articles

| Route and state | Main action | Desktop 1280×800 | Mobile 390×844 | Status | Found and fixed |
| --- | --- | --- | --- | --- | --- |
| `/help/track-your-order` | Start a chat, or Yes / No | [article-track-your-order.fold.jpg](screen-map/desktop/article-track-your-order.fold.jpg)<br>[article-track-your-order.full.jpg](screen-map/desktop/article-track-your-order.full.jpg) | [article-track-your-order.fold.jpg](screen-map/mobile/article-track-your-order.fold.jpg)<br>[article-track-your-order.full.jpg](screen-map/mobile/article-track-your-order.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes |
| `/help/change-address-or-cancel` | Start a chat, or Yes / No | [article-change-address-or-cancel.fold.jpg](screen-map/desktop/article-change-address-or-cancel.fold.jpg)<br>[article-change-address-or-cancel.full.jpg](screen-map/desktop/article-change-address-or-cancel.full.jpg) | [article-change-address-or-cancel.fold.jpg](screen-map/mobile/article-change-address-or-cancel.fold.jpg)<br>[article-change-address-or-cancel.full.jpg](screen-map/mobile/article-change-address-or-cancel.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes; figures weren't tabular |
| `/help/delivery-times-and-costs` | Start a chat, or Yes / No | [article-delivery-times-and-costs.fold.jpg](screen-map/desktop/article-delivery-times-and-costs.fold.jpg)<br>[article-delivery-times-and-costs.full.jpg](screen-map/desktop/article-delivery-times-and-costs.full.jpg) | [article-delivery-times-and-costs.fold.jpg](screen-map/mobile/article-delivery-times-and-costs.fold.jpg)<br>[article-delivery-times-and-costs.full.jpg](screen-map/mobile/article-delivery-times-and-costs.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes; figures weren't tabular |
| `/help/return-an-item` | Start a chat, or Yes / No | [article-return-an-item.fold.jpg](screen-map/desktop/article-return-an-item.fold.jpg)<br>[article-return-an-item.full.jpg](screen-map/desktop/article-return-an-item.full.jpg) | [article-return-an-item.fold.jpg](screen-map/mobile/article-return-an-item.fold.jpg)<br>[article-return-an-item.full.jpg](screen-map/mobile/article-return-an-item.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes; figures weren't tabular |
| `/help/when-your-refund-arrives` | Start a chat, or Yes / No | [article-when-your-refund-arrives.fold.jpg](screen-map/desktop/article-when-your-refund-arrives.fold.jpg)<br>[article-when-your-refund-arrives.full.jpg](screen-map/desktop/article-when-your-refund-arrives.full.jpg) | [article-when-your-refund-arrives.fold.jpg](screen-map/mobile/article-when-your-refund-arrives.fold.jpg)<br>[article-when-your-refund-arrives.full.jpg](screen-map/mobile/article-when-your-refund-arrives.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes; figures weren't tabular |
| `/help/damaged-or-wrong-item` | Start a chat, or Yes / No | [article-damaged-or-wrong-item.fold.jpg](screen-map/desktop/article-damaged-or-wrong-item.fold.jpg)<br>[article-damaged-or-wrong-item.full.jpg](screen-map/desktop/article-damaged-or-wrong-item.full.jpg) | [article-damaged-or-wrong-item.fold.jpg](screen-map/mobile/article-damaged-or-wrong-item.fold.jpg)<br>[article-damaged-or-wrong-item.full.jpg](screen-map/mobile/article-damaged-or-wrong-item.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes |
| `/help/charged-twice` | Start a chat, or Yes / No | [article-charged-twice.fold.jpg](screen-map/desktop/article-charged-twice.fold.jpg)<br>[article-charged-twice.full.jpg](screen-map/desktop/article-charged-twice.full.jpg) | [article-charged-twice.fold.jpg](screen-map/mobile/article-charged-twice.fold.jpg)<br>[article-charged-twice.full.jpg](screen-map/mobile/article-charged-twice.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes; figures weren't tabular |
| `/help/ways-to-pay` | Start a chat, or Yes / No | [article-ways-to-pay.fold.jpg](screen-map/desktop/article-ways-to-pay.fold.jpg)<br>[article-ways-to-pay.full.jpg](screen-map/desktop/article-ways-to-pay.full.jpg) | [article-ways-to-pay.fold.jpg](screen-map/mobile/article-ways-to-pay.fold.jpg)<br>[article-ways-to-pay.full.jpg](screen-map/mobile/article-ways-to-pay.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes; "made-to-order" had wide hyphens with tabular figures, reworded |
| `/help/gift-cards` | Start a chat, or Yes / No | [article-gift-cards.fold.jpg](screen-map/desktop/article-gift-cards.fold.jpg)<br>[article-gift-cards.full.jpg](screen-map/desktop/article-gift-cards.full.jpg) | [article-gift-cards.fold.jpg](screen-map/mobile/article-gift-cards.fold.jpg)<br>[article-gift-cards.full.jpg](screen-map/mobile/article-gift-cards.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes |
| `/help/reset-your-password` | Start a chat, or Yes / No | [article-reset-your-password.fold.jpg](screen-map/desktop/article-reset-your-password.fold.jpg)<br>[article-reset-your-password.full.jpg](screen-map/desktop/article-reset-your-password.full.jpg) | [article-reset-your-password.fold.jpg](screen-map/mobile/article-reset-your-password.fold.jpg)<br>[article-reset-your-password.full.jpg](screen-map/mobile/article-reset-your-password.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes; "sign-in" had wide hyphens with tabular figures, reworded |
| `/help/update-your-details` | Start a chat, or Yes / No | [article-update-your-details.fold.jpg](screen-map/desktop/article-update-your-details.fold.jpg)<br>[article-update-your-details.full.jpg](screen-map/desktop/article-update-your-details.full.jpg) | [article-update-your-details.fold.jpg](screen-map/mobile/article-update-your-details.fold.jpg)<br>[article-update-your-details.full.jpg](screen-map/mobile/article-update-your-details.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes |
| `/help/close-your-account` | Start a chat, or Yes / No | [article-close-your-account.fold.jpg](screen-map/desktop/article-close-your-account.fold.jpg)<br>[article-close-your-account.full.jpg](screen-map/desktop/article-close-your-account.full.jpg) | [article-close-your-account.fold.jpg](screen-map/mobile/article-close-your-account.fold.jpg)<br>[article-close-your-account.full.jpg](screen-map/mobile/article-close-your-account.full.jpg) | FIXED | Mobile tap targets under 44px; mixed icon sizes and strokes; figures weren't tabular |
