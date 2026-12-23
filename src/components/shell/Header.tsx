"use client";

import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ME, teammate } from "@/data/people";
import { closeMessenger, useStore, waitingCount } from "@/lib/store";
import { Avatar, LogoMark } from "./Avatar";

const LINKS = [
  { href: "/help", label: "Help Center" },
  { href: "/reports", label: "Reports" },
];

function ViewSwitch({ path, id, className = "" }: { path: string; id: string; className?: string }) {
  const waiting = useStore(waitingCount);
  const views = [
    { href: "/", label: "Customer Chat" },
    { href: "/inbox", label: "Team Inbox" },
  ];
  return (
    <nav aria-label="Switch view" className={`flex rounded-[10px] bg-fill p-0.5 md:p-1 ${className}`}>
      {views.map(({ href, label }) => {
        const active = path === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex h-11 flex-1 md:h-8 items-center justify-center rounded-lg px-4 text-sm font-medium whitespace-nowrap transition-colors ${active ? "text-ink" : "text-body hover:text-ink"}`}
          >
            {active && (
              <motion.span
                layoutId={id}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
              />
            )}
            <span className="relative flex items-center gap-2">
              {label}
              {href === "/inbox" && waiting > 0 && (
                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-blue px-1 text-xs font-semibold text-white tabular-nums">
                  {waiting}
                  <span className="sr-only"> waiting</span>
                </span>
              )}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Header() {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const leave = () => {
    setMenu(false);
    closeMessenger();
  };

  return (
    <header onKeyDown={(e) => e.key === "Escape" && setMenu(false)} className="sticky top-0 z-40 h-(--bar) border-b border-line bg-white">
      <div className="relative flex h-14 items-center justify-between px-4 md:px-5">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 rounded-md">
          <LogoMark />
          <span className="text-base font-semibold tracking-[-0.01em]">Halden</span>
          <span className="text-sm text-muted">Support</span>
        </Link>

        <ViewSwitch path={path} id="view-desktop" className="absolute left-1/2 hidden -translate-x-1/2 md:flex" />

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map(({ href, label }) => {
            const active = path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={leave}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${active ? "text-blue" : "text-body hover:bg-soft hover:text-ink"}`}
              >
                {label}
              </Link>
            );
          })}
          <Avatar src={teammate(ME).photo} name={teammate(ME).name} size={30} className="ml-2" />
        </div>

        <button
          type="button"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
          className="-mr-2 flex size-11 items-center justify-center rounded-lg md:hidden"
        >
          {menu ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <div className="px-4 md:hidden">
        <ViewSwitch path={path} id="view-mobile" />
      </div>

      <AnimatePresence>
        {menu && (
          <>
            <button type="button" aria-label="Close menu" tabIndex={-1} onClick={() => setMenu(false)} className="fixed inset-0 top-14 cursor-default md:hidden" />
            <motion.nav
              aria-label="More"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="absolute top-[52px] right-4 w-52 rounded-xl border border-line bg-white p-1.5 shadow-menu md:hidden"
            >
              {LINKS.map(({ href, label }) => (
                <Link key={href} href={href} onClick={leave} className="block rounded-lg px-3 py-3 text-[15px] font-medium hover:bg-soft">
                  {label}
                </Link>
              ))}
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
