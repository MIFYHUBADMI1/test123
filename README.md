# waitelisted

A waitlist, referral and early-access platform for product launches. Built with Next.js (App Router), React, Tailwind CSS, the Totalum SDK for data and the Atai Runtime for every product capability.

## Stack

| Layer | Choice |
| --- | --- |
| UI | Next.js App Router, React 19, Tailwind CSS |
| Data | Totalum SDK (`totalum-api-sdk`), local JSON store as a development fallback |
| Auth | Server-side sessions with scrypt password hashes, stored in Totalum |
| Capabilities | Atai Runtime (`@atai-group/sdk`): payments, email, analytics, AI |

There are no third-party provider SDKs in the project. Payments, email, analytics and AI copy only ever go through `@atai-group/sdk` with `ATAI_API_KEY`.

## Run

```bash
cp .env.example .env.local   # fill ATAI_API_KEY, TOTALUM_API_KEY, admin seed
npm install
npm run dev                  # http://localhost:12000
npm run build && npm start
```

`npm run typecheck` runs `tsc --noEmit`.

Without `TOTALUM_API_KEY` the app writes to `.data/dev-db.json` so the flows can be exercised locally; the owner console shows a development-store banner in that mode. Without `ATAI_API_KEY` every capability route returns an explicit error and `/admin` shows a "runtime not connected" warning — there is no fallback provider.

## Launch mechanics

- **Countdown** — set a launch date on any waitlist and the public page shows a live countdown. The date also feeds the Product JSON-LD `releaseDate`.
- **Referral milestones** — Settings sets how many friends unlock early access. When a subscriber crosses the threshold, the app grants access, marks the email confirmed and emails them through `atai.email`.
- **Double opt-in** — welcome emails include a signed confirmation link. `/api/verify` validates the HMAC, marks the signup verified and returns to the public page. Verified state is visible in the manage table and CSV.
- **Launch checklist** — the manage page tracks page status, launch date, first signup, email confirmation and early-access grants.
- **Referral console** — `/admin/referrals` shows the referral feed, top sharers and referral rate across every waitlist.
- **CSV import** — the manage page imports an existing audience from a CSV with `email` and optional `name` columns. Duplicates, invalid addresses and plan-limit overflow are reported, and the signup count is reconciled after the import.


## Environment

| Variable | Purpose |
| --- | --- |
| `ATAI_API_KEY` | Runtime credential. Injected by the platform; never sent to the browser. |
| `TOTALUM_API_KEY` | Totalum project key for the application database. |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata, share links, sitemap and checkout redirects. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeds the first administrator once at startup. |
| `ATAI_PRODUCT_ID_PRO` / `ATAI_PRODUCT_ID_BUSINESS` | Catalog product ids (`pdt_...`) charged by plan checkout. |
| `GOOGLE_SITE_VERIFICATION` | Search Console token rendered in the root layout. |
| `VERIFY_SECRET` | Optional HMAC secret for signup confirmation links. Falls back to the admin password and runtime key. |

## Totalum collections

Create these collections before pointing the app at Totalum. Field names match the SDK payloads exactly.

- `user` — email, name, role (`user`/`admin`), status (`active`/`suspended`/`pending`), referralCode, referralCount, passwordHash, lastLogin, createdAt, settings (json: avatar data URL, notification preferences)
- `session` — userId, tokenHash, userAgent, createdAt, expiresAt
- `waitlist` — ownerId, slug, title, description, productName, productUrl, widgetColor, widgetText, isActive, launchAt, launchedAt, createdAt, signupCount, referralCount
- `waitlist_signup` — waitlistId, userId, email, name, referredBy, signedUpAt, isVerified, status (`active`/`bounced`/`unsubscribed`), accessGranted
- `referral` — waitlistId, referrerId, referredSignupId, createdAt, status (`active`/`completed`)
- `admin_log` — adminId, adminEmail, action, targetId, details (json), createdAt
- `contact_message` — name, email, subject, message, status (`new`/`read`/`closed`), createdAt
- `refund_record` — paymentId, customerEmail, amount, currency, reason, status, note, createdAt, adminEmail
- `site_setting` — key, value (json)

Indexes worth having from day one: `waitlist.slug`, `waitlist.ownerId`, `waitlist_signup.waitlistId`, `waitlist_signup.email`, `user.email`, `user.referralCode`, `session.tokenHash`.

