"use client";

import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/shell/Footer";
import { STARTERS } from "@/lib/assistant";
import { closeMessenger, openMessenger, sendFromCustomer } from "@/lib/store";

const PRODUCTS = [
  { name: "Arc floor lamp", price: "$129", photo: "/photos/product-lamp.jpg", alt: "Grey metal floor lamp with a wide shade" },
  { name: "Stoneware cup set", price: "$49", photo: "/photos/product-mugs.jpg", alt: "Speckled stoneware cups on a shelf" },
  { name: "Fig & cedar candle", price: "$32", photo: "/photos/product-candle.jpg", alt: "Lit candle in a glass jar" },
  { name: "Marigold armchair", price: "$420", photo: "/photos/product-chair.jpg", alt: "Yellow armchair beside a floor lamp" },
];

export function StoreFront() {
  return (
    <main className="view">
      <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
        <div className="flex h-16 items-center gap-6 md:gap-10">
          <span className="text-xl font-bold tracking-[-0.03em]">halden</span>
          <nav aria-label="Store" className="flex gap-5 text-sm font-medium text-body max-md:-mx-2.5 max-md:gap-0 md:gap-7">
            <a href="#shop" className="flex items-center hover:text-ink max-md:min-h-11 max-md:px-2.5">Shop</a>
            <a href="#orders" className="flex items-center hover:text-ink max-md:min-h-11 max-md:px-2.5">Orders</a>
            <Link href="/help" onClick={closeMessenger} className="flex items-center hover:text-ink max-md:min-h-11 max-md:px-2.5">Help</Link>
          </nav>
        </div>
      </div>

      <section className="mx-auto max-w-[1360px] px-5 lg:px-8">
        <div className="relative h-[300px] overflow-hidden rounded-2xl bg-soft sm:h-[380px] lg:h-[400px]">
          <Image
            src="/photos/store-hero.jpg"
            alt="Living room with a round mirror, wooden sideboard, woven rug and house plants"
            fill
            preload
            sizes="(min-width: 1360px) 1296px, 100vw"
            className="object-cover object-[50%_60%]"
          />
        </div>
        <div className="max-w-[760px] pt-6 pb-12 md:pt-8">
          <h1 className="text-[32px] leading-[1.1] font-semibold tracking-[-0.03em] md:text-[40px]">Good things for the rooms you live in</h1>
          <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-body">
            Lamps, ceramics and furniture made to last. Free delivery over $50 and 30 days to change your mind.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#shop" className="flex h-11 items-center rounded-lg bg-ink px-5 text-sm font-semibold text-white transition-opacity hover:opacity-85">
              Shop new arrivals
            </a>
            <button type="button" onClick={() => openMessenger({ name: "home" })} className="h-11 rounded-lg border border-control bg-white px-5 text-sm font-semibold transition-colors hover:bg-soft">
              Chat with us
            </button>
          </div>
        </div>
      </section>

      <section id="shop" className="mx-auto max-w-[1360px] px-5 pb-14 lg:px-8">
        <h2 className="text-xl font-semibold tracking-[-0.02em]">New arrivals</h2>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4 lg:gap-x-5">
          {PRODUCTS.map((p) => (
            <li key={p.name}>
              <div className="relative aspect-square overflow-hidden rounded-xl bg-soft">
                <Image src={p.photo} alt={p.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
              </div>
              <p className="mt-3 text-sm font-medium">{p.name}</p>
              <p className="text-sm text-muted">{p.price}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="orders" className="bg-soft">
        <div className="mx-auto max-w-[1360px] px-5 py-14 lg:px-8">
          <div className="max-w-[760px]">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">Need help with an order?</h2>
            <p className="mt-2 text-[15px] text-body">Pick a question and we&apos;ll answer right away.</p>
            <ul className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
              {STARTERS.map((q) => (
                <li key={q}>
                  <button
                    type="button"
                    onClick={() => sendFromCustomer(null, q)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-[15px] font-medium transition-colors hover:bg-soft focus-visible:-outline-offset-2"
                  >
                    {q}
                    <ChevronRight size={18} className="shrink-0 text-blue" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1360px] items-center gap-8 px-5 py-14 md:grid-cols-2 lg:px-8">
        <div className="relative aspect-[14/9] overflow-hidden rounded-2xl bg-soft">
          <Image src="/photos/store-team.jpg" alt="Three members of the Halden team talking at a desk" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="max-w-[44ch]">
          <h2 className="text-xl font-semibold tracking-[-0.02em]">Real people, when you need them</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-body">
            Our assistant answers most questions in seconds. If you&apos;d rather talk to one of us, just say so. We&apos;ll pick up right where you left off.
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
