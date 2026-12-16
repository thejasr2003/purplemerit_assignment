"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FieldError } from "@/components/ui/FieldError";
import { AuthCard, BackLink, EmailChip, StepHeading } from "./AuthCard";
import { PasswordField } from "./PasswordField";
import { useAuth } from "../store";
import { api, ApiError } from "@/lib/mock-api";
import { useHydrated } from "./useHydrated";

/** 3b — Continue with Email (Existing Account) */
export function PasswordCard() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { email, signIn } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hydrated && !email) router.replace("/login");
  }, [hydrated, email, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return setError("Please enter your password.");
    setLoading(true);
    setError(null);
    try {
      await api.login(email, password);
      // Dev note on 3a: existing accounts skip profile (3f) + website (3g).
      signIn({ onboarded: true });
      router.push("/bookings");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <AuthCard>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6 p-6 sm:p-12">
        <div className="flex"><BackLink href="/login" /></div>
        <EmailChip email={hydrated ? email : ""} />
        <StepHeading title="Enter your password" subtitle="Welcome back! Enter your password to continue." />
        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="sr-only">Password</label>
          <PasswordField
            id="password"
            autoFocus
            autoComplete="current-password"
            value={password}
            invalid={!!error}
            aria-describedby={error ? "password-error" : undefined}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(null);
            }}
          />
          <FieldError id="password-error" message={error} />
          <div className="flex justify-end">
            <Link href="/login/reset" className="text-base font-semibold leading-6 text-ink-strong hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>
        <Button type="submit" disabled={!password} loading={loading}>Log In</Button>
      </form>
    </AuthCard>
  );
}
