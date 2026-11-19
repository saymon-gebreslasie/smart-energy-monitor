import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { DEMO_APPLIANCES, DEMO_NAME, DEMO_SNAPSHOTS, DEMO_TARIFF, DEMO_WEEK } from '../lib/demo.js'
import { totals } from '../lib/calc.js'

const KEY = 'smart-energy-monitor.v1'

const blank = { mode: 'demo', name: '', tariff: '', appliances: [], snapshots: [] }

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (!raw || typeof raw !== 'object') return blank
    return {
      mode: raw.mode === 'mine' ? 'mine' : 'demo',
      name: typeof raw.name === 'string' ? raw.name.slice(0, 40) : '',
      tariff: raw.tariff === '' || Number(raw.tariff) > 0 ? raw.tariff : '',
      appliances: Array.isArray(raw.appliances) ? raw.appliances.filter((a) => a && a.id && a.name) : [],
      snapshots: Array.isArray(raw.snapshots) ? raw.snapshots.filter((s) => s && s.id && Number.isFinite(s.kwhMonth)) : [],
    }
  } catch {
    return blank
  }
}

const uid = () => (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`)

function reducer(state, action) {
  switch (action.type) {
    case 'mode':
      return { ...state, mode: action.mode }
    case 'add':
      return { ...state, appliances: [...state.appliances, { ...action.appliance, id: uid() }] }
    case 'update':
      return { ...state, appliances: state.appliances.map((a) => (a.id === action.appliance.id ? action.appliance : a)) }
    case 'delete':
      return { ...state, appliances: state.appliances.filter((a) => a.id !== action.id) }
    case 'tariff':
      return { ...state, tariff: action.value }
    case 'name':
      return { ...state, name: action.value }
    case 'snapshot': {
      const rest = state.snapshots.filter((s) => s.label !== action.snapshot.label)
      return { ...state, snapshots: [...rest, { ...action.snapshot, id: uid() }].slice(-12) }
    }
    case 'reset':
      return { ...blank, mode: 'mine' }
    default:
      return state
  }
}

const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage may be full or blocked; the app keeps working in memory */
    }
  }, [state])

  const value = useMemo(() => {
    const isDemo = state.mode === 'demo'
    const appliances = isDemo ? DEMO_APPLIANCES : state.appliances
    const tariff = isDemo ? DEMO_TARIFF : state.tariff
    const snapshots = isDemo ? DEMO_SNAPSHOTS : state.snapshots
    const name = isDemo ? DEMO_NAME : state.name.trim() || 'My household'
    return {
      isDemo,
      appliances,
      tariff,
      snapshots,
      name,
      rawName: state.name,
      week: isDemo ? DEMO_WEEK : null,
      sum: totals(appliances),
      startMine: () => dispatch({ type: 'mode', mode: 'mine' }),
      startDemo: () => dispatch({ type: 'mode', mode: 'demo' }),
      add: (appliance) => dispatch({ type: 'add', appliance }),
      update: (appliance) => dispatch({ type: 'update', appliance }),
      remove: (id) => dispatch({ type: 'delete', id }),
      setTariff: (value) => dispatch({ type: 'tariff', value }),
      setName: (value) => dispatch({ type: 'name', value }),
      saveSnapshot: (snapshot) => dispatch({ type: 'snapshot', snapshot }),
      reset: () => dispatch({ type: 'reset' }),
    }
  }, [state])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useData = () => {
  const v = useContext(Ctx)
  if (!v) throw new Error('useData must be used inside StoreProvider')
  return v
}
