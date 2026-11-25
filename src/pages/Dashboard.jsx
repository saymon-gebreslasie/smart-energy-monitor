import { Link } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { cost, ranking, shareByCategory, topWithOthers } from '../lib/calc.js'
import { fmtEtb, fmtKwh } from '../lib/format.js'
import { buildTips } from '../lib/tips.js'
import { BarList, Columns, Doughnut, Legend, LoadBand } from '../components/Charts.jsx'
import { Empty, PageHead, monthLabel } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'

function Stat({ label, value, unit, note }) {
  return (
    <div className="px-5 py-5 md:px-7 md:py-6">
      <p className="text-[.88rem] text-teal-soft/90 font-semibold">{label}</p>
      <p className="mt-1.5 flex items-baseline gap-1.5 text-white">
        <span className="num text-[clamp(1.9rem,4.6vw,3rem)] leading-none">{value}</span>
        {unit && <span className="font-semibold text-teal-soft">{unit}</span>}
      </p>
      <p className="mt-1.5 text-[.85rem] text-teal-soft/75">{note}</p>
    </div>
  )
}

export default function Dashboard() {
  const { isDemo, appliances, tariff, sum, name, week, snapshots, saveSnapshot } = useData()

  if (!appliances.length) {
    return (
      <>
        <PageHead title="Dashboard" sub={`Estimated use for "${name}"`} />
        <div className="wrap pb-16">
          <Empty title="Your dashboard is waiting for appliances" text="Add the appliances you use at home and this page fills with your estimated kWh, cost and saving tips." to="/appliances" action="Add my first appliance" />
        </div>
      </>
    )
  }

  const rows = ranking(appliances)
  const bandRows = topWithOthers(rows, 4)
  const groups = shareByCategory(appliances)
  const monthCost = cost(sum.month, tariff)
  const tips = buildTips(appliances).slice(0, 3)
  const avg = week ? week.reduce((s, d) => s + d.kwh, 0) / week.length : 0

  const history = isDemo
    ? week.map((d) => ({ label: d.day, value: d.kwh }))
    : snapshots.map((s) => ({ label: s.label.split(' ')[0], value: s.kwhMonth }))

  return (
    <>
      <PageHead title="Dashboard" sub={`Estimated use for "${name}"`} />
      <div className="wrap pb-16 grid gap-6">
        <section aria-label="Summary" className="rounded-[1.75rem] bg-ink overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-teal/60 [&>*]:border-teal/50 [&>*:nth-child(n+3)]:border-t lg:[&>*:nth-child(n+3)]:border-t-0 [&>*:nth-child(even)]:border-l lg:[&>*:nth-child(odd)]:border-l lg:[&>*:first-child]:border-l-0">
            <Stat label="Today (estimated)" value={fmtKwh(sum.day)} unit="kWh" note="sum of all appliances" />
            <Stat label="This month (estimated)" value={fmtKwh(sum.month)} unit="kWh" note="30-day assumption" />
            <Stat label="Estimated monthly cost" value={monthCost === null ? '-' : fmtEtb(monthCost)} unit={monthCost === null ? '' : 'ETB'}
              note={monthCost === null ? 'enter your rate in the estimator' : `at ${Number(tariff).toFixed(2)} ETB/kWh${isDemo ? ' (sample rate)' : ' (your rate)'}`} />
            <Stat label="Appliances" value={appliances.length} note={isDemo ? 'in the demo home' : 'in this household'} />
          </div>
          <div className="px-5 pb-6 pt-5 md:px-7 md:pb-7 border-t border-teal/50">
            <p className="text-[.9rem] text-teal-soft/90 font-semibold mb-3">Where today's electricity goes</p>
            <LoadBand rows={bandRows} dark height={22} />
            <Legend rows={bandRows} dark className="mt-4 text-teal-soft" />
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="grid gap-6 content-start">
            <section className="panel p-6 md:p-8">
              <h2 className="text-2xl font-bold text-ink">Estimated use by appliance</h2>
              <p className="hint mt-1 mb-6">kWh per day</p>
              <BarList rows={rows.slice(0, 8)} />
              {rows.length > 8 && <p className="hint mt-5">Showing the 8 largest of {rows.length}. <Link to="/insights" className="underline text-teal font-semibold">See all in Insights</Link></p>}
            </section>

            <section className="panel p-6 md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-ink">{isDemo ? 'This week' : 'Saved monthly estimates'}</h2>
                  <p className="hint mt-1">{isDemo ? 'kWh per day (sample history)' : 'kWh per month, saved by you'}</p>
                </div>
                {!isDemo && (
                  <button className="btn btn-quiet btn-sm" onClick={() => saveSnapshot({ label: monthLabel(), kwhMonth: Math.round(sum.month * 10) / 10 })}>
                    <Icon name="plus" size={16} /> Save {monthLabel()}
                  </button>
                )}
              </div>
              <div className="mt-4">
                {history.length ? <Columns items={history} unit={isDemo ? 'kWh per day' : 'kWh per month'} average={isDemo ? avg : 0} /> : (
                  <p className="text-slate py-6">Nothing saved yet. Save this month's estimate to start a record you can compare later.</p>
                )}
              </div>
              {isDemo && <p className="hint mt-3">Average: about {fmtKwh(avg)} kWh per day</p>}
            </section>
          </div>

          <div className="grid gap-6 content-start">
            <section className="panel p-6 md:p-8">
              <h2 className="text-2xl font-bold text-ink">Share of daily use</h2>
              <div className="my-6"><Doughnut rows={groups} value={fmtKwh(sum.day)} caption="kWh per day" /></div>
              <Legend rows={groups} className="justify-center" />
            </section>

            <section className="rounded-[1.25rem] bg-amber-soft p-6 md:p-8">
              <h2 className="text-2xl font-bold text-ink">What you can do</h2>
              <ul className="mt-4 grid gap-4">
                {tips.map((t) => (
                  <li key={t.id} className="flex gap-3 text-[.98rem]">
                    <span className="mt-1 h-5 w-5 shrink-0 rounded-full bg-amber grid place-items-center text-ink"><Icon name="check" size={13} stroke={3} /></span>
                    <span>{t.text}</span>
                  </li>
                ))}
              </ul>
              <Link to="/insights" className="mt-5 inline-flex items-center gap-1.5 font-bold text-ink underline decoration-amber decoration-2 underline-offset-4">
                See all insights <Icon name="arrow" size={16} />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
