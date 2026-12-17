"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as Popover from "@radix-ui/react-popover";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { ArrowLeft, ArrowUpRight, CaretDown, Check, Globe, Plus, ShieldCheck, Trash, X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/features/auth/components/useHydrated";
import { useAuth } from "@/features/auth/store";
import { useBookings, useIsDirty } from "../store";
import { DAYS, TIME_OPTIONS, formatRange, toMinutes, type Day, type Range } from "../data";
import { Btn } from "./Primitives";

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-[5px] border transition-colors",
        checked ? "border-ink-strong bg-ink-strong text-white" : "border-line-strong bg-white",
      )}
    >
      <AnimatePresence>{checked ? <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><Check size={12} weight="bold" /></motion.span> : null}</AnimatePresence>
    </button>
  );
}

/** C25 — "+ Add hours (inline edit)": pill opens a popover with start/end selects. */
function RangePill({ range, onChange, onRemove }: { range: Range; onChange: (r: Range) => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  const invalid = toMinutes(range.end) <= toMinutes(range.start);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <motion.button
          layout
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            "h-[34px] whitespace-nowrap rounded-lg border px-3 text-sm text-ink-strong transition-colors hover:border-line-strong data-[state=open]:border-ink-strong",
            invalid ? "border-danger" : "border-line",
          )}
        >
          {formatRange(range)}
        </motion.button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={6} align="start" className="z-50 w-[260px] rounded-xl border border-line bg-white p-3 shadow-[0_12px_32px_rgb(0_0_0/0.12)] data-[state=open]:animate-[pop_.15s_ease-out]">
          <div className="flex items-center gap-2">
            {(["start", "end"] as const).map((k) => (
              <select
                key={k}
                aria-label={k === "start" ? "Start time" : "End time"}
                value={range[k]}
                onChange={(e) => onChange({ ...range, [k]: e.target.value })}
                className="h-9 flex-1 rounded-lg border border-line bg-white px-2 text-sm"
              >
                {TIME_OPTIONS.map((t) => <option key={t}>{t}</option>)}
              </select>
            ))}
          </div>
          {invalid ? <p className="mt-2 text-xs text-danger">End time must be after start time.</p> : null}
          <div className="mt-3 flex justify-between">
            <button onClick={() => { onRemove(); setOpen(false); }} className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline"><Trash size={13} /> Remove</button>
            <Btn variant="dark" className="h-8" disabled={invalid} onClick={() => setOpen(false)}>Done</Btn>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** C26 / C26b — Copy hours popover */
