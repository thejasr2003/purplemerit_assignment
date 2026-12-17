"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { CalendarBlank, Clock, CreditCard, VideoCamera, Phone, X } from "@phosphor-icons/react";
import { inr, type CallRequest } from "../data";
import { Btn } from "./Primitives";

/** C23 — Calls: View details · Fan request (Side panel). 500w, full height. */
export function DetailsSheet({ request, onClose, onAccept, onDecline }: {
  request: CallRequest | null;
  onClose: () => void;
  onAccept: (r: CallRequest) => void;
  onDecline: (r: CallRequest) => void;
}) {
  const first = request?.name.split(" ")[0];
  return (
    <Dialog.Root open={!!request} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {request ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div className="fixed inset-0 z-40 bg-[#18171d]/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.aside
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 380, damping: 40 }}
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[500px] flex-col rounded-l-[20px] bg-white px-7 pb-7 pt-7 shadow-[-12px_0_40px_rgb(0_0_0/0.12)]"
              >
                <div className="flex items-start gap-4 border-b border-line pb-6">
                  <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-[#f5f6f9] text-lg font-semibold text-ink-strong">{request.name[0]}</span>
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="text-xl font-semibold text-ink-strong">{request.name}</Dialog.Title>
                    <Dialog.Description className="mt-0.5 text-sm text-muted">{request.handle} · Fan since {request.fanSince}</Dialog.Description>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {request.firstTime ? <span className="rounded-full bg-[#f5f6f9] px-2.5 py-[3px] text-[11px] font-medium text-ink-strong">First-time booking</span> : <span className="rounded-full bg-[#f5f6f9] px-2.5 py-[3px] text-[11px] font-medium text-ink-strong">{request.note}</span>}
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4e5] px-2.5 py-[3px] text-[11px] font-medium text-[#b06810]"><Clock size={11} /> Respond in {request.respondIn}</span>
                    </div>
                  </div>
                  <Dialog.Close aria-label="Close" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-chip"><X size={18} /></Dialog.Close>
                </div>

                <dl className="flex flex-col gap-5 pt-6">
                  {[
                    { icon: request.kind === "video" ? VideoCamera : Phone, k: "Call", v: `${request.kind === "video" ? "Video" : "Voice"} call · ${request.minutes} min` },
                    { icon: CalendarBlank, k: "When", v: `${request.date} · ${request.time} IST`, s: request.conflict ? "1 other request for this time — the first one you accept gets the slot" : undefined },
                    { icon: CreditCard, k: "Payment", v: `${inr(request.price)} paid`, s: `Held safely until you accept. Refunded to ${first} automatically if you decline.` },
                  ].map((row, i) => (
                    <motion.div key={row.k} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.05 }} className="flex gap-3.5">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f5f6f9] text-muted"><row.icon size={14} /></span>
                      <div>
                        <dt className="text-xs text-muted">{row.k}</dt>
                        <dd className="text-sm font-semibold text-ink-strong">{row.v}</dd>
                        {row.s ? <dd className="mt-1 text-xs leading-[18px] text-muted">{row.s}</dd> : null}
                      </div>
                    </motion.div>
                  ))}
                </dl>

                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-5 rounded-xl bg-[#f5f6f9] p-4">
                  <p className="text-xs font-medium text-muted">Message from {first}</p>
                  <p className="mt-1.5 text-sm leading-[21px] text-ink-strong">“{request.message}”</p>
                </motion.div>

                <div className="mt-auto flex justify-end gap-2.5 border-t border-line pt-4">
                  <Btn variant="danger-outline" className="h-[41px] px-[18px]" onClick={() => onDecline(request)}>Decline</Btn>
                  <Btn variant="dark" className="h-[41px] px-[18px]" onClick={() => onAccept(request)}>Accept</Btn>
                </div>
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
