import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { useBegin } from '../state/Auth.jsx'
import { useI18n } from '../i18n/index.jsx'
import { DEMO_APPLIANCES } from '../lib/demo.js'
import { ranking, topWithOthers, totals } from '../lib/calc.js'
import { fmtEtb, fmtKwh, fmtNum } from '../lib/format.js'
import { Legend, LoadBand } from '../components/Charts.jsx'
import Icon from '../components/Icon.jsx'

const DEVICES = [
  { key: 'try.kettle', watts: 1800, hours: 0.5, max: 3 },
  { key: 'try.tv', watts: 100, hours: 5, max: 12 },
  { key: 'try.fan', watts: 60, hours: 8, max: 24 },
  { key: 'try.iron', watts: 1200, hours: 0.5, max: 4 },
  { key: 'try.stove', watts: 1500, hours: 1.5, max: 6 },
]
const EXAMPLE_RATE = 2

function TryOne() {
  const { t } = useI18n()
  const [i, setI] = useState(0)
  const [hours, setHours] = useState(DEVICES[0].hours)
  const d = DEVICES[i]
  const kwh = (d.watts * hours) / 1000
  const choose = (n) => { setI(n); setHours(DEVICES[n].hours) }

  return (
    <div className="lg:self-center rounded-[1.75rem] bg-white text-slate-ink p-5 sm:p-7 shadow-[0_30px_60px_-30px_rgba(0,0,0,.55)]">
      <h2 className="text-xl font-bold text-ink">{t('try.title')}</h2>
      <p className="hint mt-1">{t('try.sub')}</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('try.group')}>
        {DEVICES.map((x, n) => (
          <button key={x.key} onClick={() => choose(n)} aria-pressed={n === i}
            className={`rounded-full px-3.5 py-1.5 text-[.9rem] font-semibold border-2 transition-colors ${n === i ? 'bg-ink border-ink text-white' : 'border-line hover:border-teal text-slate-ink'}`}>{t(x.key)}</button>
        ))}
      </div>
      <div className="mt-6">
        <label htmlFor="try-hours" className="flex items-baseline justify-between font-semibold text-[.95rem]">
          <span>{t('try.hours')}</span>
          <span className="num text-ink text-xl">{t('u.h', { n: fmtNum(hours) })}</span>
        </label>
        <input id="try-hours" type="range" className="range" min="0" max={d.max} step="0.25" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
      </div>
      <p className="mt-4 rounded-xl bg-mist px-4 py-3 text-[.95rem] font-semibold tabular-nums" aria-live="polite">
        {d.watts} W × {fmtNum(hours)} h ÷ 1,000 = <span className="text-teal">{fmtKwh(kwh)} kWh</span>
      </p>
      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="num text-4xl text-ink leading-none">{fmtKwh(kwh * 30)}<span className="text-base font-semibold text-slate"> kWh</span></p>
          <p className="hint mt-1.5">{t('try.month')}</p>
        </div>
        <div>
          <p className="num text-4xl text-ink leading-none"><span className="text-base font-semibold text-slate">ETB </span>{fmtEtb(kwh * 30 * EXAMPLE_RATE)}</p>
          <p className="hint mt-1.5">{t('try.example', { rate: EXAMPLE_RATE.toFixed(2) })}</p>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const { startDemo } = useData()
  const begin = useBegin()
  const { t, nameRows } = useI18n()
  const go = useNavigate()
  const rows = nameRows(topWithOthers(ranking(DEMO_APPLIANCES), 4), DEMO_APPLIANCES)
  const { day } = totals(DEMO_APPLIANCES)

  return (
    <>
      <section className="wrap pt-4 md:pt-8">
        <div className="rounded-[2rem] md:rounded-[2.5rem] bg-ink text-white overflow-hidden">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-14 p-6 pt-10 sm:p-10 lg:p-14">
            <div className="flex flex-col justify-center">
              <h1 className="text-[clamp(2.4rem,7vw,5rem)] font-extrabold leading-[.98] tracking-[-.035em]">{t('home.h1')}</h1>
              <p className="mt-6 text-lg text-teal-soft/90 max-w-[34rem]">{t('home.lead')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button className="btn btn-amber" onClick={() => begin()}>{t('home.cta')}</button>
                <button className="btn btn-ghost text-white" onClick={() => { startDemo(); go('/dashboard') }}>{t('home.demo')}</button>
              </div>
              <p className="mt-5 text-[.92rem] text-teal-soft/75">{t('home.free')}</p>
            </div>
            <TryOne />
          </div>
          <div className="border-t border-teal/50 px-6 py-6 sm:px-10 lg:px-14 lg:py-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <p className="font-semibold text-teal-soft">{t('home.band', { kwh: fmtKwh(day) })}</p>
              <Link to="/dashboard" onClick={startDemo} className="text-[.9rem] font-bold underline decoration-amber decoration-2 underline-offset-4">{t('home.openDemo')}</Link>
            </div>
            <LoadBand rows={rows} dark height={22} />
            <Legend rows={rows} dark className="mt-4 text-teal-soft" />
            <p className="mt-3 text-[.82rem] text-teal-soft/70">{t('home.fictional')}</p>
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <h2 className="text-[clamp(1.9rem,4.4vw,3rem)] font-extrabold text-ink max-w-2xl">{t('home.stepsTitle')}</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-0">
          {[1, 2, 3].map((n) => (
            <li key={n} className="relative md:pr-10">
              <div className="flex items-center gap-4 md:block">
                <span className="num grid h-12 w-12 place-items-center rounded-full bg-teal text-white text-xl shrink-0">{n}</span>
                {n < 3 && <span aria-hidden="true" className="hidden md:block absolute top-6 left-14 right-4 h-[2px] bg-line" />}
                <h3 className="text-xl font-bold text-ink md:mt-5">{t(`step.${n}.t`)}</h3>
              </div>
              <p className="mt-2 text-slate max-w-[18rem] pl-16 md:pl-0">{t(`step.${n}.d`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white border-y border-line">
        <div className="wrap py-14 md:py-20 grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="text-[clamp(1.9rem,4.4vw,3rem)] font-extrabold text-ink">{t('honest.title')}</h2>
            <p className="mt-4 text-slate max-w-md">{t('honest.lead')}</p>
          </div>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="border-t-2 border-teal pt-3">
                <dt className="font-display text-lg font-bold text-ink">{t(`feat.${n}.t`)}</dt>
                <dd className="mt-1 text-slate text-[.98rem]">{t(`feat.${n}.d`)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <div className="rounded-[2rem] bg-amber-soft p-8 md:p-12 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-[clamp(1.7rem,4vw,2.6rem)] font-extrabold text-ink">{t('cta.title')}</h2>
            <p className="mt-3 text-amber-deep font-medium">{t('cta.sub')}</p>
          </div>
          <button className="btn btn-teal" onClick={() => begin()}>{t('home.cta')} <Icon name="arrow" size={18} /></button>
        </div>
      </section>
    </>
  )
}
