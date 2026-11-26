import { Link } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { useI18n } from '../i18n/index.jsx'
import { ranking, topWithOthers } from '../lib/calc.js'
import { fmtKwh, fmtPct } from '../lib/format.js'
import { buildTips } from '../lib/tips.js'
import { BarList, Doughnut, Legend } from '../components/Charts.jsx'
import { Empty, PageHead } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'

export default function Insights() {
  const { appliances, sum, snapshots } = useData()
  const { t, an, nameRows, period } = useI18n()
  if (!appliances.length) {
    return (<><PageHead title={t('ins.title')} sub={t('ins.sub')} />
      <div className="wrap pb-16"><Empty title={t('ins.emptyTitle')} text={t('ins.emptyText')} to="/appliances" action={t('ins.addAppliances')} /></div></>)
  }
  const rows = nameRows(ranking(appliances), appliances)
  const top = nameRows(topWithOthers(ranking(appliances), 4), appliances)
  const tips = buildTips(appliances, an)
  const last = [...snapshots].reverse().find((s) => s.kwhMonth > 0)
  const lastLabel = last ? (last.labelKey ? t(last.labelKey) : period(last.label)) : ''
  const change = last ? (sum.month - last.kwhMonth) / last.kwhMonth : null
  const verdict = change === null ? '' : Math.abs(change) < 0.02 ? t('ins.flat') : change > 0 ? t('ins.up', { pct: fmtPct(change) }) : t('ins.down', { pct: fmtPct(Math.abs(change)) })

  return (
    <>
      <PageHead title={t('ins.title')} sub={t('ins.sub')} />
      <div className="wrap pb-16 grid gap-6 lg:grid-cols-2 items-start">
        <section className="panel p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink">{t('ins.ranking')}</h2>
          <p className="hint mt-1 mb-6">{t('ins.basedOn')}</p>
          <BarList rows={rows} />
        </section>

        <div className="grid gap-6">
          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">{t('ins.sub')}</h2>
            <div className="my-6"><Doughnut rows={top} value={fmtKwh(sum.month)} caption={t('ins.caption')} /></div>
            <Legend rows={top} className="justify-center" />
          </section>

          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">{t('ins.compare')}</h2>
            {last ? (
              <>
                <div className="mt-5 grid gap-3">
                  {[[lastLabel, last.kwhMonth], [t('ins.thisMonth'), sum.month]].map(([l, v]) => (
                    <div key={l}>
                      <div className="flex justify-between text-[.95rem]"><span className="font-semibold">{l}</span><span><span className="num text-ink">{fmtKwh(v)}</span> <span className="hint">kWh</span></span></div>
                      <div className="mt-1.5 h-3 rounded-full bg-mist overflow-hidden"><div className="h-full rounded-full bg-teal" style={{ width: `${(v / Math.max(last.kwhMonth, sum.month)) * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
                <p className="mt-4 font-semibold text-ink">{verdict}</p>
              </>
            ) : (
              <>
                <p className="mt-3 text-slate">{t('ins.noSaved')}</p>
                <Link to="/dashboard" className="mt-3 inline-block underline text-teal font-semibold">{t('ins.goDash')}</Link>
              </>
            )}
          </section>
        </div>

        <section className="lg:col-span-2 rounded-[1.5rem] bg-amber-soft p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink">{t('ins.suggestions')}</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {tips.map((tip) => (
              <li key={tip.id} className="flex gap-3">
                <span className="mt-1 h-5 w-5 shrink-0 rounded-full bg-amber grid place-items-center text-ink"><Icon name="check" size={13} stroke={3} /></span>
                <span>{t(tip.key, tip.vars)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
