"use client";

import { useHydrated } from "@/features/auth/components/useHydrated";
import { useBookings } from "../store";
import { BookingsIntro } from "./BookingsIntro";
import { CallsDashboard } from "./CallsDashboard";

export function BookingsHome() {
  const hydrated = useHydrated();
  const setupDone = useBookings((s) => s.setupDone);
  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-[#f5f6f9]" />;
  return setupDone ? <CallsDashboard /> : <BookingsIntro />;
}
