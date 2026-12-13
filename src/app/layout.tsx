import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://kenneth-ai-chatbot.vercel.app"),
  title: "AI Customer Support Chatbot Demo · Halden Heating & Air (fictional)",
  description:
    "A live demo of an AI support chatbot for a local business: answers from the company's own knowledge base, streams replies, captures leads and hands off to a human. Built by Kenneth Sabangan.",
  openGraph: {
    title: "AI Customer Support Chatbot Demo",
    description: "Knowledge-base answers, streaming replies, lead capture and human handoff for a local service business.",
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${fraunces.variable} antialiased`}>
      <body className="min-h-screen bg-white font-sans text-slate-900">{children}</body>
    </html>
  );
}
