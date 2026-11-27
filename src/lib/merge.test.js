import { describe, expect, it } from 'vitest'
import { cleanData, mergeHouseholds } from './merge.js'

const a = (id, name = id) => ({ id, name, qty: 1, input: 'watts', watts: 10, hours: 1, category: 'Other', source: 'Label' })

describe('account merge', () => {
  it('carries a guest household into a brand new account', () => {
    const local = { name: 'Home', tariff: '2.5', appliances: [a('1'), a('2')], snapshots: [] }
    expect(mergeHouseholds(null, local)).toEqual(local)
  })
  it('adds device appliances the account does not have, without duplicates', () => {
    const merged = mergeHouseholds({ name: 'Cloud', tariff: '3', appliances: [a('1'), a('2')], snapshots: [] }, { name: 'Local', tariff: '2', appliances: [a('2'), a('3')], snapshots: [] })
    expect(merged.appliances.map((x) => x.id)).toEqual(['1', '2', '3'])
    expect(merged.name).toBe('Cloud')
    expect(merged.tariff).toBe('3')
  })
  it('fills gaps from the device and merges saved months by label', () => {
    const merged = mergeHouseholds({ name: '', tariff: '', appliances: [], snapshots: [{ id: 's1', label: '2026-10', kwhMonth: 200 }] },
      { name: 'Local', tariff: '2', appliances: [], snapshots: [{ id: 's2', label: '2026-10', kwhMonth: 1 }, { id: 's3', label: '2026-11', kwhMonth: 210 }] })
    expect(merged.name).toBe('Local')
    expect(merged.tariff).toBe('2')
    expect(merged.snapshots.map((s) => s.label)).toEqual(['2026-10', '2026-11'])
    expect(merged.snapshots[0].kwhMonth).toBe(200)
  })
  it('drops malformed data from the server', () => {
    const c = cleanData({ name: 5, tariff: -1, appliances: [null, { id: 'x' }, a('ok')], snapshots: 'nope' })
    expect(c).toEqual({ name: '', tariff: '', appliances: [a('ok')], snapshots: [] })
  })
})
