/**
 * Frontend-only mock backend. Every call is async with realistic latency so the UI
 * exercises its loading/disabled/error states exactly as it would against a real API.
 */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const DEMO = {
  existingEmail: "aanya@example.com",
  password: "Password123!",
  phone: "+91 98765 43210",
  otp: "123456",
  takenUsernames: ["aanya", "maya", "creators", "admin"],
} as const;

export class ApiError extends Error {}

export const api = {
  async lookupAccount(identifier: string) {
    await wait(650);
    const id = identifier.trim().toLowerCase();
    return { exists: id === DEMO.existingEmail };
  },
  async login(email: string, password: string) {
    await wait(800);
    if (password !== DEMO.password) throw new ApiError("Incorrect password. Try again or reset it.");
    return { email };
  },
  async createAccount(email: string) {
    await wait(800);
    return { email };
  },
  async sendOtp(phone: string) {
    await wait(700);
    return { phone };
  },
  async verifyOtp(code: string) {
    await wait(700);
    if (code !== DEMO.otp) throw new ApiError("That code didn't match. Try again.");
    return { ok: true };
  },
  async sendReset(email: string) {
    await wait(700);
    return { email };
  },
  async checkUsername(username: string) {
    await wait(350);
    return { available: !(DEMO.takenUsernames as readonly string[]).includes(username.toLowerCase()) };
  },
  async uploadAvatar(file: Blob) {
    await wait(900);
    if (file.size > 5 * 1024 * 1024) throw new ApiError("This file is too large. Please use a PNG or JPG under 5MB.");
    return { url: URL.createObjectURL(file) };
  },
};
