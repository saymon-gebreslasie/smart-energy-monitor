import { useEffect, useState } from 'react'
import { useData } from '../state/Store.jsx'
import { validateTariff } from '../lib/validate.js'
import { Field, PageHead } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'

const FAQ = [
  ['How accurate are the estimates?', 'They are only as good as the ratings and hours you enter. Example wattages vary by model, and some appliances cycle on and off. Replace examples with the figures on your own labels for a closer result.'],
  ['Why do fridges need a kWh/day value?', 'A fridge motor does not run all day. Multiplying its watts by 24 hours overestimates. The kWh/day figure on its label already accounts for the cycling.'],
  ['What tariff should I enter?', 'Use the rate from your own electricity bill, in ETB per kWh. Bills can include tiers, fixed charges and taxes, so this app gives an estimate, not your exact bill.'],
  ['Where is my data stored?', 'Only in this browser on your device. There is no account and nothing is sent to a server. Clearing your browser data also clears your household.'],
]

export default function Help() {
  const { isDemo, rawName, setName, tariff, setTariff, reset } = useData()
  const [open, setOpen] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const [draft, setDraft] = useState(String(tariff ?? ''))
  const [touched, setTouched] = useState(false)
  useEffect(() => { setDraft(String(tariff ?? '')) }, [tariff, isDemo])
  const rateError = touched && draft !== '' ? validateTariff(draft) : ''
  const commitRate = () => { setTouched(true); if (!isDemo && !validateTariff(draft)) setTariff(draft) }

  return (
    <>
      <PageHead title="Help and learning" sub="The short version of how the numbers work." />
      <div className="wrap pb-16 grid gap-6 lg:grid-cols-[1.2fr_.8fr] items-start">
        <div className="grid gap-6">
          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">What are watts and kWh?</h2>
            <p className="mt-3 max-w-prose">A watt (W) is how fast an appliance uses energy. A kilowatt-hour (kWh) is energy used over time. 1 kWh = 1,000 W running for 1 hour.</p>
            <p className="mt-5 rounded-xl bg-teal-wash px-4 py-3 font-bold text-ink tabular-nums">kWh = W × hours ÷ 1,000</p>
            <p className="mt-3 hint">Example: a 100 W TV × 5 h = 0.5 kWh</p>
          </section>
          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">Where do I find the power rating?</h2>
            <p className="mt-3 max-w-prose">Look for the label on the back or bottom of the appliance, in the manual, on the box, or in the maker's specifications. It is printed in W or kW.</p>
          </section>
          <section className="panel divide-y divide-line">
            {FAQ.map(([q, a], i) => (
              <div key={q}>
                <h3><button className="w-full flex items-center justify-between gap-4 p-5 md:px-8 text-left font-display text-lg font-bold text-ink" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  {q}<Icon name="chevron" className={`shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
                </button></h3>
                {open === i && <p id={`faq-${i}`} className="px-5 md:px-8 pb-6 -mt-1 max-w-prose text-slate">{a}</p>}
              </div>
            ))}
          </section>
        </div>

        <section className="panel p-6 md:p-8 lg:sticky lg:top-24">
          <h2 className="text-2xl font-bold text-ink">Settings</h2>
          <dl className="mt-4 text-[.95rem] grid gap-2">
            <div className="flex justify-between"><dt className="text-slate">Currency</dt><dd className="font-semibold">ETB</dd></div>
          </dl>
          <div className="mt-5">
            <Field id="hh-rate" label="Electricity rate (ETB per kWh)" error={rateError}
              hint={isDemo ? 'The demo uses a sample rate of 2.00. Start your own household to set yours.' : 'Use the rate from your own bill.'}>
              <input id="hh-rate" className="field" inputMode="decimal" value={isDemo ? '2.00' : draft} disabled={isDemo}
                onChange={(e) => { setDraft(e.target.value); setTouched(false) }} onBlur={commitRate}
                onKeyDown={(e) => e.key === 'Enter' && commitRate()} aria-invalid={Boolean(rateError)} aria-describedby="hh-rate-msg" />
            </Field>
          </div>
          <div className="mt-5">
            <Field id="hh" label="Household name" hint={isDemo ? 'Start your own household to rename it.' : ''}>
              <input id="hh" className="field" value={isDemo ? 'Demo family' : rawName} disabled={isDemo} maxLength={40} placeholder="My household" onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
          {!isDemo && (
            <div className="mt-6 pt-5 border-t border-line">
              {!confirm ? <button className="btn btn-quiet btn-sm" onClick={() => setConfirm(true)}>Clear all my data</button> : (
                <div>
                  <p className="text-[.92rem]">This removes your appliances, rate and saved months from this device.</p>
                  <div className="mt-3 flex gap-2">
                    <button className="btn btn-sm text-white bg-[#c2410c] hover:bg-[#9a3412]" onClick={() => { reset(); setConfirm(false) }}>Yes, clear it</button>
                    <button className="btn btn-quiet btn-sm" onClick={() => setConfirm(false)}>Keep it</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  )
}
