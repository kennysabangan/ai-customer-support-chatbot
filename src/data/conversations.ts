import type { Conversation } from "@/lib/types";

/** The Inbox before anyone has used the Messenger. */
export const seedConversations: Conversation[] = [
  {
    id: "marcus-open", customerId: "marcus", title: "Armchair arrived with a scratch",
    started: "Today, 9:31 AM", time: "4m", status: "open", assignee: "maya", handedOff: true, unreadByTeam: true,
    messages: [
      { id: "a1", from: "customer", text: "Hi, my armchair arrived today but one of the legs has a deep scratch on it.", time: "9:31 AM" },
      { id: "a2", from: "ai", text: "I'm sorry about that, Marcus. That's not how your armchair should arrive. I can send a new leg or arrange a full replacement. Which would you prefer?", time: "9:31 AM" },
      { id: "a3", from: "customer", text: "A new leg is fine, but can someone tell me if it's hard to swap? I don't have many tools.", time: "9:33 AM" },
      { id: "a4", from: "ai", text: "Good question. I'll bring in Maya from our team, who can walk you through it.", time: "9:33 AM" },
      { id: "a5", from: "note", text: "Marcus received order #4817 with a scratched leg and is happy with a replacement leg. Wants to know how hard it is to fit at home.", time: "9:33 AM" },
      { id: "a6", from: "customer", text: "Great, thank you. I'm around all morning.", time: "9:35 AM" },
    ],
  },
  {
    id: "adrian-open", customerId: "adrian", title: "Changing a lamp order for our clinic",
    started: "Today, 9:12 AM", time: "18m", status: "open", assignee: "maya", handedOff: true, mentionsMe: true, unreadByTeam: true,
    messages: [
      { id: "b1", from: "customer", text: "We ordered 4 floor lamps for our clinic waiting room. Could we make it 6 and still get them together?", time: "9:12 AM" },
      { id: "b2", from: "ai", text: "Happy to help, Adrian. Order #4829 is still being packed, so there's time to change it. I'll ask our team to confirm we have two more ready to go.", time: "9:12 AM" },
      { id: "b3", from: "note", text: "Adrian wants 6 lamps instead of 4 on order #4829, delivered together.", time: "9:12 AM" },
      { id: "b4", from: "note", author: "rosa", text: "@Maya we have 9 in stock, so this is fine. Can you confirm with Adrian?", time: "9:18 AM" },
      { id: "b5", from: "customer", text: "Perfect. We open on Monday, so earlier is better if you can.", time: "9:21 AM" },
    ],
  },
  {
    id: "nina-open", customerId: "nina", title: "Gift note on my order",
    started: "Today, 8:54 AM", time: "41m", status: "open", assignee: null, handedOff: true,
    messages: [
      { id: "c1", from: "customer", text: "Is it too late to add a gift note? It's a birthday present for my sister.", time: "8:54 AM" },
      { id: "c2", from: "ai", text: "What a lovely gift. Order #4833 has already left us, so I can't add a note to the box. I'll ask our team if we can email your sister a card instead.", time: "8:54 AM" },
      { id: "c3", from: "customer", text: "Oh, that would be great. Please talk to a person about it!", time: "8:56 AM" },
      { id: "c4", from: "note", text: "Nina would like a birthday card emailed to a sister. Order #4833 is already on its way.", time: "8:56 AM" },
    ],
  },
  {
    id: "leo-open", customerId: "leo", title: "Lamp for a reading corner",
    started: "Yesterday, 4:20 PM", time: "1d", status: "open", assignee: "claire", handedOff: true,
    messages: [
      { id: "d1", from: "customer", text: "Do you think the Arc lamp is bright enough for reading? It's for a dark corner.", time: "4:20 PM" },
      { id: "d2", from: "ai", text: "It can be. The Arc lamp takes a bulb up to 60 watts, which suits reading. Would you like to ask one of our team what they use at home?", time: "4:20 PM" },
      { id: "d3", from: "customer", text: "Yes please.", time: "4:22 PM" },
      { id: "d4", from: "agent", author: "claire", text: "Hi Leo, Claire here. I have this lamp next to my sofa with a warm white bulb and I read by it every night. I'd place it just behind your shoulder.", time: "4:31 PM" },
    ],
  },
  {
    id: "marcus-done", customerId: "marcus", title: "Which cards do you take?",
    started: "Yesterday, 2:05 PM", time: "1d", status: "resolved", resolvedBy: "ai", assignee: null, handedOff: false,
    messages: [
      { id: "e1", from: "customer", text: "Which cards do you take?", time: "2:05 PM" },
      { id: "e2", from: "ai", text: "We take Visa, Mastercard, American Express, Apple Pay, Google Pay and PayPal. You can also use a Halden gift card.", time: "2:05 PM" },
      { id: "e3", from: "customer", text: "Perfect, thanks!", time: "2:06 PM" },
      { id: "e4", from: "ai", text: "You're welcome, Marcus. Have a lovely day.", time: "2:06 PM" },
    ],
  },
  {
    id: "leo-done", customerId: "leo", title: "Where is my armchair?",
    started: "Yesterday, 11:48 AM", time: "1d", status: "resolved", resolvedBy: "ai", assignee: null, handedOff: false,
    messages: [
      { id: "f1", from: "customer", text: "Has my armchair been delivered? I'm away this week.", time: "11:48 AM" },
      { id: "f2", from: "ai", text: "Yes, order #4771 was delivered yesterday and signed for by your building's front desk.", time: "11:48 AM" },
      { id: "f3", from: "customer", text: "That's a relief. Thank you!", time: "11:50 AM" },
    ],
  },
  {
    id: "nina-done", customerId: "nina", title: "Do you deliver on weekends?",
    started: "Sunday, 6:15 PM", time: "2d", status: "resolved", resolvedBy: "ai", assignee: null, handedOff: false,
    messages: [
      { id: "g1", from: "customer", text: "Do you deliver on weekends?", time: "6:15 PM" },
      { id: "g2", from: "ai", text: "We do. Saturday delivery is available in most cities at no extra cost. You'll see the option at checkout.", time: "6:15 PM" },
      { id: "g3", from: "customer", text: "Great, ordering now.", time: "6:17 PM" },
    ],
  },
  {
    id: "adrian-done", customerId: "adrian", title: "Copy of a receipt",
    started: "Saturday, 10:02 AM", time: "3d", status: "resolved", resolvedBy: "team", assignee: "daniel", handedOff: true,
    messages: [
      { id: "h1", from: "customer", text: "Could I get a receipt with our clinic's name on it for order #4655?", time: "10:02 AM" },
      { id: "h2", from: "ai", text: "I'll ask Daniel to prepare that for you, Adrian.", time: "10:02 AM" },
      { id: "h3", from: "agent", author: "daniel", text: "Hi Adrian, I've just emailed it to you. Let me know if you need anything changed.", time: "10:20 AM" },
      { id: "h4", from: "customer", text: "Got it, thanks Daniel.", time: "10:41 AM" },
    ],
  },
  {
    id: "emma-done", customerId: "emma", visitor: true, title: "Do the cups go in the dishwasher?",
    started: "Last week", time: "1w", status: "resolved", resolvedBy: "ai", assignee: null, handedOff: false,
    messages: [
      { id: "i1", from: "customer", text: "Do the stoneware cups go in the dishwasher?", time: "7:40 PM" },
      { id: "i2", from: "ai", text: "They do, Emma. They're safe in the dishwasher and the microwave.", time: "7:40 PM" },
      { id: "i3", from: "customer", text: "Thanks!", time: "7:41 PM" },
      { id: "i4", from: "ai", text: "You're welcome. Enjoy your cups!", time: "7:41 PM" },
    ],
  },
];