## Routes

Public: `/`, `/pricing`, `/explore`, `/w/[slug]`, `/w/[slug]/unsubscribe`, `/terms`, `/privacy`, `/contact`, `/login`, `/signup`, `/sitemap.xml`, `/robots.txt`.

Signed in: `/dashboard`, `/waitlists/new`, `/waitlists/[id]`, `/account`.

Owner console: `/admin`, `/admin/users`, `/admin/waitlists`, `/admin/signups`, `/admin/referrals`, `/admin/payments`, `/admin/analytics`, `/admin/messages`, `/admin/settings`, `/admin/legal`, `/admin/activity`.

Capability routes: `/api/ai/describe`, `/api/checkout`, `/api/voice/announce`, `/api/search/mentions`, `/api/verify`.

Owner console: `/admin` (overview), `/admin/users`, `/admin/users/[id]`, `/admin/waitlists`, `/admin/signups`, `/admin/payments`, `/admin/analytics`, `/admin/messages`, `/admin/settings`, `/admin/legal`, `/admin/activity`, plus `/admin/signin` and the one-time `/admin/setup`.

## How the runtime is used

All calls happen on the server through one lazily constructed client (`lib/atai.ts`). Request shapes follow the tested playground contract:

- `atai.ai.chat({ messages })` — drafts the waitlist description from the product name. No model field is sent.
- `atai.email.send({ to, subject, text })` — confirmation, referral credit, early-access announcement, owner notifications. Never sends `from`.
- `atai.analytics.track({ events })` — signup, waitlist created, launch, page views. Failures never block a user flow.
- `atai.analytics.summary({ windowDays })` and `timeline({ limit })` — the analytics screen.
- `atai.payments.createCheckout({ items, idempotencyKey, successUrl, customerEmail })` — plan upgrades; the amount comes from the catalog product.
- `atai.payments.listPayments({ limit })` — payment feed and revenue totals in the owner console.
- `atai.health.check()` — startup/render self-check driving the "runtime not connected" banner.

The client retries transient failures twice (400 ms base backoff) with a 30 s per-call timeout; the health probe gets 12 s and failures are cached for 15 s so a blip cannot leave the console stuck on "not connected". Email delivery rejects placeholder domains such as `example.com`, so test with a real domain you control.

### Runtime limits surfaced to the owner

- Refunds are not a runtime capability (`createCheckout`, `createSubscription`, `listPayments` only). Refunds are tracked as app data with a manual approve/refund/decline step in `/admin/payments`.
- Payout settlements belong to the platform account, so application keys cannot read them. The payments screen says so explicitly instead of inventing a call.
- `atai.rewards.*` from the plan does not exist; referral attribution is app data and analytics events.

## Referrals

Every signup gets a stable invite code derived from its id (`lib/repo.ts#signupCode`), so no extra column is required. `/w/[slug]?ref=CODE` credits the sharer's signup row (or a registered account's `referralCode`), writes a `referral` record and increments the waitlist referral count. The joiner immediately receives their own share link.

## Auth and roles

Passwords are hashed with scrypt and compared in constant time. Sessions are random 32-byte tokens stored as SHA-256 hashes; the cookie is `httpOnly`, `sameSite=lax`, `secure` in production. Suspending a user deletes their sessions. `/admin` and every `/api/admin/*` route verify the admin role server-side and redirect or return 403 otherwise. The first administrator is seeded from `ADMIN_EMAIL`/`ADMIN_PASSWORD` or created once at `/admin/setup`.

## Owner console

- Overview: accounts, waitlists, signups, referrals, collected revenue, 7-day signup chart, recent activity.
- Users: search/filter, suspend/activate, promote/demote, per-user export.
- Waitlists: every waitlist with owner, pause/open, delete.
- Signups: global list with filters and CSV export.
- Payments: payment feed, revenue totals, refund workflow, payout note.
- Analytics: visitors, sessions, bounce rate, top pages/events, channels, per-waitlist referral rate.
- Messages: contact inbox with read/close/delete.
- Settings: site copy, support email, plans and prices, feature flags, notification switches, environment status.
- Legal: Terms and Privacy editing with automatic updated date.
- Activity: audit log of privileged actions.
