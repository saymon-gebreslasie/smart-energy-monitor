import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { useAuth, useBegin } from '../state/Auth.jsx'
import { useI18n } from '../i18n/index.jsx'
import { cost, kwhPerDay } from '../lib/calc.js'
import { fmtEtb, fmtKwh2, fmtKwh } from '../lib/format.js'
import { CATEGORIES } from '../lib/library.js'
import { describeHours, describePower } from '../lib/describe.js'
import { Empty, PageHead } from '../components/ui.jsx'
import Modal from '../components/Modal.jsx'
import ApplianceForm from '../components/ApplianceForm.jsx'
import Icon from '../components/Icon.jsx'

export default function Appliances() {
  const { isDemo, appliances, tariff, sum, add, update, remove, resetDemo, demoEdited } = useData()
  const { enabled, user } = useAuth()
  const begin = useBegin()
  const { t, an } = useI18n()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const power = (a) => describePower(a, t)
  const hours = (a) => describeHours(a, t)

  const cats = useMemo(() => ['All', ...CATEGORIES.filter((c) => appliances.some((a) => a.category === c))], [appliances])
  const list = appliances.filter((a) => (cat === 'All' || a.category === cat) && an(a).toLowerCase().includes(q.trim().toLowerCase()))
  const monthCost = cost(sum.month, tariff)

  const actions = (a) => (
    <div className="flex gap-1">
      <button className="btn btn-quiet btn-sm" onClick={() => setEditing(a)} aria-label={t('app.editAria', { name: an(a) })}><Icon name="edit" size={16} /><span className="hidden lg:inline">{t('app.edit')}</span></button>
      <button className="btn btn-quiet btn-sm hover:!border-[#c2410c] hover:!text-[#c2410c]" onClick={() => setDeleting(a)} aria-label={t('app.deleteAria', { name: an(a) })}><Icon name="trash" size={16} /><span className="hidden lg:inline">{t('app.delete')}</span></button>
    </div>
  )

  return (
    <>
      <PageHead title={t('app.title')} sub={t(isDemo ? 'app.subDemo' : 'app.subMine')}>
        <div className="flex flex-wrap gap-2">
          {isDemo && demoEdited && <button className="btn btn-quiet" onClick={resetDemo}>{t('app.reset')}</button>}
          {isDemo && <button className="btn btn-amber" onClick={() => begin()}>{t('demo.start')}</button>}
          <button className="btn btn-teal" onClick={() => setEditing('new')}><Icon name="plus" size={18} /> {t('app.add')}</button>
        </div>
      </PageHead>

      <div className="wrap pb-16">
        {!appliances.length ? (
          <Empty title={t('app.emptyTitle')} text={t(isDemo ? 'app.emptyDemo' : 'app.emptyMine')}
            action={t(isDemo ? 'app.restore' : 'dash.addFirst')} onAction={isDemo ? resetDemo : () => setEditing('new')} />
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-[minmax(0,22rem)_1fr] md:items-center">
              <div className="relative">
                <Icon name="search" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate" />
                <input className="field !pl-10" type="search" placeholder={t('app.search')} aria-label={t('app.search')} value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t('app.filter')}>
                {cats.map((c) => (
                  <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)}
                    className={`rounded-full px-3.5 py-1.5 text-[.9rem] font-semibold border-2 transition-colors ${cat === c ? 'bg-ink border-ink text-white' : 'bg-white border-line hover:border-teal'}`}>{t(`cat.${c}`)}</button>
                ))}
              </div>
            </div>

            <div className="panel mt-5 overflow-hidden">
              {list.length === 0 ? <p className="p-8 text-center text-slate">{t('app.noMatch', { q })}</p> : (
                <>
                  <table className="hidden md:table w-full text-left">
                    <thead className="bg-mist text-[.85rem] text-slate">
                      <tr>
                        <th className="py-3 pl-6 font-semibold">{t('col.appliance')}</th><th className="font-semibold">{t('col.qty')}</th><th className="font-semibold">{t('col.power')}</th>
                        <th className="font-semibold">{t('col.hours')}</th><th className="font-semibold text-right">{t('col.kwh')}</th><th className="font-semibold pl-6">{t('col.source')}</th>
                        <th className="pr-6"><span className="sr-only">{t('col.actions')}</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((a) => (
                        <tr key={a.id} className="border-t border-line">
                          <th scope="row" className="py-3.5 pl-6 font-semibold">{an(a)}<span className="block hint font-normal">{t(`cat.${a.category}`)}</span></th>
                          <td>{a.qty}</td><td className="tabular-nums">{power(a)}</td><td className="tabular-nums">{hours(a)}</td>
                          <td className="num text-ink text-right text-lg">{fmtKwh2(kwhPerDay(a))}</td>
                          <td className="pl-6"><span className="rounded-full bg-teal-wash px-2.5 py-1 text-[.8rem] font-semibold text-teal">{t(`src.${a.source}`)}</span></td>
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
                            <p className="font-bold text-ink">{an(a)}{a.qty > 1 && <span className="text-slate font-medium"> x{a.qty}</span>}</p>
                            <p className="hint">{power(a)}, {hours(a)} · {t(`src.${a.source}`)}</p>
                          </div>
                          <p className="text-right shrink-0"><span className="num text-xl text-ink">{fmtKwh2(kwhPerDay(a))}</span><span className="hint block">{t('u.kwhDay')}</span></p>
                        </div>
                        <div className="mt-3">{actions(a)}</div>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <div className="mt-5 rounded-[1.5rem] bg-ink text-white p-5 md:p-6 grid gap-4 sm:grid-cols-3">
              <p className="sm:col-span-3 text-[.9rem] font-semibold text-teal-soft">{t('app.total')}</p>
              <p><span className="num text-3xl">{fmtKwh2(sum.day)}</span> <span className="text-teal-soft">{t('u.kwhDay')}</span></p>
              <p><span className="num text-3xl">{fmtKwh(sum.month)}</span> <span className="text-teal-soft">{t('u.kwhMonth')}</span></p>
              <p>{monthCost === null
                ? <Link to="/estimator" className="font-bold underline decoration-amber decoration-2 underline-offset-4">{t('app.enterRate')}</Link>
                : <><span className="num text-3xl">ETB {fmtEtb(monthCost)}</span> <span className="text-teal-soft">{t('app.costLine', { rate: Number(tariff).toFixed(2) })}</span></>}</p>
            </div>
            {enabled && !user && !isDemo && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[1.25rem] bg-teal-wash px-5 py-4">
                <p className="max-w-xl text-[.95rem] font-medium text-ink">{t('guest.note')}</p>
                <Link to="/signup" className="btn btn-teal btn-sm">{t('start.createBtn')}</Link>
              </div>
            )}
            <p className="hint mt-4 max-w-2xl">{t('app.fridgeNote')}</p>
          </>
        )}
      </div>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={t('form.title')} wide>
        {editing !== null && (
          <ApplianceForm initial={editing === 'new' ? null : editing} onCancel={() => setEditing(null)}
            onSave={(a) => { (editing === 'new' ? add : update)(a); setEditing(null) }} />
        )}
      </Modal>

      <Modal open={deleting !== null} onClose={() => setDeleting(null)} title={t('form.delTitle')}>
        {deleting && (
          <div className="p-6 sm:p-7">
            <h2 className="text-2xl font-bold text-ink">{t('del.title', { name: an(deleting) })}</h2>
            <p className="mt-2 text-slate">{t('del.text')}</p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button className="btn btn-quiet" onClick={() => setDeleting(null)}>{t('del.keep')}</button>
              <button className="btn text-white bg-[#c2410c] hover:bg-[#9a3412]" onClick={() => { remove(deleting.id); setDeleting(null) }}>{t('del.confirm')}</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
