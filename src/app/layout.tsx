import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"], display: "swap" });
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"], display: "swap", preload: false });

const title = "AI Customer Support Chatbot · Live demo by Kenneth Sabangan";
const description =
  "Try an AI support assistant that answers from a knowledge base, cites its sources, proposes actions for approval and hands off to a person with a full summary. Built by Kenneth Sabangan.";

export const metadata: Metadata = {
  metadataBase: new URL("https://kenneth-ai-chatbot.vercel.app"),
  title,
  description,
  authors: [{ name: "Kenneth Sabangan" }],
  openGraph: { title, description, images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#faf9f6",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrument.variable} ${code.variable} antialiased`}>
      <body className="bg-canvas font-sans text-ink">{children}</body>
    </html>
  );
}
