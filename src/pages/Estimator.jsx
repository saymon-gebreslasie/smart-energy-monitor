import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { DAYS_PER_MONTH, cost, kwhPerDay, whatIfSaving } from '../lib/calc.js'
import { fmtEtb, fmtKwh, fmtNum } from '../lib/format.js'
import { validateTariff } from '../lib/validate.js'
import { Field, PageHead } from '../components/ui.jsx'

export default function Estimator() {
  const { isDemo, tariff, setTariff, sum, appliances, startMine } = useData()
  const [draft, setDraft] = useState(String(tariff ?? ''))
  const [saved, setSaved] = useState(false)
  useEffect(() => { setDraft(String(tariff ?? '')) }, [tariff, isDemo])

  const error = draft === '' && !saved ? '' : validateTariff(draft)
  const rate = isDemo ? tariff : error || draft === '' ? '' : Number(draft)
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

  const commit = () => {
    setSaved(true)
    if (!isDemo && !validateTariff(draft)) setTariff(draft)
  }

  return (
    <>
      <PageHead title="Cost estimator" sub="Turn your estimated kWh into an estimated cost, using your own rate." />
      <div className="wrap pb-16 grid gap-6 lg:grid-cols-[.95fr_1.05fr] items-start">
        <section className="panel p-6 md:p-8">
          <h2 className="text-2xl font-bold text-ink">Electricity rate</h2>
          <div className="mt-5">
            <Field id="rate" label="Rate (ETB per kWh)" error={error}
              hint={isDemo ? 'The demo uses a sample rate of 2.00 ETB/kWh. Start your own household to enter yours.' : 'Enter the rate from your own bill. The app does not assume an official tariff.'}>
              <div className="relative">
                <input id="rate" className="field !pr-20 num !text-2xl" inputMode="decimal" value={isDemo ? '2.00' : draft} disabled={isDemo}
                  onChange={(e) => { setDraft(e.target.value); setSaved(false) }} onBlur={commit}
                  onKeyDown={(e) => e.key === 'Enter' && commit()} aria-invalid={Boolean(error)} aria-describedby="rate-msg" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate font-semibold pointer-events-none">ETB/kWh</span>
              </div>
            </Field>
          </div>
          {isDemo && <Link to="/appliances" onClick={startMine} className="btn btn-amber mt-5">Start my own household</Link>}
          <ul className="mt-6 grid gap-2 hint">
            <li>A month is assumed to be {DAYS_PER_MONTH} days.</li>
            <li>Real bills may include tiered rates, fixed charges and taxes, so the total can differ from your EEU bill.</li>
          </ul>
        </section>

        <div className="grid gap-6">
          <section className="rounded-[1.75rem] bg-ink text-white p-6 md:p-8" aria-live="polite">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[.88rem] font-semibold text-teal-soft">Estimated energy</p>
                <p className="num text-[clamp(2.2rem,6vw,3.4rem)] leading-none mt-2">{fmtKwh(sum.month)}<span className="text-lg text-teal-soft font-semibold"> kWh</span></p>
              </div>
              <div>
                <p className="text-[.88rem] font-semibold text-teal-soft">Estimated cost</p>
                <p className="num text-[clamp(2.2rem,6vw,3.4rem)] leading-none mt-2">{monthCost === null ? '-' : <>{fmtEtb(monthCost)}<span className="text-lg text-amber font-semibold"> ETB</span></>}</p>
              </div>
            </div>
            <p className="mt-6 pt-5 border-t border-teal/50 text-teal-soft">
              {sum.day > 0 ? <>Per day: {fmtKwh(sum.day)} kWh{dayCost !== null && <> | ETB {fmtEtb(dayCost)}</>}</> : 'Add appliances to see your estimate.'}
              {monthCost === null && sum.day > 0 && ' Enter your rate to see the cost.'}
            </p>
          </section>

          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">What if...?</h2>
            {!target ? <p className="mt-3 text-slate">Add an appliance with watts and hours, and you can test running it for less time here.</p> : (
              <>
                <p className="mt-3">Run <strong>{target.name}</strong> {fmtNum(newHours)} h/day instead of {fmtNum(current)} h/day.</p>
                {candidates.length > 1 && (
                  <div className="mt-4"><Field id="wi" label="Appliance">
                    <select id="wi" className="field" value={target.id} onChange={(e) => { setPick(e.target.value); setHrs(null) }}>
                      {candidates.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select></Field></div>
                )}
                <div className="mt-4">
                  <label htmlFor="wi-h" className="sr-only">Hours per day</label>
                  <input id="wi-h" type="range" className="range" min="0" max={max} step="0.25" value={newHours} onChange={(e) => setHrs(Number(e.target.value))} />
                  <div className="flex justify-between hint"><span>0 h</span><span>{max} h</span></div>
                </div>
                <p className="mt-4 rounded-xl bg-teal-wash px-4 py-3 font-semibold text-ink">
                  {saving.day >= 0 ? 'Saves' : 'Adds'} about {fmtNum(Math.abs(saving.day))} kWh/day = {fmtNum(Math.abs(saving.month))} kWh/month
                  {cost(Math.abs(saving.month), rate) !== null && <> (ETB {fmtEtb(cost(Math.abs(saving.month), rate))})</>}
                </p>
              </>
            )}
          </section>
          <p className="hint">Estimate only. It is calculated from the ratings and hours you entered.</p>
        </div>
      </div>
    </>
  )
}
