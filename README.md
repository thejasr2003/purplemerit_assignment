# Creators.app — Login & Bookings (Figma → Next.js)

Frontend take-home: the **Creator Registration & Login** and **Bookings** flows from the Figma file, built as a production-quality Next.js app.

**Live:** _add the Vercel URL after importing this repo_

## Demo credentials

| Flow | Input |
|---|---|
| Existing account (password → straight to dashboard) | `aanya@example.com` / `Password123!` |
| New account (create password → profile → website → dashboard) | any other email, password with 8+ chars, a number and a symbol |
| Phone sign-in | any mobile number, OTP **`123456`** |
| Username taken state | `aanya` |
| Photo upload failed state | upload a file whose name contains `fail` |

The **user menu** (bottom of the sidebar) has demo controls: *Simulate call in 10 min*, *Simulate call started*, *Reset bookings demo*, *Sign out*.

## Screens built

**Login:** 3a sign-in (email ↔ phone, invalid email) · 3b password (incorrect password, show/hide) · 3b-recovery reset + check inbox · 3c create password (weak password, strength meter) · 3e OTP (auto-advance, paste, incorrect code shake, resend timer) · 3f profile (avatar upload, crop, invalid file, upload failed, username taken + suggestions) · 3g website preview (live colour/font theming of a scaled real site).

**Bookings:** C0 first-time intro · C1 calls dashboard (stats, requests, upcoming, next call) · C23 request details side panel · C36 decline modal → C32 refunded toast with **Undo** · C49 upcoming more menu · C48/C50 join window / call started · C51/C51b call notifications · C5 availability (C25 inline hour edit, C26/C26b copy hours, C27 unavailable days, C40/C40b saving + saved toast, C41/C42 unsaved-changes guard).

## Tech stack

Next.js 15 (App Router) · TypeScript strict · Tailwind CSS v4 with design tokens (`src/styles/tokens.css`) · next/font (Geist, Inter, Figtree, DM Sans, Urbanist — exact Figma fonts) · Zustand (persisted state) · Zod + react-hook-form · Radix UI primitives (Dialog, Popover, Dropdown) · Motion (animations) · Sonner (toasts) · input-otp · react-easy-crop · Phosphor icons (the icon set used in the Figma file).

## Architecture

```
Figma REST API ──► scripts/fetch-figma.mjs ──► design/nodes/*.json, design/reference/*.png
                                         └─► scripts/outline.mjs ──► design/outlines/*.txt (exact spacing/type/colour)
src/
 app/(auth)/        login, password, create, verify, reset, onboarding/profile  (shared blurred landing backdrop)
 app/onboarding/    website builder (3g)
 app/(dashboard)/   sidebar shell → bookings, bookings/availability
 features/auth      store (zustand), schema (zod), cards
 features/bookings  store, mock data, dashboard / availability / dialogs
 lib/mock-api.ts    async mock backend with realistic latency + errors
 middleware.ts      route guard via session cookie
```

Frontend-only: all "server" calls go through `src/lib/mock-api.ts`, so swapping in a real API is a one-file change.

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000
npm run build          # lint + typecheck + production build
node scripts/visual-compare.mjs http://localhost:3000   # pixel diff vs Figma → design/diff
```

## Visual QA (pixelmatch vs Figma frame, 1440 wide)

| Screen | Mismatch |
|---|---|
| 3a sign in | 0.39% |
| 3a phone | 0.38% |
| 3a invalid email | 2.15% |
| 3b password | 0.61% |
| 3c create password | 1.42% |
| 3e OTP | 0.42% |
| 3b reset / sent | 3.42% / 2.74% |
| 3f profile empty / filled | 0.49% / 1.03% |
| 3g website | 5.87% → fixed alignment afterwards |

## Assumptions

- Bookings node JSON could not be fetched (Figma API rate limit), so Bookings values were measured from the exported frame PNGs.
- Non-assignment nav items (Home, Messages…) show a toast instead of a page.
- Social sign-in and the video lobby are out of scope and show a toast.
- People photos in Bookings are replaced with neutral illustrated avatars.

## Next steps

Real API + httpOnly session, Playwright e2e in CI, brands tab, dark mode.
