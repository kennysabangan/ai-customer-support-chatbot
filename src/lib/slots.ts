/** Demo calendar: the next few business days with 2-hour arrival windows. */

export interface Slot {
  start: string; // ISO with offset
  label: string; // "Mon, Dec 14 · 10 AM–12 PM"
  time: string; // "10 AM–12 PM"
  taken: boolean;
}

export interface SlotDay {
  key: string;
  label: string;
  slots: Slot[];
}

const WEEKDAY_WINDOWS = [8, 10, 12, 14, 16];
const SATURDAY_WINDOWS = [8, 10, 12];

function hourLabel(h: number) {
  const suffix = h >= 12 ? "PM" : "AM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return { hr, suffix };
}

export function windowLabel(start: number) {
  const a = hourLabel(start);
  const b = hourLabel(start + 2);
  return a.suffix === b.suffix ? `${a.hr}–${b.hr} ${b.suffix}` : `${a.hr} ${a.suffix}–${b.hr} ${b.suffix}`;
}

function isoWithOffset(d: Date) {
  const pad = (n: number) => String(Math.abs(n)).padStart(2, "0");
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00:00${sign}${pad(
    Math.trunc(off / 60),
  )}:${pad(off % 60)}`;
}

export function buildSlots(now: Date, days = 3): SlotDay[] {
  const out: SlotDay[] = [];
  const cursor = new Date(now);
  cursor.setHours(0, 0, 0, 0);
  for (let offset = 0; out.length < days && offset < 10; offset++) {
    const day = new Date(cursor);
    day.setDate(cursor.getDate() + offset);
    const dow = day.getDay();
    if (dow === 0) continue; // closed Sundays (emergencies go through the 24/7 line)
    const windows = dow === 6 ? SATURDAY_WINDOWS : WEEKDAY_WINDOWS;
    const dateLabel = day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    const slots = windows
      .filter((h) => offset > 0 || h >= now.getHours() + 2)
      .map((h, i) => {
        const start = new Date(day);
        start.setHours(h);
        const time = windowLabel(h);
        // Deterministic "already booked" pattern so the calendar looks lived-in.
        const taken = (day.getDate() * 7 + i * 3) % 5 === 0;
        return { start: isoWithOffset(start), label: `${dateLabel} · ${time}`, time, taken };
      });
    if (!slots.length) continue;
    out.push({
      key: day.toDateString(),
      label: offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : dateLabel,
      slots,
    });
  }
  return out;
}
