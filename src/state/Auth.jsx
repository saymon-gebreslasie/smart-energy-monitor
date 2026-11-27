import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HOUSEHOLD_TABLE, authEnabled, supabase } from '../lib/supabase.js'
import { cleanData, mergeHouseholds } from '../lib/merge.js'
import { useData } from './Store.jsx'

const OWNER_KEY = 'smart-energy-monitor.owner'
const readOwner = () => { try { return localStorage.getItem(OWNER_KEY) } catch { return null } }
const writeOwner = (v) => { try { if (v) localStorage.setItem(OWNER_KEY, v); else localStorage.removeItem(OWNER_KEY) } catch { /* ignore */ } }

/** Maps a Supabase error to a translation key. */
export function authErrorKey(error) {
  const msg = `${error?.code || ''} ${error?.message || ''}`.toLowerCase()
  if (error?.status === 429 || /rate limit|too many|over_request/.test(msg)) return 'auth.err.rate'
  if (/invalid_credentials|invalid login/.test(msg)) return 'auth.err.invalid'
  if (/user_already_exists|already registered|already been registered/.test(msg)) return 'auth.err.exists'
  if (/email_not_confirmed|not confirmed/.test(msg)) return 'auth.err.unconfirmed'
  if (/weak_password|password should/.test(msg)) return 'auth.err.password'
  if (/fetch|network|retryable/.test(msg) || error?.name === 'AuthRetryableFetchError') return 'auth.err.network'
  return 'auth.err.generic'
}

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const { data, hydrate, clearLocal } = useData()
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!authEnabled)
  const [sync, setSync] = useState('idle') // idle | loading | syncing | saved | error
  const [cloudReady, setCloudReady] = useState(false)
  const [carried, setCarried] = useState(0)
  const dataRef = useRef(data)
  dataRef.current = data
  const actions = useRef({ hydrate, clearLocal })
  actions.current = { hydrate, clearLocal }
  const lastSaved = useRef('')

  const save = useCallback(async (uid, payload) => {
    const { error } = await supabase.from(HOUSEHOLD_TABLE).upsert({ user_id: uid, data: payload, updated_at: new Date().toISOString() })
    if (!error) lastSaved.current = JSON.stringify(payload)
    return !error
  }, [])

  useEffect(() => {
    if (!authEnabled) return undefined
    let live = true
    supabase.auth.getSession().then(({ data: { session } }) => { if (live) { setUser(session?.user ?? null); setReady(true) } })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => { live = false; subscription.unsubscribe() }
  }, [])

  // When someone signs in: fetch their saved household, merge it with this device, save the result.
  const uid = user?.id ?? null
  useEffect(() => {
    setCloudReady(false)
    if (!uid) { setSync('idle'); return undefined }
    let cancelled = false
    ;(async () => {
      setSync('loading')
      try {
        const { data: row, error } = await supabase.from(HOUSEHOLD_TABLE).select('data').eq('user_id', uid).maybeSingle()
        if (cancelled) return
        if (error) throw error
        // Data left on the device by a different account is never mixed into this one.
        const owner = readOwner()
        const local = owner && owner !== uid ? cleanData({}) : cleanData(dataRef.current)
        const cloudCount = row?.data ? cleanData(row.data).appliances.length : 0
        const merged = mergeHouseholds(row?.data ?? null, local)
        actions.current.hydrate(merged)
        writeOwner(uid)
        setCarried(Math.max(0, merged.appliances.length - cloudCount))
        const ok = await save(uid, merged)
        if (cancelled) return
        setSync(ok ? 'saved' : 'error')
        setCloudReady(true)
      } catch {
        if (!cancelled) setSync('error')
      }
    })()
    return () => { cancelled = true }
  }, [uid, save])

  // After that, save changes a moment after the last edit.
  const json = JSON.stringify(data)
  useEffect(() => {
    if (!uid || !cloudReady || json === lastSaved.current) return undefined
    setSync('syncing')
    const id = setTimeout(async () => setSync((await save(uid, dataRef.current)) ? 'saved' : 'error'), 800)
    return () => clearTimeout(id)
  }, [json, uid, cloudReady, save])

  const signIn = useCallback(async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error ? authErrorKey(error) : null }
  }, [])

  const signUp = useCallback(async (email, password) => {
    const { data: d, error } = await supabase.auth.signUp({ email, password })
    if (error) return { error: authErrorKey(error) }
    // With email confirmation on, an existing address comes back with no identities.
    if (d.user && Array.isArray(d.user.identities) && d.user.identities.length === 0) return { error: 'auth.err.exists' }
    return { error: null, needsConfirm: !d.session }
  }, [])

  const signOut = useCallback(async () => {
    if (uid && cloudReady) { try { await save(uid, dataRef.current) } catch { /* the last change may be lost offline */ } }
    await supabase.auth.signOut()
    writeOwner(null)
    actions.current.clearLocal()
  }, [uid, cloudReady, save])

  const value = useMemo(() => ({
    enabled: authEnabled, ready, user, sync, carried, dismissCarried: () => setCarried(0), signIn, signUp, signOut,
  }), [ready, user, sync, carried, signIn, signUp, signOut])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAuth = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth must be used inside AuthProvider')
  return v
}

/** Starting a household: new visitors choose guest or account first; everyone else goes straight in. */
export function useBegin() {
  const { started, startMine } = useData()
  const { user, enabled } = useAuth()
  const go = useNavigate()
  return useCallback((target = '/appliances') => {
    if (enabled && !user && !started) { go('/start'); return }
    startMine()
    go(target)
  }, [enabled, user, started, startMine, go])
}
