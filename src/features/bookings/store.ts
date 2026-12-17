"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { DEFAULT_AVAILABILITY, REQUESTS, UPCOMING, type Availability, type CallRequest, type Day, type Range, type UpcomingCall } from "./data";

export type CallPhase = "scheduled" | "join-window" | "started";

interface BookingsState {
  setupDone: boolean;
  requests: CallRequest[];
  upcoming: UpcomingCall[];
  saved: Availability; // last saved (server) copy
  draft: Availability; // what the editor shows
  phase: CallPhase; // demo clock for the next call
  lastDeclined: { request: CallRequest; index: number } | null;

  completeSetup: () => void;
  accept: (id: string) => void;
  decline: (id: string) => void;
  undoDecline: () => void;
  cancelUpcoming: (id: string) => void;
  cancelAllUpcoming: () => void;
  setPhase: (p: CallPhase) => void;

  toggleDay: (d: Day) => void;
  setRange: (d: Day, i: number, r: Range) => void;
  addRange: (d: Day) => void;
  removeRange: (d: Day, i: number) => void;
  copyDay: (from: Day, to: Day[]) => void;
  addUnavailable: (u: Availability["unavailable"][number]) => void;
  removeUnavailable: (id: string) => void;
  setRule: (k: keyof Availability["rules"], v: string) => void;
  resetRules: () => void;
  setTimezone: (tz: string) => void;
  saveDraft: () => void;
  discardDraft: () => void;
  resetDemo: () => void;
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const nextRange = (ranges: Range[]): Range => {
  const last = ranges[ranges.length - 1];
  if (!last) return { start: "10:00 AM", end: "1:00 PM" };
  return { start: "6:00 PM", end: "8:00 PM", ...(last.end === "6:00 PM" ? {} : { start: last.end, end: "8:00 PM" }) };
};

const initial = () => ({
  setupDone: false,
  requests: clone(REQUESTS),
  upcoming: clone(UPCOMING),
  saved: clone(DEFAULT_AVAILABILITY),
  draft: clone(DEFAULT_AVAILABILITY),
  phase: "scheduled" as CallPhase,
  lastDeclined: null,
});

export const useBookings = create<BookingsState>()(
  persist(
    (set) => {
      const edit = (fn: (d: Availability) => void) =>
        set((s) => {
          const draft = clone(s.draft);
          fn(draft);
          return { draft };
        });
      return {
        ...initial(),
        completeSetup: () => set({ setupDone: true }),
        accept: (id) =>
          set((s) => {
            const r = s.requests.find((x) => x.id === id);
            if (!r) return s;
            const [dow, rest] = r.date.split(", ");
            const call: UpcomingCall = { id: `u-${id}`, name: r.name, kind: r.kind, minutes: r.minutes, price: r.price, dayLabel: dow.toUpperCase(), day: Number(rest.split(" ")[1]), time: r.time, avatar: r.avatar };
            return { requests: s.requests.filter((x) => x.id !== id), upcoming: [...s.upcoming, call] };
          }),
        decline: (id) =>
          set((s) => {
            const index = s.requests.findIndex((x) => x.id === id);
            if (index < 0) return s;
            return { lastDeclined: { request: s.requests[index], index }, requests: s.requests.filter((x) => x.id !== id) };
          }),
        undoDecline: () =>
          set((s) => {
            if (!s.lastDeclined) return s;
            const requests = [...s.requests];
            requests.splice(s.lastDeclined.index, 0, s.lastDeclined.request);
            return { requests, lastDeclined: null };
          }),
        cancelUpcoming: (id) => set((s) => ({ upcoming: s.upcoming.filter((x) => x.id !== id) })),
        cancelAllUpcoming: () => set({ upcoming: [] }),
        setPhase: (phase) => set({ phase }),

        toggleDay: (d) =>
          edit((a) => {
            const day = a.week[d];
            day.enabled = !day.enabled;
            if (day.enabled && day.ranges.length === 0) day.ranges = [{ start: "10:00 AM", end: "6:00 PM" }];
          }),
        setRange: (d, i, r) => edit((a) => void (a.week[d].ranges[i] = r)),
        addRange: (d) => edit((a) => void a.week[d].ranges.push(nextRange(a.week[d].ranges))),
        removeRange: (d, i) =>
          edit((a) => {
            a.week[d].ranges.splice(i, 1);
            if (a.week[d].ranges.length === 0) a.week[d].enabled = false;
          }),
        copyDay: (from, to) =>
          edit((a) => {
            for (const t of to) a.week[t] = { enabled: a.week[from].enabled, ranges: clone(a.week[from].ranges) };
          }),
        addUnavailable: (u) => edit((a) => void a.unavailable.push(u)),
        removeUnavailable: (id) => edit((a) => void (a.unavailable = a.unavailable.filter((x) => x.id !== id))),
        setRule: (k, v) => edit((a) => void (a.rules[k] = v)),
        resetRules: () => edit((a) => void (a.rules = clone(DEFAULT_AVAILABILITY.rules))),
        setTimezone: (tz) => edit((a) => void (a.timezone = tz)),
        saveDraft: () => set((s) => ({ saved: clone(s.draft), setupDone: true })),
        discardDraft: () => set((s) => ({ draft: clone(s.saved) })),
        resetDemo: () => set(initial()),
      };
    },
    { name: "creators-bookings", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ ...s, lastDeclined: null }) },
  ),
);

export const useIsDirty = () => useBookings((s) => JSON.stringify(s.saved) !== JSON.stringify(s.draft));
