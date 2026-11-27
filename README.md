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

## Accounts (optional)

The app works fully as a guest. To turn on sign up and sign in, connect a Supabase project:

1. Create a project at supabase.com.
2. In the SQL editor, run `supabase/schema.sql`. It creates the `energy_households` table with row level security, so each user can only read and change their own household.
3. Copy `.env.example` to `.env` and fill in the project URL and anon key (Project Settings, API). The anon key is meant to be public; the security rules in step 2 protect the data.
4. In Authentication, URL Configuration, set the Site URL to your deployed address (and add `http://localhost:5173` for local work), so confirmation emails link back to the app.
5. In Authentication, Providers, Email, choose whether new users must confirm their email first. The app handles both.

With no `.env`, all sign in and sign up screens stay hidden and everyone uses the app as a guest.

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
supabase/      database schema for accounts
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
