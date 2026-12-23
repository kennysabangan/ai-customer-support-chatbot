# AI Customer Support Chatbot

**A friendly support chat that answers customers instantly, handles refunds, deliveries and returns in one tap, and passes the conversation to your team when a person is needed.**

### [Open the live demo at kenneth-ai-chatbot.vercel.app](https://kenneth-ai-chatbot.vercel.app)

![Customer Chat: a home-goods store with the chat window open and a one-tap refund](docs/screenshot-desktop.jpg)

![Team Inbox: conversation list, thread with a handoff note, and customer details](docs/screenshot-inbox.jpg)

![Help Center: search and four article collections](docs/screenshot-help-center.jpg)

<img src="docs/screenshot-mobile.jpg" alt="The chat on a phone, full screen" width="300">

## Features

| View | What you can do |
| --- | --- |
| **Customer Chat** | Open the chat on a store website and ask a question. Approve a refund, track a package, change a delivery address or make a return label without leaving the conversation |
| **Team Inbox** | Read, search, assign, close and reopen conversations. Reply to the customer or leave a note only the team can see |
| **Help Center** | Search 12 articles in four collections, then start a chat if you're still stuck |
| **Reports** | See conversations handled, how many the assistant resolved, time saved and customer rating for 7, 30 or 90 days |

**The views are connected.** Select "Talk to a person" in the chat and the conversation moves to the Team Inbox as "Waiting for you", with a note about what's already been done. Reply there and your message appears in the customer's chat.

**Nothing happens without the customer's OK.** The assistant can only suggest an action. Refunds, address changes and returns need a tap, and each one can only be approved once.

## Tech stack

- **Next.js 16** (App Router), **React 19** and **TypeScript**
- **Tailwind CSS 4**, **Motion** (Framer Motion) and Lucide icons
- **Vercel AI SDK 7** with Claude, OpenAI or Vercel AI Gateway (optional)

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

Open http://localhost:3000. Everything works without a key.

With a key, a model writes the answers to questions outside the main tasks, using only the Help Center articles. To turn that on, copy the example file and add one key:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEY` | Claude, directly from Anthropic |
| `AI_GATEWAY_API_KEY` | Vercel AI Gateway. Takes priority if several keys are set |
| `OPENAI_API_KEY` | OpenAI, used when neither key above is set |
| `CHAT_MODEL` | Optional model override |
| `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Optional. Lets `/api/whatsapp` answer WhatsApp messages from the same articles |

## Where things are

| Piece | Location |
| --- | --- |
| What the assistant says and offers | `src/lib/assistant.ts` |
| Conversations shared by the chat and the Inbox | `src/lib/store.ts` |
| Help Center articles | `src/data/articles.ts` |
| Chat window | `src/components/messenger/` |
| Team Inbox | `src/components/inbox/` |
| Every screen and state, with screenshots | [`docs/SCREEN_MAP.md`](docs/SCREEN_MAP.md) |

## About the demo

Halden, its customers, team and orders are fictional, and the report figures are sample data. No real payments, emails or deliveries are involved. Conversations live in the browser tab and reset when you refresh. Photos are from [Unsplash](https://unsplash.com).

To use it for a real business, replace the articles and connect the actions and conversations to your store and database.

---

Built by **Kenneth Sabangan**, ScaleSolving LLC. Email [hello@scalesolving.com](mailto:hello@scalesolving.com)
