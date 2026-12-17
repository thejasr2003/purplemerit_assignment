"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { Check, CreditCard, X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { inr, type CallRequest } from "../data";
import { Btn } from "./Primitives";

const REASONS = ["I'm not available then", "Not something I offer", "Fully booked this week", "Other"];

/** C36 — Calls: Decline · Fan (Modal). 560w, r20. */
export function DeclineDialog({ request, onClose, onConfirm }: { request: CallRequest | null; onClose: () => void; onConfirm: (r: CallRequest) => void }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const [busy, setBusy] = useState(false);
  const first = request?.name.split(" ")[0] ?? "";

  return (
    <Dialog.Root open={!!request} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {request ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div className="fixed inset-0 z-40 bg-[#18171d]/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 6 }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[560px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[20px] bg-white p-7 shadow-[0_24px_64px_rgb(0_0_0/0.2)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Dialog.Title className="text-xl font-semibold text-ink-strong">Decline {first}&apos;s request?</Dialog.Title>
                    <Dialog.Description className="mt-1 text-sm text-muted">
                      {request.date} · {request.time.split(" – ")[0]} {request.time.slice(-2)} · {request.kind === "video" ? "Video" : "Voice"} · {request.minutes} min · {inr(request.price)}
                    </Dialog.Description>
                  </div>
                  <Dialog.Close aria-label="Close" className="mt-1 grid size-8 place-items-center rounded-lg text-muted hover:bg-chip"><X size={16} /></Dialog.Close>
                </div>

                <fieldset className="mt-6">
                  <legend className="text-sm font-semibold text-ink-strong">Reason</legend>
                  <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
                    {REASONS.map((r) => (
                      <button
                        key={r}
                        type="button"
                        role="radio"
                        aria-checked={reason === r}
                        onClick={() => setReason(r)}
                        className={cn(
                          "h-[33px] rounded-full border px-3 text-sm transition-colors",
                          reason === r ? "border-ink-strong bg-ink-strong text-white" : "border-line text-ink-strong hover:border-line-strong",
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-6">
                  <label htmlFor="decline-msg" className="text-sm font-semibold text-ink-strong">
                    Message for {first} <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <p className="mt-1 text-xs text-muted">{first} will see this. A short note on why helps.</p>
                  <div className="mt-3 rounded-[10px] border border-line px-4 pb-2 pt-3 transition-[border-color,box-shadow] focus-within:border-ink-strong focus-within:shadow-[0_0_0_3px_rgb(24_23_29/0.06)]">
                    <textarea
                      id="decline-msg"
                      rows={2}
                      maxLength={300}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={`e.g. “So sorry ${first}, I'm travelling that day — would love to chat another time!”`}
                      className="w-full resize-none bg-transparent text-sm leading-[21px] text-ink-strong outline-none placeholder:text-[#a6a6ad] focus-visible:outline-none"
                    />
                    <p className="text-right text-[11px] text-muted">{message.length} / 300</p>
                  </div>
                </div>

                <label className="mt-5 flex cursor-pointer gap-3">
                  <input type="checkbox" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} className="peer sr-only" />
                  <span className="mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-[5px] border border-line-strong bg-white text-white transition-colors peer-checked:border-ink-strong peer-checked:bg-ink-strong peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
                    <Check size={12} weight="bold" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-ink-strong">Send my booking link so {first} can pick another time</span>
                    <span className="block text-xs text-muted">They&apos;ll see your open times for the next 30 days.</span>
                  </span>
                </label>

                <p className="mt-5 flex items-center gap-2.5 rounded-[10px] bg-[#f5f6f9] px-3.5 py-3 text-xs text-ink-strong">
                  <CreditCard size={14} className="text-muted" /> {first} gets her {inr(request.price)} back automatically. The slot opens up for others.
                </p>

                <div className="mt-5 flex justify-end gap-2">
                  <Dialog.Close asChild><Btn className="h-[41px] px-4">Cancel</Btn></Dialog.Close>
                  <Btn
                    variant="danger"
                    className="h-[41px] px-[18px]"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      await new Promise((r) => setTimeout(r, 500));
                      setBusy(false);
                      onConfirm(request);
                    }}
                  >
                    {busy ? "Declining…" : "Decline request"}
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
