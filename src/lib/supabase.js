import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

/** Accounts only appear when a Supabase project is configured. */
export const authEnabled = Boolean(url && key)
export const supabase = authEnabled ? createClient(url, key) : null
export const HOUSEHOLD_TABLE = 'energy_households'
