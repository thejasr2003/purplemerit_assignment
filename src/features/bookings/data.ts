export type CallKind = "video" | "voice";

export interface CallRequest {
  id: string;
  name: string;
  handle: string;
  note: string;
  kind: CallKind;
  minutes: number;
  price: number;
  date: string; // "Thu, Oct 8"
  time: string; // "4:00 – 4:30 PM"
  respondIn: string;
  conflict?: string;
  message: string;
  fanSince: string;
  firstTime?: boolean;
  avatar: string;
}

export interface UpcomingCall {
  id: string;
  name: string;
  kind: CallKind;
  minutes: number;
  price: number;
  dayLabel: string; // TODAY / WED
  day: number;
  time: string;
  avatar: string;
  startsIn?: string;
}

export const REQUESTS: CallRequest[] = [
  {
    id: "r1",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    note: "First-time booking",
    kind: "video",
    minutes: 30,
    price: 1500,
    date: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    respondIn: "22h",
    conflict: "1 other request for this time · the first one you accept gets the slot",
    message: "Excited to chat about my wellness routine — first time booking! I'd love tips on building a morning habit.",
    fanSince: "Aug 2026",
    firstTime: true,
    avatar: "/assets/people/priya.svg",
  },
  {
    id: "r2",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    note: "Booked 2 calls before",
    kind: "voice",
    minutes: 15,
    price: 800,
    date: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    respondIn: "40h",
    message: "Quick fitness Q&A, following up on your last reel.",
    fanSince: "Mar 2026",
    avatar: "/assets/people/rohan.svg",
  },
];

export const UPCOMING: UpcomingCall[] = [
  { id: "u1", name: "Kabir Singh", kind: "video", minutes: 30, price: 1500, dayLabel: "TODAY", day: 5, time: "4:00 – 4:30 PM", avatar: "/assets/people/kabir.svg", startsIn: "2h 15m" },
  { id: "u2", name: "Ananya Rao", kind: "voice", minutes: 15, price: 800, dayLabel: "WED", day: 7, time: "6:00 – 6:15 PM", avatar: "/assets/people/ananya.svg" },
  { id: "u3", name: "Meera Iyer", kind: "video", minutes: 30, price: 1500, dayLabel: "SAT", day: 10, time: "12:00 – 12:30 PM", avatar: "/assets/people/meera.svg" },
];

export const STATS = [
  { label: "Total live streams", value: "1,000", delta: "+12" },
  { label: "Total video calls", value: "1,000", delta: "+12" },
  { label: "Total audio calls", value: "1,000", delta: "+12" },
  { label: "Total bookings", value: "1,000", delta: "+12" },
];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Day = (typeof DAYS)[number];

export interface Range { start: string; end: string } // "10:00 AM"
export interface DayHours { enabled: boolean; ranges: Range[] }
export interface UnavailableDay { id: string; month: string; label: string; days: string; note: string }

export interface Availability {
  timezone: string;
  week: Record<Day, DayHours>;
  unavailable: UnavailableDay[];
  rules: { breakBetween: string; notice: string; ahead: string };
}

export const DEFAULT_AVAILABILITY: Availability = {
  timezone: "Asia/Kolkata (IST)",
  week: {
    Monday: { enabled: true, ranges: [{ start: "10:00 AM", end: "1:00 PM" }, { start: "3:00 PM", end: "6:00 PM" }] },
    Tuesday: { enabled: true, ranges: [{ start: "10:00 AM", end: "1:00 PM" }, { start: "2:00 PM", end: "6:00 PM" }] },
    Wednesday: { enabled: true, ranges: [{ start: "10:00 AM", end: "6:00 PM" }] },
    Thursday: { enabled: true, ranges: [{ start: "11:00 AM", end: "1:00 PM" }, { start: "2:00 PM", end: "6:00 PM" }] },
    Friday: { enabled: true, ranges: [{ start: "10:00 AM", end: "4:00 PM" }] },
    Saturday: { enabled: true, ranges: [{ start: "11:00 AM", end: "2:00 PM" }] },
    Sunday: { enabled: false, ranges: [] },
  },
  unavailable: [{ id: "un1", month: "OCT", label: "Travelling", days: "15–18", note: "Unavailable all day" }],
  rules: { breakBetween: "15 min", notice: "24 hours", ahead: "30 days ahead" },
};

export const TIME_OPTIONS = (() => {
  const out: string[] = [];
  for (let m = 6 * 60; m <= 23 * 60; m += 30) {
    const h = Math.floor(m / 60), mm = m % 60;
    const h12 = ((h + 11) % 12) + 1;
    out.push(`${h12}:${mm.toString().padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`);
  }
  return out;
})();

export const toMinutes = (t: string) => {
  const [hm, ap] = t.split(" ");
  const [h, m] = hm.split(":").map(Number);
  return ((h % 12) + (ap === "PM" ? 12 : 0)) * 60 + m;
};

/** "10:00 AM – 1:00 PM" / "3:00 – 6:00 PM" (Figma drops the first meridiem when both match). */
export const formatRange = ({ start, end }: Range) => {
  const [s, sa] = start.split(" ");
  const [e, ea] = end.split(" ");
  return sa === ea && sa === "PM" ? `${s} – ${e} ${ea}` : `${start} – ${end}`;
};

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