function CopyPopover({ from }: { from: Day }) {
  const { draft, copyDay } = useBookings();
  const [targets, setTargets] = useState<Day[]>([]);
  const same = (d: Day) => JSON.stringify(draft.week[d]) === JSON.stringify(draft.week[from]);
  const others = DAYS.filter((d) => d !== from);
  const allMatch = others.every(same);
  return (
    <Popover.Root onOpenChange={(o) => o && setTargets([])}>
      <Popover.Trigger className="text-[13px] text-muted transition-colors hover:text-ink-strong data-[state=open]:text-ink-strong">Copy</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={6} className="z-50 w-[240px] rounded-xl border border-line bg-white p-3 shadow-[0_12px_32px_rgb(0_0_0/0.12)] data-[state=open]:animate-[pop_.15s_ease-out]">
          <p className="px-1 text-xs font-medium uppercase tracking-wide text-muted">Copy {from}&apos;s hours to</p>
          {allMatch ? (
            <p className="mt-3 rounded-lg bg-[#f5f6f9] p-3 text-xs text-ink-strong">All days already match {from}. Nothing to copy.</p>
          ) : (
            <ul className="mt-2">
              {others.map((d) => (
                <li key={d}>
                  <label className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1.5 text-sm hover:bg-chip", same(d) && "opacity-50")}>
                    <Checkbox checked={targets.includes(d) || same(d)} onChange={() => !same(d) && setTargets((t) => (t.includes(d) ? t.filter((x) => x !== d) : [...t, d]))} label={d} />
                    {d} {same(d) ? <span className="ml-auto text-[11px] text-muted">matches</span> : null}
                  </label>
                </li>
              ))}
            </ul>
          )}
          <Popover.Close asChild>
            <Btn variant="dark" className="mt-3 w-full" disabled={!targets.length} onClick={() => { copyDay(from, targets); toast.success(`Copied ${from}'s hours to ${targets.length} day${targets.length > 1 ? "s" : ""}`); }}>
              Apply
            </Btn>
          </Popover.Close>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** C27 — Add unavailable days (Modal) */
function UnavailableDialog() {
  const add = useBookings((s) => s.addUnavailable);
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [label, setLabel] = useState("");
  const valid = from && (!to || to >= from);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild><Btn className="h-[34px] w-full">Add unavailable days</Btn></Dialog.Trigger>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild><motion.div className="fixed inset-0 z-40 bg-[#18171d]/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} /></Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-[20px] bg-white p-7 shadow-[0_24px_64px_rgb(0_0_0/0.2)]">
                <div className="flex items-start justify-between">
                  <div>
                    <Dialog.Title className="text-xl font-semibold text-ink-strong">Add unavailable days</Dialog.Title>
                    <Dialog.Description className="mt-1 text-sm text-muted">No one can book you on these days.</Dialog.Description>
                  </div>
                  <Dialog.Close aria-label="Close" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-chip"><X size={16} /></Dialog.Close>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <label className="text-xs font-medium text-muted">From<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-line px-2.5 text-sm text-ink-strong" /></label>
                  <label className="text-xs font-medium text-muted">To<input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-line px-2.5 text-sm text-ink-strong" /></label>
                </div>
                <label className="mt-3 block text-xs font-medium text-muted">Label (optional)<input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Travelling" className="mt-1.5 h-10 w-full rounded-lg border border-line px-2.5 text-sm text-ink-strong" /></label>
                <div className="mt-6 flex justify-end gap-2">
                  <Dialog.Close asChild><Btn className="h-[41px]">Cancel</Btn></Dialog.Close>
                  <Btn
                    variant="dark"
                    className="h-[41px]"
                    disabled={!valid}
                    onClick={() => {
                      const f = new Date(from), t = new Date(to || from);
                      add({ id: crypto.randomUUID(), month: f.toLocaleString("en", { month: "short" }).toUpperCase(), days: f.getTime() === t.getTime() ? `${f.getDate()}` : `${f.getDate()}–${t.getDate()}`, label: label || "Unavailable", note: "Unavailable all day" });
                      setOpen(false); setFrom(""); setTo(""); setLabel("");
                    }}
                  >
                    Add days
                  </Btn>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function RuleSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm text-ink-strong">
      {label}
      <span className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)} className="h-[30px] appearance-none rounded-lg bg-[#f5f6f9] pl-2.5 pr-7 text-sm text-ink-strong">
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <CaretDown size={12} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted" />
      </span>
    </label>
  );
}

