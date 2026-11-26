import { Link } from 'react-router-dom'

export function PageHead({ title, sub, children }) {
  return (
    <div className="wrap pt-8 pb-6 md:pt-12 md:pb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[clamp(2rem,5vw,3.1rem)] font-extrabold text-ink">{title}</h1>
        {sub && <p className="mt-2 text-slate max-w-prose">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

export function Empty({ title, text, to, action, onAction }) {
  return (
    <div className="panel p-8 md:p-12 text-center">
      <div className="mx-auto mb-5 h-14 w-14 rounded-2xl bg-teal-wash grid place-items-center">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0F766E" strokeWidth="2" strokeLinecap="round"><path d="M13 3 5 13h6l-1 8 8-10h-6z" /></svg>
      </div>
      <h2 className="text-2xl font-bold text-ink">{title}</h2>
      <p className="mt-2 text-slate max-w-md mx-auto">{text}</p>
      {to ? <Link to={to} className="btn btn-teal mt-6">{action}</Link> : onAction ? <button onClick={onAction} className="btn btn-teal mt-6">{action}</button> : null}
    </div>
  )
}

/** Saved months are keyed as YYYY-MM so they can be shown in any language. */
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

export function Field({ id, label, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[.93rem] font-semibold mb-1.5">{label}</label>
      {children}
      {error ? <p id={`${id}-msg`} className="mt-1.5 text-[.85rem] font-semibold text-[#c2410c]" role="alert">{error}</p>
        : hint ? <p id={`${id}-msg`} className="hint mt-1.5">{hint}</p> : null}
    </div>
  )
}
