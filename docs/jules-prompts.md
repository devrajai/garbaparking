# GarbaPark Vadodara — Jules Prompt Pack

Copy-paste prompts for **Google Jules** (the coding agent that connects to your GitHub repo, works on a branch, runs tests, and opens a PR). Work through them in order — each task is scoped to finish in one PR.

---

## How to use this with Jules

1. Create an empty GitHub repo (e.g. `garbapark-vadodara`) and connect it to Jules.
2. Paste **Part 0 (Project Brief)** as your first prompt — this sets the stack and rules.
3. Then run **one task per Jules session**. Paste that task's prompt as-is.
4. After each task: review the PR, merge it, then start the next task.
5. If Jules wanders, paste the **Guardrails** block again at the top of the session.

**If you don't want Next.js:** replace the stack line in Part 0 with `Plain HTML + CSS + vanilla JS, no build step, hosted on GitHub Pages` — but then skip Tasks 2–11, as they assume a server.

---

## Part 0 — Project Brief (paste this first)

```
You are building a web app called "GarbaPark Vadodara" — a parking booking system for Navratri garba venues in Vadodara, India. Work in this repository.

STACK (do not change without asking):
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS for styling
- Supabase (Postgres + phone-OTP auth) for data and login
- Razorpay in TEST MODE only for payments (UPI/card/wallet)
- Leaflet + OpenStreetMap for maps (NOT Google Maps — we want zero map cost)
- Vitest for unit tests, Playwright for one end-to-end test
- Deploy target: Vercel (free tier)

CORE PRODUCT RULES:
1. A user registers once with a phone number and adds one or more vehicles (number plate).
2. There are two pass types:
   - SEASON PASS: parking is INCLUDED. Holder drives straight to the gate, no per-day booking.
   - DAILY PASS: the user MUST pre-book a parking slot and pay before entry.
3. One pass = one registered vehicle plate. A pass cannot be shared across plates.
4. At the gate, an ANPR camera reads the plate. If it matches a valid pass for that venue/date, entry is allowed. If not, the rider falls back to a QR scan or cash.
5. If a vehicle overstays its slot, the extra amount is AUTO-DEDUCTED from the user's wallet.
6. If a daily pass is booked but never used, it is AUTO-REFUNDED to the wallet.
7. There is an OPTIONAL "find my parked vehicle" feature: when the user enters, they may drop a location pin and see it on a map. It is OFF by default, opt-in, stored per-user, and deletable in one tap.

PRIVACY RULES (important — India DPDP Act 2023):
- Location tracking is opt-in and off by default.
- Collect the minimum data; never sell or share location or plate data.
- Users can delete their saved parking pin at any time.
- Do not log number plates or locations longer than needed.

HOW TO WORK:
- Do one task per session. Keep changes focused on the task I paste.
- Write tests for new logic. Run `npm run lint && npm run test` before finishing.
- Never commit secrets. Use a `.env.example` file with placeholder keys, and read secrets from environment variables.
- Keep the UI clean, mobile-first (most users are on phones), and use a warm palette: terracotta #c2410c, gold #a9780c, deep maroon #8a1c2f, cream background #faf6f0.
- Ask me before adding any paid service or new dependency.
```

---

## Guardrails (paste at the top of any session if Jules goes off-track)

```
Constraints for this session: stay strictly within the task below. Do not refactor unrelated files, do not add paid services, do not commit any API keys or secrets, and do not change the stack. Use TypeScript with proper types. Mobile-first UI. Run lint and tests before you finish, and summarise what you changed and what I should verify.
```

---

## Task 1 — Scaffold the project

```
TASK: Scaffold the project.

Create a Next.js 14 App Router project in TypeScript with Tailwind CSS, ESLint, Prettier, and Vitest configured. Add:
- A landing page at `/` with the app name "GarbaPark Vadodara", a one-line pitch ("Book your garba parking before you arrive"), and two buttons: "Buy a pass" and "Find my vehicle".
- A shared layout with the warm palette (terracotta #c2410c, gold #a9780c, maroon #8a1c2f, cream #faf6f0) and a mobile-first responsive header.
- A `.env.example` with placeholders for SUPABASE_URL, SUPABASE_ANON_KEY, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET.
- A `README.md` explaining setup and how to run dev, lint, and tests.

ACCEPTANCE: `npm run dev` serves the landing page; `npm run lint` and `npm run test` pass; no secrets committed.
OUT OF SCOPE: database, auth, payments, maps.
```

---

## Task 2 — Database schema

