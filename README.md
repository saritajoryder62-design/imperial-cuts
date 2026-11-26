# Imperial Barbers Te Puke

Website and online booking for **Imperial Barbers**, a barbershop in Te Puke, Aotearoa New Zealand.

Customers can browse services and prices, meet the barbers, and book a time online. Payment is taken in the shop (cash or EFTPOS); the site never handles money.

## Features

- **Home page**: hero, services and prices, the team, opening hours, location map and cancellation policy.
- **Online booking** (`/book`): choose a service, a day and a time. Times already booked or closed off by the shop are shown crossed out.
- **Double-booking protection**: the database checks every booking inside a transaction, so two customers can never book the same chair at the same time.
- **Events** and **Opportunities** pages (collaborations and barber recruitment).
- **Live data**: services, prices, barbers, opening hours and booking rules all come from the database, not from the code.
- **Accessible, mobile-first design**: keyboard-friendly controls, visible focus states, screen-reader labels, and motion that respects `prefers-reduced-motion`.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Cache Components) with TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com), with design tokens in `app/globals.css` |
| Database | [Supabase](https://supabase.com) (PostgreSQL, row-level security, database functions) |
| Validation | [Zod](https://zod.dev) |
| Dates and times | `date-fns` and `date-fns-tz`; every time is in `Pacific/Auckland` |
| Code quality | ESLint, with a Husky + lint-staged pre-commit hook |
| Hosting | Netlify (planned) |

## Getting started

### Prerequisites

- Node.js **20.9 or later** (developed on Node 24)
- npm
- Access to the project's Supabase database

### Setup

```bash
git clone https://github.com/saritajoryder62-design/imperial-cuts.git
cd imperial-cuts
npm install
```

Copy the example environment file and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase dashboard → Project Settings → API Keys (publishable key) |

Both values are public by design: they are sent to the browser, and the database's row-level security decides what they can access. **Never** put the secret or `service_role` key in a `NEXT_PUBLIC_` variable, and never commit `.env.local`.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server at `http://localhost:3000` |
| `npm run build` | Creates a production build |
| `npm start` | Runs the production build |
| `npm run lint` | Checks the code with ESLint |

`npm install` also switches on the pre-commit hook, which runs `eslint --fix` on staged files.

## Project structure

```text
app/
  (site)/              Home page, with the full header and footer
  (pages)/             Inner pages, with the simple "Back to site" header
    book/              Booking page, server actions, confirmation page
    events/
    opportunities/
  globals.css          Design tokens and shared styles
  layout.tsx           Fonts and site-wide metadata
components/
  home/                Home page sections
  booking/             Booking form
lib/
  catalog.ts           Services, barbers, hours and settings from Supabase (cached)
  booking/             Slot maths, availability, validation and confirmation
  supabase/            Supabase client and generated database types
  data.ts              Shared types and display helpers
  site.ts              Shop contact details
public/images/         Photos (black-and-white treatment is applied in CSS)
```

## How booking works

1. The booking page asks the database for free times (`get_available_slots`) for the chosen barber and service, across the booking window (14 days by default).
2. The site works out the shop's full list of start times from the opening hours, so times the database leaves out can be shown crossed out instead of disappearing.
3. When the customer confirms, a server action validates the details with Zod and calls the `create_booking` database function. That function checks the time again and saves the booking. A database constraint rejects any overlapping booking.
4. The customer sees a confirmation page. Its details come from a short-lived, HTTP-only cookie, so a shared or made-up link cannot show a booking that does not exist.

The public site uses only the publishable key. Customers cannot read other customers' bookings: the `bookings` table is readable only by signed-in staff.

## Database

The schema lives in the Supabase project:

- **Tables:** `barbers`, `services`, `opening_hours`, `bookings`, `time_blocks`, `staff` and `site_settings`.
- **Functions:**
  - Public: `create_booking`, `get_available_slots` and `cancel_booking_by_token`.
  - Staff only: `close_slot`, `reopen_slot`, `set_booking_status`, `get_day_slots_admin` and `admin_stats`.

Row-level security is on for every table.

Booking rules are set in `site_settings`, not in code: slot interval, booking window, minimum notice, and the cancellation and late policies.

After changing the schema, regenerate `lib/supabase/database.types.ts` with the Supabase CLI or dashboard.

## Deployment (Netlify)

1. Create a new site in Netlify from this GitHub repository, building from the `main` branch.
2. Build command: `npm run build`. Netlify detects Next.js and adds its adapter automatically.
3. Add the two environment variables above in Netlify → Site configuration → Environment variables.
4. Netlify's free plan has a monthly credit allowance, and each production deploy uses some of it. Merge changes in batches rather than deploying every small commit.

## Roadmap

- [ ] Admin panel at `/admin` (Supabase Auth): today's bookings, calendar, closing off time, and status updates (done, no-show, cancelled)
- [ ] Booking spam protection: server-only booking with a rate limit
- [ ] Booking confirmation emails (optional)
- [ ] Website visit stats for the admin dashboard
- [ ] SEO: structured data (`HairSalon`), sitemap and Open Graph image

## Content still to confirm

The shop still has to confirm:

- the street address and phone number;
- the spelling of the contact email;
- the no-show rule in the cancellation policy;
- the details for the Standards & Awards section.

**Photos:** most current photos are low-resolution placeholders. They must be replaced with the shop's own photos, or properly licensed ones, before launch.

## Licence

Private project. © Imperial Barbers, Te Puke. All rights reserved.
