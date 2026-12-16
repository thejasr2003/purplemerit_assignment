import { z } from "zod";

export const emailSchema = z.object({
  email: z.string().trim().min(1, "Please enter your email address.").email("Please enter a valid email address."),
});

export const phoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Please enter a valid mobile number."),
});

export const passwordSchema = z.object({ password: z.string().min(1, "Please enter your password.") });

export const newPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Password is too weak. Use 8+ characters with a mix of letters, numbers & symbols.")
    .refine(
      (v) => /[A-Za-z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v),
      "Password is too weak. Use 8+ characters with a mix of letters, numbers & symbols.",
    ),
});

export const profileSchema = z.object({
  firstName: z.string().trim().min(1, "Required"),
  lastName: z.string().trim().min(1, "Required"),
  username: z
    .string()
    .trim()
    .min(3, "At least 3 characters.")
    .max(30)
    .regex(/^[a-z0-9._]+$/, "Use lowercase letters, numbers, dots or underscores."),
});

export type EmailForm = z.infer<typeof emailSchema>;
export type PhoneForm = z.infer<typeof phoneSchema>;
export type ProfileForm = z.infer<typeof profileSchema>;
