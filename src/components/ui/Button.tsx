"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/cn";
import { Spinner } from "./Spinner";

type Variant = "primary" | "brand" | "social" | "outline" | "ghost" | "danger";
type Size = "lg" | "md" | "sm";

const variants: Record<Variant, string> = {
  // Figma: Button / primary — #18171d, white 600 16/24, r8, p8/24, h48
  primary: "bg-ink-strong text-white hover:bg-[#2b2a33] disabled:bg-disabled disabled:text-disabled-text",
  brand: "bg-brand text-white hover:bg-[#4a22e6] disabled:bg-disabled-strong",
  // Figma: Social Button — #fafaf8, 1px #e2e0e6 inside, r12, h42
  social: "bg-surface-warm text-ink border border-line rounded-social hover:bg-[#f3f2ee]",
  outline: "bg-surface text-ink-strong border border-line hover:bg-[#f7f6f3]",
  ghost: "bg-transparent text-muted hover:text-ink",
  danger: "bg-danger text-white hover:bg-[#d93b40]",
};

const sizes: Record<Size, string> = {
  lg: "h-12 px-6 text-base leading-6",
  md: "h-[42px] px-6 text-base leading-6",
  sm: "h-8 px-3 text-sm leading-5",
};

export interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "lg", loading, disabled, className, children, ...rest },
  ref,
) {
  const isDisabled = disabled || loading;
  return (
    <motion.button
      ref={ref}
      whileTap={isDisabled ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "relative inline-flex w-full select-none items-center justify-center gap-2.5 rounded-field font-semibold transition-colors duration-150 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : null}
      {children}
    </motion.button>
  );
});
