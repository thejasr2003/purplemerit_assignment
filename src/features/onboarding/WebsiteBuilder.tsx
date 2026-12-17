"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { CreditCard, Image as ImageIcon, LinkSimple } from "@phosphor-icons/react";
import { toast } from "sonner";
import { cn } from "@/lib/cn";
import { useAuth } from "@/features/auth/store";
import { useHydrated } from "@/features/auth/components/useHydrated";
import { SitePreview } from "./SitePreview";
import { SITE_COLORS, SITE_FONTS } from "./theme";

const fade = (i: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay: 0.06 * i, ease: [0.22, 1, 0.36, 1] as const },
});

/** 3g — Your Website (Preview + Customize) — New */
export function WebsiteBuilder() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { site, setSite, profile, completeOnboarding } = useAuth();
  const [busy, setBusy] = useState<"build" | "skip" | null>(null);
  const username = profile.username || "aanya";

  useEffect(() => {
    if (hydrated && !profile.username) router.replace("/onboarding/profile");
  }, [hydrated, profile.username, router]);

  const finish = async (kind: "build" | "skip") => {
    setBusy(kind);
    await new Promise((r) => setTimeout(r, 600));
    completeOnboarding();
    if (kind === "build") toast.success("Your website is live", { description: `creators.app/${username}` });
    router.push("/bookings");
  };

  return (
    <main className="min-h-dvh bg-white px-4 pb-16 pt-10 font-inter sm:px-12">
      <motion.header {...fade(0)} className="text-center">
        <h1 className="text-[30px] font-bold leading-[36.3px] text-ink">Here&apos;s your website</h1>
        <p className="mt-1 text-[15px] leading-[18.2px] text-muted">Preview and customize the look — you can always change this later.</p>
      </motion.header>

      <div className="mx-auto mt-[42px] grid max-w-[1344px] gap-6 lg:grid-cols-[800px_minmax(0,512px)] lg:gap-[23px]">
        {/* Browser Chrome: 800x763, r16, shadow 0 8 24 #000/8% */}
        <motion.div {...fade(1)} className="flex h-[520px] flex-col overflow-hidden rounded-card-sm border border-line bg-white shadow-[0_8px_24px_rgb(0_0_0/0.08)] sm:h-[763px]">
          <div className="flex h-11 shrink-0 items-center gap-2 bg-chip pl-4">
            <span className="size-2 rounded-full bg-[#d1d1d1]" />
            <span className="size-2 rounded-full bg-[#d1d1d1]" />
            <span className="size-2 rounded-full bg-[#d1d1d1]" />
            <span className="ml-2 rounded-full bg-white px-3 py-[5px] text-xs leading-[14.5px] text-subtle">creators.app/{hydrated ? username : "aanya"}</span>
          </div>
          <div className="min-h-0 flex-1">
            {hydrated ? (
              <SitePreview color={site.color} font={site.font} firstName={profile.firstName} lastName={profile.lastName} username={username} avatar={profile.avatar} />
            ) : null}
          </div>
        </motion.div>

        <div className="flex flex-col gap-4">
          {/* Customize Panel: 512w, r16, p28, gap24 */}
          <motion.section {...fade(2)} aria-labelledby="customize-title" className="flex flex-col gap-6 rounded-card-sm border border-line bg-white p-7 shadow-card lg:min-h-[574px]">
            <h2 id="customize-title" className="text-xl font-bold leading-[24.2px] text-ink">Make it yours</h2>
            <p className="text-[13px] leading-[15.7px] text-muted">Pick a look for your site. You can change this anytime.</p>

            <fieldset className="flex flex-col gap-6">
              <legend className="mb-6 text-[13px] font-medium leading-[15.7px] text-muted">Color</legend>
              <div className="flex gap-4" role="radiogroup" aria-label="Color">
                {SITE_COLORS.map((c) => {
                  const active = site.color === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSite({ color: c.id })}
                      className="group flex w-12 flex-col items-center gap-1.5"
                    >
                      <span className="relative grid size-12 place-items-center">
                        {active ? (
                          <motion.span layoutId="swatch-ring" className="absolute inset-0 rounded-full border-2 border-ink-black" transition={{ type: "spring", stiffness: 500, damping: 35 }} />
                        ) : null}
                        <span className="size-9 rounded-full transition-transform duration-200 group-hover:scale-110" style={{ backgroundColor: c.hex }} />
                      </span>
                      <span className="text-[11px] leading-[13.3px] text-subtle">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="flex flex-col">
              <legend className="mb-6 text-[13px] font-medium leading-[15.7px] text-muted">Font</legend>
              <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="Font">
                {SITE_FONTS.map((f) => {
                  const active = site.font === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSite({ font: f.id })}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-[10px] border bg-chip px-3.5 text-left transition-[border-color,box-shadow] duration-150",
                        active ? "border-ink-black shadow-[inset_0_0_0_0.5px_#17171c]" : "border-line hover:border-line-strong",
                      )}
                    >
                      <span className="text-lg leading-[23.4px] text-ink" style={{ fontFamily: f.cssVar }}>Aa</span>
                      <span className="text-[13px] leading-[15.7px] text-ink">{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </motion.section>

          <motion.ul {...fade(3)} className="flex flex-col gap-5 rounded-card-sm border border-line bg-white p-7 text-base text-muted shadow-card">
            <li className="flex items-center gap-3"><ImageIcon size={18} /> Post exclusive content for your subscribers</li>
            <li className="flex items-center gap-3"><CreditCard size={18} /> Sell memberships &amp; one-off unlocks</li>
            <li className="flex items-center gap-3"><LinkSimple size={18} /> Replace every other bio link with this one</li>
          </motion.ul>
        </div>
      </div>

      <motion.div {...fade(4)} className="mx-auto mt-[42px] flex max-w-[1344px] flex-col gap-4 sm:flex-row">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => finish("build")}
          disabled={!!busy}
          className="h-16 whitespace-nowrap rounded-field bg-brand px-5 text-[17px] font-medium text-white transition-colors hover:bg-[#4a22e6] disabled:opacity-80 sm:w-[278px]"
        >
          {busy === "build" ? "Publishing…" : "Complete Building the Website"}
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => finish("skip")}
          disabled={!!busy}
          className="h-16 whitespace-nowrap rounded-field border border-line bg-[#fafaf8] px-5 text-[17px] text-ink transition-colors hover:bg-chip sm:w-[217px]"
        >
          Skip to Dashboard
        </motion.button>
      </motion.div>
    </main>
  );
}
