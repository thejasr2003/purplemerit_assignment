"use client";

import { toast } from "sonner";
import { VideoCamera, X } from "@phosphor-icons/react";

/** C51 / C51b — "Any page" call notification, top-right, 360w card. */
export function showCallNotification(kind: "soon" | "started") {
  toast.custom(
    (id) => (
      <div className="w-[360px] rounded-2xl border border-line bg-white p-4 font-sans shadow-[0_12px_32px_rgb(0_0_0/0.12)]">
        <div className="flex gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f5f6f9] text-sm font-semibold text-ink-strong">K</span>
          <div className="min-w-0 flex-1">
            <p className={`text-[11px] font-semibold uppercase tracking-wide ${kind === "started" ? "text-[#30a46c]" : "text-muted"}`}>
              {kind === "started" ? "● Live now" : "Starts in 10 min"}
            </p>
            <p className="mt-0.5 text-[15px] font-semibold text-ink-strong">
              {kind === "started" ? "Kabir is waiting in the lobby" : "Your call with Kabir is coming up"}
            </p>
            <p className="mt-0.5 text-xs text-muted">Kabir Singh · Video · 30 min</p>
          </div>
          <button aria-label="Dismiss" onClick={() => toast.dismiss(id)} className="-mr-1 -mt-1 grid size-7 place-items-center rounded-md text-muted hover:bg-chip"><X size={14} /></button>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => {
              toast.dismiss(id);
              if (kind === "soon") setTimeout(() => showCallNotification("soon"), 5000);
            }}
            className="h-9 flex-1 rounded-lg border border-line text-sm font-semibold text-ink-strong hover:bg-chip"
          >
            {kind === "started" ? "Dismiss" : "Remind me in 5 min"}
          </button>
          <button
            onClick={() => { toast.dismiss(id); toast.success("Opening lobby…", { description: "Video calls run in the native app (out of scope)." }); }}
            className={`flex h-9 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white ${kind === "started" ? "bg-[#30a46c] hover:bg-[#2b9461]" : "bg-ink-strong hover:bg-[#2b2a33]"}`}
          >
            <VideoCamera size={16} /> {kind === "started" ? "Join now" : "Open lobby"}
          </button>
        </div>
      </div>
    ),
    { position: "top-right", duration: 12000 },
  );
}
