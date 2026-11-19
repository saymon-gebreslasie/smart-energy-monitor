import { Link } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { ranking, topWithOthers } from '../lib/calc.js'
import { fmtKwh, fmtPct } from '../lib/format.js'
import { buildTips } from '../lib/tips.js'
import { BarList, Doughnut, Legend } from '../components/Charts.jsx'
import { Empty, PageHead } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'

export default function Insights() {
  const { appliances, sum, snapshots } = useData()
  if (!appliances.length) {
    return (<><PageHead title="Insights" sub="Where your electricity goes" />
      <div className="wrap pb-16"><Empty title="Nothing to compare yet" text="Insights rank your appliances and suggest simple ways to save. Add a few appliances first." to="/appliances" action="Add appliances" /></div></>)
  }
  const rows = ranking(appliances)
  const top = topWithOthers(rows, 4)
  const tips = buildTips(appliances)
  const last = [...snapshots].reverse().find((s) => s.kwhMonth > 0)
  const change = last ? (sum.month - last.kwhMonth) / last.kwhMonth : null

  return (
    <>
      <PageHead title="Insights" sub="Where your electricity goes" />
      <div className="wrap pb-16 grid gap-6 lg:grid-cols-2 items-start">
        <section className="panel p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink">Appliance ranking</h2>
          <p className="hint mt-1 mb-6">Based on your entries (estimates)</p>
          <BarList rows={rows} />
        </section>

        <div className="grid gap-6">
          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">Where your electricity goes</h2>
            <div className="my-6"><Doughnut rows={top} value={fmtKwh(sum.month)} caption="kWh a month" /></div>
            <Legend rows={top} className="justify-center" />
          </section>

          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">Compared with a saved month</h2>
            {last ? (
              <>
                <div className="mt-5 grid gap-3">
                  {[[last.label, last.kwhMonth], ['This month (estimate)', sum.month]].map(([l, v]) => (
                    <div key={l}>
                      <div className="flex justify-between text-[.95rem]"><span className="font-semibold">{l}</span><span><span className="num text-ink">{fmtKwh(v)}</span> <span className="hint">kWh</span></span></div>
                      <div className="mt-1.5 h-3 rounded-full bg-mist overflow-hidden"><div className="h-full rounded-full bg-teal" style={{ width: `${(v / Math.max(last.kwhMonth, sum.month)) * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 font-semibold text-ink">
                  {change > 0 ? '+' : ''}{fmtPct(change)}{Math.abs(change) < 0.02 ? ': about the same.' : change > 0 ? ': review what changed in your routine.' : ': a lower estimate than before.'}
                </p>
              </>
            ) : <p className="mt-3 text-slate">Save this month's estimate on the <Link to="/dashboard" className="underline text-teal font-semibold">dashboard</Link>. Next month you can see how it changed.</p>}
          </section>
        </div>

        <section className="lg:col-span-2 rounded-[1.5rem] bg-amber-soft p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink">Suggestions</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {tips.map((t) => (
              <li key={t.id} className="flex gap-3">
                <span className="mt-1 h-5 w-5 shrink-0 rounded-full bg-amber grid place-items-center text-ink"><Icon name="check" size={13} stroke={3} /></span>
                <span>{t.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
