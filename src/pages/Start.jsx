import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { useAuth } from '../state/Auth.jsx'
import { useI18n } from '../i18n/index.jsx'
import Icon from '../components/Icon.jsx'

export default function Start() {
  const { t } = useI18n()
  const go = useNavigate()
  const { startMine } = useData()
  const { enabled } = useAuth()
  useEffect(() => { if (!enabled) { startMine(); go('/appliances', { replace: true }) } }, [enabled, startMine, go])
  if (!enabled) return null

  return (
    <div className="wrap py-10 md:py-16">
      <div className="mx-auto w-full max-w-xl panel p-6 sm:p-10">
        <div className="text-center">
          <p className="font-display text-[clamp(1.9rem,6vw,2.6rem)] font-extrabold text-teal leading-none">Smart Energy Monitor</p>
          <p className="mt-2 text-slate">{t('start.tag')}</p>
        </div>
        <hr className="my-6 border-line" />
        <h1 className="text-center text-[clamp(1.4rem,4.5vw,1.8rem)] font-bold text-ink">{t('start.title')}</h1>

        <div className="mt-6 rounded-[1.25rem] bg-ink p-5 sm:p-6 text-white">
          <h2 className="text-xl font-bold">{t('start.guestTitle')}</h2>
          <p className="mt-1.5 text-teal-soft/90">{t('start.guestText')}</p>
          <button className="btn btn-amber mt-5 w-full" onClick={() => { startMine(); go('/appliances') }}>
            {t('start.guestBtn')} <Icon name="arrow" size={18} />
          </button>
          <p className="mt-3 text-[.85rem] text-teal-soft/75">{t('start.guestNote')}</p>
        </div>

        <p className="my-4 text-center text-[.9rem] font-semibold text-slate" aria-hidden="true">{t('start.or')}</p>

        <div className="rounded-[1.25rem] border-2 border-line p-5 sm:p-6">
          <h2 className="text-xl font-bold text-ink">{t('start.createTitle')}</h2>
          <p className="mt-1.5 text-slate">{t('start.accountNote')}</p>
          <p className="mt-1 hint">{t('start.carry')}</p>
          <Link to="/signup" className="btn btn-teal mt-5 w-full">{t('start.createBtn')}</Link>
        </div>

        <p className="mt-6 text-center text-[.95rem]">
          <span className="text-slate">{t('start.haveAccount')}</span>{' '}
          <Link to="/signin" className="font-bold text-ink underline decoration-amber decoration-2 underline-offset-4">{t('start.signIn')}</Link>
        </p>
      </div>
    </div>
  )
}
