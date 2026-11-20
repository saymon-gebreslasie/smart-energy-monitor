import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { cost, kwhPerDay } from '../lib/calc.js'
import { fmtEtb, fmtKwh2, fmtKwh } from '../lib/format.js'
import { CATEGORIES } from '../lib/library.js'
import { Empty, PageHead } from '../components/ui.jsx'
import Modal from '../components/Modal.jsx'
import ApplianceForm from '../components/ApplianceForm.jsx'
import Icon from '../components/Icon.jsx'

const power = (a) => ({ watts: `${a.watts} W`, kwhDay: `${a.kwh} kWh/day`, kwhCycle: `${a.kwh} kWh/cycle`, kwhMonth: `${a.kwh} kWh/month` })[a.input]
const hours = (a) => (a.input === 'watts' ? `${a.hours} h` : a.input === 'kwhCycle' ? `${a.cyclesPerWeek}/week` : 'known')

export default function Appliances() {
  const { isDemo, appliances, tariff, sum, add, update, remove, startMine, resetDemo, demoEdited } = useData()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [editing, setEditing] = useState(null) // null | 'new' | appliance
  const [deleting, setDeleting] = useState(null)

  const cats = useMemo(() => ['All', ...CATEGORIES.filter((c) => appliances.some((a) => a.category === c))], [appliances])
  const list = appliances.filter((a) => (cat === 'All' || a.category === cat) && a.name.toLowerCase().includes(q.trim().toLowerCase()))
  const monthCost = cost(sum.month, tariff)

  const actions = (a) => (
    <div className="flex gap-1">
      <button className="btn btn-quiet btn-sm" onClick={() => setEditing(a)} aria-label={`Edit ${a.name}`}><Icon name="edit" size={16} /><span className="hidden lg:inline">Edit</span></button>
      <button className="btn btn-quiet btn-sm hover:!border-[#c2410c] hover:!text-[#c2410c]" onClick={() => setDeleting(a)} aria-label={`Delete ${a.name}`}><Icon name="trash" size={16} /><span className="hidden lg:inline">Delete</span></button>
    </div>
  )

  return (
    <>
      <PageHead title="My appliances" sub={isDemo ? 'Try editing, adding or deleting. The demo is fictional, and you can reset it any time.' : 'Add what you use at home. Totals update as you go.'}>
        <div className="flex flex-wrap gap-2">
          {isDemo && demoEdited && <button className="btn btn-quiet" onClick={resetDemo}>Reset demo</button>}
          {isDemo && <button className="btn btn-amber" onClick={startMine}>Start my own household</button>}
          <button className="btn btn-teal" onClick={() => setEditing('new')}><Icon name="plus" size={18} /> Add appliance</button>
        </div>
      </PageHead>

      <div className="wrap pb-16">
        {!appliances.length ? (
          <Empty title="No appliances yet" text={isDemo ? 'You deleted every demo appliance. Restore them to explore the demo again.' : 'Pick one from the library or type the watts from its label. Your first entry takes under a minute.'}
            action={isDemo ? 'Restore demo appliances' : 'Add my first appliance'} onAction={isDemo ? resetDemo : () => setEditing('new')} />
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-[minmax(0,22rem)_1fr] md:items-center">
              <div className="relative">
                <Icon name="search" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" />
                <input className="field !pl-10" type="search" placeholder="Search appliances..." aria-label="Search appliances" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
                {cats.map((c) => (
                  <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)}
                    className={`rounded-full px-3.5 py-1.5 text-[.9rem] font-semibold border-2 transition-colors ${cat === c ? 'bg-ink border-ink text-white' : 'bg-white border-line hover:border-teal'}`}>{c}</button>
                ))}
              </div>
            </div>

            <div className="panel mt-5 overflow-hidden">
              {list.length === 0 ? <p className="p-8 text-center text-slate">Nothing matches "{q}". Try a shorter search or another category.</p> : (
                <>
                  <table className="hidden md:table w-full text-left">
                    <thead className="bg-mist text-[.85rem] text-slate">
                      <tr>
                        <th className="py-3 pl-6 font-semibold">Appliance</th><th className="font-semibold">Qty</th><th className="font-semibold">Power</th>
                        <th className="font-semibold">Hours/day</th><th className="font-semibold text-right">kWh/day</th><th className="font-semibold pl-6">Source</th><th className="pr-6"><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((a) => (
                        <tr key={a.id} className="border-t border-line">
                          <th scope="row" className="py-3.5 pl-6 font-semibold">{a.name}<span className="block hint font-normal">{a.category}</span></th>
                          <td>{a.qty}</td><td className="tabular-nums">{power(a)}</td><td className="tabular-nums">{hours(a)}</td>
                          <td className="num text-ink text-right text-lg">{fmtKwh2(kwhPerDay(a))}</td>
                          <td className="pl-6"><span className="rounded-full bg-teal-wash px-2.5 py-1 text-[.8rem] font-semibold text-teal">{a.source}</span></td>
                          <td className="pr-4 py-2">{actions(a)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <ul className="md:hidden divide-y divide-line">
                    {list.map((a) => (
                      <li key={a.id} className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-bold text-ink">{a.name}{a.qty > 1 && <span className="text-slate font-medium"> x{a.qty}</span>}</p>
                            <p className="hint">{power(a)}, {hours(a)} · {a.source}</p>
                          </div>
                          <p className="text-right shrink-0"><span className="num text-xl text-ink">{fmtKwh2(kwhPerDay(a))}</span><span className="hint block">kWh/day</span></p>
                        </div>
                        <div className="mt-3">{actions(a)}</div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <div className="mt-5 rounded-[1.5rem] bg-ink text-white p-5 md:p-6 grid gap-4 sm:grid-cols-3">
              <p className="sm:col-span-3 text-[.9rem] font-semibold text-teal-soft">Household total (estimated)</p>
              <p><span className="num text-3xl">{fmtKwh2(sum.day)}</span> <span className="text-teal-soft">kWh/day</span></p>
              <p><span className="num text-3xl">{fmtKwh(sum.month)}</span> <span className="text-teal-soft">kWh/month</span></p>
              <p>{monthCost === null
                ? <Link to="/estimator" className="font-bold underline decoration-amber decoration-2 underline-offset-4">Enter your rate to see the cost</Link>
                : <><span className="num text-3xl">ETB {fmtEtb(monthCost)}</span> <span className="text-teal-soft">/month at {Number(tariff).toFixed(2)} ETB/kWh</span></>}</p>
            </div>
            <p className="hint mt-4 max-w-2xl">A refrigerator uses a known kWh/day figure from its label instead of watts × 24 hours, because it cycles on and off. Edit changes watts, quantity or hours. Delete asks for confirmation first.</p>
          </>
        )}
      </div>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title="Appliance form" wide>
        {editing !== null && (
          <ApplianceForm initial={editing === 'new' ? null : editing} onCancel={() => setEditing(null)}
            onSave={(a) => { (editing === 'new' ? add : update)(a); setEditing(null) }} />
        )}
      </Modal>

      <Modal open={deleting !== null} onClose={() => setDeleting(null)} title="Confirm delete">
        {deleting && (
          <div className="p-6 sm:p-7">
            <h2 className="text-2xl font-bold text-ink">Delete {deleting.name}?</h2>
            <p className="mt-2 text-slate">It will be removed from your household and your totals will update. This cannot be undone.</p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button className="btn btn-quiet" onClick={() => setDeleting(null)}>Keep it</button>
              <button className="btn text-white bg-[#c2410c] hover:bg-[#9a3412]" onClick={() => { remove(deleting.id); setDeleting(null) }}>Delete appliance</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
