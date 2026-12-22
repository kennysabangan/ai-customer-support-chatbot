export type CardStatus = "open" | "done" | "dismissed";

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
}

export type Card =
  | { kind: "refund"; status: CardStatus }
  | { kind: "order"; status: CardStatus }
  | { kind: "address"; status: CardStatus; address: Address }
  | { kind: "return"; status: CardStatus; reason?: string };

export interface Message {
  id: string;
  /** "note" is only visible to the team. "event" is a small centered line. */
  from: "customer" | "ai" | "agent" | "note" | "event";
  text?: string;
  time: string;
  /** Teammate id, for "agent" messages and notes written by a person. */
  author?: string;
  card?: Card;
  image?: string;
  chips?: string[];
  /** The assistant asked "Would you like to talk to a person?", so "yes" means a handoff. */
  offersPerson?: boolean;
}

export interface Conversation {
  id: string;
  customerId: string;
  /** Belongs to the person using the Messenger on the store website. */
  visitor?: boolean;
  title: string;
  started: string;
  time: string;
  status: "open" | "resolved";
  resolvedBy?: "ai" | "team";
  assignee: string | null;
  /** The customer asked for a person, so the assistant has stepped back. */
  handedOff: boolean;
  mentionsMe?: boolean;
  unreadByTeam?: boolean;
  unreadByCustomer?: boolean;
  typing?: boolean;
  messages: Message[];
}
