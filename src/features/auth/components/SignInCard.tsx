"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { DeviceMobile, Envelope } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { FieldError } from "@/components/ui/FieldError";
import { AppleIcon, GoogleIcon } from "@/components/ui/BrandIcons";
import { AuthCard } from "./AuthCard";
import { emailSchema, phoneSchema } from "../schema";
import { useAuth } from "../store";
import { api } from "@/lib/mock-api";

function BrandMark() {
  // Figma "Brand Mark": 72x72 circle with a transparency-checker placeholder image.
  return (
    <div
      aria-hidden
      className="size-[72px] rounded-full opacity-60"
      style={{
        background: "repeating-conic-gradient(#d9d9d9 0 25%, #ffffff 0 50%) 0 0 / 9px 9px",
        boxShadow: "inset 0 0 12px 6px #fff",
      }}
    />
  );
}

export function SignInCard() {
  const router = useRouter();
  const { method, setMethod, setEmail, setPhone, email: savedEmail, phone: savedPhone } = useAuth();
  const [value, setValue] = useState(method === "email" ? savedEmail : savedPhone);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isEmail = method === "email";

  const switchMethod = () => {
    setMethod(isEmail ? "phone" : "email");
    setValue(isEmail ? savedPhone : savedEmail);
    setError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = isEmail ? emailSchema.safeParse({ email: value }) : phoneSchema.safeParse({ phone: value });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Invalid value");
    setError(null);
    setLoading(true);
    try {
      if (isEmail) {
        const { exists } = await api.lookupAccount(value);
        setEmail(value.trim(), !exists);
        router.push(exists ? "/login/password" : "/login/create");
      } else {
        await api.sendOtp(value);
        setPhone(value.trim());
        router.push("/login/verify");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const social = (name: string) => toast(`${name} sign-in is not part of this demo`, { description: "Use email or mobile number to continue." });

  const inputId = "signin-identifier";
  const errorId = "signin-error";

  return (
    <AuthCard>
      <form onSubmit={submit} noValidate className="flex flex-col items-center gap-6 px-6 pb-8 pt-12 sm:px-12">
        <BrandMark />
        <div className="flex w-full flex-col gap-1 text-center">
          <h1 className="text-xl font-semibold leading-7 text-ink">Welcome to Creators.app</h1>
          <p className="text-base leading-6 text-muted">Please sign in or sign up below.</p>
        </div>

        <div className="flex w-full flex-col gap-6">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <AnimatePresence mode="wait" initial={false}>
                <motion.label
                  key={method}
                  htmlFor={inputId}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="text-base font-semibold leading-6 text-ink"
                >
                  {isEmail ? "Email" : "Mobile number"}
                </motion.label>
              </AnimatePresence>
              <button
                type="button"
                onClick={switchMethod}
                className="inline-flex items-center gap-1.5 rounded text-base font-semibold leading-6 text-muted transition-colors hover:text-ink"
              >
                {isEmail ? <DeviceMobile size={16} /> : <Envelope size={16} />}
                {isEmail ? "Use Mobile Number" : "Use Email"}
              </button>
            </div>
            <div className="flex flex-col gap-6">
              <TextField
                id={inputId}
                key={method}
                autoFocus
                type={isEmail ? "email" : "tel"}
                inputMode={isEmail ? "email" : "tel"}
                autoComplete={isEmail ? "email" : "tel"}
                placeholder={isEmail ? "you@email.com" : "+91 98765 43210"}
                value={value}
                invalid={!!error}
                aria-describedby={error ? errorId : undefined}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError(null);
                }}
              />
              <FieldError id={errorId} message={error} />
            </div>
          </div>
          <Button type="submit" disabled={!value.trim()} loading={loading}>
            {isEmail ? "Continue with Email" : "Send Code"}
          </Button>
        </div>
      </form>

      <div className="h-px bg-divider" />

      {/* Figma: the phone variant (ACC-001a) drops the social section. */}
      <AnimatePresence initial={false}>
        {isEmail ? (
          <motion.div
            key="social"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-3 px-6 pb-12 pt-8 sm:px-12">
              <Button type="button" variant="social" size="md" onClick={() => social("Google")}>
                <GoogleIcon />
                Sign in with Google
              </Button>
              <Button type="button" variant="social" size="md" onClick={() => social("Apple")}>
                <AppleIcon />
                Sign in with Apple
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </AuthCard>
  );
}
