@AGENTS.md

# Imperial Barbers Te Puke

Website, online booking and admin panel for Imperial Barbers, a barbershop in Te Puke, New Zealand. Customers pay in the shop (cash or EFTPOS). The site never takes payment.

- Brief: `../imperial-cuts-handover.md`. Approved design export: `../Imperial Cuts – Website-project/` (`*.dc.html` artboards). Match the design. Where this file and the brief disagree, this file wins.
- The Desktop-level `CLAUDE.md` (Turners Car Value API) also loads here. It belongs to a different project. Ignore it.

## Commands

Run these from this folder (`imperial-cuts/`), not from the parent `ImperialCuts/` folder.

| Command | Use |
| --- | --- |
| `npm run dev` | Dev server at `http://localhost:3000` |
| `npm run build` | Production build. Run it before you call a change done: it catches Cache Components errors that `dev` and lint miss. |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit`, type check only (faster than a build) |

There is no test suite. Verify changes with `npm run lint`, `npm run typecheck`, `npm run build`, and by loading the page in the dev server.

The pre-commit hook (`.husky/pre-commit`) runs `eslint --fix` on staged files (lint-staged), then `npm run typecheck`. Never skip it with `--no-verify`.

- CI: `.github/workflows/ci.yml` runs `npm ci`, lint, typecheck and build on every PR and on push to `main`. The build needs the GitHub Actions secrets `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Node 24, pinned by `.nvmrc` and `"engines"` in `package.json`. Netlify reads `.nvmrc`.
- Netlify build settings are in `netlify.toml`. Env values live in the Netlify dashboard, never in the file.

## Stack

- Next.js 16 (App Router, TypeScript) with `cacheComponents: true`. Read `node_modules/next/dist/docs/` before you use a Next API you are not sure of (see `AGENTS.md`).
- Middleware is `proxy.ts` in Next 16. It runs on `/admin/:path*` only.
- Tailwind CSS v4. The design tokens are in `app/globals.css` (`@theme`). Gold `#C9A36A` is the only accent colour. All photos are grayscale.
- Supabase over `@supabase/supabase-js` and `@supabase/ssr`. Validation uses Zod. Dates use `date-fns` and `date-fns-tz`. Every time is in `Pacific/Auckland`.
- Email: nodemailer through the shop's Gmail SMTP (`lib/email.ts`), not Resend.
- Hosting: Netlify free plan, not Vercel. Vercel Hobby does not allow commercial use, so do not add `@vercel/analytics`.
- Analytics: first-party, in Supabase. `components/page-view-tracker.tsx` (in the `(site)` and `(pages)` layouts only) posts to `app/api/track/route.ts`, which calls the `record_page_view` database function. The dashboard reads `admin_site_stats` (staff only). There are no cookies and no IP addresses. A visit is one tab session (a random id in sessionStorage). Bots, `/admin`, `/api`, and visitors with Do Not Track or Global Privacy Control set are skipped.

## Layout

```text
app/(site)/        Home page, with the full header and footer
app/(pages)/       Inner pages (book, events, opportunities), with the simple "Back to site" header and no footer
app/admin/         login/ and (panel)/ dashboard, plus server actions
components/        home/, booking/, admin/, and shared header, footer, icons
lib/catalog.ts     Services, barbers, hours and settings from Supabase ("use cache", tag-based)
lib/booking/       Slot maths, availability, Zod schema, confirmation cookie
lib/admin/         requireStaff(), dashboard queries, admin time grid, schemas
lib/supabase/      Clients, session refresh, generated database.types.ts
lib/site.ts        Shop contact details: keep them in this one constant
```

## Rules

### Cache Components

- Code that reads the current time, cookies or headers must sit behind `await connection()` (or another dynamic API) inside a `<Suspense>` boundary. See `app/(pages)/book/page.tsx`.
- Cached data uses `"use cache"` with `cacheLife` and `cacheTag`. After an admin change to catalog data, revalidate the tag.

### Supabase and security

- The site uses only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. There is no service-role key. Row-level security does the access control, so do not add a service-role key without asking.
- Every admin page and every admin server action calls `requireStaff()` from `lib/admin/auth.ts`. `proxy.ts` is only a first check, not the real one.
- Writes go through database functions (`create_booking`, `set_day_closures`, `set_booking_status`, and others) so that each save is one transaction. Do not replace them with several separate table writes.
- `lib/admin/time.ts` `adminDayGrid` must produce the same slots as the `set_day_closures` database function, including the short last slot (4:30–5:00). Change both together.
- After a schema change, regenerate `lib/supabase/database.types.ts`.
- `GMAIL_USER` and `GMAIL_APP_PASSWORD` are live secrets. They are server-only: never `NEXT_PUBLIC_`, never logged, never printed. `.env.local` holds live values. Do not read it out. Only `.env.example` is committed.

### Design decisions already made

- The header menu stays short. Barbers, Location and Opportunities links live in the footer Explore column.
- The footer has a visible "Admin login" link to `/admin/login`.
- One active barber shows as a single wide card. The carousel dots appear only for 2 or more barbers. The booking "Your barber" step hides when only one barber is active.
- The map embed searches the street address (19B Queen Street, Te Puke), not the shop name, because the shop is not on Google yet.
- Staff can insert walk-in and phone bookings directly. The phone number is optional for these and is stored as an empty string.

## Known issues

- Never run `npm install` in the parent `ImperialCuts/` folder. A stray install there was cleaned up on 2026-11-21.
- `@types/node` is `^20` while the runtime is Node 24. Bump it when convenient.
- Booking emails (`lib/email.ts`, called with `after()` in `app/(pages)/book/actions.ts`) are written but not sent end to end yet. Test with a real booking once `GMAIL_*` values are set.

## Not built yet

- SEO extras: `HairSalon` JSON-LD, `sitemap.ts`, `robots.ts`, Open Graph image.
- Admin pages "Services & prices", "Hours" and "Clients" (the sidebar shows them as "Soon").

The client still has to confirm the phone number, contact email spelling, cancellation policy values, real prices, and real photos. Most photos are low-resolution placeholders and must not ship without a licence.

## Git

- Remote: `origin` on GitHub (private). Work on a feature branch, never on `main`.
- Never commit, push or open a PR unless the user asks.
