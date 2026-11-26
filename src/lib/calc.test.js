import { describe, expect, it } from 'vitest'
import { cost, kwhPerDay, kwhPerMonth, shareByCategory, topWithOthers, ranking, totals, whatIfSaving } from './calc.js'
import { DEMO_APPLIANCES } from './demo.js'
import { validateAppliance, validateTariff } from './validate.js'
import { buildTips } from './tips.js'

const tv = { id: 't', name: 'Television', qty: 1, input: 'watts', watts: 100, hours: 5 }

describe('energy maths', () => {
  it('turns watts and hours into kWh per day', () => {
    expect(kwhPerDay(tv)).toBeCloseTo(0.5)
  })
  it('multiplies by quantity', () => {
    expect(kwhPerDay({ id: 'l', name: 'LED bulbs', qty: 6, input: 'watts', watts: 10, hours: 5 })).toBeCloseTo(0.3)
  })
  it('uses a known kWh per day directly', () => {
    expect(kwhPerDay({ qty: 1, input: 'kwhDay', kwh: 1.2 })).toBeCloseTo(1.2)
  })
  it('converts kWh per cycle and per month to a daily figure', () => {
    expect(kwhPerDay({ qty: 1, input: 'kwhCycle', kwh: 0.7, cyclesPerWeek: 7 })).toBeCloseTo(0.7)
    expect(kwhPerDay({ qty: 1, input: 'kwhMonth', kwh: 30 })).toBeCloseTo(1)
  })
  it('uses a 30-day month', () => {
    expect(kwhPerMonth(tv)).toBeCloseTo(15)
  })
  it('ignores bad numbers instead of returning NaN', () => {
    expect(kwhPerDay({ qty: 1, input: 'watts', watts: 'abc', hours: 5 })).toBe(0)
  })
})

describe('demo household', () => {
  const sum = totals(DEMO_APPLIANCES)
  it('matches the planned sample figures', () => {
    expect(sum.day).toBeCloseTo(8.23, 2)
    expect(Math.round(sum.month)).toBe(247)
    expect(Math.round(cost(sum.month, 2))).toBe(494)
  })
  it('shows each category under its own name, largest first', () => {
    const shares = shareByCategory(DEMO_APPLIANCES)
    expect(shares.reduce((x, g) => x + g.share, 0)).toBeCloseTo(1)
    expect(shares.map((g) => g.name).slice(0, 3)).toEqual(['Cooking', 'Water heating', 'Cooling'])
    expect(Math.round(shares[0].share * 100)).toBe(38)
  })
  it('keeps Computing as Computing, not Other', () => {
    const laptop = [{ id: 'l', name: 'Laptop', category: 'Computing', qty: 1, input: 'watts', watts: 50, hours: 4 }]
    const shares = shareByCategory(laptop)
    expect(shares).toHaveLength(1)
    expect(shares[0].name).toBe('Computing')
    expect(shares[0].share).toBe(1)
  })
  it('ranks the stove first and folds the tail into Others', () => {
    const rows = ranking(DEMO_APPLIANCES)
    expect(rows[0].name).toBe('Electric stove')
    const top = topWithOthers(rows, 4)
    expect(top).toHaveLength(5)
    expect(top.at(-1).name).toBe('Others')
  })
})

describe('cost and what-if', () => {
  it('needs a valid tariff to estimate cost', () => {
    expect(cost(10, '')).toBeNull()
    expect(cost(10, 0)).toBeNull()
    expect(cost(10, 2)).toBe(20)
  })
  it('estimates the saving from running the kettle less', () => {
    const kettle = { qty: 1, input: 'watts', watts: 1800, hours: 0.5 }
    const s = whatIfSaving(kettle, 0.25)
    expect(s.day).toBeCloseTo(0.45)
    expect(s.month).toBeCloseTo(13.5)
  })
  it('offers no what-if for kWh-based entries', () => {
    expect(whatIfSaving({ qty: 1, input: 'kwhDay', kwh: 1 }, 1)).toBeNull()
  })
})

describe('validation', () => {
  it('accepts a good entry and rejects missing or odd values', () => {
    expect(validateAppliance({ ...tv })).toEqual({})
    expect(validateAppliance({ ...tv, name: '' }).name).toBeTruthy()
    expect(validateAppliance({ ...tv, qty: 1.5 }).qty).toBeTruthy()
    expect(validateAppliance({ ...tv, hours: 30 }).hours).toBeTruthy()
    expect(validateAppliance({ ...tv, watts: -5 }).watts).toBeTruthy()
  })
  it('checks the tariff', () => {
    expect(validateTariff('')).toBeTruthy()
    expect(validateTariff('0')).toBeTruthy()
    expect(validateTariff('2.5')).toBe('')
  })
})

describe('tips', () => {
  it('stays empty with no appliances and never suggests unplugging the fridge', () => {
    expect(buildTips([])).toEqual([])
    const tips = buildTips(DEMO_APPLIANCES)
    expect(tips.length).toBeGreaterThan(0)
    expect(tips.every((t) => t.key.startsWith('tip.'))).toBe(true)
    expect(tips.map((t) => t.key)).not.toContain('tip.unplugFridge')
  })
  it('names the two biggest users in the first tip', () => {
    const top = buildTips(DEMO_APPLIANCES)[0]
    expect(top.vars.a).toBe('Electric stove')
    expect(top.vars.b).toBe('Water heater')
  })
})