```
TASK: Create the Supabase database schema as SQL migration files in `supabase/migrations/`.

Tables:
- users (id, phone, name, wallet_balance_paise, created_at)
- vehicles (id, user_id, plate_number, is_default)
- venues (id, name, address, lat, lng, capacity, is_active)
- passes (id, user_id, type ENUM('season','daily'), venue_id, valid_from, valid_to, status ENUM('active','expired','cancelled'), created_at)
- bookings (id, pass_id, user_id, venue_id, vehicle_id, slot_time, status ENUM('held','paid','used','refunded','cancelled'), amount_paise, created_at)
- payments (id, booking_id, user_id, provider, provider_order_id, provider_payment_id, amount_paise, status, created_at)
- wallet_transactions (id, user_id, amount_paise, type ENUM('topup','deduct','refund'), reason, created_at)
- entry_events (id, venue_id, vehicle_id, plate_number, direction ENUM('in','out'), occurred_at, booking_id)
- parking_pins (id, user_id, venue_id, lat, lng, created_at)

Add foreign keys, indexes on plate_number and venue_id, and row-level security policies so a user can only read/write their own rows.

ACCEPTANCE: migrations apply cleanly on a fresh Supabase project; RLS policies present for every user-owned table; a short comment on each table explaining its purpose.
OUT OF SCOPE: app code, UI.
```

---

## Task 3 — Auth and vehicle registration

