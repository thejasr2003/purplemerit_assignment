"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OTPInput, type SlotProps } from "input-otp";
import { motion, useAnimationControls } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { cn } from "@/lib/cn";
import { AuthCard, BackLink, StepHeading } from "./AuthCard";
import { useAuth } from "../store";
import { api, ApiError, DEMO } from "@/lib/mock-api";
import { useHydrated } from "./useHydrated";

function Slot({ char, isActive, hasFakeCaret, invalid }: SlotProps & { invalid: boolean }) {
  return (
    <div
      className={cn(
        "relative grid size-12 place-items-center rounded-field border bg-surface font-inter text-xl font-medium leading-6 transition-[border-color,box-shadow] duration-150 sm:size-14",
        invalid ? "border-danger text-danger" : "border-line text-ink-black",
        isActive && !invalid && "border-ink shadow-[0_0_0_3px_rgb(53_50_65/0.08)]",
      )}
    >
      {char ? (
        <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 600, damping: 28 }}>
          {char}
        </motion.span>
      ) : null}
      {hasFakeCaret ? <span className="absolute h-5 w-px animate-pulse bg-ink" /> : null}
    </div>
  );
}

/** 3e — OTP Verification */
export function OtpCard() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { phone, signIn } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(30);
  const shake = useAnimationControls();

  useEffect(() => {
    if (hydrated && !phone) router.replace("/login");
  }, [hydrated, phone, router]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = async (value = code) => {
    if (value.length < 6) return;
    setLoading(true);
    setError(null);
    try {
      await api.verifyOtp(value);
      signIn({ onboarded: false });
      router.push("/onboarding/profile");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
      setLoading(false);
      shake.start({ x: [0, -8, 8, -6, 6, -3, 0], transition: { duration: 0.4 } });
    }
  };

  const resend = async () => {
    await api.sendOtp(phone);
    setSeconds(30);
    setCode("");
    setError(null);
    toast.success("New code sent", { description: `Demo code: ${DEMO.otp}` });
  };

  return (
    <AuthCard>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void verify();
        }}
        className="flex flex-col gap-6 p-6 sm:p-12"
      >
        <div className="flex"><BackLink href="/login" /></div>
        <StepHeading title="Enter verification code" subtitle={<>We sent a 6-digit code to {hydrated ? phone : ""}.</>} />
        <motion.div animate={shake} className="flex flex-col gap-6">
          <OTPInput
            maxLength={6}
            value={code}
            autoFocus
            inputMode="numeric"
            pattern="^[0-9]*$"
            aria-label="6-digit verification code"
            aria-describedby={error ? "otp-error" : undefined}
            onChange={(v) => {
              setCode(v);
              if (error) setError(null);
            }}
            onComplete={(v: string) => void verify(v)}
            containerClassName="flex items-center justify-between"
            render={({ slots }) => (
              <>
                {slots.map((s, i) => (
                  <Slot key={i} {...s} invalid={!!error} />
                ))}
              </>
            )}
          />
          <FieldError id="otp-error" message={error} />
        </motion.div>
        <p className="flex justify-center gap-1 text-xs leading-4 text-muted">
          Didn&apos;t get a code?
          {seconds > 0 ? (
            <span className="tabular-nums text-ink">Resend in 00:{String(seconds).padStart(2, "0")}</span>
          ) : (
            <button type="button" onClick={resend} className="font-semibold text-ink underline-offset-2 hover:underline">
              Resend code
            </button>
          )}
        </p>
        <Button type="submit" disabled={code.length < 6} loading={loading}>Verify</Button>
      </form>
    </AuthCard>
  );
}
