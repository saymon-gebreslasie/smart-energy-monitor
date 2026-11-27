import { useEffect, useState } from 'react'
import { useData } from '../state/Store.jsx'
import { useBegin } from '../state/Auth.jsx'
import { useI18n } from '../i18n/index.jsx'
import { DAYS_PER_MONTH, cost, kwhPerDay, whatIfSaving } from '../lib/calc.js'
import { fmtEtb, fmtKwh, fmtNum } from '../lib/format.js'
import { validateTariff } from '../lib/validate.js'
import { Field, PageHead } from '../components/ui.jsx'

export default function Estimator() {
  const { isDemo, tariff, setTariff, sum, appliances } = useData()
  const begin = useBegin()
  const { t, an } = useI18n()
  const [draft, setDraft] = useState(String(tariff ?? ''))
  const [saved, setSaved] = useState(false)
  useEffect(() => { setDraft(String(tariff ?? '')) }, [tariff, isDemo])

  const errKey = draft === '' && !saved ? '' : validateTariff(draft)
  const error = errKey ? t(errKey) : ''
  const rate = isDemo ? tariff : errKey || draft === '' ? '' : Number(draft)
  const monthCost = cost(sum.month, rate)
  const dayCost = cost(sum.day, rate)

  const candidates = appliances.filter((a) => a.input === 'watts' && kwhPerDay(a) > 0)
  const [pick, setPick] = useState('')
  const target = candidates.find((a) => a.id === pick) || [...candidates].sort((x, y) => kwhPerDay(y) - kwhPerDay(x))[0]
  const [hrs, setHrs] = useState(null)
  const current = target ? Number(target.hours) : 0
  const newHours = hrs === null || !target ? current / 2 : Math.min(hrs, current * 2 || 1)
  const max = Math.max(1, Math.ceil(current * 2))
  const saving = target ? whatIfSaving(target, newHours) : null
  const savedEtb = saving ? cost(Math.abs(saving.month), rate) : null

  const commit = () => {
    setSaved(true)
    if (!isDemo && !validateTariff(draft)) setTariff(draft)
  }

  return (
    <>
      <PageHead title={t('est.title')} sub={t('est.sub')} />
      <div className="wrap pb-16 grid gap-6 lg:grid-cols-[.95fr_1.05fr] items-start">
        <section className="panel p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink">{t('est.rateTitle')}</h2>
          <div className="mt-5">
            <Field id="rate" label={t('est.rateLabel')} error={error} hint={t(isDemo ? 'est.rateHintDemo' : 'est.rateHint')}>
              <div className="relative">
                <input id="rate" className="field !pr-20 num !text-2xl" inputMode="decimal" value={isDemo ? '2.00' : draft} disabled={isDemo}
                  onChange={(e) => { setDraft(e.target.value); setSaved(false) }} onBlur={commit}
                  onKeyDown={(e) => e.key === 'Enter' && commit()} aria-invalid={Boolean(error)} aria-describedby="rate-msg" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate font-semibold pointer-events-none">ETB/kWh</span>
              </div>
            </Field>
          </div>
          {isDemo && <button onClick={() => begin()} className="btn btn-amber mt-5">{t('demo.start')}</button>}
          <ul className="mt-6 grid gap-2 hint">
            <li>{t('est.assume', { days: DAYS_PER_MONTH })}</li>
            <li>{t('est.bills')}</li>
          </ul>
        </section>

        <div className="grid gap-6">
          <section className="rounded-[1.75rem] bg-ink text-white p-6 md:p-8" aria-live="polite">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[.88rem] font-semibold text-teal-soft">{t('est.energy')}</p>
                <p className="num text-[clamp(2.2rem,6vw,3.4rem)] leading-none mt-2">{fmtKwh(sum.month)}<span className="text-lg text-teal-soft font-semibold"> kWh</span></p>
              </div>
              <div>
                <p className="text-[.88rem] font-semibold text-teal-soft">{t('est.costLabel')}</p>
                <p className="num text-[clamp(2.2rem,6vw,3.4rem)] leading-none mt-2">{monthCost === null ? '-' : <>{fmtEtb(monthCost)}<span className="text-lg text-amber font-semibold"> ETB</span></>}</p>
              </div>
            </div>
            <p className="mt-6 pt-5 border-t border-teal/50 text-teal-soft">
              {sum.day > 0 ? <>{t('est.perDay', { kwh: fmtKwh(sum.day) })}{dayCost !== null && <> | ETB {fmtEtb(dayCost)}</>}</> : t('est.addToSee')}
              {monthCost === null && sum.day > 0 && t('est.enterRate')}
            </p>
          </section>

          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">{t('est.whatIf')}</h2>
            {!target ? <p className="mt-3 text-slate">{t('est.whatIfEmpty')}</p> : (
              <>
                <p className="mt-3">{t('est.run', { name: an(target), to: fmtNum(newHours), from: fmtNum(current) })}</p>
                {candidates.length > 1 && (
                  <div className="mt-4"><Field id="wi" label={t('est.pick')}>
                    <select id="wi" className="field" value={target.id} onChange={(e) => { setPick(e.target.value); setHrs(null) }}>
                      {candidates.map((a) => <option key={a.id} value={a.id}>{an(a)}</option>)}
                    </select></Field></div>
                )}
                <div className="mt-4">
                  <label htmlFor="wi-h" className="sr-only">{t('est.hoursAria')}</label>
                  <input id="wi-h" type="range" className="range" min="0" max={max} step="0.25" value={newHours} onChange={(e) => setHrs(Number(e.target.value))} />
                  <div className="flex justify-between hint"><span>0</span><span>{max} {t('u.h', { n: '' }).trim()}</span></div>
                </div>
                <p className="mt-4 rounded-xl bg-teal-wash px-4 py-3 font-semibold text-ink">
                  {t(saving.day >= 0 ? 'est.saves' : 'est.adds', { day: fmtNum(Math.abs(saving.day)), month: fmtNum(Math.abs(saving.month)) })}
                  {savedEtb !== null && <> (ETB {fmtEtb(savedEtb)})</>}
                </p>
              </>
            )}
          </section>
          <p className="hint">{t('est.only')}</p>
        </div>
      </div>
    </>
  )
}
