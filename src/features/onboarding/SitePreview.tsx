"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CaretDown, Image as ImageIcon, PaperPlaneTilt, PushPin, SealCheck, Lock, Play } from "@phosphor-icons/react";
import { SITE_COLORS, SITE_FONTS } from "./theme";
import type { SiteColor, SiteFont } from "@/features/auth/store";

/**
 * "1a — Creator Website Home (Desktop)". Authored at its native 1440px width and scaled to fit
 * the browser chrome (Figma scale 791/1440 = 0.5493), so the preview stays crisp and live.
 */
const SITE_W = 1440;

function Placeholder({ className = "", label }: { className?: string; label?: string }) {
  return (
    <div className={`grid place-items-center bg-[#cfcdca] text-[#6c6c77] ${className}`}>
      {label ? <span className="text-[24px] font-semibold text-white">{label}</span> : <ImageIcon size={20} />}
    </div>
  );
}

export function SitePreview({ color, font, firstName, lastName, username, avatar }: {
  color: SiteColor;
  font: SiteFont;
  firstName: string;
  lastName: string;
  username: string;
  avatar: string | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(791 / SITE_W);
  const [innerH, setInnerH] = useState(2000);
  useEffect(() => {
    const el = ref.current;
    const inner = innerRef.current;
    if (!el || !inner) return;
    const ro = new ResizeObserver(() => {
      setScale(el.clientWidth / SITE_W);
      setInnerH(inner.offsetHeight);
    });
    ro.observe(el);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  const c = SITE_COLORS.find((x) => x.id === color)!;
  const f = SITE_FONTS.find((x) => x.id === font)!;
  const name = [firstName, lastName].filter(Boolean).join(" ") || "Maya Chen";
  const accent = { backgroundColor: c.hex };

  return (
    <div ref={ref} className="h-full w-full overflow-y-auto overflow-x-hidden [scrollbar-width:thin]">
      <div style={{ height: innerH * scale }}>
      <div ref={innerRef} style={{ width: SITE_W, transform: `scale(${scale})`, transformOrigin: "top left", fontFamily: f.cssVar }}>
        <motion.div
          key={`${color}-${font}`}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="bg-white text-[#353241]"
        >
          {/* Header · Sticky */}
          <header className="flex h-[73px] items-center justify-between border-b border-[#e2e0e6] px-10">
            <nav className="flex gap-8 text-[16px] font-semibold">
              <span className="border-b-2 border-[#353241] pb-1">Home</span>
              <span className="pb-1 text-[#5f5f69]">Exclusive</span>
            </nav>
            <div className="flex items-center gap-5 text-[16px] font-semibold">
              <span>Log In</span>
              <span className="rounded-lg px-6 py-3 text-white transition-colors duration-300" style={accent}>Join</span>
              <span className="grid size-9 place-items-center rounded-[18px] bg-[#fafaf8]"><PaperPlaneTilt size={18} /></span>
            </div>
          </header>

          <div className="mx-auto grid w-[1280px] grid-cols-[384px_550px_300px] gap-6 pt-7">
            {/* Column 1 · Profile */}
            <div className="flex flex-col gap-6">
              <div className="rounded-[24px] bg-[#f1f0ec] pb-5">
                <div className="relative">
                  <div className="relative h-[400px] overflow-hidden rounded-[24px]">
                    <Image src="/assets/site/cover.webp" alt="" fill sizes="384px" className="object-cover" />
                  </div>
                  <div className="absolute -bottom-[54px] left-1/2 size-[108px] -translate-x-1/2 rounded-full p-[6px] transition-colors duration-300" style={accent}>
                    <div className="relative size-full overflow-hidden rounded-full border-2 border-white bg-[#d9d9d9]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={avatar ?? "/assets/site/avatar.webp"} alt="" className="size-full object-cover" />
                    </div>
                  </div>
                </div>
                <div className="mt-[62px] flex flex-col items-center gap-3 px-6 text-center">
                  <p className="flex items-center gap-1.5 text-[22px] font-semibold">{name} <SealCheck size={18} className="text-[#5f5f69]" /></p>
                  <p className="text-[13px] leading-[18px] text-[#5f5f69]">
                    Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that feels good, one mindful step at a time{" "}
                    <span className="font-semibold" style={{ color: c.hex }}>see more</span>
                  </p>
                  <div className="mt-2 flex w-full gap-3">
                    <span className="flex-1 rounded-lg py-3.5 text-[16px] font-semibold text-white transition-colors duration-300" style={accent}>Send Enquiry</span>
                    <span className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#e2e0e6] bg-white py-3.5 text-[16px] font-semibold">Connect <CaretDown size={14} /></span>
                  </div>
                </div>
              </div>
              <div className="rounded-[24px] bg-[#f1f0ec] p-4">
                <p className="mb-4 text-[18px] font-semibold">Highlights</p>
                <div className="flex gap-2">
                  {["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map((h) => (
                    <div key={h} className="flex flex-col items-center gap-2">
                      <div className="size-[60px] rounded-xl" style={{ background: "repeating-conic-gradient(#e2e0e6 0 25%, #f7f6f3 0 50%) 0 0 / 12px 12px" }} />
                      <span className="text-[10px] font-medium text-[#5f5f69]">{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2 · Posts Feed */}
            <div className="flex flex-col gap-3.5">
              <div className="flex gap-2.5 text-[14px] font-semibold">
                <span className="rounded-full bg-[#353241] px-4 py-2 text-white">All</span>
                <span className="rounded-full border border-[#e2e0e6] px-4 py-2 text-[#5f5f69]">Members Only</span>
                <span className="rounded-full border border-[#e2e0e6] px-4 py-2 text-[#5f5f69]">Public</span>
              </div>
              <p className="text-[15px] font-semibold">Recent</p>
              <p className="flex items-center gap-2 text-[13px] text-[#6c6c77]"><PushPin size={14} /> <b className="font-semibold">Pinned</b> 1h ago</p>
              <div className="grid h-[340px] grid-cols-[1fr_115px_115px] grid-rows-2 gap-[2px] overflow-hidden rounded-2xl">
                <Placeholder className="row-span-2" />
                <Placeholder /><Placeholder /><Placeholder />
                <Placeholder className="!bg-[#4a4a4f]" label="+3" />
              </div>
              <p className="text-[16px] font-medium">Sunday market haul + what&apos;s in my studio bag this week</p>
              <div className="my-3 h-px bg-[#f0eeeb]" />
              <p className="text-[13px] text-[#6c6c77]">2h ago</p>
              <p className="text-[15px] leading-[20px]">Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students&apos; bodies, rest is a practice not a reward, and the...</p>
              <p className="text-[13px] font-semibold">see more</p>
              <div className="my-3 h-px bg-[#f0eeeb]" />
              <p className="text-[13px] text-[#6c6c77]">5h ago</p>
              <div className="grid h-[340px] grid-cols-[1fr_230px] grid-rows-2 gap-[2px] overflow-hidden rounded-2xl">
                <Placeholder className="row-span-2" /><Placeholder /><Placeholder />
              </div>
              <p className="text-[16px] font-medium">Studio shoot</p>
              <div className="my-3 h-px bg-[#f0eeeb]" />
              <p className="text-[13px] text-[#6c6c77]">18h ago</p>
              <div className="relative grid h-[300px] place-items-center overflow-hidden rounded-2xl bg-[#2a2930]">
                <span className="grid size-14 place-items-center rounded-full bg-white/90"><Play size={22} weight="fill" /></span>
                <span className="absolute bottom-3 right-3 rounded bg-black/60 px-2 py-0.5 text-[12px] font-semibold text-white">0:48</span>
              </div>
              <p className="text-[16px] font-medium">Quick tip: reset your breath before a hard set</p>
              <div className="my-3 h-px bg-[#f0eeeb]" />
              <div className="relative grid h-[300px] place-items-center overflow-hidden rounded-2xl bg-[#d9d7d3]">
                <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14px] font-semibold"><Lock size={14} /> Unlock · ₹99</span>
              </div>
              <p className="pb-10 text-[16px] font-medium">Full studio walkthrough + gear list (members bonus cut)</p>
            </div>

            {/* Column 3 · Announcements + Subscriptions */}
            <div className="flex flex-col gap-5">
              <div className="relative h-[282px] overflow-hidden rounded-[22px] p-5 text-white transition-colors duration-300" style={{ background: `linear-gradient(135deg, ${c.hex}, ${c.deep})` }}>
                <div className="absolute -right-16 -top-16 size-[200px] rounded-full bg-white/10" />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide">● Upcoming event</span>
                <p className="mt-[110px] text-[20px] font-semibold leading-[25px]">Live Q&amp;A: Building a Slow Morning Routine</p>
                <p className="mt-2 text-[11px] opacity-70">Sun, Apr 14 · 9:00 AM</p>
                <span className="mt-2 inline-block rounded-md bg-white px-3 py-1.5 text-[11px] font-semibold text-[#353241]">Set Reminder</span>
              </div>
              <div className="flex justify-center gap-1"><span className="h-1 w-4 rounded-full bg-[#353241]" /><span className="size-1 rounded-full bg-[#d0cecb]" /><span className="size-1 rounded-full bg-[#d0cecb]" /></div>
              <div className="flex items-center justify-between"><p className="text-[16px] font-semibold">Subscriptions</p><span className="text-[11px] font-semibold">View all ›</span></div>
              {[
                { t: "Community", p: "₹199", d: "Community posts & Lives" },
                { t: "Inner Circle", p: "₹599", d: "Everything + 1:1 access" },
              ].map((s) => (
                <div key={s.t} className="rounded-2xl border border-[#e2e0e6] bg-[#f1f0ec] p-5">
                  <p className="text-[14px] font-semibold">{s.t}</p>
                  <p className="mt-1 text-[22px] font-semibold">{s.p} <span className="text-[11px] font-normal text-[#6c6c77]">/mo</span></p>
                  <p className="mt-1 text-[11px] text-[#6c6c77]">{s.d}</p>
                  <span className="mt-4 block rounded-lg py-3 text-center text-[14px] font-semibold text-white transition-colors duration-300" style={accent}>Subscribe</span>
                </div>
              ))}
            </div>
          </div>
          <footer className="mt-6 border-t border-[#e2e0e6] px-20 py-8 text-[13px] text-[#6c6c77]">© 2026 {name} · creators.app/{username || "mayachen"}</footer>
        </motion.div>
      </div>
      </div>
    </div>
  );
}
