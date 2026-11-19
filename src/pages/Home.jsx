import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { DEMO_APPLIANCES } from '../lib/demo.js'
import { ranking, topWithOthers, totals } from '../lib/calc.js'
import { fmtEtb, fmtKwh, fmtNum } from '../lib/format.js'
import { Legend, LoadBand } from '../components/Charts.jsx'
import Icon from '../components/Icon.jsx'

const DEVICES = [
  { name: 'Electric kettle', label: 'Kettle', watts: 1800, hours: 0.5, max: 3 },
  { name: 'Television', label: 'Television', watts: 100, hours: 5, max: 12 },
  { name: 'Electric fan', label: 'Fan', watts: 60, hours: 8, max: 24 },
  { name: 'Electric iron', label: 'Iron', watts: 1200, hours: 0.5, max: 4 },
  { name: 'Electric stove', label: 'Stove', watts: 1500, hours: 1.5, max: 6 },
]
const EXAMPLE_RATE = 2

function TryOne() {
  const [i, setI] = useState(0)
  const [hours, setHours] = useState(DEVICES[0].hours)
  const d = DEVICES[i]
  const kwh = (d.watts * hours) / 1000
  const choose = (n) => { setI(n); setHours(DEVICES[n].hours) }

  return (
    <div className="lg:self-center rounded-[1.75rem] bg-white text-slate-ink p-5 sm:p-7 shadow-[0_30px_60px_-30px_rgba(0,0,0,.55)]">
      <h2 className="text-xl font-bold text-ink">Try one appliance</h2>
      <p className="hint mt-1">Pick something at home and drag the hours.</p>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Appliance">
        {DEVICES.map((x, n) => (
          <button key={x.name} onClick={() => choose(n)} aria-pressed={n === i}
            className={`rounded-full px-3.5 py-1.5 text-[.9rem] font-semibold border-2 transition-colors ${n === i ? 'bg-ink border-ink text-white' : 'border-line hover:border-teal text-slate-ink'}`}>
            {x.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <label htmlFor="try-hours" className="flex items-baseline justify-between font-semibold text-[.95rem]">
          <span>Hours per day</span>
          <span className="num text-ink text-xl">{fmtNum(hours)} h</span>
        </label>
        <input id="try-hours" type="range" className="range" min="0" max={d.max} step="0.25" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
      </div>

      <p className="mt-4 rounded-xl bg-mist px-4 py-3 text-[.95rem] font-semibold tabular-nums" aria-live="polite">
        {d.watts} W × {fmtNum(hours)} h ÷ 1,000 = <span className="text-teal">{fmtKwh(kwh)} kWh</span>
      </p>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="num text-4xl text-ink leading-none">{fmtKwh(kwh * 30)}<span className="text-base font-semibold text-slate"> kWh</span></p>
          <p className="hint mt-1.5">a month, 30 days</p>
        </div>
        <div>
          <p className="num text-4xl text-ink leading-none"><span className="text-base font-semibold text-slate">ETB </span>{fmtEtb(kwh * 30 * EXAMPLE_RATE)}</p>
          <p className="hint mt-1.5">at an example rate of {EXAMPLE_RATE.toFixed(2)} ETB/kWh</p>
        </div>
      </div>
    </div>
  )
}

const STEPS = [
  ['Add appliances', 'Pick from the library or type the watts from your label.'],
  ['Set hours', 'Tell us roughly how long each one runs per day.'],
  ['See your estimate', 'Get kWh, cost in ETB, charts and saving tips.'],
]

export default function Home() {
  const { startMine, startDemo } = useData()
  const go = useNavigate()
  const rows = topWithOthers(ranking(DEMO_APPLIANCES), 4)
  const { day } = totals(DEMO_APPLIANCES)

  return (
    <>
      <section className="wrap pt-4 md:pt-8">
        <div className="rounded-[2rem] md:rounded-[2.5rem] bg-ink text-white overflow-hidden">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-14 p-6 pt-10 sm:p-10 lg:p-14">
            <div className="flex flex-col justify-center">
              <h1 className="text-[clamp(2.6rem,7.2vw,5rem)] font-extrabold leading-[.98] tracking-[-.035em]">
                Understand your home's electricity use.
              </h1>
              <p className="mt-6 text-lg text-teal-soft/90 max-w-[34rem]">
                Estimate how much electricity your appliances use, what it may cost in ETB, and where you can save. No meter or hardware needed.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button className="btn btn-amber" onClick={() => { startMine(); go('/appliances') }}>Start my household estimate</button>
                <button className="btn btn-ghost text-white" onClick={() => { startDemo(); go('/dashboard') }}>Try demo</button>
              </div>
              <p className="mt-5 text-[.92rem] text-teal-soft/75">Free to use, works on your phone, and your data stays on your device.</p>
            </div>
            <TryOne />
          </div>

          <div className="border-t border-teal/50 px-6 py-6 sm:px-10 lg:px-14 lg:py-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <p className="font-semibold text-teal-soft">A sample household's day: {fmtKwh(day)} kWh estimated</p>
              <Link to="/dashboard" onClick={startDemo} className="text-[.9rem] font-bold underline decoration-amber decoration-2 underline-offset-4">Open the demo</Link>
            </div>
            <LoadBand rows={rows} dark height={22} />
            <Legend rows={rows} dark className="mt-4 text-teal-soft" />
            <p className="mt-3 text-[.82rem] text-teal-soft/70">Fictional sample data. Estimates, not meter readings.</p>
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <h2 className="text-[clamp(1.9rem,4.4vw,3rem)] font-extrabold text-ink max-w-2xl">Three steps from a label to a number.</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0">
          {STEPS.map(([t, d], n) => (
            <li key={t} className="relative md:pr-10">
              <div className="flex items-center gap-4 md:block">
                <span className="num grid h-12 w-12 place-items-center rounded-full bg-teal text-white text-xl shrink-0">{n + 1}</span>
                {n < 2 && <span aria-hidden="true" className="hidden md:block absolute top-6 left-14 right-4 h-[2px] bg-line" />}
                <h3 className="text-xl font-bold text-ink md:mt-5">{t}</h3>
              </div>
              <p className="mt-2 text-slate max-w-[18rem] pl-16 md:pl-0">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white border-y border-line">
        <div className="wrap py-14 md:py-20 grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="text-[clamp(1.9rem,4.4vw,3rem)] font-extrabold text-ink">Honest about what it is.</h2>
            <p className="mt-4 text-slate max-w-md">Smart Energy Monitor does arithmetic on the numbers you give it. It never reads a meter, so it never pretends to.</p>
          </div>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {[
              ['15 common appliances', 'Start from an example wattage, then match it to your own label.'],
              ['ETB cost estimate', 'You enter your own rate. We never assume an official tariff.'],
              ['Charts and comparison', 'See which appliance takes the biggest share of your bill.'],
              ['Safe saving tips', 'Simple habits only. Never advice to unplug essentials or touch wiring.'],
            ].map(([t, d]) => (
              <div key={t} className="border-t-2 border-teal pt-3">
                <dt className="font-display text-lg font-bold text-ink">{t}</dt>
                <dd className="mt-1 text-slate text-[.98rem]">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <div className="rounded-[2rem] bg-amber-soft p-8 md:p-12 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-[clamp(1.7rem,4vw,2.6rem)] font-extrabold text-ink">Find out which appliance costs you the most.</h2>
            <p className="mt-3 text-amber-deep font-medium">It takes about five minutes with your appliance labels nearby.</p>
          </div>
          <button className="btn btn-teal" onClick={() => { startMine(); go('/appliances') }}>Start my household estimate <Icon name="arrow" size={18} /></button>
        </div>
      </section>
    </>
  )
}
