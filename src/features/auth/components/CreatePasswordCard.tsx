"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { cn } from "@/lib/cn";
import { AuthCard, BackLink, EmailChip, StepHeading } from "./AuthCard";
import { PasswordField } from "./PasswordField";
import { useAuth } from "../store";
import { newPasswordSchema } from "../schema";
import { api } from "@/lib/mock-api";
import { useHydrated } from "./useHydrated";

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (pw.length >= 12) s++;
  return s;
}

/** 3c — Continue with Email (New Account) */
export function CreatePasswordCard() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { email, signIn } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const score = strength(password);

  useEffect(() => {
    if (hydrated && !email) router.replace("/login");
  }, [hydrated, email, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = newPasswordSchema.safeParse({ password });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Invalid password");
    setLoading(true);
    await api.createAccount(email);
    signIn({ onboarded: false });
    router.push("/onboarding/profile");
  };

  return (
    <AuthCard>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6 p-6 sm:p-12">
        <div className="flex"><BackLink href="/login" /></div>
        <EmailChip email={hydrated ? email : ""} />
        <StepHeading title="Create a password" subtitle="You're creating a new Creators.app account." />
        <div className="flex flex-col gap-3">
          <label htmlFor="new-password" className="sr-only">New password</label>
          <PasswordField
            id="new-password"
            autoFocus
            autoComplete="new-password"
            value={password}
            invalid={!!error}
            aria-describedby="password-help"
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
          />
          <AnimatePresence initial={false}>
            {password && !error ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex gap-1.5 overflow-hidden"
                aria-hidden
              >
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-chip">
                    <motion.span
                      className={cn("block h-full rounded-full", score <= 1 ? "bg-danger" : score === 2 ? "bg-[#f5a524]" : "bg-[#30a46c]")}
                      initial={false}
                      animate={{ width: i < score ? "100%" : "0%" }}
                      transition={{ duration: 0.25 }}
                    />
                  </span>
                ))}
              </motion.div>
            ) : null}
          </AnimatePresence>
          {error ? (
            <FieldError id="password-help" message={error} />
          ) : (
            <p id="password-help" className="font-inter text-xs leading-[14.5px] text-subtle">
              Use 8+ characters with a mix of letters, numbers &amp; symbols.
            </p>
          )}
        </div>
        <Button type="submit" disabled={!password} loading={loading}>Create Account</Button>
      </form>
    </AuthCard>
  );
}
