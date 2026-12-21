/** Actions the assistant can propose. Nothing runs until the customer approves the card. */

export type ActionId = "credit" | "replay" | "sso-guide" | "upgrade" | "escalate";

export interface SupportAction {
  id: ActionId;
  title: string;
  description: string;
  rows: [label: string, value: string][];
  cta: string;
  running: string;
  done: string;
  /** Assistant message after approval. */
  followUp: string;
  quickReplies: string[];
}

export const actions: Record<ActionId, SupportAction> = {
  credit: {
    id: "credit",
    title: "Issue $49 prorated credit",
    description: "Releases the held credit to your account balance.",
    rows: [
      ["Invoice", "INV-20418"],
      ["Applies to", "Dec 16 renewal"],
    ],
    cta: "Issue credit",
    running: "Issuing credit…",
    done: "$49 credit issued · CR-7731",
    followUp:
      "Done. **$49.00** is on your Oakline Studio balance as credit **CR-7731**.\n\nYour Dec 16 Starter renewal is $49, so that invoice will come to **$0.00**. A receipt is on its way to priya@oakline.example.",
    quickReplies: ["Where can I download the invoice?", "Will this happen again?"],
  },
  replay: {
    id: "replay",
    title: "Replay 37 failed deliveries",
    description: "Sends the missed invoice.paid events again, in their original order.",
    rows: [
      ["Endpoint", "api.parcelbay.example"],
      ["Rate", "10 per second"],
    ],
    cta: "Replay events",
    running: "Replaying events…",
    done: "37 of 37 events delivered · RPL-0962",
    followUp:
      "All **37 events** were delivered again and your endpoint returned `200` for each one. The slowest took 1.4 seconds.\n\nTo stop this coming back, return `200` before you do the heavy work.",
    quickReplies: ["Show me the code for that", "How do I avoid handling events twice?"],
  },
  "sso-guide": {
    id: "sso-guide",
    title: "Send passwordless SSO guide",
    description: "Okta steps with your workspace values already filled in.",
    rows: [
      ["To", "marta@brightwell.example"],
      ["Includes", "Setup, testing, rollout"],
    ],
    cta: "Send guide",
    running: "Sending guide…",
    done: "Guide sent to marta@brightwell.example",
    followUp:
      "Sent. The guide covers the Okta fields, a test sign-in, and a message you can forward to your team before switching to passwordless.\n\nRun **Test connection** first. Nobody else is affected until you turn on enforcement.",
    quickReplies: ["What if Okta goes down?", "Can users be provisioned automatically?"],
  },
  upgrade: {
    id: "upgrade",
    title: "Upgrade to Growth for $65.33 today",
    description: "Then $147 a month from your next renewal.",
    rows: [
      ["Seats", "5 → 20"],
      ["Renewal date", "Jan 10 (unchanged)"],
    ],
    cta: "Upgrade now",
    running: "Upgrading workspace…",
    done: "Kitehill is on Growth · INV-20655",
    followUp:
      "You're on **Growth**. All 20 seats and usage metering are live now, with no downtime.\n\nI charged **$65.33** to the card ending 4417. Your next invoice is **$147** on Jan 10.",
    quickReplies: ["Can I switch to annual billing?", "What if I need to downgrade later?"],
  },
  escalate: {
    id: "escalate",
    title: "Escalate to Tier-2 with full summary",
    description: "A specialist gets this chat, the sources and a suggested next step.",
    rows: [
      ["Includes", "Summary and transcript"],
      ["You repeat", "Nothing"],
    ],
    cta: "Preview ticket",
    running: "Preparing…",
    done: "Handed to a specialist",
    followUp: "",
    quickReplies: [],
  },
};
