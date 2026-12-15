# AI Chatbot for Website + WhatsApp

**AI chatbot for your website and WhatsApp: answers from your knowledge base, captures leads, books appointments, hands off to a human.**

**Live demo (planned):** [kenneth-ai-chatbot.vercel.app](https://kenneth-ai-chatbot.vercel.app)

The demo runs on the site of **Halden Heating & Air**, a fictional HVAC company. Every name, price, review, phone number and inbox entry in it is sample data.

![The assistant answering from the knowledge base, with the cited article highlighted](docs/desktop-knowledge-base.png)

## Features

- **Answers only from your knowledge base.** 30 help articles cover pricing, repairs, maintenance plans, installs, safety and policies. If nothing matches, the bot says so and offers a person instead of guessing.
- **Visible knowledge base with cited sources.** Every answer lists the articles it used. Open a source to read the excerpt, or jump to the article in the searchable **Knowledge base** panel, where cited articles are highlighted.
- **Book an appointment in the chat.** The bot offers open calendar slots for the next few days (taken slots are greyed out). The visitor picks a time and confirms name and email, and the booking lands in the inbox.
- **Talk to a human, with a ticket summary.** A handoff opens a ticket (e.g. `HLD-1544`) with a short summary of the chat, a priority (gas, carbon monoxide and leaks are urgent) and a suggested next step for the team. The visitor never has to repeat themselves.
- **Lead capture.** Contact details typed into the chat are captured too. Every lead, appointment and ticket is validated server-side (zod), carries the transcript and appears in the on-screen **Inbox**, with filters and CSV export.
- **Website widget and WhatsApp preview.** One toggle shows the same bot, with the same conversation, as a website chat widget or in a WhatsApp-style phone view.
- **Real WhatsApp webhook.** `/api/whatsapp` handles the WhatsApp Business Cloud API verify handshake and incoming messages and replies through the Graph API. With no WhatsApp credentials it returns a dry-run reply so you can test it with curl.
- **Streaming replies** with a typing indicator, starter questions and follow-up suggestions.
- **Works with or without an API key.** With `AI_GATEWAY_API_KEY` or `ANTHROPIC_API_KEY` set, replies and ticket summaries come from Claude via the Vercel AI SDK. With no key (or a bad key, or a provider outage), the built-in retrieval matcher answers from the same articles, so the live demo always works.
- Premium, light-only, mobile-first layout. Checked for horizontal overflow and clipped text at 375, 390, 768, 1024 and 1440px.

## Upwork-style use cases

The same build fits the chatbot jobs posted most often. Swap the knowledge base and the booking rules, and connect the inbox to the client's tools.

- **Dental, med spa or clinic:** answer insurance and pricing questions, book consultations into open slots, send emergencies to the front desk.
- **HVAC, plumbing, roofing and other home services:** capture after-hours leads, book estimates, flag urgent jobs (leaks, no heat) for a callback.
- **Real estate and property management:** answer listing and tenant FAQs on the website and WhatsApp, book viewings, route maintenance requests as tickets.
- **E-commerce support:** shipping, returns and sizing answers with sources, and a handoff ticket to the support desk when an order needs a person.
- **Agencies and coaches:** qualify inbound leads, book discovery calls, push leads to a CRM or Slack.
- **WhatsApp-first businesses:** one bot that answers on WhatsApp and the website from the same knowledge base.

## Screenshots

| Website widget + inbox (1440px) | WhatsApp view (1440px) |
| --- | --- |
| ![Website widget with a booked appointment, ticket and inbox](docs/desktop-website-widget.png) | ![WhatsApp-style view with the handoff ticket](docs/desktop-whatsapp.png) |

| Mobile: booking + sources (375px) | Mobile: WhatsApp (375px) | Mobile: chat sheet (375px) |
| --- | --- | --- |
| ![Booking card and cited source on mobile](docs/mobile-booking-sources.png) | ![WhatsApp phone view on mobile](docs/mobile-whatsapp.png) | ![Full-screen chat on mobile](docs/mobile-widget.png) |

Hero: [desktop](docs/desktop-hero.png) · [mobile](docs/mobile-hero.png). Full-page captures: [desktop](docs/desktop-full.jpg) · [mobile](docs/mobile-full.jpg).

## How it works

```
Website widget ─┐
                ├──► POST /api/chat ── 1. detect intent (question, booking, handoff, safety)
WhatsApp ───────┘   (/api/whatsapp)    2. retrieve the top knowledge-base articles (BM25)
                                       3a. key set:  streamText() with those articles as the only context
                                       3b. no key:   stream the best-matching article
                                       ▼
                    streamed text + metadata (cited sources, follow-ups, action: book | handoff)
                                       │
       booking card / handoff card / contact details ──► POST /api/leads (zod)
                                       │   appointment: slot + details
                                       │   ticket: number, priority, summary, next step
                                       ▼
                      Inbox (in production: CRM, calendar, helpdesk or Slack)
```

| Piece | File |
| --- | --- |
| Knowledge base (business facts + 30 articles) | `src/lib/knowledge-base.ts` |
| Retrieval (BM25 + synonyms + stemming) | `src/lib/retrieval.ts` |
| Intent detection and contact extraction | `src/lib/intent.ts` |
| Reply planning, cited sources, fallback answers, system prompt | `src/lib/responder.ts` |
| Calendar slots | `src/lib/slots.ts` |
| Handoff ticket summary (model or rules) | `src/lib/ticket.ts` |
| Model selection (AI Gateway / Anthropic / demo) | `src/lib/ai-config.ts` |
| Streaming chat endpoint | `src/app/api/chat/route.ts` |
| Leads, appointments and tickets | `src/app/api/leads/route.ts` |
| WhatsApp Business webhook | `src/app/api/whatsapp/route.ts` |
| Chat UI, booking and handoff cards, sources, inbox, knowledge base panel | `src/components/chat/` |

To use it for another business, replace `knowledge-base.ts` with that business's content, set its opening hours in `slots.ts`, and point `/api/leads` at their CRM, calendar or helpdesk.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Claude (Anthropic) via the Vercel AI SDK (`ai`, `@ai-sdk/anthropic`), with optional Vercel AI Gateway
- zod for request validation
- WhatsApp Business Cloud API (optional)
- Deployable to Vercel with no environment variables required

## Run locally

Requires Node.js 20 or newer.

```bash
git clone https://github.com/kennysabangan/ai-customer-support-chatbot.git
```

```bash
cd ai-customer-support-chatbot
```

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. The chat runs in **Demo mode** out of the box.

To switch on model answers or WhatsApp, copy `.env.example` to `.env.local` and set the keys you need:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `AI_GATEWAY_API_KEY` | Use Claude through the Vercel AI Gateway (default model `anthropic/claude-haiku-5-5`) |
| `ANTHROPIC_API_KEY` | Use Claude directly from Anthropic (default model `claude-haiku-5-5`) |
| `CHAT_MODEL` | Optional model override, e.g. `claude-sonnet-5-5` or `claude-opus-5-5` for a more capable model |
| `WHATSAPP_VERIFY_TOKEN` | Token you choose for the webhook verify handshake |
| `WHATSAPP_TOKEN` | WhatsApp Business Cloud API access token |
| `WHATSAPP_PHONE_NUMBER_ID` | The sending phone number's ID |

Try the WhatsApp webhook without credentials (returns a dry-run reply):

```bash
curl -s -X POST http://localhost:3000/api/whatsapp -H 'Content-Type: application/json' -d '{"entry":[{"changes":[{"value":{"messages":[{"from":"15550000000","type":"text","text":{"body":"How much is a service call?"}}]}}]}]}'
```

Production build:

```bash
npm run build && npm start
```

## Deploy

Import the repository in Vercel and deploy. No environment variables are needed. Add an Anthropic (or AI Gateway) key to move from Demo mode to Claude answers, and the WhatsApp variables to answer real WhatsApp messages (set the webhook URL to `https://<your-domain>/api/whatsapp`).

## Notes

- The calendar is a demo calendar, and leads, appointments and tickets are stored in the browser (localStorage). In a client build they go to the client's calendar, CRM or helpdesk.

## Credits

Photos from [Unsplash](https://unsplash.com) (Unsplash License), stored in `public/images`.

Built by [Kenneth Sabangan](https://github.com/kennysabangan), founder of ScaleSolving LLC, an AI automation agency. Questions or projects: hello@scalesolving.com.
