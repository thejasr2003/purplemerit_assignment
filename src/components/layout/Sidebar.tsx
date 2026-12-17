"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  BookOpen, CalendarBlank, CaretRight, CaretUpDown, ChartBar, ChatCircle, Handshake, House, Images, Lightning,
  SignOut, ArrowCounterClockwise, Bell, VideoCamera, Wallet,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { useAuth } from "@/features/auth/store";
import { useBookings } from "@/features/bookings/store";
import { useHydrated } from "@/features/auth/components/useHydrated";
import { showCallNotification } from "@/features/bookings/components/CallNotification";

const NAV = [
  { group: "Overview", items: [
    { label: "Home", icon: House, href: "/home" },
    { label: "Bookings", icon: CalendarBlank, href: "/bookings" },
    { label: "Messages", icon: ChatCircle, href: "/messages" },
    { label: "Analytics", icon: ChartBar, href: "/analytics" },
  ] },
  { group: "Main", items: [
    { label: "Brands & Work", icon: Handshake, href: "/brands", badge: 3 },
    { label: "DM Automation", icon: Lightning, href: "/dm" },
    { label: "Scheduling Posts", icon: Images, href: "/posts" },
  ] },
  { group: "More", items: [
    { label: "Wallet & Earnings", icon: Wallet, href: "/wallet" },
    { label: "Learn & Earn", icon: BookOpen, href: "/learn" },
  ] },
];

const initials = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "AK";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const { profile, email, signOut } = useAuth();
  const { resetDemo, setPhase } = useBookings();
  const username = (hydrated && profile.username) || "aanya";
  const fullName = (hydrated && [profile.firstName, profile.lastName].filter(Boolean).join(" ")) || "Karina Dang";
  const mail = (hydrated && email) || "karinadang.design@gmail.com";

  return (
    <aside className="flex h-full w-[266px] flex-col border-r border-[#e4e4e7] bg-[#f5f6f9] px-[21px] pb-6 pt-6">
      <Link href="/bookings" className="flex items-center gap-2 px-0.5" onClick={onNavigate}>
        <span className="size-6 rounded-md bg-ink-strong" aria-hidden />
        <span className="text-[17px] font-semibold text-ink-strong">Creators.app</span>
      </Link>

      <p className="mt-6 text-xs uppercase text-muted">Your website</p>
      <a
        href={`https://creators.app/${username}`}
        onClick={(e) => { e.preventDefault(); toast(`creators.app/${username}`, { description: "Your public website (demo link)" }); }}
        className="mt-3 flex h-14 items-center gap-2.5 rounded-lg border border-line bg-white px-3 transition-colors hover:border-line-strong"
      >
        <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-ink-strong text-xs font-medium text-white">
          {hydrated && profile.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar} alt="" className="size-full object-cover" />
          ) : initials(fullName === "Karina Dang" ? "Aanya Kapoor" : fullName)}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm text-ink-strong">creators.app/{username}</span>
        <CaretRight size={14} className="text-muted" />
      </a>

      <nav className="mt-2 flex flex-1 flex-col overflow-y-auto" aria-label="Main">
        {NAV.map((g) => (
          <div key={g.group} className="mt-5">
            <p className="mb-2 px-2.5 text-xs uppercase text-muted">{g.group}</p>
            <ul className="flex flex-col gap-0.5">
              {g.items.map((it) => {
                const active = pathname.startsWith(it.href);
                const Icon = it.icon;
                return (
                  <li key={it.label}>
                    <Link
                      href={it.href === "/bookings" ? "/bookings" : "#"}
                      onClick={(e) => {
                        if (it.href !== "/bookings") {
                          e.preventDefault();
                          toast(`${it.label} isn't part of this assignment`, { description: "Login + Bookings flows are fully built." });
                        }
                        onNavigate?.();
                      }}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex h-11 items-center gap-2.5 rounded-lg px-2.5 text-base text-ink-strong transition-colors",
                        !active && "hover:bg-white/70",
                      )}
                    >
                      {active ? (
                        <motion.span layoutId="nav-active" className="absolute inset-0 rounded-lg border border-line bg-white" transition={{ type: "spring", stiffness: 500, damping: 40 }} />
                      ) : null}
                      <Icon size={16} className="relative text-muted" />
                      <span className="relative flex-1">{it.label}</span>
                      {"badge" in it && it.badge ? (
                        <span className="relative grid size-[18px] place-items-center rounded-full bg-danger text-[11px] font-medium text-white">{it.badge}</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <Dropdown.Root>
        <Dropdown.Trigger asChild>
          <button className="mt-4 flex h-[62px] items-center gap-2.5 rounded-lg border border-line bg-white px-3 text-left transition-colors hover:border-line-strong">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink-strong text-xs font-medium text-white">{initials(fullName)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] text-ink-strong">{fullName}</span>
              <span className="block truncate text-xs text-muted">{mail}</span>
            </span>
            <CaretUpDown size={16} className="shrink-0 text-muted" />
          </button>
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Content side="top" align="start" sideOffset={8} className="z-50 w-[240px] rounded-xl border border-line bg-white p-1.5 text-sm text-ink-strong shadow-[0_12px_32px_rgb(0_0_0/0.12)] data-[state=open]:animate-[pop_.15s_ease-out]">
            <Dropdown.Label className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wide text-muted">Demo controls</Dropdown.Label>
            <MenuItem icon={Bell} onSelect={() => { setPhase("join-window"); showCallNotification("soon"); }}>Simulate: call in 10 min</MenuItem>
            <MenuItem icon={VideoCamera} onSelect={() => { setPhase("started"); showCallNotification("started"); }}>Simulate: call started</MenuItem>
            <MenuItem icon={ArrowCounterClockwise} onSelect={() => { resetDemo(); toast.success("Demo data reset"); router.push("/bookings"); }}>Reset bookings demo</MenuItem>
            <Dropdown.Separator className="my-1 h-px bg-divider" />
            <MenuItem icon={SignOut} onSelect={() => { signOut(); resetDemo(); router.push("/login"); }}>Sign out</MenuItem>
          </Dropdown.Content>
        </Dropdown.Portal>
      </Dropdown.Root>
    </aside>
  );
}

function MenuItem({ icon: Icon, children, onSelect }: { icon: React.ElementType; children: React.ReactNode; onSelect: () => void }) {
  return (
    <Dropdown.Item onSelect={onSelect} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 outline-none data-[highlighted]:bg-chip">
      <Icon size={16} className="text-muted" /> {children}
    </Dropdown.Item>
  );
}
