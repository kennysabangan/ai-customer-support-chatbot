"use client";

import { ChevronDown, CircleHelp, House, MessageCircle, MessageSquare } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { closeMessenger, go, openMessenger, unreadForCustomer, useStore, type Screen } from "@/lib/store";
import { ChatScreen } from "./ChatScreen";
import { ArticleScreen, HelpScreen } from "./HelpScreens";
import { HomeScreen } from "./HomeScreen";
import { MessagesScreen } from "./MessagesScreen";

const depth = (s: Screen) => (s.name === "chat" || s.name === "article" ? 1 : 0);
const keyOf = (s: Screen) => (s.name === "article" ? `article-${s.slug}` : s.name);

/** Forward slides in from the right, back slides in from the left, tabs just fade. */
const slide = {
  enter: (dir: number) => ({ opacity: 0, x: 24 * dir }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: -24 * dir }),
};

export function Messenger() {
  const path = usePathname();
  const open = useStore((s) => s.messengerOpen);
  const unread = useStore(unreadForCustomer);
  const available = path === "/" || path.startsWith("/help");

  // On larger screens, greet people who land on the store. Phones keep the store in view.
  useEffect(() => {
    if (window.location.pathname !== "/" || !window.matchMedia("(min-width: 768px)").matches) return;
    const timer = setTimeout(() => openMessenger(), 500);
    return () => clearTimeout(timer);
  }, []);

  // The full-screen Messenger on phones shouldn't let the page scroll behind it.
  useEffect(() => {
    if (!open || !available || window.matchMedia("(min-width: 768px)").matches) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, available]);

  if (!available) return null;

  return (
    <>
      <AnimatePresence>{open && <Window key="window" />}</AnimatePresence>

      <motion.button
        type="button"
        aria-label={open ? "Close chat" : unread ? "Open chat, 1 new message" : "Open chat"}
        aria-expanded={open}
        onClick={() => (open ? closeMessenger() : openMessenger())}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`fixed right-5 bottom-5 z-40 size-14 items-center justify-center rounded-full bg-ink text-white shadow-launcher focus-visible:outline-offset-4 ${open ? "hidden md:flex" : "flex"}`}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={open ? "close" : "open"}
            initial={{ opacity: 0, rotate: open ? -45 : 45, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: open ? -45 : 45, scale: 0.6 }}
            transition={{ duration: 0.16 }}
            className="absolute"
          >
            {open ? <ChevronDown size={28} strokeWidth={2.25} /> : <MessageCircle size={26} fill="currentColor" />}
          </motion.span>
        </AnimatePresence>
        {!open && unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full border-2 border-white bg-blue text-[11px] font-semibold">{unread}</span>
        )}
      </motion.button>
    </>
  );
}

function Window() {
  const screen = useStore((s) => s.screen);
  // Remember the last screen to know which way to slide.
  const [track, setTrack] = useState({ screen, dir: 0 });
  if (track.screen !== screen) setTrack({ screen, dir: Math.sign(depth(screen) - depth(track.screen)) });
  const { dir } = track;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMessenger();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <motion.section
      role="dialog"
      aria-label="Halden Support chat"
      initial={{ opacity: 0, scale: 0.92, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: 16 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      style={{ transformOrigin: "bottom right" }}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white md:inset-auto md:right-5 md:bottom-[92px] md:z-40 md:h-[min(640px,calc(100dvh-164px))] md:w-[380px] md:rounded-2xl md:shadow-messenger"
    >
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={keyOf(screen)}
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="flex h-full flex-col"
          >
            {screen.name === "home" && <HomeScreen />}
            {screen.name === "messages" && <MessagesScreen />}
            {screen.name === "help" && <HelpScreen />}
            {screen.name === "article" && <ArticleScreen slug={screen.slug} />}
            {screen.name === "chat" && <ChatScreen id={screen.id} />}
          </motion.div>
        </AnimatePresence>
      </div>
      {depth(screen) === 0 && <Tabs current={screen.name} />}
    </motion.section>
  );
}

function Tabs({ current }: { current: Screen["name"] }) {
  const unread = useStore(unreadForCustomer);
  const tabs = [
    { name: "home", label: "Home", Icon: House },
    { name: "messages", label: "Messages", Icon: MessageSquare },
    { name: "help", label: "Help", Icon: CircleHelp },
  ] as const;
  return (
    <nav aria-label="Chat sections" className="flex shrink-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ name, label, Icon }) => {
        const active = current === name;
        return (
          <button
            key={name}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => go({ name })}
            className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs transition-colors focus-visible:-outline-offset-4 ${active ? "font-semibold text-blue" : "font-medium text-body hover:text-ink"}`}
          >
            <span className="relative">
              <Icon size={21} strokeWidth={active ? 2.25 : 1.9} aria-hidden />
              {name === "messages" && unread > 0 && <span className="absolute -top-0.5 -right-1 size-2.5 rounded-full border-2 border-white bg-blue" />}
            </span>
            {label}
          </button>
        );
      })}
    </nav>
  );
}
