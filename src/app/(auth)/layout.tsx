"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { LandingBackdrop } from "@/components/layout/LandingBackdrop";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Figma: 3a uses white 80% + blur 4; every later step uses white 50% + blur 18.6.
  const light = pathname === "/login";
  return (
    <div className="relative min-h-dvh overflow-hidden bg-white">
      <LandingBackdrop />
      <motion.div
        aria-hidden
        className="absolute inset-0"
        initial={false}
        animate={{
          backgroundColor: light ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.5)",
          backdropFilter: light ? "blur(4px)" : "blur(18.6px)",
        }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
      <main className="relative z-10 min-h-dvh">{children}</main>
    </div>
  );
}
