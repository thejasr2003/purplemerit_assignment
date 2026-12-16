"use client";

import { AnimatePresence, motion } from "motion/react";
import { Warning } from "@phosphor-icons/react";

/** Inline error row: Warning 16 + 12/16 text, danger colour. */
export function FieldError({ id, message }: { id?: string; message?: string | null }) {
  return (
    <AnimatePresence initial={false}>
      {message ? (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, height: 0, y: -4 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="flex items-center gap-1.5 overflow-hidden text-xs leading-4 text-danger"
        >
          <Warning size={16} className="shrink-0 text-ink" aria-hidden />
          <span>{message}</span>
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}
