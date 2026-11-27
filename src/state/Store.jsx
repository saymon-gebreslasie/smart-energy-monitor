import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { DEMO_APPLIANCES, DEMO_SNAPSHOTS, DEMO_TARIFF, DEMO_WEEK } from '../lib/demo.js'
import { totals } from '../lib/calc.js'
import { cleanData } from '../lib/merge.js'

const KEY = 'smart-energy-monitor.v1'

const blank = { mode: 'demo', name: '', tariff: '', appliances: [], snapshots: [], demoAppliances: null }

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (!raw || typeof raw !== 'object') return blank
    return {
      mode: raw.mode === 'mine' ? 'mine' : 'demo',
      ...cleanData(raw),
      demoAppliances: Array.isArray(raw.demoAppliances) ? raw.demoAppliances.filter((a) => a && a.id && a.name) : null,
    }
  } catch {
    return blank
  }
}

const uid = () => (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`)

/** Applies a change to the list currently in view: the demo copy or the user's own. */
function edit(state, fn) {
  if (state.mode === 'demo') return { ...state, demoAppliances: fn(state.demoAppliances ?? DEMO_APPLIANCES) }
  return { ...state, appliances: fn(state.appliances) }
}

function reducer(state, action) {
  switch (action.type) {
    case 'mode':
      return { ...state, mode: action.mode }
    case 'add':
      return edit(state, (l) => [...l, { ...action.appliance, id: uid() }])
    case 'update':
      return edit(state, (l) => l.map((a) => (a.id === action.appliance.id ? action.appliance : a)))
    case 'delete':
      return edit(state, (l) => l.filter((a) => a.id !== action.id))
    case 'resetDemo':
      return { ...state, demoAppliances: null }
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
    case 'hydrate':
      return { ...state, mode: 'mine', ...cleanData(action.data) }
    case 'clearLocal':
      return { ...blank }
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
    const appliances = isDemo ? state.demoAppliances ?? DEMO_APPLIANCES : state.appliances
    const tariff = isDemo ? DEMO_TARIFF : state.tariff
    const snapshots = isDemo ? DEMO_SNAPSHOTS : state.snapshots
    return {
      isDemo,
      appliances,
      tariff,
      snapshots,
      rawName: state.name,
      week: isDemo ? DEMO_WEEK : null,
      sum: totals(appliances),
      started: state.mode === 'mine',
      data: { name: state.name, tariff: state.tariff, appliances: state.appliances, snapshots: state.snapshots },
      hydrate: (data) => dispatch({ type: 'hydrate', data }),
      clearLocal: () => dispatch({ type: 'clearLocal' }),
      demoEdited: state.demoAppliances !== null,
      resetDemo: () => dispatch({ type: 'resetDemo' }),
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
