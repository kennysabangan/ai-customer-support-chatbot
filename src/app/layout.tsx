import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { Messenger } from "@/components/messenger/Messenger";
import { Header } from "@/components/shell/Header";
import { Motion } from "@/components/shell/Motion";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

const title = "AI customer support chatbot | Live demo by Kenneth Sabangan";
const description =
  "A friendly support chat that answers customers instantly, handles refunds, deliveries and returns in one tap, and passes the conversation to your team when a person is needed.";

export const metadata: Metadata = {
  metadataBase: new URL("https://kenneth-ai-chatbot.vercel.app"),
  title: { default: title, template: "%s | Halden Support" },
  description,
  authors: [{ name: "Kenneth Sabangan" }],
  openGraph: { title, description, images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="font-sans text-ink">
        <Motion>
          {/* The current page is only unknown ahead of time for addresses that don't exist. */}
          <Suspense fallback={<div className="h-(--bar) border-b border-line" />}>
            <Header />
          </Suspense>
          {children}
          <Suspense fallback={null}>
            <Messenger />
          </Suspense>
        </Motion>
      </body>
    </html>
  );
}
