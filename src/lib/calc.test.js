import { describe, expect, it } from 'vitest'
import { cost, kwhPerDay, kwhPerMonth, shareByGroup, topWithOthers, ranking, totals, whatIfSaving } from './calc.js'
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
  it('groups usage into four shares that add up to 100%', () => {
    const shares = shareByGroup(DEMO_APPLIANCES)
    expect(shares.reduce((s, g) => s + g.share, 0)).toBeCloseTo(1)
    expect(Math.round(shares[0].share * 100)).toBe(38)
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
  it('stays empty with no appliances and never mentions unplugging the fridge', () => {
    expect(buildTips([])).toEqual([])
    const text = buildTips(DEMO_APPLIANCES).map((t) => t.text).join(' ').toLowerCase()
    expect(text).not.toMatch(/unplug (the )?(fridge|refrigerator)/)
  })
})
