"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Warning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { FieldError } from "@/components/ui/FieldError";
import { UserGlyph } from "@/components/ui/UserGlyph";
import { cn } from "@/lib/cn";
import { api, ApiError } from "@/lib/mock-api";
import { profileSchema, type ProfileForm } from "../schema";
import { useAuth } from "../store";
import { CropDialog } from "./CropDialog";
import { useHydrated } from "./useHydrated";

const ACCEPT = ["image/png", "image/jpeg"];

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium leading-[15.7px] text-muted">{label}</label>
      {children}
    </div>
  );
}

/** 3f — Profile Completion (Creator). Card 440, r16, p48/40, gap24, Inter. */
export function ProfileCard() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { profile, setProfile, email } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [usernameTaken, setUsernameTaken] = useState(false);
  const [checking, setChecking] = useState(false);

  const { register, handleSubmit, control, setValue, reset, formState } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    mode: "onChange",
    defaultValues: { firstName: "", lastName: "", username: "" },
  });

  useEffect(() => {
    if (!hydrated) return;
    const guess = email ? email.split("@")[0].toLowerCase().replace(/[^a-z0-9._]/g, "") : "";
    reset({ firstName: profile.firstName, lastName: profile.lastName, username: profile.username || guess });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const [firstName, lastName, username] = useWatch({ control, name: ["firstName", "lastName", "username"] });
  const avatar = profile.avatar;
  const suggestions = [
    `${firstName || "aanya"}.${lastName || "kapoor"}`.toLowerCase().replace(/[^a-z0-9._]/g, ""),
    `${username}_k`.slice(0, 30),
    `its${username}`.slice(0, 30),
  ];

  const onFile = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPT.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setUploadError("This file is too large. Please use a PNG or JPG under 5MB.");
      if (!ACCEPT.includes(file.type)) setUploadError("Unsupported file. Please use a PNG or JPG under 5MB.");
      return;
    }
    setUploadError(null);
    setPendingFile(file);
    setUploadFailed(false);
    setCropSrc(URL.createObjectURL(file));
  };

  const saveCrop = async (dataUrl: string) => {
    setSaving(true);
    try {
      // Demo: a file named *fail* simulates a network failure → "Upload failed" state.
      if (pendingFile?.name.toLowerCase().includes("fail")) throw new ApiError("Upload failed");
      await new Promise((r) => setTimeout(r, 700));
      setProfile({ avatar: dataUrl });
      setCropSrc(null);
    } catch {
      setUploadFailed(true);
      setCropSrc(null);
    } finally {
      setSaving(false);
    }
  };

  const onSubmit = async (data: ProfileForm) => {
    setChecking(true);
    const { available } = await api.checkUsername(data.username);
    setChecking(false);
    if (!available) return setUsernameTaken(true);
    setProfile(data);
    router.push("/onboarding/website");
  };

  const valid = formState.isValid && !usernameTaken;
  const usernameReg = register("username", {
    onChange: () => setUsernameTaken(false),
    setValueAs: (v: string) => v.toLowerCase(),
  });

  return (
    <div className="flex min-h-dvh justify-center px-4 py-10 sm:pt-[222px]">
      <motion.section
        layout
        transition={{ layout: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }}
        className="h-fit w-full max-w-[440px] rounded-card-sm border border-line bg-white px-6 py-12 font-inter shadow-card sm:px-10"
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-6 text-center">
            <h1 className="text-[28px] font-bold leading-[33.9px] text-ink">Complete your profile</h1>
            <p className="text-sm leading-[16.9px] text-muted">This is how fans will see you.</p>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label={avatar ? "Replace profile photo" : "Upload profile photo"}
              className="group relative size-[90px] rounded-full"
            >
              <span
                className={cn(
                  "grid size-full place-items-center overflow-hidden rounded-full bg-[#d9d9d9] text-[#7a7a7a] transition-[box-shadow,transform] duration-200 group-hover:scale-[1.03]",
                  uploadError && "ring-2 ring-inset ring-danger",
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {avatar ? (
                    <motion.img key="img" src={avatar} alt="" className="size-full object-cover" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} />
                  ) : (
                    <motion.span key="glyph" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <UserGlyph />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              {!avatar ? (
                <span className="absolute bottom-0 right-0 grid size-[22px] place-items-center rounded-full bg-ink text-white transition-transform group-hover:scale-110">
                  <Plus size={12} weight="bold" />
                </span>
              ) : null}
            </button>
            {avatar ? (
              <button type="button" onClick={() => fileRef.current?.click()} className="text-[13px] font-medium leading-4 text-muted hover:text-ink">
                Replace Photo
              </button>
            ) : null}
            <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="sr-only" tabIndex={-1} onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
          </div>

          <AnimatePresence initial={false}>
            {uploadError ? (
              <motion.p
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="-my-2 flex items-center gap-1.5 overflow-hidden text-xs leading-[14.5px] text-danger-text"
              >
                <Warning size={16} className="shrink-0" /> {uploadError}
              </motion.p>
            ) : null}
          </AnimatePresence>

          <div className="flex w-full flex-col gap-6">
            <div className="flex w-full gap-3">
              <Field label="First Name" id="firstName">
                <TextField id="firstName" autoComplete="given-name" placeholder="First name" className="font-inter" {...register("firstName")} />
              </Field>
              <Field label="Last Name" id="lastName">
                <TextField id="lastName" autoComplete="family-name" placeholder="Last name" className="font-inter" {...register("lastName")} />
              </Field>
            </div>

            <Field label="Username" id="username">
              <TextField
                id="username"
                autoComplete="username"
                placeholder="Choose a username"
                className="font-inter"
                invalid={usernameTaken || !!formState.errors.username}
                aria-describedby="username-help"
                {...usernameReg}
              />
              <div className="mt-1.5 flex flex-col gap-2">
                <FieldError
                  id="username-help"
                  message={usernameTaken ? "This username is already taken." : formState.errors.username?.message && username ? formState.errors.username.message : null}
                />
                <AnimatePresence initial={false}>
                  {usernameTaken ? (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex flex-wrap items-center gap-2 overflow-hidden text-xs">
                      <span className="text-muted">Try:</span>
                      {suggestions.map((s, i) => (
                        <motion.button
                          key={s}
                          type="button"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0, transition: { delay: 0.05 * i } }}
                          onClick={() => {
                            setValue("username", s, { shouldValidate: true });
                            setUsernameTaken(false);
                          }}
                          className="rounded-full bg-chip px-2.5 py-1 text-ink transition-colors hover:bg-[#e6e4de]"
                        >
                          {s}
                        </motion.button>
                      ))}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </Field>
          </div>

          <p className="text-xs leading-[14.5px] text-subtle">creators.app/{username || "username"}</p>

          <Button
            type="submit"
            variant={avatar && valid ? "brand" : "primary"}
            disabled={!valid}
            loading={checking}
            className={cn("font-inter font-medium", uploadError && "disabled:bg-disabled-strong disabled:text-white")}
          >
            Continue
          </Button>
        </form>
      </motion.section>

      <CropDialog
        src={cropSrc}
        failed={uploadFailed}
        saving={saving}
        onCancel={() => {
          setCropSrc(null);
          setUploadFailed(false);
        }}
        onRetry={() => {
          setUploadFailed(false);
          fileRef.current?.click();
        }}
        onSave={saveCrop}
      />
    </div>
  );
}
