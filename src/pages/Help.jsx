import { useEffect, useState } from 'react'
import { useData } from '../state/Store.jsx'
import { useI18n } from '../i18n/index.jsx'
import { useAuth } from '../state/Auth.jsx'
import { validateTariff } from '../lib/validate.js'
import { Field, PageHead } from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'

const OWNER_EMAIL = 'saymon.gebresslasie@gmail.com'

export default function Help() {
  const { isDemo, rawName, setName, tariff, setTariff, reset } = useData()
  const { t } = useI18n()
  const { user } = useAuth()
  const [open, setOpen] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const [draft, setDraft] = useState(String(tariff ?? ''))
  const [touched, setTouched] = useState(false)
  useEffect(() => { setDraft(String(tariff ?? '')) }, [tariff, isDemo])
  const rateErr = touched && draft !== '' ? validateTariff(draft) : ''
  const commitRate = () => { setTouched(true); if (!isDemo && !validateTariff(draft)) setTariff(draft) }

  return (
    <>
      <PageHead title={t('help.title')} sub={t('help.sub')} />
      <div className="wrap pb-16 grid gap-6 lg:grid-cols-[1.2fr_.8fr] items-start">
        <div className="grid gap-6">
          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">{t('help.wattsTitle')}</h2>
            <p className="mt-3 max-w-prose">{t('help.wattsText')}</p>
            <p className="mt-5 rounded-xl bg-teal-wash px-4 py-3 font-bold text-ink tabular-nums">{t('help.formula')}</p>
            <p className="mt-3 hint">{t('help.example')}</p>
          </section>
          <section className="panel p-6 md:p-8">
            <h2 className="text-2xl font-bold text-ink">{t('help.ratingTitle')}</h2>
            <p className="mt-3 max-w-prose">{t('help.ratingText')}</p>
          </section>
          <section className="panel divide-y divide-line">
            {[1, 2, 3, 4].map((n, i) => (
              <div key={n}>
                <h3><button className="w-full flex items-center justify-between gap-4 p-5 md:px-8 text-left font-display text-lg font-bold text-ink" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  {t(`help.q${n}`)}<Icon name="chevron" className={`shrink-0 transition-transform ${open === i ? 'rotate-180' : ''}`} />
                </button></h3>
                {open === i && <p id={`faq-${i}`} className="px-5 md:px-8 pb-6 -mt-1 max-w-prose text-slate">{t(`help.a${n}`)}</p>}
              </div>
            ))}
          </section>
          <section className="rounded-[1.5rem] bg-ink text-white p-6 md:p-8" aria-labelledby="contact-h">
            <h2 id="contact-h" className="text-2xl font-bold">{t('contact.title')}</h2>
            <p className="mt-3 max-w-prose text-teal-soft/95">{t('contact.text')}</p>
            <p className="mt-2 max-w-prose text-[.92rem] text-teal-soft/75">{t('contact.tip')}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a className="btn btn-amber" href={`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(t('contact.subject'))}`}><Icon name="mail" size={18} /> {t('contact.button')}</a>
              <p className="text-[.95rem]"><span className="text-teal-soft/75">{t('contact.email')}: </span><a className="font-bold underline decoration-amber decoration-2 underline-offset-4 break-all" href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a></p>
            </div>
          </section>
        </div>

        <section className="panel p-6 md:p-8 lg:sticky lg:top-24">
          <h2 className="text-2xl font-bold text-ink">{t('set.title')}</h2>
          <dl className="mt-4 text-[.95rem] grid gap-2">
            <div className="flex justify-between"><dt className="text-slate">{t('set.currency')}</dt><dd className="font-semibold">ETB</dd></div>
          </dl>
          <div className="mt-5">
            <Field id="hh-rate" label={t('set.rateLabel')} error={rateErr ? t(rateErr) : ''} hint={t(isDemo ? 'set.rateHintDemo' : 'set.rateHint')}>
              <input id="hh-rate" className="field" inputMode="decimal" value={isDemo ? '2.00' : draft} disabled={isDemo}
                onChange={(e) => { setDraft(e.target.value); setTouched(false) }} onBlur={commitRate}
                onKeyDown={(e) => e.key === 'Enter' && commitRate()} aria-invalid={Boolean(rateErr)} aria-describedby="hh-rate-msg" />
            </Field>
          </div>
          <div className="mt-5">
            <Field id="hh" label={t('set.name')} hint={isDemo ? t('set.nameHintDemo') : ''}>
              <input id="hh" className="field" value={isDemo ? t('demo.family') : rawName} disabled={isDemo} maxLength={40} placeholder={t('household.default')} onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
          {!isDemo && (
            <div className="mt-6 pt-5 border-t border-line">
              {!confirm ? <button className="btn btn-quiet btn-sm" onClick={() => setConfirm(true)}>{t('set.clear')}</button> : (
                <div>
                  <p className="text-[.92rem]">{t(user ? 'set.clearTextAcct' : 'set.clearText')}</p>
                  <div className="mt-3 flex gap-2">
                    <button className="btn btn-sm text-white bg-[#c2410c] hover:bg-[#9a3412]" onClick={() => { reset(); setConfirm(false) }}>{t('set.yes')}</button>
                    <button className="btn btn-quiet btn-sm" onClick={() => setConfirm(false)}>{t('set.keep')}</button>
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
