"use client";

import Link from "next/link";
import { useState } from "react";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import {
  Broadcast, CalendarBlank, CaretRight, ChatCircle, Check, Clock, DotsThree, Phone, Sparkle, TrendUp, VideoCamera, X, ArrowsClockwise,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { useBookings } from "../store";
import { inr, STATS, type CallRequest, type UpcomingCall } from "../data";
import { Btn, KindMeta, Person, RespondPill, SectionLabel } from "./Primitives";
import { DetailsSheet } from "./DetailsSheet";
import { DeclineDialog } from "./DeclineDialog";

const spring = { type: "spring", stiffness: 420, damping: 38 } as const;

function StatCard({ label, value, delta, i }: { label: string; value: string; delta: string; i: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.04 * i }}
      className="rounded-lg border border-[#ededed] bg-white p-2.5"
    >
      <div className="rounded-md bg-[#f5f5f5] px-[10px] pb-3 pt-2">
        <p className="flex items-center gap-1.5 text-[15px] text-muted"><Broadcast size={16} className="text-[#8b6bd6]" /> {label}</p>
        <p className="mt-1 text-xl font-semibold text-ink-strong">{value}</p>
      </div>
      <p className="mt-[18px] flex items-center gap-1.5 px-1 pb-1 text-[15px] text-muted">
        <TrendUp size={16} className="text-[#30a46c]" /><span className="text-[#30a46c]">{delta}</span> from last week
      </p>
    </motion.div>
  );
}

function RequestCard({ r, onView, onAccept, onDecline }: { r: CallRequest; onView: () => void; onAccept: () => void; onDecline: () => void }) {
  const [accepting, setAccepting] = useState(false);
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, height: 0, marginTop: 0, transition: { duration: 0.25 } }}
      transition={spring}
      className="group rounded-xl border border-line bg-white px-5 pb-5 pt-5 transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-[0_4px_16px_rgb(0_0_0/0.04)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <Person src={r.avatar} name="" />
            <span className="mr-2 text-[15px] font-semibold text-ink-strong">{r.name}</span>
            <KindMeta kind={r.kind} minutes={r.minutes} />
          </p>
          <p className="mt-1 pl-8 text-[13px] text-muted">{r.handle} · {r.note}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-[17px] font-semibold text-ink-strong">{inr(r.price)}</span>
          <RespondPill inText={r.respondIn} />
        </div>
      </div>
      <p className="mt-4 flex items-center gap-2 text-[13px] text-ink-strong"><CalendarBlank size={14} className="text-muted" /> {r.date} · {r.time}</p>
      {r.conflict ? (
        <p className="mt-3 inline-flex items-center gap-2 rounded-md bg-[#f5f6f9] px-2.5 py-1.5 text-[11px] text-ink-strong"><Clock size={12} className="text-muted" /> {r.conflict}</p>
      ) : null}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button onClick={onView} className="inline-flex items-center gap-1.5 text-[13px] text-ink-strong hover:underline">
          View details <CaretRight size={12} />
        </button>
        <div className="flex gap-2.5">
          <Btn onClick={onDecline}>Decline</Btn>
          <Btn
            variant="dark"
            disabled={accepting}
            onClick={async () => {
              setAccepting(true);
              await new Promise((res) => setTimeout(res, 450));
              onAccept();
            }}
          >
            {accepting ? <Check size={14} weight="bold" /> : null}
            Accept
          </Btn>
        </div>
      </div>
    </motion.article>
  );
}

