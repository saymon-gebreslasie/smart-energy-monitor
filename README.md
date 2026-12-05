# Smart Energy Monitor

A web app that helps Ethiopian households estimate how much electricity their appliances use (kWh), what it may cost (ETB), and where they can save. Software only: no meter, sensor or hardware.

![Home](docs/screenshots/home-desktop.png)

## Problem and solution

Electricity bills feel high and confusing, and most households do not know which appliances use the most. Smart Energy Monitor turns watts and hours into kWh, cost, charts and simple, safe saving tips.

It does not solve power cuts, utility pricing or automatic meter reading.

## Features

- Demo mode with clearly labelled fictional data
- Library of 15 common appliances with editable example watts
- Add, edit and delete appliances (with delete confirmation), including in demo mode, with a reset button
- Three ways to enter data: library, watts and hours, or a known kWh value
- Daily and monthly energy, and cost from the user's own tariff
- "What if" scenario for running an appliance less
- Appliance ranking, doughnut and bar charts, saved-month comparison
- Rule-based saving tips
- Local storage, so data survives a refresh
- English and Amharic, switchable from the header
- Optional accounts (email and password): guests can use everything without signing up, and a household is carried over when they create an account
- Household report as a PDF, in the language currently selected
- Contact the owner section on the Help page
- Validation, empty states, keyboard and screen reader support, mobile-first layout

| Dashboard | Appliances |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard-mobile.png) | ![Appliances](docs/screenshots/appliances-mobile.png) |

## Formulas

```
kWh per day  = watts x hours x quantity / 1000
kWh per day  = known kWh/day x quantity
kWh per day  = kWh per cycle x cycles per week x quantity / 7
kWh per day  = kWh per month x quantity / 30
Month        = daily kWh x 30
Cost (ETB)   = kWh x tariff (ETB per kWh)
```

Example: a 100 W television used 5 hours a day = 0.5 kWh per day.

## Assumptions and limitations

- Everything is an estimate. The app calculates from the ratings and hours you enter and never reads a meter.
- A month is 30 days.
- The user enters the tariff. No official tariff is built in; real bills may include tiers, fixed charges and taxes.
- Example wattages vary by model. Check the label or manual.
- Fridges and irons cycle on and off, so watts x all hours can overestimate. Use a known kWh/day for these.
- Guests' data lives in the browser only, so clearing browser data clears the household. Signed-in users are also saved to their account.
- The weekly chart in demo mode is sample history. In your own household, history comes from months you save yourself.

## Tech

React, Vite, JavaScript, Tailwind CSS 4, React Router. Charts use Chart.js. Accounts and sync use Supabase. PDFs are made in the browser with jsPDF. Fonts: Bricolage Grotesque, Figtree and Noto Sans Ethiopic from Google Fonts. Tests with Vitest.

## Run it

```
npm install
npm run dev      # development
npm test         # calculation, validation, merge, tips and PDF tests
npm run check:i18n
npm run build    # production build in dist/
```

## Accounts

The Sign in and Sign up buttons always show. Until a Supabase project is connected they lead to a short message saying accounts are not set up, and everyone can still use the app as a guest. To make them work:

1. Create a project at supabase.com (or reuse an existing one; the schema only adds one table, `energy_households`).
2. Open SQL Editor, paste `supabase/schema.sql` and run it. It creates the table, turns on row level security and adds the four rules that let each user read and change only their own household. Then run `supabase/verify.sql` to confirm.
3. Authentication, Providers, Email: keep Email enabled. Turn "Confirm email" off if you want people signed in straight after signing up; the app also works with it on.
4. Authentication, URL Configuration: set the Site URL to your deployed address, and add `http://localhost:5173` as a redirect URL for local work.
5. Project Settings, API: copy the Project URL and the anon public key.
6. Locally: copy `.env.example` to `.env` and fill in both values. On Vercel: Settings, Environment Variables, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for Production, then redeploy (the values are baked in at build time).

The anon key is meant to be public. The row level security rules in step 2 are what protect the data. Never put the `service_role` key in this app.

How sync works: the household is kept in the browser and, when signed in, saved to the account a moment after each change. On sign in, the saved household is loaded and anything a guest added on that device is merged in, so nothing is lost. Signing out removes the household from that device.

## Languages

All text lives in `src/i18n`, one file per feature, each with English and Amharic side by side. `npm run check:i18n` confirms both languages have the same keys and that every key used in the code exists. To add a language, add a block to each file and register it in `src/i18n/index.jsx`.

## PDF report

The Download PDF button on the dashboard builds the report in the browser, in the selected language. Amharic uses an embedded font made by `python3 scripts/build-pdf-fonts.py` (Noto Sans merged with Noto Sans Ethiopic); the generated files are in `src/pdf/fonts` and load only when a PDF is made.

## Deploy

Import the repository in Vercel. The framework is detected as Vite; `vercel.json` rewrites all routes to `index.html`. If you use accounts, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Settings, Environment Variables.

## Structure

```
src/
  lib/         calculations, library, demo data, validation, tips, merge, formatting
  i18n/        English and Amharic text
  pdf/         PDF report and embedded fonts
supabase/      database setup (schema.sql) and checks (verify.sql)
  state/       household store (local storage) and account sync
  components/  layout, charts, modal, appliance form, shared UI
  pages/       Home, Dashboard, Appliances, Estimator, Insights, Help
```

## Future ideas

- Tigrinya translation
- Password reset by email
- Per-appliance weekday patterns for a true weekly trend
- Optional tiered tariff builder
- Export a household summary as PDF
