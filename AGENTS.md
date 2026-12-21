# Repository notes

waitelisted is a Next.js 16 App Router app. Data goes through `lib/store.ts` (Totalum SDK, or a local JSON store when `TOTALUM_API_KEY` is unset). Every product capability goes through `@atai-group/sdk` from server code only.

## Commands

- `npm run dev` / `npm run build` / `npm start` — port 12000.
- `npm run typecheck` — `tsc --noEmit`; run before committing.

## Conventions

- Route handlers validate input with `lib/validation.ts` and return via `lib/api.ts` (`json`, `apiError`).
- Authorization lives in the route or page: `currentUser`, `requireUser`, `requireAdmin` (pages) and `adminUser` (admin APIs). Never trust the client.
- All Atai calls live in `lib/atai.ts` (client, tracking, email, health) plus `lib/payments.ts` and `lib/analytics.ts`. Keep request shapes exactly as documented in the SDK types — no `model` on `ai.chat`, no `from` on `email.send`.
- When the runtime is missing, return an explicit 503 and surface it in `/admin`; never fall back to another provider.
- Admin console lives under `app/admin/(console)`; `/admin/signin` and `/admin/setup` sit outside the guarded layout.
- Referral codes for subscribers are derived from the signup id (`lib/repo.ts#signupCode`); do not add a column for them.
- Client components only receive serializable props. Pass primitives (for example `CountUp` takes `prefix`/`suffix`/`decimals`), never functions such as formatters.
- User-facing data must be scoped to the signed-in owner. The dashboard reads signups through `listSignupsForWaitlists`; only `/admin` reads the global tables.
- Signup caps come from the waitlist owner's plan (`owner.plan`), not the viewer's or a hardcoded free plan.

## Capability routes

- `app/api/ai/describe` — `atai.ai.chat`, single system + user message.
- `app/api/checkout` — `atai.payments.createCheckout` with `items[{ productId }]` from plan settings.
- `app/api/voice/announce` — `atai.voice.synthesize({ text })` then `atai.voice.toDataUrl`.
- `app/api/search/mentions` — `atai.search.web({ query, limit })`, owner/admin only.
- `lib/payments.ts` / `lib/analytics.ts` — payment feed and analytics summary/timeline.

## Gotchas

- The local store keeps data in `.data/dev-db.json` (gitignored). Delete it to reset a dev database.
- `next start` may keep serving an old build if the previous process was not killed; check `ps aux | grep next-server`.
- Refunds and payouts are deliberately manual; see the note in `/admin/payments`.


## Launch mechanics

- Waitlist rows carry `launchAt` (ISO string or null). Public pages render `components/countdown.tsx` only before `launchedAt` is set.
- `SiteSettings.referralMilestone` drives automatic early access. `joinWaitlist` grants and emails the referrer when the threshold is crossed.
- Signup confirmation links are HMAC-signed in `lib/verify.ts` and handled by `app/api/verify/route.ts`. Never expose the raw signup id as the token.
- `/admin/referrals` reads the same `referral` table the product writes; keep referral rows immutable and status-driven.
- CSV import posts parsed rows to `app/api/waitlists/[id]/import`; it dedupes against existing emails, enforces the owner's plan cap and reconciles `signupCount` from real rows.
