// Screenshots app routes at the Figma frame size and pixel-diffs them against design/reference.
// Usage: node scripts/visual-compare.mjs [baseUrl] [filter]
import fs from "node:fs";
import { chromium } from "@playwright/test";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import sharp from "sharp";

const BASE = process.argv[2] || "http://localhost:3100";
const FILTER = process.argv[3] || "";
const OUT = "design/diff";
fs.mkdirSync(OUT, { recursive: true });

const auth = (o = {}) => ({
  state: {
    method: "email", email: "aanya@example.com", phone: "+91 98765 43210", isNewAccount: false,
    signedIn: true, onboarded: false,
    profile: { firstName: "", lastName: "", username: "", avatar: null },
    site: { color: "purple", font: "geist" }, ...o,
  },
  version: 0,
});

// [name, route, reference slug, auth state, cookie, actions]
const SCREENS = [
  ["3a-empty", "/login", "login--3a-sign-in-or-sign-up-creator-acc-001--1-1527", null, null, async () => {}],
  ["3a-filled", "/login", "login--3a-sign-in-or-sign-up-creator-filled-active--1-1770", null, null, async (p) => { await p.fill("#signin-identifier", "aanya@example.com"); }],
  ["3a-error", "/login", "login--3a-sign-in-or-sign-up-creator-error-invalid-email--1-2686", null, null, async (p) => { await p.fill("#signin-identifier", "aanya.kapoor"); await p.keyboard.press("Enter"); }],
  ["3a-phone", "/login", "login--3a-sign-in-or-sign-up-via-phone-creator-filled-active--1-1793", null, null, async (p) => { await p.getByText("Use Mobile Number").click(); await p.fill("#signin-identifier", "+91 98765 43210"); }],
  ["3b-filled", "/login/password", "login--3b-continue-with-email-existing-account-filled-active--1-1809", auth(), null, async (p) => { await p.fill("#password", "password"); }],
  ["3c-filled", "/login/create", "login--3c-continue-with-email-new-account-filled-active--1-1826", auth({ email: "new.creator@example.com" }), null, async (p) => { await p.fill("#new-password", "abc12345"); }],
  ["3e-empty", "/login/verify", "login--3e-otp-verification-acc-004--1-1628", auth(), null, async () => {}],
  ["3b-reset", "/login/reset", "login--3b-recovery-1-reset-password-request-acc-006--1-2561", auth(), null, async () => {}],
  ["3b-sent", "/login/reset/sent", "login--3b-recovery-2-check-your-inbox-acc-006--1-2573", auth(), null, async () => {}],
  ["3f-empty", "/onboarding/profile", "login--3f-profile-completion-creator-pro-001--1-1583", auth({ email: "" }), "onboarding", async () => {}],
  ["3f-filled", "/onboarding/profile", "login--3f-profile-completion-creator-filled-active--1-1842", auth({ profile: { firstName: "Aanya", lastName: "Kapoor", username: "aanya", avatar: null } }), "onboarding", async () => {}],
  ["3g", "/onboarding/website", "login--3g-your-website-preview-customize-new--1-1909", auth({ profile: { firstName: "Maya", lastName: "Chen", username: "aanya", avatar: null } }), "onboarding", async () => {}],
];

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || "msedge" });
const results = [];
for (const [name, route, ref, state, cookie, act] of SCREENS) {
  if (FILTER && !name.includes(FILTER)) continue;
  const refPath = `design/reference/${ref}.png`;
  const meta = await sharp(refPath).metadata();
  const ctx = await browser.newContext({ viewport: { width: meta.width, height: meta.height }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  if (cookie) await ctx.addCookies([{ name: "ca_session", value: cookie, url: BASE }]);
  const page = await ctx.newPage();
  if (state) await page.addInitScript((s) => localStorage.setItem("creators-auth", JSON.stringify(s)), state);
  await page.goto(BASE + route, { waitUntil: "load", timeout: 120000 });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(600);
  await act(page);
  await page.waitForTimeout(700);
  const shot = PNG.sync.read(await page.screenshot());
  const refImg = PNG.sync.read(await sharp(refPath).ensureAlpha().png().toBuffer());
  const { width, height } = refImg;
  const diff = new PNG({ width, height });
  const n = pixelmatch(refImg.data, shot.data, diff.data, width, height, { threshold: 0.15 });
  fs.writeFileSync(`${OUT}/${name}.png`, PNG.sync.write(diff));
  fs.writeFileSync(`${OUT}/${name}.actual.png`, PNG.sync.write(shot));
  const pct = ((n / (width * height)) * 100).toFixed(2);
  results.push({ name, mismatch: `${pct}%` });
  console.log(name.padEnd(12), pct + "%");
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
