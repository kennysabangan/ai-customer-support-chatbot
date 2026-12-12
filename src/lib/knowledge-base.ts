/**
 * Halden Heating & Air is a fictional company created for this demo.
 * Every name, phone number, address, price and policy below is sample data.
 *
 * In a real deployment this file is replaced by the client's own content:
 * help-center articles, price sheets, policy PDFs, past support emails, etc.
 */

export const business = {
  name: "Halden Heating & Air",
  shortName: "Halden",
  tagline: "Heating, cooling & indoor air for Cedar Valley homes",
  phone: "(555) 014-2290",
  phoneHref: "tel:+15550142290",
  email: "service@halden-demo.com",
  address: "418 Millbrook Ave, Cedar Valley",
  hours: "Mon–Fri 7am–7pm · Sat 8am–4pm · 24/7 emergency line",
  license: "Lic. #HV-204817 (sample)",
  rating: 4.9,
  reviewCount: 612,
  serviceArea: ["Cedar Valley", "Ashford", "North Ridge", "Millbrook", "Lake Corran", "Pine Hollow"],
};

export type FaqCategory =
  | "Booking & pricing"
  | "Repairs"
  | "Installs & upgrades"
  | "Maintenance"
  | "Safety"
  | "Company";

export interface FaqEntry {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  /** Extra phrasings and terms customers actually use. Improves retrieval. */
  keywords: string[];
  /** When this topic usually means "I want to book", offer the lead form. */
  leadIntent?: boolean;
  /** When this topic should go straight to a human. */
  handoff?: boolean;
}

