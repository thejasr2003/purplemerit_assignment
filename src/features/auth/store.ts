"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type SiteColor = "purple" | "charcoal" | "orange" | "red";
export type SiteFont = "geist" | "figtree" | "dmsans" | "urbanist";

interface Profile {
  firstName: string;
  lastName: string;
  username: string;
  avatar: string | null;
}

interface AuthState {
  method: "email" | "phone";
  email: string;
  phone: string;
  isNewAccount: boolean;
  signedIn: boolean;
  onboarded: boolean;
  profile: Profile;
  site: { color: SiteColor; font: SiteFont };
  setMethod: (m: "email" | "phone") => void;
  setEmail: (e: string, isNew: boolean) => void;
  setPhone: (p: string) => void;
  signIn: (opts?: { onboarded?: boolean }) => void;
  setProfile: (p: Partial<Profile>) => void;
  setSite: (s: Partial<AuthState["site"]>) => void;
  completeOnboarding: () => void;
  signOut: () => void;
}

const SESSION_COOKIE = "ca_session";
const setCookie = (v: string | null) => {
  if (typeof document === "undefined") return;
  document.cookie = v
    ? `${SESSION_COOKIE}=${v}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`
    : `${SESSION_COOKIE}=; path=/; max-age=0`;
};

const emptyProfile: Profile = { firstName: "", lastName: "", username: "", avatar: null };

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      method: "email",
      email: "",
      phone: "",
      isNewAccount: true,
      signedIn: false,
      onboarded: false,
      profile: emptyProfile,
      site: { color: "purple", font: "geist" },
      setMethod: (method) => set({ method }),
      setEmail: (email, isNewAccount) => set({ email, isNewAccount, method: "email" }),
      setPhone: (phone) => set({ phone, method: "phone" }),
      signIn: (opts) => {
        const onboarded = opts?.onboarded ?? false;
        setCookie(onboarded ? "ready" : "onboarding");
        set({ signedIn: true, onboarded });
      },
      setProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      setSite: (site) => set((s) => ({ site: { ...s.site, ...site } })),
      completeOnboarding: () => {
        setCookie("ready");
        set({ onboarded: true });
      },
      signOut: () => {
        setCookie(null);
        set({ signedIn: false, onboarded: false, email: "", phone: "", profile: emptyProfile });
      },
    }),
    { name: "creators-auth", storage: createJSONStorage(() => localStorage), partialize: (s) => ({ ...s, profile: { ...s.profile, avatar: s.profile.avatar?.startsWith("blob:") ? null : s.profile.avatar } }) },
  ),
);
