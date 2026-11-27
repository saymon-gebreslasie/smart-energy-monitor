import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useData } from '../state/Store.jsx'
import { useAuth } from '../state/Auth.jsx'
import { useI18n } from '../i18n/index.jsx'
import { Field } from '../components/ui.jsx'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function AuthPage({ mode }) {
  const signup = mode === 'signup'
  const { t } = useI18n()
  const go = useNavigate()
  const { appliances, startMine, isDemo } = useData()
  const { enabled, user, signIn, signUp } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')
  const [confirm, setConfirm] = useState('')

  useEffect(() => { if (user) go('/dashboard', { replace: true }) }, [user, go])

  const errors = { email: EMAIL.test(email.trim()) ? '' : 'auth.err.email', password: password.length >= 8 ? '' : 'auth.err.password' }
  const invalid = errors.email || errors.password

  const submit = async (e) => {
    e.preventDefault()
    setTried(true); setFormError('')
    if (invalid) return
    setBusy(true)
    const res = await (signup ? signUp : signIn)(email.trim(), password)
    setBusy(false)
    if (res.error) { setFormError(res.error); return }
    if (res.needsConfirm) setConfirm(email.trim())
  }

  if (!enabled) {
    return (
      <div className="wrap py-12"><div className="mx-auto max-w-md panel p-8 text-center">
        <p className="text-slate">{t('auth.notConfigured')}</p>
        <button className="btn btn-teal mt-5" onClick={() => { startMine(); go('/appliances') }}>{t('auth.guest')}</button>
      </div></div>
    )
  }

  if (confirm) {
    return (
      <div className="wrap py-12"><div className="mx-auto max-w-md panel p-8 text-center">
        <h1 className="text-2xl font-bold text-ink">{t('auth.confirmTitle')}</h1>
        <p className="mt-3 text-slate">{t('auth.confirmText', { email: confirm })}</p>
        <Link to="/signin" className="btn btn-teal mt-6">{t('auth.signInBtn')}</Link>
      </div></div>
    )
  }

  const carrying = signup && !isDemo && appliances.length > 0

  return (
    <div className="wrap py-10 md:py-16">
      <div className="mx-auto w-full max-w-md panel p-6 sm:p-9">
        <h1 className="text-[clamp(1.7rem,5vw,2.2rem)] font-extrabold text-ink">{t(signup ? 'auth.signUpTitle' : 'auth.signInTitle')}</h1>
        <p className="mt-2 text-slate">{t(signup ? 'auth.signUpSub' : 'auth.signInSub')}</p>
        {carrying && <p className="mt-4 rounded-xl bg-teal-wash px-4 py-3 text-[.92rem] font-medium text-ink">{t('auth.carryNote')}</p>}

        <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
          <Field id="email" label={t('auth.email')} error={tried && errors.email ? t(errors.email) : ''}>
            <input id="email" type="email" inputMode="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(tried && errors.email)} aria-describedby="email-msg" />
          </Field>
          <Field id="password" label={t('auth.password')} hint={signup ? t('auth.passwordHint') : ''} error={tried && errors.password ? t(errors.password) : ''}>
            <div className="relative">
              <input id="password" type={show ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} className="field !pr-20" value={password}
                onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(tried && errors.password)} aria-describedby="password-msg" />
              <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-[.85rem] font-bold text-teal hover:bg-teal-wash">{t(show ? 'auth.hide' : 'auth.show')}</button>
            </div>
          </Field>
          {formError && <p role="alert" className="rounded-xl bg-[#fff1e8] px-4 py-3 text-[.92rem] font-semibold text-[#9a3412]">{t(formError)}</p>}
          <button type="submit" className="btn btn-teal w-full" disabled={busy} aria-busy={busy}>{t(busy ? 'auth.working' : signup ? 'auth.signUpBtn' : 'auth.signInBtn')}</button>
        </form>

        <p className="mt-6 text-center text-[.95rem]">
          <span className="text-slate">{t(signup ? 'auth.haveAccount' : 'auth.noAccount')}</span>{' '}
          <Link to={signup ? '/signin' : '/signup'} className="font-bold text-ink underline decoration-amber decoration-2 underline-offset-4">{t(signup ? 'auth.signInBtn' : 'auth.signUpBtn')}</Link>
        </p>
        <p className="mt-3 text-center">
          <button className="text-[.9rem] font-semibold text-slate underline underline-offset-4 hover:text-ink" onClick={() => { startMine(); go('/appliances') }}>{t('auth.guest')}</button>
        </p>
      </div>
    </div>
  )
}