```
TASK: Implement phone-OTP authentication and vehicle registration.

- Use Supabase phone auth. Build `/login` (enter phone, then OTP) and a session-aware header showing login/logout.
- After login, a `/account/vehicles` page where a user can add, list, and remove vehicles (number plate, mark one as default).
- Validate Indian plate format loosely (e.g. GJ-06-AB-1234) but do not reject valid variants.
- Protect `/account/*` routes so only logged-in users can access them.

ACCEPTANCE: a user can log in with OTP, add a vehicle, see it listed after refresh, and remove it. Non-logged-in users are redirected from /account. Unit tests for plate validation.
OUT OF SCOPE: passes, bookings, payments.
```

---

## Task 4 — Venues and the daily-pass booking flow

```
TASK: Build the venue list and the daily-pass booking flow.

- `/venues` lists active venues with a Leaflet map (OpenStreetMap tiles) and cards showing name, address, and capacity.
- `/venues/[id]` shows the venue and lets a logged-in user start a daily booking: pick a date, pick a vehicle, pick a time slot, then confirm.
- On confirm: create a booking with status 'held', then move to payment (a placeholder page for now — payments come in Task 6).
- Show the user's bookings at `/account/bookings` with status badges.

ACCEPTANCE: a logged-in user can pick a venue, date, vehicle, and slot, and a 'held' booking row appears. Seat/slot availability decrements. Unit test for slot-availability logic.
OUT OF SCOPE: real payment capture, season passes, gate entry.
```

---

## Task 5 — Season passes

```
TASK: Implement season pass purchase.

- `/passes` page: buy a season pass for a venue and a date range (e.g. the 9 Navratri nights). Parking is INCLUDED — no per-day booking needed.
- A season pass is tied to one vehicle plate.
- On `/account/passes`, show active passes with their venue, validity, and plate.
- Ensure a vehicle cannot hold two overlapping active season passes for the same venue.

ACCEPTANCE: a user can buy a season pass (payment placeholder OK), it appears as active, and the overlap rule is enforced with a unit test.
OUT OF SCOPE: real payments, gate entry.
```

---

## Task 6 — Payments with Razorpay (test mode)

```
TASK: Integrate Razorpay in TEST MODE for bookings, season passes, and wallet top-ups.

- Server route to create a Razorpay order for a booking/pass/top-up amount.
- Client checkout using Razorpay's checkout script (test key).
- A webhook route `/api/payments/webhook` that verifies the signature and, on success: marks the booking 'paid' (or activates the season pass, or credits the wallet), and records a payments row.
- Never expose the secret key to the client. Read all keys from environment variables.

ACCEPTANCE: a test payment flips a booking from 'held' to 'paid' via the webhook; signature verification rejects tampered payloads; unit tests for the verification helper.
OUT OF SCOPE: live keys, refunds to bank (wallet refunds come in Task 8).
```

---

## Task 7 — Gate entry API + ANPR stub

```
TASK: Build the gate entry/exit API and an ANPR integration stub.

- `POST /api/gate/entry` accepts { venue_id, plate_number, camera_id }.
- Logic: find an active season pass OR a paid daily booking for that venue+plate+date. If found, log an entry_event (direction 'in') and return { allow: true, booking_id }. If not, return { allow: false, reason } so the client can offer QR/cash fallback.
- `POST /api/gate/exit` accepts { venue_id, plate_number }. Log an 'out' event, compute overstay against the booking slot time, and if over, return the amount to deduct (deduction handled in Task 8).
- Add an `lib/anpr.ts` adapter with a clear interface `readPlate(image): Promise<string>` and a MOCK implementation, so a real ANPR service can be plugged in later without touching the API.
- Write an offline-friendly client page `/gate` that an attendant can open on a phone: enter/scan a plate, see allow/deny.

ACCEPTANCE: unit tests cover allow/deny for season pass, paid daily, expired, and no-pass cases; overstay amount is calculated correctly.
OUT OF SCOPE: the actual camera hardware, real ANPR vendor.
```

---

## Task 8 — Wallet: auto-deduct and auto-refund

```
TASK: Implement wallet logic.

- Wallet top-up adds to users.wallet_balance_paise (via Task 6 payments).
- On gate exit with overstay, AUTO-DEDUCT the overstay amount from the wallet, write a wallet_transactions row (type 'deduct'), and if the balance is insufficient, deduct to zero and record the shortfall.
- A scheduled job (or an on-demand endpoint `/api/cron/refund-unused`) finds daily bookings that are 'paid' but were never used (no entry_event) and past their slot window, and AUTO-REFUNDS them to the wallet (type 'refund'), setting status 'refunded'.
- `/account/wallet` shows balance and transaction history.

ACCEPTANCE: unit tests for deduct, insufficient-balance, and refund-unused; wallet history reflects every change.
OUT OF SCOPE: real money payouts.
```

---

## Task 9 — "Find my parked vehicle" (opt-in map)

```
TASK: Build the optional "find my parked vehicle" feature.

- On the booking/pass detail page, show a toggle "Remember my parking spot", OFF by default.
- When ON and the user taps "I've parked here", capture a location and save a parking_pins row (user_id, venue_id, lat, lng).
- Show the saved pin on a Leaflet + OpenStreetMap map, with a marker for the venue.
- Provide a one-tap "Clear my parking spot" that deletes the row.
- If the toggle is OFF, capture and save NOTHING and show a clear message.
- Add a short privacy note on the page explaining the pin is opt-in, private to the user, and deletable.

ACCEPTANCE: with the toggle off nothing is written to the database; with it on the pin saves, renders on the map, and clears. Playwright test covering the off/on/clear flow.
OUT OF SCOPE: background location tracking (we never track continuously).
```

---

## Task 10 — Organiser dashboard

```
TASK: Build an organiser/admin dashboard at `/admin` (protect it so only users with an admin flag can access it).

- Per venue: live occupancy (entries minus exits), revenue collected today, count of passes sold, and a recent entry/exit log.
- A simple chart of entries per hour for the night (so organisers can see the 9 pm peak).
- A search box to look up a plate and see its pass status.

ACCEPTANCE: numbers are computed from entry_events, bookings, and payments; access is blocked for non-admins.
OUT OF SCOPE: exporting reports, multi-tenant orgs.
```

---

## Task 11 — PWA + offline gate mode

```
TASK: Make the app installable as a PWA and let the gate page work offline.

- Add a web app manifest and a service worker so the app installs to the home screen.
- The `/gate` page must cache the day's valid passes/plates on load, so if the network drops at the gate, the attendant can still verify a plate locally and queue the entry to sync when the connection returns.
- Show a clear "offline — entries will sync" banner when offline.

ACCEPTANCE: Lighthouse PWA installable; a simulated offline test still allows a known plate through and syncs the queued entry when back online.
OUT OF SCOPE: native mobile apps.
```

---

## Task 12 — CI, seed data, and deploy

```
TASK: Add CI and a deploy setup.

- GitHub Actions workflow that runs `npm ci && npm run lint && npm run test` on every pull request.
- A seed script that creates 3 example Vadodara venues, 2 test users, one season pass, and one paid daily booking.
- A DEPLOY.md with step-by-step Vercel + Supabase deployment, including which environment variables to set and how to point the Razorpay webhook at the deployed URL.

ACCEPTANCE: CI passes on a clean checkout; seed script runs against a fresh database; DEPLOY.md is accurate and complete.
OUT OF SCOPE: production secrets, custom domain.
```

---

## Suggested order & why

1. Scaffold → 2. Schema → 3. Auth/vehicles → 4. Booking → 5. Season passes → 6. Payments → 7. Gate API → 8. Wallet → 9. Find-my-vehicle → 10. Dashboard → 11. PWA/offline → 12. CI/deploy.

Build the data model and booking core before payments, and payments before the gate — the gate depends on paid passes existing. The "find my vehicle" feature is deliberately late: it is a nice-to-have, and the privacy toggle is easiest to get right once the booking pages already exist.

---

*These prompts describe a personal, free-to-start build. For anything you take live — real payments, handling personal data, or a venue contract — check with a qualified professional.*
