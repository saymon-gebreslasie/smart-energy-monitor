import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { useI18n } from '../i18n/index.jsx'
import { cost, ranking, shareByCategory, topWithOthers } from '../lib/calc.js'
import { fmtEtb, fmtKwh } from '../lib/format.js'
import { buildTips } from '../lib/tips.js'
import { BarList, Columns, Doughnut, Legend, LoadBand } from '../components/Charts.jsx'
import { Empty, PageHead, monthKey } from '../components/ui.jsx'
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
  const { isDemo, appliances, tariff, sum, rawName, week, snapshots, saveSnapshot } = useData()
  const { t, an, hh, nameRows, period, lang, locale } = useI18n()
  const name = hh(isDemo, rawName)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const download = async () => {
    setBusy(true); setFailed(false)
    try {
      const { downloadReport } = await import('../pdf/report.js')
      await downloadReport({ t, an, lang, locale, name, isDemo, appliances, tariff })
    } catch (e) {
      console.error(e)
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  if (!appliances.length) {
    return (
      <>
        <PageHead title={t('dash.title')} sub={t('dash.sub', { name })} />
        <div className="wrap pb-16">
          <Empty title={t('dash.emptyTitle')} text={t('dash.emptyText')} to="/appliances" action={t('dash.addFirst')} />
        </div>
      </>
    )
  }

  const rows = nameRows(ranking(appliances), appliances)
  const bandRows = nameRows(topWithOthers(ranking(appliances), 4), appliances)
  const groups = shareByCategory(appliances).map((g) => ({ ...g, name: t(`cat.${g.id}`) }))
  const monthCost = cost(sum.month, tariff)
  const tips = buildTips(appliances, an).slice(0, 3)
  const avg = week ? week.reduce((s, d) => s + d.kwh, 0) / week.length : 0
  const history = isDemo
    ? week.map((d) => ({ label: t(`day.${d.day}`), value: d.kwh }))
    : snapshots.map((s) => ({ label: period(s.label, true), value: s.kwhMonth }))

  return (
    <>
      <PageHead title={t('dash.title')} sub={t('dash.sub', { name })}>
        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <button className="btn btn-teal" onClick={download} disabled={busy} aria-busy={busy}>
            <Icon name="download" size={18} /> {t(busy ? 'pdf.busy' : 'pdf.button')}
          </button>
          {failed && <p role="alert" className="text-[.85rem] font-semibold text-[#c2410c]">{t('pdf.error')}</p>}
        </div>
      </PageHead>
      <div className="wrap pb-16 grid gap-6">
        <section aria-label={t('dash.title')} className="rounded-[1.75rem] bg-ink overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4 [&>*]:border-teal/50 [&>*:nth-child(n+3)]:border-t lg:[&>*:nth-child(n+3)]:border-t-0 [&>*:nth-child(even)]:border-l lg:[&>*:nth-child(odd)]:border-l lg:[&>*:first-child]:border-l-0">
            <Stat label={t('dash.today')} value={fmtKwh(sum.day)} unit="kWh" note={t('dash.todayNote')} />
            <Stat label={t('dash.month')} value={fmtKwh(sum.month)} unit="kWh" note={t('dash.monthNote')} />
            <Stat label={t('dash.cost')} value={monthCost === null ? '-' : fmtEtb(monthCost)} unit={monthCost === null ? '' : 'ETB'}
              note={monthCost === null ? t('dash.costNoRate') : t(isDemo ? 'dash.costSample' : 'dash.costYour', { rate: Number(tariff).toFixed(2) })} />
            <Stat label={t('dash.count')} value={appliances.length} note={t(isDemo ? 'dash.countDemo' : 'dash.countMine')} />
          </div>
          <div className="px-5 pb-6 pt-5 md:px-7 md:pb-7 border-t border-teal/50">
            <p className="text-[.9rem] text-teal-soft/90 font-semibold mb-3">{t('dash.bandTitle')}</p>
            <LoadBand rows={bandRows} dark height={22} />
            <Legend rows={bandRows} dark className="mt-4 text-teal-soft" />
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="grid gap-6 content-start">
            <section className="panel p-6 md:p-8">
              <h2 className="text-2xl font-bold text-ink">{t('dash.byAppliance')}</h2>
              <p className="hint mt-1 mb-6">{t('dash.perDay')}</p>
              <BarList rows={rows.slice(0, 8)} />
              {rows.length > 8 && <p className="hint mt-5">{t('dash.showing', { n: rows.length })} <Link to="/insights" className="underline text-teal font-semibold">{t('dash.seeAll')}</Link></p>}
            </section>

            <section className="panel p-6 md:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-ink">{t(isDemo ? 'dash.week' : 'dash.saved')}</h2>
                  <p className="hint mt-1">{t(isDemo ? 'dash.weekNote' : 'dash.savedNote')}</p>
                </div>
                {!isDemo && (
                  <button className="btn btn-quiet btn-sm" onClick={() => saveSnapshot({ label: monthKey(), kwhMonth: Math.round(sum.month * 10) / 10 })}>
                    <Icon name="plus" size={16} /> {t('dash.save', { month: period(monthKey()) })}
                  </button>
                )}
              </div>
              <div className="mt-4">
                {history.length ? <Columns items={history} unit={t(isDemo ? 'dash.perDay' : 'dash.perMonthUnit')} average={isDemo ? avg : 0} /> : <p className="text-slate py-6">{t('dash.nothingSaved')}</p>}
              </div>
              {isDemo && <p className="hint mt-3">{t('dash.average', { kwh: fmtKwh(avg) })}</p>}
            </section>
          </div>

          <div className="grid gap-6 content-start">
            <section className="panel p-6 md:p-8">
              <h2 className="text-2xl font-bold text-ink">{t('dash.share')}</h2>
              <div className="my-6"><Doughnut rows={groups} value={fmtKwh(sum.day)} caption={t('dash.perDay')} /></div>
              <Legend rows={groups} className="justify-center" />
            </section>

            <section className="rounded-[1.25rem] bg-amber-soft p-6 md:p-8">
              <h2 className="text-2xl font-bold text-ink">{t('dash.dowhat')}</h2>
              <ul className="mt-4 grid gap-4">
                {tips.map((tip) => (
                  <li key={tip.id} className="flex gap-3 text-[.98rem]">
                    <span className="mt-1 h-5 w-5 shrink-0 rounded-full bg-amber grid place-items-center text-ink"><Icon name="check" size={13} stroke={3} /></span>
                    <span>{t(tip.key, tip.vars)}</span>
                  </li>
                ))}
              </ul>
              <Link to="/insights" className="mt-5 inline-flex items-center gap-1.5 font-bold text-ink underline decoration-amber decoration-2 underline-offset-4">
                {t('dash.seeInsights')} <Icon name="arrow" size={16} />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
