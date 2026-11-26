import { kwhPerDay, ranking, totals } from './calc.js'

/**
 * Rule-based saving tips, returned as translation keys so they can be shown in any
 * language. Every tip is safe to follow: none ask people to unplug essential
 * appliances or touch wiring. `nameOf` turns an appliance into its display name.
 */
export function buildTips(appliances, nameOf = (a) => a.name) {
  if (!appliances.length) return []
  const tips = []
  const rows = ranking(appliances)
  const { day } = totals(appliances)
  const nm = (id) => nameOf(appliances.find((a) => a.id === id))
  const has = (a, word) => `${a.name} ${a.nameKey || ''}`.toLowerCase().includes(word)

  if (rows.length >= 2 && day > 0 && rows[0].share + rows[1].share >= 0.45) {
    tips.push({ id: 'top', key: 'tip.top', vars: { a: nm(rows[0].id), b: nm(rows[1].id) } })
  } else if (rows.length === 1) {
    tips.push({ id: 'top', key: 'tip.single', vars: { a: nm(rows[0].id) } })
  }

  const kettle = appliances.find((a) => has(a, 'kettle') && a.input === 'watts')
  if (kettle) tips.push({ id: 'kettle', key: 'tip.kettle' })

  const fridge = appliances.find((a) => has(a, 'fridge') || has(a, 'refrigerator'))
  if (fridge && fridge.input === 'watts' && Number(fridge.hours) >= 18) tips.push({ id: 'fridge', key: 'tip.fridgeLabel' })
  else if (fridge) tips.push({ id: 'fridge-air', key: 'tip.fridgeAir' })

  if (appliances.find((a) => has(a, 'incandescent'))) tips.push({ id: 'bulb', key: 'tip.bulb' })
  if (appliances.find((a) => has(a, 'heater') && Number(a.hours) > 1.5)) tips.push({ id: 'heater', key: 'tip.heater' })
  if (appliances.find((a) => has(a, 'iron'))) tips.push({ id: 'iron', key: 'tip.iron' })
  if (appliances.find((a) => has(a, 'stove') || has(a, 'hotplate'))) tips.push({ id: 'stove', key: 'tip.stove' })
  if (appliances.find((a) => has(a, 'washing') || has(a, 'washer'))) tips.push({ id: 'washer', key: 'tip.washer' })
  if (appliances.find((a) => has(a, 'desktop') && kwhPerDay(a) > 0.5)) tips.push({ id: 'pc', key: 'tip.pc' })
  if (appliances.find((a) => has(a, 'charger'))) tips.push({ id: 'charger', key: 'tip.charger' })

  if (tips.length < 3) tips.push({ id: 'label', key: 'tip.label' })
  return tips.slice(0, 6)
}
