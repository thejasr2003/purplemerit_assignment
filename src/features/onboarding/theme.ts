import type { SiteColor, SiteFont } from "@/features/auth/store";

export const SITE_COLORS: { id: SiteColor; label: string; hex: string; deep: string }[] = [
  { id: "purple", label: "Purple", hex: "#592eff", deep: "#2a1a73" },
  { id: "charcoal", label: "Charcoal", hex: "#000100", deep: "#1b1b1f" },
  { id: "orange", label: "Orange", hex: "#ff4d00", deep: "#6b2306" },
  { id: "red", label: "Red", hex: "#e9281f", deep: "#62110d" },
];

export const SITE_FONTS: { id: SiteFont; label: string; cssVar: string }[] = [
  { id: "geist", label: "Geist", cssVar: "var(--font-geist)" },
  { id: "figtree", label: "Figtree", cssVar: "var(--font-figtree-face)" },
  { id: "dmsans", label: "DM Sans", cssVar: "var(--font-dmsans-face)" },
  { id: "urbanist", label: "Urbanist", cssVar: "var(--font-urbanist-face)" },
];
