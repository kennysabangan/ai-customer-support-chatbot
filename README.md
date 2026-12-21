# AI Customer Support Chatbot

**An AI support workbench that answers from your knowledge base, shows its sources, asks before it acts, and hands off to a person with the full story.**

### [Open the live demo → kenneth-ai-chatbot.vercel.app](https://kenneth-ai-chatbot.vercel.app)

Designed and built by **Kenneth Sabangan**. No sign-up or API key needed: pick a customer issue and the conversation starts.

![Desktop workbench: customer issues on the left, a billing conversation with an approval card in the center, confidence and sources on the right](docs/screenshot-desktop.jpg)

<img src="docs/screenshot-mobile.jpg" alt="Mobile view with Issues, Chat and Sources tabs" width="300">

## Why it's built this way

Most support bots fail in the same three places: they make things up, they act without permission, and they make customers repeat themselves to a person. This one is designed around those failures.

- **Every answer can be checked.** Click a citation and the exact passage is highlighted in the source article, next to its match score.
- **Nothing happens without approval.** Credits, replays and upgrades appear as a card with the details. Only the newest card can be approved, so an action can't run twice.
- **It says when it doesn't know.** Below a confidence threshold, the assistant offers a specialist instead of guessing.
- **Handoffs carry the context.** The ticket includes a summary, account facts, what was already tried and a suggested next step, all reviewable before it's sent.

## Features

| Area | What it does |
| --- | --- |
| **Four customer scenarios** | Billing dispute, webhook timeout, Enterprise SSO setup and plan upgrade. One tap starts each, with its own account data and follow-ups |
| **Streaming chat** | Markdown, tables, code, inline citations, suggested replies and a stop button |
| **Action cards** | Issue a $49 prorated credit, replay failed webhooks, send the SSO guide, upgrade a plan or escalate |
| **Source inspector** | Rewritten search query, matched articles with relevance scores, confidence, estimated resolution time and cost saved |
| **Human handoff** | Structured ticket preview with priority, team, notes and copy as Markdown |
| **Responsive** | Three panes on desktop, with a collapsible inspector. Tabs on mobile, with no sideways scrolling |
| **WhatsApp webhook** | `/api/whatsapp` answers WhatsApp Business messages from the same knowledge base |

## Architecture

```mermaid
flowchart LR
  UI["Workbench<br/>chat, inspector, handoff"] -->|messages + scenario| API["/api/chat"]
  WA["WhatsApp Cloud API"] --> WH["/api/whatsapp"]
  API --> P["Planner<br/>intent, query rewrite, action"]
  WH --> P
  P --> R["Retrieval<br/>BM25 per section"]
  R --> KB[("Knowledge base<br/>18 articles")]
  P --> G{"Model key set?"}
  G -->|yes| LLM["Claude Haiku 5.5<br/>grounded in sources"]
  G -->|no| SIM["Reviewed answer<br/>streamed"]
  LLM -.->|error, timeout or dropped stream| SIM
  LLM --> UI
  SIM --> UI
  UI -->|escalate| T["/api/tickets<br/>handoff summary"]
```

**The planner decides and the model writes.** Retrieval, confidence, citations and the proposed action are computed in code before any model call. The model only words the reply, using numbered excerpts and a reviewed answer. Its output can't trigger an action.

**It keeps answering when things break:**

1. **Live:** the model streams a grounded reply.
2. **Model unavailable** (bad key, outage, no first token within 12 seconds, or a stream that drops halfway): the server streams the reviewed answer.
3. **Server unreachable:** the same planner runs in the browser.

### Where things are

| Piece | File |
| --- | --- |
| Knowledge base | `src/lib/knowledge-base.ts` |
| Section-level BM25 retrieval | `src/lib/retrieval.ts` |
| Scenarios and reviewed answers | `src/lib/scenarios.ts` |
| Planner and system prompt | `src/lib/responder.ts` |
| Action definitions | `src/lib/actions.ts` |
| Handoff ticket | `src/lib/ticket.ts` |
| Model selection | `src/lib/ai-config.ts` |
| Conversation state and streaming | `src/components/workbench/useConversation.ts` |
| Interface | `src/components/workbench/` |

## Tech stack

- **Next.js 16** (App Router), **React 19** and **TypeScript**
- **Tailwind CSS 4** and Lucide icons
- **Vercel AI SDK 7** with Claude Haiku 5.5 by default. OpenAI and Vercel AI Gateway also work
- **Zod** validation on the chat and ticket endpoints

## Run it locally

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/kennysabangan/ai-customer-support-chatbot.git
```

```bash
cd ai-customer-support-chatbot && npm install
```

```bash
npm run dev
```

Open http://localhost:3000. Without a key, the badge in the header says **Simulated**.

To use a live model, copy the example file and add one key:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEY` | Claude, directly from Anthropic |
| `AI_GATEWAY_API_KEY` | Claude through Vercel AI Gateway. Takes priority if several keys are set |
| `OPENAI_API_KEY` | OpenAI, used when neither key above is set |
| `CHAT_MODEL` | Optional model override |
| `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Optional. Without them, the webhook returns a dry-run reply |

Check the code before pushing:

```bash
npm run lint && npm run build
```

## What's real and what's simulated

Halden, its customers and its prices are fictional. Retrieval, relevance scores, streaming and ticket generation run for real. Actions change nothing outside the demo, and tickets aren't sent to a helpdesk. Confidence is a retrieval score, not a measured accuracy rate. Time and cost savings are estimates based on a $45 agent hour and typical handling times, set in `src/lib/metrics.ts`.

To adapt it to a real business, replace the knowledge base and scenarios, connect the actions to your billing or product API, and forward `/api/tickets` to your helpdesk.

---

Built by **Kenneth Sabangan** · [GitHub](https://github.com/kennysabangan) · [hello@scalesolving.com](mailto:hello@scalesolving.com)
