"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, CalendarBlank, Handshake } from "@phosphor-icons/react";
import { toast } from "sonner";

const rise = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: 0.07 * i, ease: [0.22, 1, 0.36, 1] as const },
});

/** C0 (alt) — Bookings: First-time intro (Hero + Get started) */
export function BookingsIntro() {
  return (
    <div className="mx-auto max-w-[1094px] lg:ml-1.5 lg:pt-2.5">
      <motion.div {...rise(0)}>
        <h1 className="text-[28px] font-semibold leading-9 text-ink-strong">Bookings</h1>
        <p className="mt-1 text-sm text-muted">Get booked for 1:1 calls by fans and brands.</p>
      </motion.div>

      {/* Hero: #18171d, r24, 404h */}
      <motion.section {...rise(1)} className="relative mt-5 overflow-hidden rounded-[24px] bg-ink-strong px-6 py-12 text-white sm:px-14 sm:py-[58px]">
        <div aria-hidden className="pointer-events-none absolute -right-24 top-1/2 hidden -translate-y-1/2 md:block">
          {[420, 330, 240].map((s, i) => (
            <motion.span
              key={s}
              className="absolute left-1/2 top-1/2 rounded-full border border-white/10"
              style={{ width: s, height: s, marginLeft: -s / 2, marginTop: -s / 2 }}
              animate={{ scale: [1, 1.04, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 4, repeat: Infinity, delay: i * 0.6, ease: "easeInOut" }}
            />
          ))}
        </div>

        <div className="relative max-w-[540px]">
          <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-white/70">Bookings · 1:1 calls</p>
          <h2 className="mt-4 text-[32px] font-semibold leading-[1.15] sm:text-[40px] sm:leading-[46px]">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="mt-6 text-base leading-[25px] text-white/80">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
          </p>
          <Link
            href="/bookings/availability"
            className="group mt-6 inline-flex h-12 items-center gap-2.5 rounded-xl bg-white px-[22px] text-base font-semibold text-ink-strong transition-transform hover:-translate-y-0.5"
          >
            Set up bookings <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <p className="mt-6 text-[13px] text-white/60">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>

        <motion.div
          aria-hidden
          initial={{ opacity: 0, y: 20, rotate: 0 }}
          animate={{ opacity: 1, y: 0, rotate: 3 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 120, damping: 14 }}
          className="absolute right-[118px] top-[124px] hidden w-[262px] rounded-xl bg-white p-4 text-ink-strong shadow-2xl lg:block"
        >
          <div className="flex items-start gap-2">
            <span className="grid size-5 place-items-center rounded-full bg-[#f5f6f9] text-[8px] font-semibold">P</span>
            <div className="flex-1">
              <p className="text-[13px] font-semibold">Priya Sharma</p>
              <p className="text-[10px] text-muted">Video · 30 min · Thu 4:00 PM</p>
            </div>
            <span className="text-[13px] font-semibold">₹1,500</span>
          </div>
          <div className="mt-3 flex gap-2 text-[13px] font-semibold">
            <span className="flex h-9 flex-1 items-center justify-center rounded-lg border border-line">Decline</span>
            <span className="flex h-9 flex-1 items-center justify-center rounded-lg bg-ink-strong text-white">Accept</span>
          </div>
        </motion.div>
        <motion.span
          aria-hidden
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7, type: "spring" }}
          className="absolute right-[104px] top-[263px] hidden items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-strong lg:flex"
        >
          <Handshake size={12} /> Nike wants a collab call
        </motion.span>
      </motion.section>

      {/* Get started */}
      <motion.section {...rise(2)} className="mt-5 overflow-hidden rounded-[18px] border border-line">
        <div className="flex items-center justify-between border-b border-line px-7 py-[17px]">
          <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-ink-strong">Get started · 2 steps + 2 s optional</p>
          <div className="hidden items-center gap-2.5 text-[13px] text-muted sm:flex">
            <span className="h-[3px] w-7 rounded-full bg-[#e5e5e8]" /><span className="h-[3px] w-7 rounded-full bg-[#e5e5e8]" /> 0 of 2 done
          </div>
        </div>
        <div className="grid md:grid-cols-2">
          <div className="flex flex-col items-start gap-3 border-b border-line p-7 md:border-b-0 md:border-r">
            <span className="grid size-7 place-items-center rounded-md bg-[#f5f6f9] text-sm font-medium">1</span>
            <h3 className="text-lg font-semibold text-ink-strong">Set your hours &amp; prices</h3>
            <p className="text-sm text-muted">Pick when people can book you and what each call costs — all on one page.</p>
            <Link href="/bookings/availability" className="mt-2 inline-flex h-[33px] items-center gap-2 rounded-lg bg-ink-strong px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2b2a33]">
              <CalendarBlank size={14} /> Set hours &amp; prices
            </Link>
          </div>
          <div className="flex flex-col items-start gap-3 p-7">
            <span className="grid size-7 place-items-center rounded-md bg-[#f5f6f9] text-sm font-medium">2</span>
            <h3 className="flex items-center gap-2.5 text-lg font-semibold text-ink-strong">
              Let AI take brand calls <span className="rounded-full bg-[#f5f6f9] px-2.5 py-0.5 text-xs font-medium text-ink-strong">Optional</span>
            </h3>
            <p className="text-sm leading-[21px] text-muted">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
            <button onClick={() => toast("AI agent setup is coming soon")} className="mt-2 text-sm font-semibold text-ink-strong underline-offset-4 hover:underline">Set up later</button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
