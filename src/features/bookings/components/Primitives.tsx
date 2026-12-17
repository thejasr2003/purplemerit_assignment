"use client";

import Image from "next/image";
import { Clock, Phone, VideoCamera } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import type { CallKind } from "../data";

export function Person({ src, name, size = 24 }: { src: string; name: string; size?: number }) {
  return <Image src={src} alt={name} width={size} height={size} className="shrink-0 rounded-full" unoptimized />;
}

export function KindMeta({ kind, minutes, className }: { kind: CallKind; minutes: number; className?: string }) {
  const Icon = kind === "video" ? VideoCamera : Phone;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[11px] text-ink-strong", className)}>
      <Icon size={13} className="text-muted" /> {kind === "video" ? "Video" : "Voice"} · {minutes} min
    </span>
  );
}

export function RespondPill({ inText }: { inText: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4e5] px-2.5 py-[3px] text-[11px] font-medium text-[#b06810]">
      <Clock size={11} /> Respond in {inText}
    </span>
  );
}

export function SectionLabel({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <h2 className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.06em] text-muted">
      {children}
      {count !== undefined ? <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#f5f6f9] px-1 text-[11px] font-semibold text-ink-strong">{count}</span> : null}
    </h2>
  );
}

export function Btn({ variant = "outline", className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "outline" | "dark" | "danger" | "danger-outline" | "ghost" }) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex h-[34px] items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-[background-color,transform,border-color] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50",
        variant === "outline" && "border border-line bg-white text-ink-strong hover:border-line-strong hover:bg-[#fafaf8]",
        variant === "dark" && "bg-ink-strong text-white hover:bg-[#2b2a33]",
        variant === "danger" && "bg-[#e5484d] text-white hover:bg-[#d93b40]",
        variant === "danger-outline" && "border border-[#e5484d] bg-white text-[#e5484d] hover:bg-[#fff5f5]",
        variant === "ghost" && "text-ink-strong hover:bg-chip",
        className,
      )}
    />
  );
}
