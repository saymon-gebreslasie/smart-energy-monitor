import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import core from './core.js'
import { sections } from './sections.js'

const ALL = [core, ...sections]
export const DICT = {
  en: Object.assign({}, ...ALL.map((s) => s.en)),
  am: Object.assign({}, ...ALL.map((s) => s.am)),
}

const KEY = 'smart-energy-monitor.lang'
const read = () => {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'am') return saved
  } catch { /* ignore */ }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('am') ? 'am' : 'en'
}

export function translate(lang, key, vars) {
  const raw = DICT[lang]?.[key] ?? DICT.en[key] ?? key
  return vars ? raw.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`)) : raw
}

const Ctx = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(read)
  const setLang = useCallback((l) => {
    setLangState(l)
    try { localStorage.setItem(KEY, l) } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = translate(lang, 'meta.title')
  }, [lang])

  const value = useMemo(() => {
    const t = (key, vars) => translate(lang, key, vars)
    const locale = lang === 'am' ? 'am-ET' : 'en-US'
    /** Display name for an appliance: translated if it came from the library, otherwise as typed. */
    const an = (a) => (a.nameKey ? t(a.nameKey) : a.name)
    const hh = (isDemo, raw) => (isDemo ? t('demo.family') : (raw || '').trim() || t('household.default'))
    /** Puts display names onto ranking rows. */
    const nameRows = (rows, appliances) =>
      rows.map((r) => (r.id === 'others' ? { ...r, name: t('ins.others') } : { ...r, name: an(appliances.find((a) => a.id === r.id) || { name: r.name }) }))
    /** Saved months are stored as YYYY-MM; older entries were free text. */
    const period = (label, short = false) => {
      const m = /^(\d{4})-(\d{2})$/.exec(label || '')
      if (!m) return short ? String(label || '').split(' ')[0] : label
      return new Date(Number(m[1]), Number(m[2]) - 1, 1).toLocaleString(locale, short ? { month: 'short' } : { month: 'short', year: 'numeric' })
    }
    return { lang, setLang, t, an, hh, nameRows, period, locale }
  }, [lang, setLang])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useI18n = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('useI18n must be used inside LangProvider')
  return v
}
