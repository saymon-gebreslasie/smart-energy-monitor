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
- Data lives in the browser only. Clearing browser data clears the household.
- The weekly chart in demo mode is sample history. In your own household, history comes from months you save yourself.

## Tech

React, Vite, JavaScript, Tailwind CSS 4, React Router. Charts use Chart.js. Fonts: Bricolage Grotesque and Figtree from Google Fonts. Tests with Vitest.

## Run it

```
npm install
npm run dev      # development
npm test         # calculation, validation and tips tests
npm run build    # production build in dist/
```

## Deploy

Import the repository in Vercel. The framework is detected as Vite; `vercel.json` rewrites all routes to `index.html`.

## Structure

```
src/
  lib/         calculations, library, demo data, validation, tips, formatting
  state/       store with local storage persistence
  components/  layout, charts, modal, appliance form, shared UI
  pages/       Home, Dashboard, Appliances, Estimator, Insights, Help
```

## Future ideas

- Amharic and Tigrinya translations
- Per-appliance weekday patterns for a true weekly trend
- Optional tiered tariff builder
- Export a household summary as PDF
