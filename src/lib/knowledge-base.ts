/**
 * Halden is a fictional subscription-billing platform created for this demo.
 * Every company, person, price, policy and invoice in this repo is sample data.
 *
 * In a real deployment this file is replaced by the client's own content, synced from
 * their help center, docs site or policy PDFs.
 */

export const business = {
  name: "Halden",
  description: "a subscription billing platform with invoices, usage metering and webhooks",
  supportHours: "Mon–Fri, 6am–8pm ET",
};

export type KbCategory = "Billing" | "Developers" | "Security" | "Plans" | "Account";

export interface KbSection {
  id: string;
  heading: string;
  body: string;
}

export interface KbArticle {
  id: string;
  title: string;
  category: KbCategory;
  updated: string;
  /** How a customer would ask for this. Used for follow-up suggestions. */
  ask: string;
  /** Extra terms customers actually use. Improves retrieval. */
  keywords: string;
  sections: KbSection[];
}

export const articles: KbArticle[] = [
  {
    id: "proration",
    title: "How proration works when you change plans",
    category: "Billing",
    updated: "Nov 18",
    ask: "How does proration work?",
    keywords: "prorated proration downgrade upgrade mid-cycle difference unused days switch",
    sections: [
      {
        id: "formula",
        heading: "The formula",
        body: "Plan changes take effect immediately and are prorated by day. We take the price difference between the two plans, multiply it by the days left in the cycle, and divide by the days in the cycle.",
      },
      {
        id: "held",
        heading: "When a credit is held",
        body: "If you downgrade while a payment is still processing, the prorated credit is held instead of posted. It stays held until support releases it, so the invoice shows the full price of the old plan.",
      },
      {
        id: "upgrades",
        heading: "Upgrading mid-cycle",
        body: "On an upgrade you pay only the prorated difference today. Your renewal date doesn't change, and the next invoice is for the full price of the new plan.",
      },
    ],
  },
  {
    id: "refunds",
    title: "Refunds, credits and duplicate charges",
    category: "Billing",
    updated: "Dec 2",
    ask: "What is your refund policy?",
    keywords: "refund policy money back credit card charged twice duplicate dispute overcharged wrong amount",
    sections: [
      {
        id: "credits",
        heading: "Account credits",
        body: "Support can issue account credits of up to $100 per invoice without extra approval. Credits post right away and are applied automatically to your next invoice.",
      },
      {
        id: "card-refunds",
        heading: "Refunds to a card",
        body: "Charges can be refunded to the original card within 30 days. A billing specialist reviews each one, and the bank takes 5–10 business days to show it.",
      },
      {
        id: "duplicates",
        heading: "Duplicate charges",
        body: "If the same invoice was paid twice, the second payment is always refunded in full to the original card. Send the invoice number and the last four digits of the card.",
      },
    ],
  },
  {
    id: "invoices",
    title: "Reading and downloading your invoices",
    category: "Billing",
    updated: "Oct 9",
    ask: "Where can I download my invoices?",
    keywords: "invoice receipt download pdf vat tax id billing address email accounting",
    sections: [
      {
        id: "find",
        heading: "Find an invoice",
        body: "Go to **Settings → Billing → Invoices**. Every invoice can be downloaded as a PDF, and account owners also get a copy by email on the renewal date.",
      },
      {
        id: "details",
        heading: "Change company details",
        body: "Update your legal name, billing address or VAT number under **Settings → Billing → Company details**. Changes apply to future invoices. Support can reissue one from the last 90 days.",
      },
    ],
  },
  {
    id: "failed-payments",
    title: "Failed payments and updating your card",
    category: "Billing",
    updated: "Sep 24",
    ask: "What happens if my payment fails?",
    keywords: "payment failed declined card expired update card suspended past due",
    sections: [
      {
        id: "retries",
        heading: "What happens next",
        body: "We retry a failed payment after 3, 5 and 7 days and email the account owner each time. Your workspace stays fully active for 15 days, then becomes read-only.",
      },
      {
        id: "update-card",
        heading: "Update your card",
        body: "Add a new card under **Settings → Billing → Payment method**. Any past-due invoice is charged to it straight away.",
      },
    ],
  },
  {
    id: "webhook-timeouts",
    title: "Webhook timeouts and automatic retries",
    category: "Developers",
    updated: "Dec 11",
    ask: "How long do you retry failed webhooks?",
    keywords: "webhook timeout timed out 504 retry retries backoff endpoint slow delivery failing latency events",
    sections: [
      {
        id: "limit",
        heading: "The 10-second limit",
        body: "Your endpoint must return a `2xx` response within **10 seconds**. Anything slower is recorded as a timeout, even if your code finishes the work afterwards.",
      },
      {
        id: "async",
        heading: "Respond first, process later",
        body: "Verify the signature, put the event on a queue and return `200` immediately. Do database writes, emails and calls to other APIs in a background worker.",
      },
      {
        id: "schedule",
        heading: "Retry schedule",
        body: "Failed deliveries are retried 5 times: after 1 minute, 5 minutes, 30 minutes, 2 hours and 12 hours. After the last attempt the event is marked failed and kept for 30 days.",
      },
    ],
  },
  {
    id: "webhook-replay",
    title: "Replaying failed webhook deliveries",
    category: "Developers",
    updated: "Dec 11",
    ask: "How do I replay failed webhooks?",
    keywords: "replay resend redeliver missed events lost webhook failed deliveries duplicate idempotent idempotency",
    sections: [
      {
        id: "how",
        heading: "Replay events",
        body: "Failed events from the last 30 days can be replayed from **Developers → Webhooks → Failed**, or by support. Replays are sent in their original order at up to 10 per second.",
      },
      {
        id: "idempotency",
        heading: "Avoid processing twice",
        body: "Every event has a unique `event.id` that stays the same on retries and replays. Store the IDs you've handled and skip any you've already seen.",
      },
    ],
  },
  {
    id: "webhook-signatures",
    title: "Verifying webhook signatures",
    category: "Developers",
    updated: "Aug 30",
    ask: "How do I verify a webhook signature?",
    keywords: "signature verify hmac secret header security signing raw body",
    sections: [
      {
        id: "verify",
        heading: "Check the signature",
        body: "Each request has a `Halden-Signature` header: an HMAC-SHA256 of the raw request body, signed with your endpoint's secret. Compute it from the raw body, before any JSON parsing.",
      },
    ],
  },
  {
    id: "rate-limits",
    title: "API rate limits",
    category: "Developers",
    updated: "Nov 5",
    ask: "What are the API rate limits?",
    keywords: "api rate limit 429 too many requests throttle quota per second",
    sections: [
      {
        id: "limits",
        heading: "Limits by plan",
        body: "Starter allows 10 API requests per second, Growth 50 and Enterprise 200. Above that the API returns `429` with a `Retry-After` header. Webhook deliveries don't count towards the limit.",
      },
    ],
  },
  {
    id: "sso-setup",
    title: "Set up SAML single sign-on",
    category: "Security",
    updated: "Dec 4",
    ask: "How do I set up SSO?",
    keywords: "sso saml single sign-on okta entra azure google identity provider metadata audience mismatch entity id acs url error",
    sections: [
      {
        id: "values",
        heading: "Values for your identity provider",
        body: "Copy the **ACS URL** and **Entity ID** from **Settings → Security → SSO**. Both are unique to your workspace and case-sensitive.",
      },
      {
        id: "audience",
        heading: "Fix “audience mismatch”",
        body: "This error means the Audience URI in your identity provider doesn't match your Entity ID exactly. The usual causes are pasting the ACS URL into the Audience field, or a trailing slash.",
      },
      {
        id: "test",
        heading: "Test before you enforce",
        body: "Use **Test connection** to sign in as yourself first. SSO stays optional for everyone until an owner turns on enforcement, so testing can't lock anyone out.",
      },
    ],
  },
  {
    id: "sso-enforce",
    title: "Enforce SSO and passwordless sign-in",
    category: "Security",
    updated: "Dec 4",
    ask: "What happens when I enforce SSO?",
    keywords: "enforce require sso passwordless password locked out lockout recovery owner sessions rollout guide",
    sections: [
      {
        id: "what-changes",
        heading: "What changes for your team",
        body: "Once enforced, password sign-in is turned off and people sign in through your identity provider. Existing sessions stay active until they expire, within 24 hours.",
      },
      {
        id: "recovery",
        heading: "Recovery access",
        body: "Workspace owners keep a recovery-code sign-in, so an identity provider outage can't lock you out. Download the codes before you turn enforcement on.",
      },
    ],
  },
  {
    id: "scim",
    title: "Provision users automatically with SCIM",
    category: "Security",
    updated: "Oct 21",
    ask: "Can users be provisioned automatically?",
    keywords: "scim provisioning deprovision automatic groups roles directory sync offboard users",
    sections: [
      {
        id: "sync",
        heading: "How sync works",
        body: "On Enterprise, SCIM 2.0 creates, updates and deactivates users from your identity provider within about 5 minutes. Map groups to roles under **Settings → Security → Provisioning**. Turn on SSO first.",
      },
    ],
  },
  {
    id: "security",
    title: "Security, compliance and data residency",
    category: "Security",
    updated: "Nov 27",
    ask: "Are you SOC 2 compliant?",
    keywords: "soc 2 soc2 gdpr compliance encryption dpa data residency eu region pen test audit",
    sections: [
      {
        id: "overview",
        heading: "Overview",
        body: "Halden is SOC 2 Type II audited every year and encrypts data in transit (TLS 1.3) and at rest (AES-256). Enterprise workspaces can choose US or EU data residency. Reports are available under NDA.",
      },
    ],
  },
  {
    id: "plans",
    title: "Compare Starter, Growth and Enterprise",
    category: "Plans",
    updated: "Dec 1",
    ask: "What's included in each plan?",
    keywords: "plan plans pricing price cost compare starter growth enterprise annual yearly monthly discount included features",
    sections: [
      {
        id: "prices",
        heading: "Prices and what's included",
        body: "**Starter** is $49 a month with 5 seats. **Growth** is $147 a month with 20 seats, usage metering and priority support. **Enterprise** is custom-priced, with SSO, SCIM and a 1-hour response time.",
      },
      {
        id: "annual",
        heading: "Annual billing",
        body: "Pay yearly and get two months free: Starter is $490 a year and Growth is $1,470 a year. You can switch to annual at any time, and unused days on your monthly plan are credited.",
      },
    ],
  },
  {
    id: "seats",
    title: "Add or remove seats",
    category: "Plans",
    updated: "Oct 30",
    ask: "How much are extra seats?",
    keywords: "seat seats users teammates invite add member remove extra limit team size",
    sections: [
      {
        id: "extra",
        heading: "Extra seats",
        body: "Extra seats are $9 a month each on Starter and $7 on Growth, prorated from the day you add them. Read-only viewers are free on every plan.",
      },
    ],
  },
  {
    id: "changing-plans",
    title: "What happens to your data when you change plans",
    category: "Plans",
    updated: "Nov 18",
    ask: "Will I lose data if I change plans?",
    keywords: "downtime lose data history switch back downgrade later interruption migrate features",
    sections: [
      {
        id: "upgrade",
        heading: "When you upgrade",
        body: "New features unlock within a minute. There is no downtime or migration, and your API keys, customers and invoices stay exactly as they are.",
      },
      {
        id: "downgrade",
        heading: "When you downgrade",
        body: "Nothing is deleted. Usage-metering data becomes read-only on Starter, and you'll be asked to pick which 5 people keep a full seat.",
      },
    ],
  },
  {
    id: "cancel",
    title: "Cancel or pause your subscription",
    category: "Account",
    updated: "Sep 12",
    ask: "How do I cancel my subscription?",
    keywords: "cancel cancellation pause stop subscription close account end delete leave",
    sections: [
      {
        id: "cancel",
        heading: "Cancel any time",
        body: "An owner can cancel under **Settings → Billing → Cancel plan**. You keep access until the end of the paid period, and your data can be exported for 60 days after that.",
      },
      {
        id: "pause",
        heading: "Pause instead",
        body: "Pausing costs $9 a month, keeps your data and API keys, and lasts up to 3 months.",
      },
    ],
  },
  {
    id: "export",
    title: "Export your data",
    category: "Account",
    updated: "Aug 14",
    ask: "Can I export my data?",
    keywords: "export csv json backup download data customers portability",
    sections: [
      {
        id: "export",
        heading: "Create an export",
        body: "Owners can export customers, invoices and events as CSV or JSON from **Settings → Data → Export**. Large exports are emailed as a secure link that expires after 7 days.",
      },
    ],
  },
  {
    id: "support",
    title: "Support hours and response times",
    category: "Account",
    updated: "Dec 1",
    ask: "What are your support hours?",
    keywords: "support hours response time sla contact weekend phone email open priority",
    sections: [
      {
        id: "times",
        heading: "Response times",
        body: "Specialists are online Mon–Fri, 6am–8pm ET. First replies take up to 1 business day on Starter, 4 hours on Growth and 1 hour on Enterprise, where urgent issues are covered 24/7.",
      },
    ],
  },
];

export const articleById = new Map(articles.map((a) => [a.id, a]));
