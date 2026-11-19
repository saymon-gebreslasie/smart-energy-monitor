import { useState } from 'react'
import { LIBRARY, CATEGORIES, INPUT_LABELS } from '../lib/library.js'
import { kwhPerDay, DAYS_PER_MONTH } from '../lib/calc.js'
import { validateAppliance } from '../lib/validate.js'
import { fmtKwh2, fmtNum } from '../lib/format.js'
import { Field } from './ui.jsx'
import Icon from './Icon.jsx'

const blank = { name: '', category: 'Other', qty: '1', input: 'watts', watts: '', hours: '', kwh: '', cyclesPerWeek: '7', source: 'Label' }
const toForm = (a) => ({ ...blank, ...a, qty: String(a.qty ?? 1), watts: a.watts ?? '', hours: a.hours ?? '', kwh: a.kwh ?? '', cyclesPerWeek: String(a.cyclesPerWeek ?? 7) })

export default function ApplianceForm({ initial, onSave, onCancel }) {
  const editing = Boolean(initial)
  const [tab, setTab] = useState(editing ? (initial.input === 'watts' ? 'watts' : 'kwh') : 'library')
  const [f, setF] = useState(editing ? toForm(initial) : { ...blank, source: 'Library' })
  const [tried, setTried] = useState(false)
  const errors = validateAppliance(f)
  const show = (k) => (tried ? errors[k] : '')
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  const num = (v) => (Number(v) > 0 ? Number(v) : 0)

  const pickTab = (t) => {
    setTab(t)
    setF((p) => ({ ...p, input: t === 'kwh' ? (p.input === 'watts' ? 'kwhDay' : p.input) : 'watts', source: t === 'library' ? 'Library' : p.source === 'Library' ? 'Label' : p.source }))
  }
  const pickLibrary = (e) => {
    const item = LIBRARY.find((x) => x.id === e.target.value)
    if (!item) return
    setF((p) => ({ ...p, name: item.name, category: item.category, input: item.input, watts: item.watts ?? '', hours: item.hours ?? '', kwh: item.kwh ?? '', cyclesPerWeek: String(item.cyclesPerWeek ?? 7), source: 'Library', libraryId: item.id }))
  }

  const est = kwhPerDay({ ...f, qty: num(f.qty), watts: num(f.watts), hours: num(f.hours), kwh: num(f.kwh), cyclesPerWeek: num(f.cyclesPerWeek) })
  const libNote = LIBRARY.find((x) => x.id === f.libraryId)?.note
  const isWatts = f.input === 'watts'

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    if (Object.keys(errors).length) return
    const out = { name: f.name.trim(), category: f.category, qty: Number(f.qty), input: f.input, source: f.source }
    if (editing) out.id = initial.id
    if (isWatts) { out.watts = Number(f.watts); out.hours = Number(f.hours) }
    else { out.kwh = Number(f.kwh); if (f.input === 'kwhCycle') out.cyclesPerWeek = Number(f.cyclesPerWeek) }
    onSave(out)
  }

  const aria = (k, hintId) => ({ 'aria-invalid': Boolean(show(k)), 'aria-describedby': `${hintId}-msg` })
  const tabs = editing ? [['watts', 'Watts'], ['kwh', 'kWh']] : [['library', 'Library'], ['watts', 'Watts'], ['kwh', 'kWh']]

  return (
    <form onSubmit={submit} noValidate className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl font-bold text-ink">{editing ? 'Edit appliance' : 'Add appliance'}</h2>
        <button type="button" onClick={onCancel} className="p-2 -m-2 text-slate hover:text-ink" aria-label="Close"><Icon name="close" /></button>
      </div>

      <fieldset className="mt-5">
        <legend className="text-[.93rem] font-semibold mb-2">How do you want to enter it?</legend>
        <div className="grid gap-1 rounded-full bg-mist p-1" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
          {tabs.map(([k, l]) => (
            <button key={k} type="button" aria-pressed={tab === k} onClick={() => pickTab(k)}
              className={`rounded-full py-2 text-[.93rem] font-bold transition-colors ${tab === k ? 'bg-ink text-white' : 'text-slate hover:text-ink'}`}>{l}</button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-4">
        {tab === 'library' && (
          <Field id="lib" label="Pick from the library" hint="Example ratings. You can change every value below.">
            <select id="lib" className="field" value={f.libraryId || ''} onChange={pickLibrary}>
              <option value="">Choose an appliance...</option>
              {LIBRARY.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <Field id="name" label="Appliance name" error={show('name')}>
            <input id="name" className="field" value={f.name} onChange={set('name')} maxLength={50} autoComplete="off" {...aria('name', 'name')} />
          </Field>
          <Field id="cat" label="Category">
            <select id="cat" className="field" value={f.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>

        {isWatts ? (
          <Field id="watts" label="Power (W)" error={show('watts')} hint={tab === 'library' ? 'Example value. Check your appliance label or manual.' : 'Printed on the label in W. If it shows volts and amps, multiply them.'}>
            <input id="watts" className="field" inputMode="decimal" value={f.watts} onChange={set('watts')} {...aria('watts', 'watts')} />
          </Field>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="unit" label="What does the label give?">
              <select id="unit" className="field" value={f.input} onChange={set('input')}>
                {['kwhDay', 'kwhCycle', 'kwhMonth'].map((k) => <option key={k} value={k}>{INPUT_LABELS[k]}</option>)}
              </select>
            </Field>
            <Field id="kwh" label="Energy (kWh)" error={show('kwh')}>
              <input id="kwh" className="field" inputMode="decimal" value={f.kwh} onChange={set('kwh')} {...aria('kwh', 'kwh')} />
            </Field>
          </div>
        )}

        <div className="grid gap-4 grid-cols-2">
          <Field id="qty" label="Quantity" error={show('qty')}>
            <input id="qty" className="field" inputMode="numeric" value={f.qty} onChange={set('qty')} {...aria('qty', 'qty')} />
          </Field>
          {isWatts && (
            <Field id="hours" label="Hours per day" error={show('hours')}>
              <input id="hours" className="field" inputMode="decimal" value={f.hours} onChange={set('hours')} {...aria('hours', 'hours')} />
            </Field>
          )}
          {f.input === 'kwhCycle' && (
            <Field id="cyc" label="Cycles per week" error={show('cyclesPerWeek')}>
              <input id="cyc" className="field" inputMode="decimal" value={f.cyclesPerWeek} onChange={set('cyclesPerWeek')} {...aria('cyclesPerWeek', 'cyc')} />
            </Field>
          )}
        </div>

        <fieldset>
          <legend className="text-[.93rem] font-semibold mb-2">Where did the number come from?</legend>
          <div className="flex flex-wrap gap-2">
            {[['Library', 'Library estimate'], ['Label', 'Label'], ['Estimate', 'My estimate']].map(([v, l]) => (
              <label key={v} className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[.9rem] font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-amber ${f.source === v ? 'border-teal bg-teal-wash text-ink' : 'border-line'}`}>
                <input type="radio" name="source" className="sr-only" checked={f.source === v} onChange={() => setF((p) => ({ ...p, source: v }))} />{l}
              </label>
            ))}
          </div>
        </fieldset>

        {libNote && tab === 'library' && <p className="rounded-xl bg-amber-soft px-4 py-3 text-[.9rem] text-amber-deep font-medium">{libNote}</p>}

        <div className="rounded-2xl bg-teal-wash p-4" aria-live="polite">
          <p className="text-[.85rem] font-semibold text-teal">Estimated use</p>
          <p className="num text-3xl text-ink mt-0.5">{fmtKwh2(est)} <span className="text-base font-semibold text-slate">kWh/day</span></p>
          <p className="hint mt-0.5">{fmtNum(est * DAYS_PER_MONTH)} kWh/month ({DAYS_PER_MONTH} days)</p>
          <p className="hint mt-2">{isWatts ? 'Watts × hours × quantity ÷ 1,000 = kWh' : 'kWh × quantity, scaled to one day'}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className="btn btn-quiet" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-teal">Save appliance</button>
      </div>
    </form>
  )
}