function UpcomingRow({ c, first, onCancel }: { c: UpcomingCall; first: boolean; onCancel: () => void }) {
  const Icon = c.kind === "video" ? VideoCamera : Phone;
  return (
    <motion.li
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
      className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0"
    >
      <span className={cn("flex size-14 shrink-0 flex-col items-center justify-center rounded-lg", first ? "bg-ink-strong text-white" : "bg-[#f5f6f9] text-ink-strong")}>
        <span className={cn("text-[10px] font-medium", !first && "text-muted")}>{c.dayLabel}</span>
        <span className="text-lg font-semibold leading-5">{c.day}</span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2"><Person src={c.avatar} name="" /><span className="text-sm font-semibold text-ink-strong">{c.name}</span></p>
        <p className="mt-1 flex items-center gap-1.5 truncate pl-8 text-[13px] text-muted"><Icon size={13} /> {c.time} · {c.kind === "video" ? "Video" : "Voice"} · {c.minutes} min · {inr(c.price)}</p>
      </div>
      {c.startsIn ? (
        <span className="hidden items-center gap-1.5 text-xs text-ink-strong sm:flex"><Clock size={12} /> Starts in {c.startsIn}</span>
      ) : (
        <Btn className="hidden sm:inline-flex" onClick={() => toast(`${c.name} · ${c.time}`, { description: `${c.kind === "video" ? "Video" : "Voice"} call · ${inr(c.price)} paid` })}>Details</Btn>
      )}
      <Dropdown.Root>
        <Dropdown.Trigger aria-label={`More actions for ${c.name}`} className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-chip data-[state=open]:bg-chip">
          <DotsThree size={18} weight="bold" />
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Content align="end" sideOffset={6} className="z-50 w-[210px] rounded-xl border border-line bg-white p-1.5 text-sm text-ink-strong shadow-[0_12px_32px_rgb(0_0_0/0.12)] data-[state=open]:animate-[pop_.15s_ease-out]">
            <Dropdown.Item onSelect={() => toast("Reschedule request sent", { description: `${c.name.split(" ")[0]} will pick a new time.` })} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 outline-none data-[highlighted]:bg-chip"><ArrowsClockwise size={15} className="text-muted" /> Reschedule</Dropdown.Item>
            <Dropdown.Item onSelect={() => toast(`Message to ${c.name.split(" ")[0]}`, { description: "Opens in Messages." })} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 outline-none data-[highlighted]:bg-chip"><ChatCircle size={15} className="text-muted" /> Message {c.name.split(" ")[0]}</Dropdown.Item>
            <Dropdown.Separator className="my-1 h-px bg-divider" />
            <Dropdown.Item onSelect={onCancel} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#e5484d] outline-none data-[highlighted]:bg-[#fff5f5]"><X size={15} /> Cancel call &amp; refund</Dropdown.Item>
          </Dropdown.Content>
        </Dropdown.Portal>
      </Dropdown.Root>
    </motion.li>
  );
}

function NextCallCard() {
  const phase = useBookings((s) => s.phase);
  const next = useBookings((s) => s.upcoming[0]);
  if (!next) return null;
  const live = phase === "started";
  return (
    <motion.section layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-ink-strong p-5 text-white">
      <div className="flex items-center justify-between">
        <span className={cn("rounded-full px-2.5 py-1 text-[11px]", live ? "bg-[#30a46c] font-semibold" : "bg-white/10 text-white/80")}>
          {live ? "● Live now" : "Next call"}
        </span>
        <span className="text-xs text-white/80">{phase === "scheduled" ? "in 2h 15m" : live ? "Started 1 min ago" : "in 10 min"}</span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-white/10 text-sm font-semibold">{next.name[0]}</span>
        <div>
          <p className="text-[15px] font-semibold">{next.name}</p>
          <p className="text-xs text-white/70">Today · {next.time.split(" – ")[0]} {next.time.slice(-2)} · {next.kind === "video" ? "Video" : "Voice"} · {next.minutes} min</p>
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.button
          key={phase}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          disabled={phase === "scheduled"}
          onClick={() => toast.success("Opening lobby…", { description: "Video calls run in the native app (out of scope)." })}
          className={cn(
            "mt-4 flex h-[33px] w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors",
            phase === "scheduled" && "cursor-default bg-white/10 text-white/80",
            phase === "join-window" && "bg-white text-ink-strong hover:bg-white/90",
            live && "bg-[#30a46c] text-white hover:bg-[#2b9461]",
          )}
        >
          {phase === "scheduled" ? "Opens at 3:50 PM" : live ? <><VideoCamera size={15} /> Join now</> : <><VideoCamera size={15} /> Join call</>}
        </motion.button>
      </AnimatePresence>
      <p className="mt-3 text-[11px] text-white/60">
        {phase === "scheduled" ? "You can join 10 minutes before the call." : live ? "Kabir is waiting. The call ends automatically at 4:30 PM." : "The lobby is open. Kabir can join from 3:55 PM."}
      </p>
    </motion.section>
  );
}

