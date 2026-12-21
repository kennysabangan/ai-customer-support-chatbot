import type { ActionId } from "./actions";

export type ScenarioId = "billing" | "webhooks" | "sso" | "upgrade";

/**
 * A reviewed answer for something customers in this situation ask.
 * `[[article#section]]` marks a citation; the planner turns it into a numbered source.
 */
export interface Beat {
  id: string;
  match: RegExp;
  /** Search query sent to retrieval (the "query rewrite" step of the pipeline). */
  query: string;
  answer: string;
  action?: ActionId;
  quickReplies: string[];
}

export interface Scenario {
  id: ScenarioId;
  title: string;
  teaser: string;
  customer: { name: string; role: string; company: string; plan: string };
  /** Account data the assistant can see. Grounds live-model answers and the handoff ticket. */
  facts: string[];
  opening: string;
  team: string;
  priority: "Normal" | "High" | "Urgent";
  nextStep: string;
  /** Typical handling time for a person, in minutes. Used for the savings estimate. */
  humanMinutes: number;
  /** Most specific first. The last beat answers the opening message. */
  beats: Beat[];
}

export const scenarios: Scenario[] = [
  {
    id: "billing",
    title: "Billing & refund dispute",
    teaser: "Charged full price after a downgrade",
    customer: { name: "Priya Raman", role: "Operations lead", company: "Oakline Studio", plan: "Starter" },
    facts: [
      "Downgraded from Growth ($147/mo) to Starter ($49/mo) on Dec 1",
      "Billing cycle Nov 16–Dec 15 (30 days), 15 days left at the downgrade",
      "INV-20418 charged $147.00; $49.00 prorated credit is held because the payment was processing",
      "Next renewal Dec 16: Starter, $49.00",
    ],
    opening: "I downgraded to Starter on Dec 1 but you still charged me the full $147. Can you fix this?",
    team: "Billing",
    priority: "Normal",
    nextStep: "Check INV-20418 and approve a $49.00 refund to the original card, or release the held credit.",
    humanMinutes: 14,
    beats: [
      {
        id: "math",
        match: /calculat|math|how did you|work(ed)? out|break ?down|why (\$)?49|formula/i,
        query: "proration formula price difference days left in cycle",
        answer:
          "It's the price difference for the days you had left on Growth [[proration#formula]]:\n\n| | |\n| --- | --- |\n| Growth − Starter | $147 − $49 = $98 |\n| Days left on Dec 1 | 15 of 30 |\n| **Credit** | $98 × 15 ÷ 30 = **$49** |",
        action: "credit",
        quickReplies: ["Can I get it back on my card instead?", "Will this happen again?"],
      },
      {
        id: "card",
        match: /\bcard\b|refund|money back|bank|instead/i,
        query: "refund charge to original card days review",
        answer:
          "Yes. The charge is within 30 days, so it can go back to your original card. There are two ways to do it:\n\n- **Account credit:** posts now and covers your Dec 16 renewal. [[refunds#credits]]\n- **Card refund:** a billing specialist reviews it, then your bank takes 5–10 business days. [[refunds#card-refunds]]\n\nFor the card refund, I'll pass this to billing with everything filled in.",
        action: "escalate",
        quickReplies: ["The credit is fine, issue that", "What are your support hours?"],
      },
      {
        id: "prevent",
        match: /happen again|again\?|prevent|next time|avoid|why did/i,
        query: "downgrade while payment processing credit held",
        answer:
          "It shouldn't. The credit was held only because you downgraded while a payment was still processing. [[proration#held]]\n\nIf you change plans again, wait until the latest invoice says **Paid**. The credit then posts by itself.",
        quickReplies: ["Where can I download the invoice?", "What happens to my data on Starter?"],
      },
      {
        id: "credit-ok",
        match: /credit is fine|issue (that|the credit|it)|use the credit|apply (the|it)/i,
        query: "account credits issued applied next invoice",
        answer:
          "Good choice, it's the fastest option. Approve the card below and the $49 posts right away, then comes off your next invoice automatically. [[refunds#credits]]",
        action: "credit",
        quickReplies: ["How did you calculate $49?"],
      },
      {
        id: "open",
        match: /downgrad|charged|\$?147|overcharg|wrong amount|dispute|credit/i,
        query: "downgrade prorated credit held payment processing, account credits post next invoice",
        answer:
          "You're right, and I'm sorry about that. You're owed **$49.00**.\n\nYou downgraded while invoice INV-20418 was still processing, so the prorated credit was held instead of posted. [[proration#held]] I can release it now, and it comes off your next invoice automatically. [[refunds#credits]]",
        action: "credit",
        quickReplies: ["How did you calculate $49?", "Can I get it back on my card instead?", "Will this happen again?"],
      },
    ],
  },
  {
    id: "webhooks",
    title: "API webhook timeout",
    teaser: "invoice.paid events failing since 6am",
    customer: { name: "Devon Hale", role: "Staff engineer", company: "Parcelbay", plan: "Growth" },
    facts: [
      "Endpoint https://api.parcelbay.example/hooks/halden, event invoice.paid",
      "37 deliveries timed out since 06:12 ET; median response 11.8 s",
      "No Halden platform incident; other endpoints are healthy",
    ],
    opening: "Our invoice.paid webhooks have been timing out since about 6am. Are we losing events?",
    team: "Developer support",
    priority: "High",
    nextStep: "Check delivery logs for api.parcelbay.example, confirm the 11.8 s median, and pair on moving work to a queue.",
    humanMinutes: 26,
    beats: [
      {
        id: "code",
        match: /code|example|snippet|show me|queue|respond first|how (do|can) (i|we) fix/i,
        query: "respond 200 immediately queue event background worker",
        answer:
          "Verify the signature, queue the event and return right away [[webhook-timeouts#async]]:\n\n```ts\napp.post(\"/hooks/halden\", raw(), async (req, res) => {\n  if (!verify(req)) return res.sendStatus(400);\n  await queue.add(\"halden\", req.body);\n  res.sendStatus(200); // well under 10 s\n});\n```\n\nCompute the signature from the raw body, before any JSON parsing. [[webhook-signatures#verify]]",
        action: "replay",
        quickReplies: ["How do I avoid handling events twice?", "What's the retry schedule?"],
      },
      {
        id: "twice",
        match: /twice|duplicate|idempot|already (processed|handled)|double/i,
        query: "avoid processing twice event id idempotency",
        answer:
          "Use `event.id`. It stays the same across retries and replays, so store each ID you've handled and skip repeats. [[webhook-replay#idempotency]]\n\nA unique index on that column is usually enough: if the insert fails, you've already processed the event.",
        quickReplies: ["Show me the code for that", "What are the API rate limits?"],
      },
      {
        id: "schedule",
        match: /schedule|how (often|long|many)|retr(y|ies)|attempts|expire/i,
        query: "webhook retry schedule attempts after minutes hours",
        answer:
          "Each failed delivery is retried **5 times**: after 1 minute, 5 minutes, 30 minutes, 2 hours and 12 hours. [[webhook-timeouts#schedule]]\n\nAfter that the event is marked failed, but it's kept for 30 days and can still be replayed. [[webhook-replay#how]]",
        action: "replay",
        quickReplies: ["Show me the code to fix it", "How do I avoid handling events twice?"],
      },
      {
        id: "open",
        match: /webhook|timing out|time ?out|losing|lost|events|endpoint|invoice\.paid|replay/i,
        query: "webhook timeout 10 seconds endpoint replay failed events",
        answer:
          "No events are lost. **37 deliveries** failed since 6:12am, and all of them can be replayed. [[webhook-replay#how]]\n\nYour endpoint is taking about **11.8 seconds** to answer and our limit is 10, so we record a timeout even when your code finishes. [[webhook-timeouts#limit]] Everything looks healthy on our side.",
        action: "replay",
        quickReplies: ["Show me the code to fix it", "What's the retry schedule?", "Talk to an engineer"],
      },
    ],
  },
  {
    id: "sso",
    title: "Enterprise SSO setup",
    teaser: "Okta shows “audience mismatch”",
    customer: { name: "Marta Lindqvist", role: "IT administrator", company: "Brightwell Health", plan: "Enterprise" },
    facts: [
      "Identity provider: Okta (SAML 2.0), last test failed with 'audience mismatch'",
      "Entity ID: urn:halden:brightwell. ACS URL: https://auth.halden.example/saml/brightwell/acs",
      "Audience URI received from Okta is the ACS URL",
      "SSO enforcement is off; 240 members",
    ],
    opening: "I'm setting up Okta SSO and the test fails with “audience mismatch”. What am I missing?",
    team: "Identity & security",
    priority: "High",
    nextStep: "Join a 15-minute call with Marta to confirm the Okta Audience URI and run a test sign-in together.",
    humanMinutes: 32,
    beats: [
      {
        id: "outage",
        match: /goes down|outage|lock(ed)? ?(us |me |them )?out|recover|okta is down|break/i,
        query: "recovery access codes identity provider outage locked out",
        answer:
          "You won't be locked out. Workspace owners keep a recovery-code sign-in that doesn't depend on Okta. [[sso-enforce#recovery]]\n\nDownload the codes before you turn enforcement on, and store them somewhere that isn't behind Okta.",
        quickReplies: ["What changes for my team?", "Can users be provisioned automatically?"],
      },
      {
        id: "enforce",
        match: /enforce|my team|changes for|passwordless|password|everyone|roll ?out/i,
        query: "enforce sso what changes for team password sign-in sessions",
        answer:
          "Once you enforce SSO [[sso-enforce#what-changes]]:\n\n- Password sign-in is turned off and all 240 members use Okta\n- Current sessions keep working until they expire, within 24 hours\n- Owners keep recovery codes as a backup [[sso-enforce#recovery]]\n\nThe guide includes a message you can forward to your team first.",
        action: "sso-guide",
        quickReplies: ["What if Okta goes down?", "Can users be provisioned automatically?"],
      },
      {
        id: "scim",
        match: /scim|provision|automatic|offboard|groups|roles/i,
        query: "scim provisioning users groups roles identity provider",
        answer:
          "Yes, SCIM is included in your Enterprise plan. It creates, updates and deactivates people from Okta within about 5 minutes, and Okta groups can map to Halden roles. [[scim#sync]]\n\nGet SSO working first, then turn it on under **Settings → Security → Provisioning**.",
        quickReplies: ["What changes for my team?", "Are you SOC 2 compliant?"],
      },
      {
        id: "test",
        match: /test connection|(is it )?safe|just me|one person|affect/i,
        query: "test connection before you enforce sso",
        answer:
          "Yes, it's safe. **Test connection** signs in only you, and SSO stays optional for everyone until an owner enforces it. [[sso-setup#test]]\n\nIf the test passes, you're ready to plan the rollout.",
        action: "sso-guide",
        quickReplies: ["What changes for my team?", "What if Okta goes down?"],
      },
      {
        id: "open",
        match: /sso|okta|saml|audience|mismatch|entity|acs/i,
        query: "sso saml audience mismatch entity id okta",
        answer:
          "Okta is sending your **ACS URL** in the Audience field, and it needs your **Entity ID**. [[sso-setup#audience]] Set these two values exactly, with no trailing slash:\n\n| Okta field | Value |\n| --- | --- |\n| Single sign-on URL | `https://auth.halden.example/saml/brightwell/acs` |\n| Audience URI | `urn:halden:brightwell` |\n\nThen run **Test connection**. It only affects you. [[sso-setup#test]]",
        action: "sso-guide",
        quickReplies: ["What changes for my team?", "What if Okta goes down?", "Can users be provisioned automatically?"],
      },
    ],
  },
  {
    id: "upgrade",
    title: "Subscription plan upgrade",
    teaser: "Moving to Growth in the middle of a cycle",
    customer: { name: "Jonas Weber", role: "Founder", company: "Kitehill", plan: "Starter" },
    facts: [
      "On Starter ($49/mo), 5 of 5 seats used, 4 pending invites",
      "Cycle Dec 11–Jan 9 (30 days), 20 days left; next renewal Jan 10",
      "Upgrade to Growth ($147/mo) today: $98 × 20 ÷ 30 = $65.33",
      "Card on file ends in 4417",
    ],
    opening: "We've run out of seats on Starter. What would it cost to move to Growth right now?",
    team: "Customer success",
    priority: "Normal",
    nextStep: "Confirm seat count with Jonas and complete the Growth upgrade at $65.33 prorated.",
    humanMinutes: 11,
    beats: [
      {
        id: "annual",
        match: /annual|year|discount|cheaper|save/i,
        query: "annual billing two months free growth yearly",
        answer:
          "Yes, at any time. Annual billing gives you two months free [[plans#annual]]:\n\n| Growth | Per year |\n| --- | --- |\n| Monthly | $1,764 |\n| Annual | **$1,470** (save $294) |\n\nUnused days on your monthly plan are credited when you switch, so you can upgrade today and decide later.",
        action: "upgrade",
        quickReplies: ["What if I need to downgrade later?", "How much are extra seats?"],
      },
      {
        id: "seats",
        match: /extra seat|more seats|add(ing)? seats|per seat|just (add|buy)|how much are/i,
        query: "extra seats price per month starter growth",
        answer:
          "Extra seats are $9 a month each on Starter and $7 on Growth. [[seats#extra]]\n\nYour 4 pending invites would bring Starter to **$85 a month**. That's cheaper than Growth if seats are all you need. Growth makes sense if you also want usage metering, priority support or more than 10 extra seats.",
        action: "upgrade",
        quickReplies: ["What's included in Growth?", "Can I switch to annual billing?"],
      },
      {
        id: "downgrade",
        match: /downgrade|go back|switch back|lose|downtime|interrupt/i,
        query: "downgrade data nothing deleted downtime change plans",
        answer:
          "You can switch back whenever you like, and nothing is deleted. Usage data becomes read-only on Starter, and you choose which 5 people keep a full seat. [[changing-plans#downgrade]]\n\nUnused days on Growth come back to you as a prorated credit. [[proration#formula]]",
        quickReplies: ["Can I switch to annual billing?", "How much are extra seats?"],
      },
      {
        id: "included",
        match: /include|features|difference|compare|get with|what('s| is) in/i,
        query: "growth plan price seats usage metering priority support compare",
        answer:
          "Compared with Starter, Growth gives you [[plans#prices]]:\n\n- **20 seats** instead of 5\n- **Usage metering** for pay-as-you-go pricing\n- **Priority support**, with first replies within 4 hours [[support#times]]\n- **50 API requests per second** instead of 10 [[rate-limits#limits]]",
        action: "upgrade",
        quickReplies: ["Can I switch to annual billing?", "What if I need to downgrade later?"],
      },
      {
        id: "open",
        match: /growth|upgrade|seats|cost|price|move|starter/i,
        query: "upgrade mid-cycle prorated difference growth seats price",
        answer:
          "**$65.33 today**, then $147 a month from Jan 10.\n\nYou only pay the difference for the 20 days left in this cycle, and your renewal date stays the same. [[proration#upgrades]] Growth includes 20 seats, so your 4 pending invites go out straight away. [[plans#prices]]",
        action: "upgrade",
        quickReplies: ["Can I just buy extra seats?", "Can I switch to annual billing?", "What if I need to downgrade later?"],
      },
    ],
  },
];

export const scenarioById = new Map(scenarios.map((s) => [s.id, s]));

export const starterQuestions = [
  "What's included in each plan?",
  "How long do you retry failed webhooks?",
  "What is your refund policy?",
  "Are you SOC 2 compliant?",
];
