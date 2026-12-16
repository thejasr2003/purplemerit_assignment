"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/cn";

export interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
  trailing?: React.ReactNode;
  wrapperClassName?: string;
}

/** Figma "Textfield": h56, px16, r8, 1px #e2e0e6 inside, 400 16/24. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { invalid, trailing, className, wrapperClassName, ...rest },
  ref,
) {
  return (
    <div
      className={cn(
        "group flex h-14 items-center rounded-field border bg-surface px-4 transition-[border-color,box-shadow] duration-150",
        invalid
          ? "border-danger shadow-[0_0_0_3px_rgb(229_72_77/0.12)]"
          : "border-line hover:border-line-strong focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgb(53_50_65/0.08)]",
        wrapperClassName,
      )}
    >
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-full w-full min-w-0 bg-transparent text-base leading-6 text-ink outline-none placeholder:text-subtle focus-visible:outline-none",
          className,
        )}
        {...rest}
      />
      {trailing}
    </div>
  );
});

export function useFieldId(prefix: string) {
  return `${prefix}-${useId().replace(/:/g, "")}`;
}
