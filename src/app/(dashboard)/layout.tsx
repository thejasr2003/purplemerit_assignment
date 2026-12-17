"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { List, X } from "@phosphor-icons/react";
import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-dvh bg-white">
      <div className="sticky top-0 hidden h-dvh shrink-0 lg:block">
        <Sidebar />
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
          <Dialog.Trigger asChild>
            <button aria-label="Open menu" className="grid size-9 place-items-center rounded-lg border border-line"><List size={18} /></button>
          </Dialog.Trigger>
          <span className="flex items-center gap-2 text-[15px] font-semibold"><span className="size-5 rounded bg-ink-strong" />Creators.app</span>
          <span className="size-9" />
        </div>
        <AnimatePresence>
          {open ? (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div className="fixed inset-0 z-40 bg-black/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div className="fixed inset-y-0 left-0 z-50" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: "spring", stiffness: 400, damping: 40 }}>
                  <Dialog.Title className="sr-only">Navigation</Dialog.Title>
                  <Sidebar onNavigate={() => setOpen(false)} />
                  <Dialog.Close aria-label="Close menu" className="absolute right-3 top-5 grid size-8 place-items-center rounded-lg text-muted hover:bg-white"><X size={16} /></Dialog.Close>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          ) : null}
        </AnimatePresence>
      </Dialog.Root>

      <main className="min-w-0 flex-1 px-4 pb-16 pt-[72px] sm:px-8 lg:pl-[34px] lg:pr-10 lg:pt-[34px]">{children}</main>
    </div>
  );
}
