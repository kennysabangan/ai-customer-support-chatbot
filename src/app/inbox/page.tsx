import type { Metadata } from "next";
import { Inbox } from "@/components/inbox/Inbox";

export const metadata: Metadata = { title: "Team Inbox" };

export default function Page() {
  return <Inbox />;
}