/** C1 — Calls: Landing (Fans) + C23/C32/C36/C48/C49/C50 states */
export function CallsDashboard() {
  const { requests, upcoming, accept, decline, undoDecline, cancelUpcoming } = useBookings();
  const [viewing, setViewing] = useState<CallRequest | null>(null);
  const [declining, setDeclining] = useState<CallRequest | null>(null);

  const doAccept = (r: CallRequest) => {
    accept(r.id);
    setViewing(null);
    toast.success(`Accepted · ${r.name.split(" ")[0]}'s call is booked`, { description: `${r.date} · ${r.time}` });
  };
  const doDecline = (r: CallRequest) => {
    decline(r.id);
    setDeclining(null);
    setViewing(null);
    toast.custom(
      (id) => (
        <div className="flex items-center gap-3 rounded-[10px] bg-[#30a46c] px-5 py-3 text-sm font-medium text-white shadow-[0_8px_24px_rgb(48_164_108/0.35)]">
          <Check size={16} weight="bold" /> Request declined · {r.name.split(" ")[0]} is refunded {inr(r.price)}
          <button className="ml-1 font-semibold underline underline-offset-2" onClick={() => { undoDecline(); toast.dismiss(id); }}>Undo</button>
        </div>
      ),
      { duration: 6000 },
    );
  };

  return (
    <div className="mx-auto max-w-[1100px]">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold leading-8 text-ink-strong">Bookings</h1>
          <p className="mt-1 text-sm text-muted">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <Link href="/bookings/availability" className="inline-flex h-[42px] items-center gap-2.5 self-start rounded-[10px] border border-line px-[18px] text-sm font-semibold text-ink-strong transition-colors hover:border-line-strong hover:bg-[#fafaf8]">
          <CalendarBlank size={16} /> Manage availability &amp; Pricing
        </Link>
      </header>

      <div className="mt-[30px] grid grid-cols-1 gap-6 border-b border-line pb-6 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((s, i) => <StatCard key={s.label} {...s} i={i} />)}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[736px_minmax(0,340px)]">
        <div className="min-w-0">
          <div className="flex justify-end">
            <button onClick={() => toast("Past calls", { description: "12 completed calls this month · ₹24,300 earned" })} className="inline-flex items-center gap-1.5 text-sm text-ink-strong hover:underline">Past calls <CaretRight size={12} /></button>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <SectionLabel count={requests.length}>Needs your response</SectionLabel>
            <p className="text-xs text-muted">Unanswered requests expire after 48h, or 2h before the call</p>
          </div>
          <div className="mt-3 flex flex-col gap-3">
            <AnimatePresence initial={false} mode="popLayout">
              {requests.map((r) => (
                <RequestCard key={r.id} r={r} onView={() => setViewing(r)} onAccept={() => doAccept(r)} onDecline={() => setDeclining(r)} />
              ))}
            </AnimatePresence>
            {requests.length === 0 ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-dashed border-line px-5 py-8 text-center text-sm text-muted">
                You&apos;re all caught up — no requests need a response.
              </motion.p>
            ) : null}
          </div>

          <div className="mt-8"><SectionLabel count={upcoming.length}>Upcoming</SectionLabel></div>
          <motion.ul layout className="mt-3 overflow-hidden rounded-xl border border-line">
            <AnimatePresence initial={false}>
              {upcoming.map((c, i) => (
                <UpcomingRow
                  key={c.id}
                  c={c}
                  first={i === 0}
                  onCancel={() => { cancelUpcoming(c.id); toast.success(`Call cancelled · ${c.name.split(" ")[0]} is refunded ${inr(c.price)}`); }}
                />
              ))}
            </AnimatePresence>
            {upcoming.length === 0 ? <li className="px-5 py-8 text-center text-sm text-muted">No upcoming calls yet.</li> : null}
          </motion.ul>
        </div>

        <aside className="flex flex-col gap-4 xl:pt-[22px]">
          <NextCallCard />
          <button onClick={() => toast("AI agent summaries", { description: "Zomato: ₹40k reel collab · Lenskart: 2 stories, budget TBD" })} className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-4 text-left transition-colors hover:border-line-strong">
            <Sparkle size={16} className="shrink-0 text-ink-strong" />
            <span className="flex-1 text-[13px] font-medium leading-[17px] text-ink-strong">Your AI agent spoke with 2 brands — Zomato and Lenskart</span>
            <span className="flex items-center gap-1 text-[13px] font-semibold text-ink-strong">View all <CaretRight size={12} /></span>
          </button>
        </aside>
      </div>

      <DetailsSheet request={viewing} onClose={() => setViewing(null)} onAccept={doAccept} onDecline={(r) => setDeclining(r)} />
      <DeclineDialog request={declining} onClose={() => setDeclining(null)} onConfirm={doDecline} />
    </div>
  );
}
