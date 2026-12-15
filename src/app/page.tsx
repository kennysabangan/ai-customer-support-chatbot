import Image from "next/image";
import { ModeBadge } from "@/components/chat/ChatPanel";
import { ChatProvider } from "@/components/chat/ChatProvider";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { DemoWorkspace } from "@/components/chat/DemoWorkspace";
import { AskButton, MobileBar } from "@/components/site/ChatButtons";
import {
  ArrowRightIcon,
  BookIcon,
  CalendarIcon,
  ChatIcon,
  CheckIcon,
  ClockIcon,
  FlameIcon,
  HouseLogo,
  PhoneChatIcon,
  PhoneIcon,
  SearchIcon,
  ShieldIcon,
  SnowIcon,
  SparkIcon,
  StarIcon,
  TicketIcon,
  WindIcon,
} from "@/components/icons";
import { business, faq } from "@/lib/knowledge-base";

const GITHUB_PROFILE = "https://github.com/kennysabangan";
const REPO = "https://github.com/kennysabangan/ai-customer-support-chatbot";

const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand-700 px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(14,90,138,0.7)] transition hover:bg-brand-800";
const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3.5 text-[15px] font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-brand-700">{children}</p>;
}

function Stars({ size = 16 }: { size?: number }) {
  return (
    <span className="flex text-amber-500" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon key={i} width={size} height={size} />
      ))}
    </span>
  );
}

