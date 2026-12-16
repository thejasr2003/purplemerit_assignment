"use client";

import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/** Figma "Auth Card": 560w, r24, 1px #e2e0e6, shadow 0 4 12 #000/8%, centered in a 960 viewport. */
export function AuthCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10">
      <section
        className={cn(
          "w-full max-w-[560px] overflow-hidden rounded-card border border-line bg-surface shadow-auth",
          className,
        )}
      >
        {children}
      </section>
    </div>
  );
}

export function BackLink({ href, label = "Back" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="-m-1 inline-flex size-6 items-center justify-center rounded-md text-muted transition-colors hover:bg-chip hover:text-ink"
    >
      <ArrowLeft size={16} />
    </Link>
  );
}

export function EmailChip({ email, editHref = "/login" }: { email: string; editHref?: string }) {
  return (
    <div className="flex h-14 items-center justify-between gap-3 rounded-field bg-chip px-4">
      <span className="truncate text-base leading-6 text-ink">{email}</span>
      <Link href={editHref} className="text-base font-semibold leading-6 text-ink-strong hover:underline">
        Edit
      </Link>
    </div>
  );
}

export function StepHeading({ title, subtitle }: { title: string; subtitle: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-lg font-medium leading-7 text-ink">{title}</h1>
      <p className="text-base leading-6 text-muted">{subtitle}</p>
    </div>
  );
}
