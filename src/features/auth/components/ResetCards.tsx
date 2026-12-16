"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { AuthCard, BackLink, EmailChip, StepHeading } from "./AuthCard";
import { useAuth } from "../store";
import { api } from "@/lib/mock-api";
import { useHydrated } from "./useHydrated";

function useEmailGuard() {
  const router = useRouter();
  const hydrated = useHydrated();
  const email = useAuth((s) => s.email);
  useEffect(() => {
    if (hydrated && !email) router.replace("/login");
  }, [hydrated, email, router]);
  return hydrated ? email : "";
}

/** 3b-recovery-1 — Reset Password (Request) */
export function ResetRequestCard() {
  const router = useRouter();
  const email = useEmailGuard();
  const [loading, setLoading] = useState(false);
  return (
    <AuthCard>
      <div className="flex flex-col gap-6 p-6 sm:p-12">
        <div className="flex"><BackLink href="/login/password" /></div>
        <EmailChip email={email} />
        <StepHeading title="Reset your password" subtitle="We'll send a reset link to the email above." />
        <Button
          loading={loading}
          onClick={async () => {
            setLoading(true);
            await api.sendReset(email);
            router.push("/login/reset/sent");
          }}
        >
          Send Reset Link
        </Button>
      </div>
    </AuthCard>
  );
}

/** 3b-recovery-2 — Check Your Inbox */
export function ResetSentCard() {
  const router = useRouter();
  const email = useEmailGuard();
  return (
    <AuthCard>
      <div className="flex flex-col gap-6 p-6 sm:p-12">
        <div className="flex"><BackLink href="/login/reset" /></div>
        <EmailChip email={email} />
        <StepHeading title="Check your inbox" subtitle={<>We&apos;ve sent a password reset link to {email}.</>} />
        <Button onClick={() => router.push("/login/password")}>Back to Log In</Button>
        <p className="text-xs leading-4 text-muted">
          Didn&apos;t get it?{" "}
          <button
            type="button"
            className="underline-offset-2 hover:text-ink hover:underline"
            onClick={async () => {
              await api.sendReset(email);
              toast.success("Reset link sent again");
            }}
          >
            Resend link
          </button>
        </p>
      </div>
    </AuthCard>
  );
}