function Header() {
  return (
    <>
      <div className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2 text-center text-[12.5px] leading-snug text-slate-600 sm:px-6">
          <span className="hidden rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 sm:inline">
            Portfolio demo
          </span>
          <span>
            Halden Heating &amp; Air is a fictional business. The website + WhatsApp assistant, bookings and inbox all work.{" "}
            <a href="#how-it-works" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
              How it works
            </a>
          </span>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-6 px-4 sm:px-6">
          <a href="#top" className="flex shrink-0 items-center gap-2.5" aria-label="Halden Heating & Air home">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-700 text-white">
              <HouseLogo width={20} height={20} />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[19px] font-semibold tracking-tight text-slate-900">Halden</span>
              <span className="block text-[11px] font-medium tracking-wide text-slate-500">Heating &amp; Air</span>
            </span>
          </a>
          <nav className="hidden flex-1 items-center justify-center gap-7 text-[14px] font-medium text-slate-600 lg:flex">
            <a href="#services" className="hover:text-slate-900">Services</a>
            <a href="#assistant" className="hover:text-slate-900">AI assistant</a>
            <a href="#how-it-works" className="hover:text-slate-900">How it works</a>
            <a href="#pricing" className="hover:text-slate-900">Pricing</a>
            <a href="#reviews" className="hover:text-slate-900">Reviews</a>
          </nav>
          <div className="ml-auto flex items-center gap-3 lg:ml-0">
            <a
              href={business.phoneHref}
              className="hidden items-center gap-2 text-[14px] font-semibold text-slate-800 xl:flex"
            >
              <PhoneIcon width={17} height={17} className="text-brand-700" /> {business.phone}
            </a>
            <a
              href={business.phoneHref}
              aria-label={`Call ${business.phone}`}
              className="grid size-10 place-items-center rounded-full border border-slate-200 text-slate-700 md:hidden"
            >
              <PhoneIcon width={18} height={18} />
            </a>
            <AskButton
              message="I'd like to book a $89 tune-up"
              className="hidden rounded-full bg-brand-700 px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-brand-800 md:inline-flex"
            >
              Book a $89 tune-up
            </AskButton>
          </div>
        </div>
      </header>
    </>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-x-clip">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 md:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-24 lg:pt-20">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-ember-50 px-3 py-1.5 text-[13px] font-semibold text-ember-600">
            <FlameIcon width={15} height={15} /> Fall special: $89 furnace tune-up
          </p>
          <h1 className="mt-5 font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-slate-900 sm:text-[54px] lg:text-[64px]">
            Heat or AC down? Fixed today, priced upfront.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-600 sm:text-[18px]">
            Licensed heating and cooling techs for homes across Cedar Valley. Get answers instantly from our assistant,
            any hour, and a technician at your door as soon as this afternoon.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AskButton message="I'd like to book a $89 tune-up" className={btnPrimary}>
              Book a $89 tune-up
            </AskButton>
            <AskButton className={btnSecondary}>
              <ChatIcon width={18} height={18} /> Ask our AI assistant
            </AskButton>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="flex items-center gap-2.5">
              <Stars />
              <p className="text-[14px] text-slate-600">
                <span className="font-semibold text-slate-900">{business.rating}</span> from {business.reviewCount} reviews
              </p>
            </div>
            <div className="flex items-center gap-2.5 rounded-full border border-emerald-200 bg-emerald-50 py-1.5 pl-2.5 pr-3.5 text-[13.5px] text-emerald-800">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
              </span>
              Next opening: <span className="font-semibold">today, 2–4 PM</span>
            </div>
          </div>
        </div>

        <div className="relative min-w-0">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-slate-100 sm:aspect-[5/4] lg:aspect-[4/5]">
            <Image
              src="/images/technician-panel.webp"
              alt="Halden technician testing an outdoor electrical disconnect"
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover object-[30%_center]"
            />
            <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 p-4 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.5)] backdrop-blur sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[340px]">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-500">
                <ChatIcon width={14} height={14} className="text-brand-700" /> Halden Assistant · just now
              </div>
              <p className="mt-2.5 text-[13.5px] text-slate-500">&ldquo;Does the $79 visit count toward the repair?&rdquo;</p>
              <p className="mt-1.5 text-[14px] leading-snug text-slate-800">
                Yes. If you approve the repair, the $79 diagnostic is credited toward it.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustStrip() {
  const items = [
    { icon: ShieldIcon, title: "Licensed & insured", text: "NATE-certified, background-checked techs" },
    { icon: ClockIcon, title: "24/7 emergency line", text: "No-heat and no-cool calls answered any hour" },
    { icon: CheckIcon, title: "Upfront flat pricing", text: "You approve the price before work starts" },
    { icon: StarIcon, title: "10-year warranty", text: "Parts and labor on new installations" },
  ];
  return (
    <section className="border-y border-slate-200 bg-slate-50/70">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex min-w-0 items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-700 ring-1 ring-slate-200">
              <Icon width={19} height={19} />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-slate-900">{title}</p>
              <p className="text-[13.5px] leading-snug text-slate-600">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Services() {
  const services = [
    {
      icon: SnowIcon,
      title: "Cooling repair & AC installs",
      text: "Warm air, ice on the lines, water leaks or a unit that won't start. Most repairs are done in one visit.",
      img: "/images/living-room.webp",
      alt: "Bright, cool living room with a sofa and large windows",
      ask: "My AC is blowing warm air",
    },
    {
      icon: FlameIcon,
      title: "Furnaces & heat pumps",
      text: "No-heat calls, safety checks and high-efficiency upgrades, with every available rebate listed on your quote.",
      img: "/images/home-exterior.webp",
      alt: "Two-story family home with a red roof and garden",
      ask: "Do you install heat pumps, and are there rebates?",
    },
    {
      icon: WindIcon,
      title: "Indoor air & insulation",
      text: "Purifiers, humidifiers, duct sealing and insulation for fewer allergies and lower energy bills.",
      img: "/images/attic-insulation.webp",
      alt: "Installer fitting pink fiberglass insulation between wall studs",
      ask: "Can you help with allergies, dust or dry air?",
    },
  ];
  return (
    <section id="services" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
      <div className="max-w-2xl">
        <Eyebrow>Services</Eyebrow>
        <h2 className="mt-3 font-display text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
          Everything that keeps your home comfortable
        </h2>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {services.map((s) => (
          <article key={s.title} className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white">
            <div className="relative aspect-[3/2] overflow-hidden bg-slate-100">
              <Image src={s.img} alt={s.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <s.icon width={19} height={19} />
              </span>
              <h3 className="mt-4 text-[19px] font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate-600">{s.text}</p>
              <AskButton
                message={s.ask}
                className="mt-5 inline-flex items-center gap-1.5 self-start text-[14.5px] font-semibold text-brand-700 hover:text-brand-900"
              >
                Ask the assistant <ArrowRightIcon width={16} height={16} />
              </AskButton>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function AssistantDemo() {
  return (
    <section id="assistant" className="scroll-mt-20 bg-gradient-to-b from-brand-50/70 to-white">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="max-w-3xl">
          <Eyebrow>Live AI assistant</Eyebrow>
          <h2 className="mt-3 font-display text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
            One assistant for your website and WhatsApp
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
            It answers only from Halden&apos;s knowledge base ({faq.length} articles) and shows the sources behind every
            answer. It books appointments into open calendar slots, captures leads, and hands off to a person with a ticket
            summary so nobody has to repeat themselves.
          </p>
          <p className="mt-4 flex flex-wrap gap-2 text-[12.5px]">
            {["My AC is blowing warm air", "Book appointment", "Talk to a human", "I smell gas"].map((t) => (
              <span key={t} className="rounded-full bg-white px-2.5 py-1 font-medium text-slate-600 ring-1 ring-slate-200">
                Try: &ldquo;{t}&rdquo;
              </span>
            ))}
          </p>
        </div>
        <div className="mt-10">
          <DemoWorkspace />
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: BookIcon,
      title: "Visible knowledge base",
      text: `${faq.length} articles written from the business's real policies, prices and troubleshooting steps. Visitors and staff can browse it, and every answer cites the articles it used.`,
      detail: "lib/knowledge-base.ts",
    },
    {
      icon: SearchIcon,
      title: "Retrieval with sources",
      text: "Each question is matched against the knowledge base (BM25 ranking with synonym normalization). The top passages are the only facts the bot may use, and they're shown under the reply.",
      detail: "lib/retrieval.ts",
    },
    {
      icon: SparkIcon,
      title: "Grounded, streamed answers",
      text: "With an API key, the Vercel AI SDK streams a model reply grounded in those passages. With no key, a built-in matcher streams the best FAQ answer, so the demo never breaks.",
      detail: "app/api/chat/route.ts",
    },
    {
      icon: CalendarIcon,
      title: "Appointment booking",
      text: "Booking intent opens a slot picker inside the chat: pick a 2-hour window, confirm name and email, and the appointment lands on the dispatch calendar.",
      detail: "lib/slots.ts",
    },
    {
      icon: TicketIcon,
      title: "Human handoff with a ticket",
      text: "\u201CTalk to a human\u201D, safety issues and questions the bot can't answer open a ticket with a summary of the chat, a priority and a suggested next step.",
      detail: "lib/ticket.ts",
    },
    {
      icon: PhoneChatIcon,
      title: "Website and WhatsApp",
      text: "The same reply engine powers the website widget and a WhatsApp Business Cloud API webhook, so answers stay identical on both channels.",
      detail: "app/api/whatsapp/route.ts",
    },
  ];
  return (
    <section id="how-it-works" className="scroll-mt-20 border-t border-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="max-w-2xl">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 font-display text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
            The architecture behind the chat
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
            The same pattern works for a dental clinic, a law office or an e-commerce store: swap the knowledge base and
            connect the lead webhook to your CRM.
          </p>
        </div>

        <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-brand-700 text-white">
                  <s.icon width={19} height={19} />
                </span>
                <span className="font-display text-[28px] font-semibold text-slate-300">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-[17px] font-semibold text-slate-900">{s.title}</h3>
              <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-slate-600">{s.text}</p>
              <code className="mt-4 block break-all rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[11px] text-slate-500 ring-1 ring-slate-200">
                {s.detail}
              </code>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0 rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-500">Request lifecycle</p>
            <ol className="mt-5 space-y-3">
              {[
                ["Visitor", "types a question in the widget"],
                ["POST /api/chat", "detect intent, retrieve top 4 articles"],
                ["Answer", "AI SDK streamText() with the articles as context, or FAQ fallback"],
                ["Widget", "streams tokens, cites sources, offers booking or handoff cards"],
                ["POST /api/leads", "appointment, lead or ticket (with summary) to the inbox"],
                ["POST /api/whatsapp", "same engine for WhatsApp Business messages"],
              ].map(([a, b]) => (
                <li key={a} className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                  <span className="shrink-0 font-mono text-[13px] font-semibold text-brand-800 sm:w-36">{a}</span>
                  <span className="min-w-0 text-[14.5px] text-slate-600">{b}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-slate-500">Runs with or without a key</p>
            <div className="mt-4">
              <ModeBadge />
            </div>
            <ul className="mt-4 space-y-2.5 text-[14.5px] leading-relaxed text-slate-600">
              <li className="flex gap-2">
                <CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-emerald-600" />
                <span>
                  <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px] text-slate-800">AI_GATEWAY_API_KEY</code> or{" "}
                  <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[12.5px] text-slate-800">ANTHROPIC_API_KEY</code>{" "}
                  switches on Claude answers.
                </span>
              </li>
              <li className="flex gap-2">
                <CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-emerald-600" />
                <span>No key, a bad key or a provider outage falls back to the built-in FAQ matcher automatically.</span>
              </li>
              <li className="flex gap-2">
                <CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-emerald-600" />
                <span>Safety answers are always fixed text, never generated.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    {
      name: "Diagnostic visit",
      price: "$79",
      unit: "per visit",
      text: "A technician finds the problem and quotes a flat price. Credited toward the repair if you go ahead.",
      perks: ["2-hour arrival window", "Flat, upfront repair quote", "Credited toward the repair"],
      cta: "Book a $79 diagnostic",
      ask: "I'd like to book a $79 diagnostic visit",
    },
    {
      name: "Comfort Club",
      price: "$16",
      unit: "per month",
      text: "Two tune-ups a year, priority scheduling and 15% off every repair. Cancel anytime.",
      perks: ["Spring AC + fall furnace tune-up", "No after-hours dispatch fee", "15% off repairs"],
      cta: "Join Comfort Club for $16/mo",
      ask: "I want to join the Comfort Club",
      featured: true,
    },
    {
      name: "Tune-up",
      price: "$89",
      unit: "per system",
      text: "21-point cleaning and safety check for your furnace or AC, with a written report.",
      perks: ["Safety + carbon monoxide check", "Refrigerant / gas pressure check", "Written report with photos"],
      cta: "Book a $89 tune-up",
      ask: "I'd like to book a $89 tune-up",
    },
  ];
  return (
    <section id="pricing" className="scroll-mt-20 border-t border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <Eyebrow>Pricing</Eyebrow>
          <h2 className="mt-3 font-display text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
            Simple prices, agreed before we start
          </h2>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`relative flex min-w-0 flex-col rounded-3xl bg-white p-7 ${
                p.featured ? "border-2 border-brand-700 shadow-[0_30px_70px_-40px_rgba(14,90,138,0.6)]" : "border border-slate-200"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3.5 left-7 rounded-full bg-brand-700 px-3 py-1 text-[12px] font-semibold text-white">
                  Most popular
                </span>
              )}
              <h3 className="text-[17px] font-semibold text-slate-900">{p.name}</h3>
              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-[44px] font-semibold leading-none tracking-tight">{p.price}</span>
                <span className="text-[14px] text-slate-500">{p.unit}</span>
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600">{p.text}</p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {p.perks.map((perk) => (
                  <li key={perk} className="flex gap-2 text-[14.5px] text-slate-700">
                    <CheckIcon width={18} height={18} className="mt-0.5 shrink-0 text-brand-700" /> {perk}
                  </li>
                ))}
              </ul>
              <AskButton message={p.ask} className={`mt-7 w-full ${p.featured ? btnPrimary : btnSecondary}`}>
                {p.cta}
              </AskButton>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  const reviews = [
    ["Jenna R.", "Ashford", "Our furnace quit on a Sunday night. The chat told us exactly what to check, then booked a tech for 8am. Fixed by 9."],
    ["Tom K.", "North Ridge", "Got a flat price before any work started and it matched the invoice to the dollar. Rare these days."],
    ["Priya S.", "Cedar Valley", "Asked the website assistant about heat pump rebates at midnight and had a quote with every rebate listed two days later."],
    ["Luis M.", "Millbrook", "Technician texted his photo before arriving, wore shoe covers and explained everything. Joined the Comfort Club."],
    ["Allison W.", "Lake Corran", "AC was leaking through the ceiling. They cleared the drain line the same afternoon and showed me how to prevent it."],
    ["Greg H.", "Pine Hollow", "Second opinion saved us from replacing a 9-year-old system. Honest company, will use them for everything."],
  ];
  return (
    <section id="reviews" className="scroll-mt-20 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
      <div className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
        <div className="max-w-2xl">
          <Eyebrow>Reviews</Eyebrow>
          <h2 className="mt-3 font-display text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
            {business.rating} stars from {business.reviewCount} neighbors
          </h2>
        </div>
        <p className="text-[12.5px] text-slate-500">Sample reviews written for this demo.</p>
      </div>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map(([name, town, text]) => (
          <figure key={name} className="flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-6">
            <Stars size={15} />
            <blockquote className="mt-4 flex-1 text-[15.5px] leading-relaxed text-slate-700">&ldquo;{text}&rdquo;</blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-brand-50 text-[13px] font-semibold text-brand-800">
                {name[0]}
              </span>
              <span className="text-[14px]">
                <span className="font-semibold text-slate-900">{name}</span>
                <span className="text-slate-500"> · {town}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Faq() {
  const ids = ["diagnostic-fee", "emergency", "service-area", "financing", "warranty", "repair-or-replace"];
  const items = ids.map((id) => faq.find((f) => f.id === id)!);
  return (
    <section id="faq" className="border-t border-slate-200">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.5fr] lg:py-28">
        <div className="min-w-0">
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-3 font-display text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
            Questions, answered
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
            These come from the same knowledge base the assistant uses, so the website and the chat never disagree.
          </p>
          <AskButton className={`mt-7 ${btnSecondary}`}>
            <ChatIcon width={18} height={18} /> Ask something else
          </AskButton>
        </div>
        <div className="min-w-0 divide-y divide-slate-200 border-y border-slate-200">
          {items.map((f) => (
            <details key={f.id} className="group py-5">
              <summary className="flex cursor-pointer items-start justify-between gap-4 text-[16.5px] font-semibold text-slate-900">
                <span className="min-w-0">{f.question}</span>
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-slate-300 text-slate-500 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 pr-8 text-[15.5px] leading-relaxed text-slate-600">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="px-4 pb-20 sm:px-6">
      <div className="mx-auto grid max-w-7xl overflow-hidden rounded-[32px] border border-slate-200 bg-brand-50 md:grid-cols-2">
        <div className="min-w-0 p-8 sm:p-12">
          <h2 className="font-display text-[32px] font-semibold leading-tight tracking-tight sm:text-[40px]">
            Comfortable again by tonight
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-slate-600">
            Book a tune-up or repair in under a minute. We&apos;ll confirm your arrival window within 15 minutes.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AskButton message="I'd like to book a $89 tune-up" className={btnPrimary}>
              Book a $89 tune-up
            </AskButton>
            <a href={business.phoneHref} className={btnSecondary}>
              <PhoneIcon width={17} height={17} /> {business.phone}
            </a>
          </div>
        </div>
        <div className="relative min-h-[260px]">
          <Image
            src="/images/family-kitchen.webp"
            alt="Couple cooking together in a bright, comfortable kitchen"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

function BuiltBy() {
  return (
    <section className="bg-slate-900 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:py-24">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-brand-300">About this demo</p>
          <h2 className="mt-3 font-display text-[32px] font-semibold leading-tight tracking-tight sm:text-[42px]">
            Want an assistant like this on your website?
          </h2>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-slate-300">
            I&apos;m Kenneth Sabangan, founder of ScaleSolving LLC, an AI automation agency. I&apos;ve been coding since 2020
            and build chatbots for websites and WhatsApp that answer from a business&apos;s own FAQs, policies and price
            sheets, book appointments into its calendar, capture leads into its CRM and hand off to the team with context.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="mailto:hello@scalesolving.com?subject=AI%20support%20chatbot"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Email hello@scalesolving.com
            </a>
            <a
              href={REPO}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[15px] font-semibold text-white transition hover:bg-white/10"
            >
              View the source code <ArrowRightIcon width={16} height={16} />
            </a>
          </div>
        </div>
        <ul className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {[
            ["6+ years", "shipping web apps and automations"],
            ["Your data", "answers only from your own content"],
            ["Zero lock-in", "Next.js + Vercel AI SDK, any model provider"],
          ].map(([a, b]) => (
            <li key={a} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
              <p className="font-display text-[22px] font-semibold">{a}</p>
              <p className="text-[14.5px] text-slate-300">{b}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white pb-28 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="min-w-0">
          <p className="font-display text-[19px] font-semibold">Halden Heating &amp; Air</p>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{business.tagline}.</p>
          <p className="mt-2 text-[13px] text-slate-500">{business.license}</p>
        </div>
        <div className="min-w-0 text-[14px] leading-relaxed text-slate-600">
          <p className="font-semibold text-slate-900">Visit or call</p>
          <p className="mt-2">{business.address}</p>
          <p>{business.phone}</p>
        </div>
        <div className="min-w-0 text-[14px] leading-relaxed text-slate-600">
          <p className="font-semibold text-slate-900">Hours</p>
          <p className="mt-2">Mon–Fri 7am–7pm</p>
          <p>Sat 8am–4pm · 24/7 emergency line</p>
        </div>
      </div>
      <div className="border-t border-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-[13px] text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>Fictional business for demo purposes. Photos from Unsplash.</p>
          <p>
            Built by{" "}
            <a href={GITHUB_PROFILE} className="font-semibold text-slate-800 underline-offset-2 hover:underline">
              Kenneth Sabangan
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <ChatProvider>
      <Header />
      <main>
        <Hero />
        <TrustStrip />
        <Services />
        <AssistantDemo />
        <HowItWorks />
        <Pricing />
        <Reviews />
        <Faq />
        <ClosingCta />
        <BuiltBy />
      </main>
      <Footer />
      <ChatWidget />
      <MobileBar />
    </ChatProvider>
  );
}
