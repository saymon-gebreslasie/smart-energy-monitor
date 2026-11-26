import { useState } from 'react'
import { LIBRARY, CATEGORIES } from '../lib/library.js'
import { useI18n } from '../i18n/index.jsx'
import { kwhPerDay, DAYS_PER_MONTH } from '../lib/calc.js'
import { validateAppliance } from '../lib/validate.js'
import { fmtKwh2, fmtNum } from '../lib/format.js'
import { Field } from './ui.jsx'
import Icon from './Icon.jsx'

const blank = { name: '', category: 'Other', qty: '1', input: 'watts', watts: '', hours: '', kwh: '', cyclesPerWeek: '7', source: 'Label' }
const toForm = (a) => ({ ...blank, ...a, qty: String(a.qty ?? 1), watts: a.watts ?? '', hours: a.hours ?? '', kwh: a.kwh ?? '', cyclesPerWeek: String(a.cyclesPerWeek ?? 7) })

export default function ApplianceForm({ initial, onSave, onCancel }) {
  const { t, an } = useI18n()
  const editing = Boolean(initial)
  const [tab, setTab] = useState(editing ? (initial.input === 'watts' ? 'watts' : 'kwh') : 'library')
  const [f, setF] = useState(editing ? { ...toForm(initial), name: an(initial) } : { ...blank, source: 'Library' })
  const [tried, setTried] = useState(false)
  const errors = validateAppliance(f)
  const show = (k) => (tried && errors[k] ? t(errors[k]) : '')
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value, ...(k === 'name' ? { nameKey: p.nameKey && e.target.value === t(p.nameKey) ? p.nameKey : undefined } : {}) }))
  const num = (v) => (Number(v) > 0 ? Number(v) : 0)

  const pickTab = (t) => {
    setTab(t)
    setF((p) => ({ ...p, input: t === 'kwh' ? (p.input === 'watts' ? 'kwhDay' : p.input) : 'watts', source: t === 'library' ? 'Library' : p.source === 'Library' ? 'Label' : p.source }))
  }
  const pickLibrary = (e) => {
    const item = LIBRARY.find((x) => x.id === e.target.value)
    if (!item) return
    setF((p) => ({ ...p, name: t(item.nameKey), nameKey: item.nameKey, category: item.category, input: item.input, watts: item.watts ?? '', hours: item.hours ?? '', kwh: item.kwh ?? '', cyclesPerWeek: String(item.cyclesPerWeek ?? 7), source: 'Library', libraryId: item.id }))
  }

  const est = kwhPerDay({ ...f, qty: num(f.qty), watts: num(f.watts), hours: num(f.hours), kwh: num(f.kwh), cyclesPerWeek: num(f.cyclesPerWeek) })
  const libNote = LIBRARY.find((x) => x.id === f.libraryId)?.noteKey
  const isWatts = f.input === 'watts'

  const submit = (e) => {
    e.preventDefault()
    setTried(true)
    if (Object.keys(errors).length) return
    const out = { name: f.name.trim(), category: f.category, qty: Number(f.qty), input: f.input, source: f.source }
    // Keep the library's translatable name only while the name is untouched.
    if (f.nameKey && f.name.trim() === t(f.nameKey)) out.nameKey = f.nameKey
    if (editing) out.id = initial.id
    if (isWatts) { out.watts = Number(f.watts); out.hours = Number(f.hours) }
    else { out.kwh = Number(f.kwh); if (f.input === 'kwhCycle') out.cyclesPerWeek = Number(f.cyclesPerWeek) }
    onSave(out)
  }

  const aria = (k, hintId) => ({ 'aria-invalid': Boolean(show(k)), 'aria-describedby': `${hintId}-msg` })
  const tabs = editing ? [['watts', t('form.tabWatts')], ['kwh', t('form.tabKwh')]] : [['library', t('form.tabLibrary')], ['watts', t('form.tabWatts')], ['kwh', t('form.tabKwh')]]

  return (
    <form onSubmit={submit} noValidate className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl font-bold text-ink">{t(editing ? 'form.edit' : 'form.add')}</h2>
        <button type="button" onClick={onCancel} className="p-2 -m-2 text-slate hover:text-ink" aria-label={t('form.close')}><Icon name="close" /></button>
      </div>

      <fieldset className="mt-5">
        <legend className="text-[.93rem] font-semibold mb-2">{t('form.how')}</legend>
        <div className="grid gap-1 rounded-full bg-mist p-1" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
          {tabs.map(([k, l]) => (
            <button key={k} type="button" aria-pressed={tab === k} onClick={() => pickTab(k)}
              className={`rounded-full py-2 text-[.93rem] font-bold transition-colors ${tab === k ? 'bg-ink text-white' : 'text-slate hover:text-ink'}`}>{l}</button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-4">
        {tab === 'library' && (
          <Field id="lib" label={t('form.pickLib')} hint={t('form.libHint')}>
            <select id="lib" className="field" value={f.libraryId || ''} onChange={pickLibrary}>
              <option value="">{t('form.choose')}</option>
              {LIBRARY.map((x) => <option key={x.id} value={x.id}>{t(x.nameKey)}</option>)}
            </select>
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <Field id="name" label={t('form.name')} error={show('name')}>
            <input id="name" className="field" value={f.name} onChange={set('name')} maxLength={50} autoComplete="off" {...aria('name', 'name')} />
          </Field>
          <Field id="cat" label={t('form.category')}>
            <select id="cat" className="field" value={f.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{t(`cat.${c}`)}</option>)}
            </select>
          </Field>
        </div>

        {isWatts ? (
          <Field id="watts" label={t('form.power')} error={show('watts')} hint={t(tab === 'library' ? 'form.powerLib' : 'form.powerHint')}>
            <input id="watts" className="field" inputMode="decimal" value={f.watts} onChange={set('watts')} {...aria('watts', 'watts')} />
          </Field>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="unit" label={t('form.unit')}>
              <select id="unit" className="field" value={f.input} onChange={set('input')}>
                {['kwhDay', 'kwhCycle', 'kwhMonth'].map((k) => <option key={k} value={k}>{t(`in.${k}`)}</option>)}
              </select>
            </Field>
            <Field id="kwh" label={t('form.energy')} error={show('kwh')}>
              <input id="kwh" className="field" inputMode="decimal" value={f.kwh} onChange={set('kwh')} {...aria('kwh', 'kwh')} />
            </Field>
          </div>
        )}

        <div className="grid gap-4 grid-cols-2">
          <Field id="qty" label={t('form.qty')} error={show('qty')}>
            <input id="qty" className="field" inputMode="numeric" value={f.qty} onChange={set('qty')} {...aria('qty', 'qty')} />
          </Field>
          {isWatts && (
            <Field id="hours" label={t('form.hours')} error={show('hours')}>
              <input id="hours" className="field" inputMode="decimal" value={f.hours} onChange={set('hours')} {...aria('hours', 'hours')} />
            </Field>
          )}
          {f.input === 'kwhCycle' && (
            <Field id="cyc" label={t('form.cycles')} error={show('cyclesPerWeek')}>
              <input id="cyc" className="field" inputMode="decimal" value={f.cyclesPerWeek} onChange={set('cyclesPerWeek')} {...aria('cyclesPerWeek', 'cyc')} />
            </Field>
          )}
        </div>

        <fieldset>
          <legend className="text-[.93rem] font-semibold mb-2">{t('form.source')}</legend>
          <div className="flex flex-wrap gap-2">
            {[['Library', t('form.srcLibrary')], ['Label', t('form.srcLabel')], ['Estimate', t('form.srcEstimate')]].map(([v, l]) => (
              <label key={v} className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[.9rem] font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-amber ${f.source === v ? 'border-teal bg-teal-wash text-ink' : 'border-line'}`}>
                <input type="radio" name="source" className="sr-only" checked={f.source === v} onChange={() => setF((p) => ({ ...p, source: v }))} />{l}
              </label>
            ))}
          </div>
        </fieldset>

        {libNote && tab === 'library' && <p className="rounded-xl bg-amber-soft px-4 py-3 text-[.9rem] text-amber-deep font-medium">{t(libNote)}</p>}

        <div className="rounded-2xl bg-teal-wash p-4" aria-live="polite">
          <p className="text-[.85rem] font-semibold text-teal">{t('form.est')}</p>
          <p className="num text-3xl text-ink mt-0.5">{fmtKwh2(est)} <span className="text-base font-semibold text-slate">{t('u.kwhDay')}</span></p>
          <p className="hint mt-0.5">{t('form.perMonth', { kwh: fmtNum(est * DAYS_PER_MONTH), days: DAYS_PER_MONTH })}</p>
          <p className="hint mt-2">{t(isWatts ? 'form.formulaW' : 'form.formulaK')}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className="btn btn-quiet" onClick={onCancel}>{t('form.cancel')}</button>
        <button type="submit" className="btn btn-teal">{t('form.save')}</button>
      </div>
    </form>
  )
}
