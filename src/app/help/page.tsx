import type { Metadata } from "next";
import { HelpCenter } from "@/components/help/HelpCenter";

export const metadata: Metadata = { title: "Help Center" };

export default function Page() {
  return <HelpCenter />;
}