/** C5 — Availability tab + C25/C26/C27/C40/C40b/C41 states */
export function AvailabilityEditor() {
  const router = useRouter();
  const hydrated = useHydrated();
  const username = useAuth((s) => s.profile.username) || "aanya";
  const { draft, toggleDay, setRange, addRange, removeRange, removeUnavailable, setRule, resetRules, setTimezone, saveDraft, discardDraft } = useBookings();
  const dirty = useIsDirty();
  const [saving, setSaving] = useState(false);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const save = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 900));
    saveDraft();
    setSaving(false);
    toast.success("Changes saved", { description: "New bookings will use these hours." });
  };
  const go = (href: string) => (dirty ? setLeaveTo(href) : router.push(href));
  const hasInvalid = DAYS.some((d) => draft.week[d].ranges.some((r) => toMinutes(r.end) <= toMinutes(r.start)));

  if (!hydrated) return <div className="h-[60vh] animate-pulse rounded-2xl bg-[#f5f6f9]" />;

  return (
    <div className="mx-auto max-w-[1100px] pb-24">
      <button onClick={() => go("/bookings")} className="inline-flex items-center gap-2 text-[13px] text-ink-strong hover:underline"><ArrowLeft size={14} /> Bookings</button>
      <header className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold leading-8 text-ink-strong">Availability</h1>
          <p className="mt-1 text-sm text-muted">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex gap-3">
          <span className="relative">
            <Globe size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <select aria-label="Timezone" value={draft.timezone} onChange={(e) => setTimezone(e.target.value)} className="h-10 appearance-none rounded-[10px] border border-line bg-white pl-9 pr-8 text-sm text-ink-strong">
              {["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Europe/London (GMT)", "America/New_York (EST)"].map((t) => <option key={t}>{t}</option>)}
            </select>
            <CaretDown size={12} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
          </span>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={save}
            disabled={!dirty || saving || hasInvalid}
            className="h-10 rounded-[10px] bg-ink-strong px-[18px] text-sm font-semibold text-white transition-colors disabled:bg-[#eceae7] disabled:text-[#a6a6ad]"
          >
            {saving ? "Saving…" : "Save availability"}
          </motion.button>
        </div>
      </header>

      <div className="mt-8 grid gap-6 xl:grid-cols-[716px_minmax(0,360px)]">
        <section className="rounded-2xl border border-line p-6">
          <h2 className="text-[17px] font-semibold text-ink-strong">Weekly hours</h2>
          <p className="mt-1.5 text-[13px] leading-5 text-muted">Set when you&apos;re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent&apos;s hours while it&apos;s on.</p>
          <ul className="mt-4">
            {DAYS.map((d) => {
              const day = draft.week[d];
              return (
                <li key={d} className="flex min-h-[58px] items-center gap-4 border-b border-line py-3 last:border-b-0">
                  <Checkbox checked={day.enabled} onChange={() => toggleDay(d)} label={d} />
                  <span className={cn("w-[100px] text-[15px] font-medium", day.enabled ? "text-ink-strong" : "text-muted")}>{d}</span>
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    {day.enabled ? (
                      <>
                        {day.ranges.map((r, i) => (
                          <RangePill key={i} range={r} onChange={(nr) => setRange(d, i, nr)} onRemove={() => removeRange(d, i)} />
                        ))}
                        <button aria-label={`Add hours on ${d}`} onClick={() => addRange(d)} className="grid size-[30px] place-items-center rounded-lg border border-line text-ink-strong transition-colors hover:border-line-strong hover:bg-chip"><Plus size={13} /></button>
                      </>
                    ) : (
                      <span className="text-sm text-muted">Unavailable</span>
                    )}
                  </div>
                  <CopyPopover from={d} />
                </li>
              );
            })}
          </ul>
          <p className="mt-4 flex gap-2.5 rounded-xl bg-[#f5f6f9] p-4 text-xs leading-[18px] text-ink-strong">
            <ShieldCheck size={15} className="shrink-0 text-muted" /> Changes to your hours only apply to new bookings — calls already booked won&apos;t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.
          </p>
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-2xl border border-line p-5">
            <h2 className="text-[15px] font-semibold text-ink-strong">Unavailable days</h2>
            <p className="mt-2 text-xs leading-[18px] text-muted">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
            <ul className="mt-3 flex flex-col gap-2">
              <AnimatePresence initial={false}>
                {draft.unavailable.map((u) => (
                  <motion.li key={u.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-3 rounded-xl bg-[#f5f6f9] px-3.5 py-2.5">
                    <span className="text-center"><span className="block text-[10px] text-muted">{u.month}</span><span className="block text-[15px] font-semibold text-ink-strong">{u.days}</span></span>
                    <span className="flex-1"><span className="block text-[13px] font-semibold text-ink-strong">{u.label}</span><span className="block text-xs text-muted">{u.note}</span></span>
                    <button aria-label={`Remove ${u.label}`} onClick={() => removeUnavailable(u.id)} className="grid size-7 place-items-center rounded-md text-muted hover:bg-white"><X size={13} /></button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <div className="mt-3"><UnavailableDialog /></div>
          </section>

          <section className="flex flex-col gap-3 rounded-2xl border border-line p-5">
            <h2 className="text-[15px] font-semibold text-ink-strong">Booking rules</h2>
            <p className="text-xs text-muted">Recommended settings — most creators keep these.</p>
            <RuleSelect label="Break between calls" value={draft.rules.breakBetween} options={["None", "5 min", "10 min", "15 min", "30 min"]} onChange={(v) => setRule("breakBetween", v)} />
            <RuleSelect label="Notice before a booking" value={draft.rules.notice} options={["2 hours", "12 hours", "24 hours", "48 hours"]} onChange={(v) => setRule("notice", v)} />
            <RuleSelect label="Book up to" value={draft.rules.ahead} options={["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"]} onChange={(v) => setRule("ahead", v)} />
            <button onClick={resetRules} className="self-start text-xs font-semibold text-ink-strong hover:underline">Reset to recommended</button>
          </section>

          <section className="rounded-2xl border border-line p-5">
            <h2 className="text-[15px] font-semibold text-ink-strong">Barter collaborations</h2>
            <p className="mt-2 text-xs leading-[18px] text-muted">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
            <p className="mt-3 flex items-center gap-2 text-[13px] font-semibold text-ink-strong"><span className="size-1.5 rounded-full bg-ink-strong" /> Available to you — under 10,000 Instagram followers</p>
            <p className="mt-2 text-xs leading-[18px] text-muted">AI never takes a barter call, even if your AI agent is on. You&apos;ll handle those yourself.</p>
          </section>
        </div>
      </div>

      {/* Floating booking-link pill */}
      <div className="fixed bottom-5 right-5 z-20 flex items-center gap-3 rounded-full border border-line bg-white py-2 pl-4 pr-2 shadow-[0_8px_24px_rgb(0_0_0/0.1)]">
        <Globe size={15} className="text-muted" />
        <span className="leading-tight"><span className="block text-[11px] text-muted">Your booking page</span><span className="block text-[13px] font-semibold text-ink-strong">creator.link/{username}</span></span>
        <Btn className="rounded-full" onClick={() => { navigator.clipboard?.writeText(`https://creator.link/${username}`); toast.success("Link copied"); }}>Copy</Btn>
        <Btn variant="dark" className="rounded-full" onClick={() => toast("Booking page preview", { description: `creator.link/${username}` })}><ArrowUpRight size={13} /> Open</Btn>
      </div>

      {/* C41 / C42 — Unsaved changes */}
      <Dialog.Root open={!!leaveTo} onOpenChange={(o) => !o && setLeaveTo(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-[#18171d]/30 data-[state=open]:animate-[pop_.15s_ease-out]" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-[20px] bg-white p-7 shadow-[0_24px_64px_rgb(0_0_0/0.2)] data-[state=open]:animate-[pop_.2s_ease-out]">
            <Dialog.Title className="text-lg font-semibold text-ink-strong">You have unsaved changes</Dialog.Title>
            <Dialog.Description className="mt-1.5 text-sm text-muted">Save your availability before leaving, or discard the changes.</Dialog.Description>
            <div className="mt-6 flex justify-end gap-2">
              <Btn className="h-[41px]" onClick={() => { discardDraft(); const to = leaveTo!; setLeaveTo(null); router.push(to); }}>Discard</Btn>
              <Btn variant="dark" className="h-[41px]" onClick={async () => { const to = leaveTo!; setLeaveTo(null); await save(); router.push(to); }}>Save &amp; leave</Btn>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