export const faq: FaqEntry[] = [
  {
    id: "hours",
    category: "Company",
    question: "What are your hours?",
    answer:
      "Our office is open Monday–Friday 7am–7pm and Saturday 8am–4pm. For no-heat, no-cool or leak emergencies, our on-call technicians answer 24/7 at (555) 014-2290.",
    keywords: ["open", "close", "closing", "weekend", "saturday", "sunday", "today", "time", "schedule"],
  },
  {
    id: "service-area",
    category: "Company",
    question: "Which areas do you serve?",
    answer:
      "We serve Cedar Valley, Ashford, North Ridge, Millbrook, Lake Corran and Pine Hollow. If you're just outside those areas, send us your ZIP code and we'll confirm. There's no trip charge inside our service area.",
    keywords: ["area", "location", "zip", "city", "town", "come to", "near me", "travel", "trip charge", "distance"],
  },
  {
    id: "emergency",
    category: "Booking & pricing",
    question: "Do you offer emergency or same-day service?",
    answer:
      "Yes. Most calls booked before noon are seen the same day, and our on-call techs handle no-heat and no-cool emergencies 24/7. After-hours visits have a flat $129 dispatch fee (instead of $79), which is waived if you're a Comfort Club member.",
    keywords: ["emergency", "urgent", "same day", "tonight", "asap", "after hours", "24/7", "weekend", "right now", "quickly"],
    leadIntent: true,
  },
  {
    id: "diagnostic-fee",
    category: "Booking & pricing",
    question: "How much is a service call?",
    answer:
      "A standard diagnostic visit is $79. The technician finds the problem and gives you a flat, upfront price before any work starts. If you approve the repair, the $79 is credited toward it.",
    keywords: ["cost", "price", "fee", "charge", "how much", "service call", "diagnostic", "visit", "estimate", "quote"],
    leadIntent: true,
  },
  {
    id: "tune-up",
    category: "Maintenance",
    question: "How much is a tune-up?",
    answer:
      "A 21-point furnace or AC tune-up is $89 per system (new-customer price). It includes cleaning, a safety check, refrigerant or gas-pressure check, and a written report. Book in spring for AC and in fall for heating.",
    keywords: ["tune up", "tuneup", "maintenance", "check up", "inspection", "service", "clean", "yearly", "annual", "89"],
    leadIntent: true,
  },
  {
    id: "comfort-club",
    category: "Maintenance",
    question: "What is the Comfort Club maintenance plan?",
    answer:
      "Comfort Club is $16/month. It covers two tune-ups a year (heating and cooling), priority scheduling, no after-hours dispatch fee, and 15% off repairs. You can cancel anytime.",
    keywords: ["membership", "plan", "club", "subscription", "monthly", "member", "discount", "priority", "agreement"],
    leadIntent: true,
  },
  {
    id: "ac-not-cooling",
    category: "Repairs",
    question: "My AC is running but not cooling. What should I check?",
    answer:
      "First, check three things: 1) the thermostat is on COOL and set below room temperature, 2) the air filter isn't clogged, and 3) the outdoor unit is running and its breaker hasn't tripped. If it's still blowing warm air, turn the system off to protect the compressor and book a diagnostic. It's often a capacitor or low refrigerant.",
    keywords: ["air conditioner", "warm air", "not cold", "hot", "broken", "stopped working", "blowing warm", "won't cool", "compressor", "capacitor", "refrigerant", "freon"],
    leadIntent: true,
  },
  {
    id: "furnace-not-heating",
    category: "Repairs",
    question: "My furnace isn't heating. What can I try first?",
    answer:
      "Check that the thermostat is on HEAT with fresh batteries, the filter is clean, the furnace power switch (it looks like a light switch) is ON, and the gas valve is open. If the furnace still won't light or keeps shutting off, book a visit. Most no-heat calls are a dirty flame sensor or ignitor and are fixed in one trip.",
    keywords: ["heater", "heat", "no heat", "cold", "won't turn on", "not working", "pilot", "ignitor", "flame sensor", "boiler", "blowing cold"],
    leadIntent: true,
  },
  {
    id: "water-leak",
    category: "Repairs",
    question: "Why is water leaking from my AC or furnace?",
    answer:
      "Water around the indoor unit is usually a clogged condensate drain line or a frozen coil that's melting. Turn the system off, clean up the water, and check the drain pan. If it keeps leaking, book a visit so it doesn't damage your ceiling or floor.",
    keywords: ["leak", "leaking", "water", "puddle", "drip", "dripping", "condensate", "drain", "wet"],
    leadIntent: true,
  },
  {
    id: "frozen-coil",
    category: "Repairs",
    question: "There's ice on my AC lines. Is that bad?",
    answer:
      "Yes, ice means the coil is freezing, usually from low airflow (dirty filter, closed vents) or low refrigerant. Turn the AC off and set the fan to ON for a few hours to thaw it, replace the filter, then try again. If it ices up again, you'll need a technician.",
    keywords: ["ice", "iced", "frozen", "freezing", "frost", "coil", "lines", "evaporator"],
    leadIntent: true,
  },
  {
    id: "noisy",
    category: "Repairs",
    question: "My system is making a strange noise.",
    answer:
      "Squealing usually points to a motor or belt, banging or booming to delayed ignition, and rattling to a loose panel or debris in the outdoor unit. Grinding or loud banging should be checked soon. Turn the system off and book a diagnostic.",
    keywords: ["noise", "noisy", "loud", "bang", "banging", "rattle", "squeal", "grinding", "humming", "buzzing", "clicking", "sound"],
    leadIntent: true,
  },
  {
    id: "thermostat-blank",
    category: "Repairs",
    question: "My thermostat screen is blank.",
    answer:
      "Replace the batteries first (most thermostats take AA or AAA). If it's hard-wired, check the breaker and the furnace power switch, and make sure the furnace door is fully closed, since a safety switch cuts power when it isn't. Still blank? We can diagnose it or install a new smart thermostat.",
    keywords: ["thermostat", "blank", "screen", "display", "nest", "ecobee", "smart thermostat", "batteries", "not responding"],
    leadIntent: true,
  },
  {
    id: "gas-smell",
    category: "Safety",
    question: "I smell gas. What should I do?",
    answer:
      "Leave the house right away. Don't flip switches, use your phone indoors, or light anything. Once you're outside, call your gas utility's emergency line or 911. After the utility clears the home, call us 24/7 at (555) 014-2290 and we'll inspect your appliances.",
    keywords: ["gas", "smell", "rotten egg", "sulfur", "leak", "odor", "fumes"],
    handoff: true,
  },
  {
    id: "carbon-monoxide",
    category: "Safety",
    question: "My carbon monoxide alarm went off.",
    answer:
      "Get everyone, including pets, outside into fresh air and call 911 if anyone feels dizzy, nauseous or has a headache. Don't go back in until the fire department says it's safe. Then call us 24/7 at (555) 014-2290 so a technician can check your furnace and water heater for a cracked heat exchanger or venting problem.",
    keywords: ["carbon monoxide", "co", "alarm", "detector", "beeping", "dizzy", "headache"],
    handoff: true,
  },
  {
    id: "replacement-cost",
    category: "Installs & upgrades",
    question: "How much does a new AC or furnace cost?",
    answer:
      "Typical installed ranges: a high-efficiency furnace is $4,800–$7,500, a central AC is $5,500–$9,000, and a heat pump system is $8,500–$14,000, depending on size and your ductwork. We give a free in-home estimate with three options and a fixed price, never a range on the final quote.",
    keywords: ["replace", "replacement", "new system", "install", "installation", "new furnace", "new ac", "new air conditioner", "upgrade", "how much", "cost", "price"],
    leadIntent: true,
  },
  {
    id: "repair-or-replace",
    category: "Installs & upgrades",
    question: "Should I repair or replace my system?",
    answer:
      "A good rule of thumb: if the system is over 12–15 years old and the repair is more than about a third of the cost of a new one, replacing usually makes more sense. Our techs will show you both options in writing. We also offer free second opinions on replacement quotes from other companies.",
    keywords: ["repair or replace", "old", "worth fixing", "age", "years old", "second opinion", "should i"],
    leadIntent: true,
  },
  {
    id: "heat-pumps",
    category: "Installs & upgrades",
    question: "Do you install heat pumps, and are there rebates?",
    answer:
      "Yes, we install cold-climate heat pumps that heat efficiently down to -5°F. Many homeowners qualify for a federal tax credit and local utility rebates on qualifying systems. We'll list every rebate you're eligible for on your estimate and handle the paperwork.",
    keywords: ["heat pump", "rebate", "tax credit", "incentive", "efficient", "electric", "energy savings", "hybrid"],
    leadIntent: true,
  },
  {
    id: "mini-split",
    category: "Installs & upgrades",
    question: "Do you install ductless mini-splits?",
    answer:
      "Yes. Ductless mini-splits are great for additions, garages, finished basements and older homes without ducts. Most single-room installs are done in one day.",
    keywords: ["ductless", "mini split", "minisplit", "garage", "addition", "basement", "no ducts", "wall unit", "room"],
    leadIntent: true,
  },
  {
    id: "install-time",
    category: "Installs & upgrades",
    question: "How long does an installation take?",
    answer:
      "Most furnace or AC replacements take one day, and a full heat pump system takes one to two days. We protect your floors, haul away the old equipment, and walk you through the new thermostat before we leave.",
    keywords: ["how long", "install time", "days", "duration", "take", "timeline"],
  },
  {
    id: "financing",
    category: "Booking & pricing",
    question: "Do you offer financing?",
    answer:
      "Yes. Approved customers can choose 0% APR for 18 months or low monthly payments over 5–10 years on new systems. Applying takes about two minutes and doesn't affect your credit score to check your options.",
    keywords: ["finance", "financing", "payment plan", "monthly payments", "credit", "apr", "afford", "loan", "pay over time"],
    leadIntent: true,
  },
  {
    id: "payment",
    category: "Booking & pricing",
    question: "What payment methods do you accept?",
    answer:
      "We accept all major credit cards, debit, ACH bank transfer and checks. Payment is due when the work is complete, and you'll get an itemized invoice by email.",
    keywords: ["pay", "payment", "card", "credit card", "check", "cash", "invoice", "bill"],
  },
  {
    id: "warranty",
    category: "Company",
    question: "What warranty do you offer?",
    answer:
      "Repairs come with a 1-year parts and labor guarantee. New installations include a 10-year parts and 10-year labor warranty when registered, plus our 100% satisfaction guarantee for the first year.",
    keywords: ["warranty", "guarantee", "covered", "coverage", "parts", "labor", "satisfaction"],
  },
  {
    id: "licensed",
    category: "Company",
    question: "Are your technicians licensed and insured?",
    answer:
      "Yes. Halden is fully licensed and insured, and every technician is background-checked, drug-tested and NATE-certified. They arrive in a marked van and you'll get their photo by text before they arrive.",
    keywords: ["licensed", "insured", "certified", "background check", "trust", "safe", "qualified", "nate", "technician", "who"],
  },
  {
    id: "brands",
    category: "Repairs",
    question: "What brands do you service?",
    answer:
      "We repair and maintain all major brands, including Carrier, Trane, Lennox, Goodman, Rheem, Daikin, Mitsubishi and more. For new installs we're a factory-authorized dealer for several of them.",
    keywords: ["brand", "brands", "carrier", "trane", "lennox", "goodman", "rheem", "daikin", "mitsubishi", "york", "make", "model"],
  },
  {
    id: "filters",
    category: "Maintenance",
    question: "How often should I change my air filter?",
    answer:
      "Every 1–3 months for standard 1-inch filters, and every 6–12 months for thicker 4–5 inch media filters. Change them more often if you have pets, allergies or recent construction dust.",
    keywords: ["filter", "filters", "change", "replace filter", "air filter", "merv", "dust", "how often"],
  },
  {
    id: "air-quality",
    category: "Installs & upgrades",
    question: "Can you help with allergies, dust or dry air?",
    answer:
      "Yes. We install whole-home air purifiers, media filters, humidifiers and dehumidifiers, and we can test your home's air quality during any visit at no extra charge.",
    keywords: ["allergies", "allergy", "dust", "dry air", "humidity", "humidifier", "dehumidifier", "purifier", "air quality", "indoor air", "mold", "smell"],
    leadIntent: true,
  },
  {
    id: "duct-cleaning",
    category: "Maintenance",
    question: "Do you do duct cleaning?",
    answer:
      "We offer duct inspection and sealing, which usually saves more energy than cleaning alone. If the inspection shows heavy debris, mold or pests, we'll recommend and quote a full cleaning.",
    keywords: ["duct", "ducts", "ductwork", "vent", "vents", "cleaning", "sealing", "airflow", "weak airflow"],
    leadIntent: true,
  },
  {
    id: "reschedule",
    category: "Booking & pricing",
    question: "How do I reschedule or cancel an appointment?",
    answer:
      "Reply to your confirmation text or call (555) 014-2290. There's no fee to reschedule or cancel up to 2 hours before your arrival window.",
    keywords: ["reschedule", "cancel", "change appointment", "move appointment", "different time", "appointment"],
  },
  {
    id: "visit-expect",
    category: "Booking & pricing",
    question: "What happens during a service visit?",
    answer:
      "You'll get a 2-hour arrival window, then a text with your technician's photo when they're on the way. They'll diagnose the problem, explain it in plain English, and give you a flat price before starting. Most repairs are finished the same visit because our vans carry common parts.",
    keywords: ["what to expect", "visit", "appointment", "arrival window", "how does it work", "process", "first time"],
  },
  {
    id: "booking",
    category: "Booking & pricing",
    question: "How do I book an appointment?",
    answer:
      "You can book right here in the chat: just leave your name, email and what you need, and our dispatcher will confirm a time within 15 minutes during business hours. You can also call (555) 014-2290.",
    keywords: ["book", "booking", "schedule", "appointment", "come out", "send someone", "technician", "visit", "set up", "reserve", "quote", "estimate"],
    leadIntent: true,
  },
];

/** Shown as quick-reply chips before the first message. */
export const starterQuestions = [
  "My AC is blowing warm air",
  "How much is a service call?",
  "Do you offer financing?",
  "Book a $89 tune-up",
];
