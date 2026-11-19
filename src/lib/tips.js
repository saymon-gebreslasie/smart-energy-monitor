import { kwhPerDay, ranking, totals } from './calc.js'

const has = (a, word) => a.name.toLowerCase().includes(word)

/**
 * Rule-based saving tips. Every tip is safe to follow: none ask people to
 * unplug essential appliances or touch wiring.
 */
export function buildTips(appliances) {
  if (!appliances.length) return []
  const tips = []
  const rows = ranking(appliances)
  const { day } = totals(appliances)

  if (rows.length >= 2 && day > 0 && rows[0].share + rows[1].share >= 0.45) {
    tips.push({ id: 'top', text: `${rows[0].name} and ${rows[1].name} use the most. Check whether their running time can be reduced safely.` })
  } else if (rows.length === 1) {
    tips.push({ id: 'top', text: `${rows[0].name} is your only entry so far. Add the rest of your appliances for a fuller picture.` })
  }

  const kettle = appliances.find((a) => has(a, 'kettle') && a.input === 'watts')
  if (kettle) tips.push({ id: 'kettle', text: 'Kettle: heat only the water you need. A half-full kettle boils sooner.' })

  const fridge = appliances.find((a) => has(a, 'fridge') || has(a, 'refrigerator'))
  if (fridge && fridge.input === 'watts' && Number(fridge.hours) >= 18) {
    tips.push({ id: 'fridge', text: 'Fridge: use the kWh/day on its label if you have it. Watts × 24 hours can overestimate, because the motor cycles on and off.' })
  } else if (fridge) {
    tips.push({ id: 'fridge-air', text: 'Fridge: leave a gap behind it for airflow and keep the door seal clean.' })
  }

  const bulb = appliances.find((a) => has(a, 'incandescent'))
  if (bulb) tips.push({ id: 'bulb', text: 'Incandescent bulbs waste most of their power as heat. LED bulbs give similar light for far fewer watts.' })

  const heater = appliances.find((a) => has(a, 'water heater') && Number(a.hours) > 1.5)
  if (heater) tips.push({ id: 'heater', text: 'Water heater: it runs more than 1.5 hours a day. A shorter heating time or a lower setting can help, if you can do it comfortably.' })

  const iron = appliances.find((a) => has(a, 'iron'))
  if (iron) tips.push({ id: 'iron', text: 'Iron: press everything in one session so the iron heats up only once.' })

  const stove = appliances.find((a) => has(a, 'stove') || has(a, 'hotplate'))
  if (stove) tips.push({ id: 'stove', text: 'Stove: cover pots with lids and match the pot to the plate size.' })

  const washer = appliances.find((a) => has(a, 'washing'))
  if (washer) tips.push({ id: 'washer', text: 'Washing machine: wash full loads rather than several small ones.' })

  const pc = appliances.find((a) => has(a, 'desktop') && kwhPerDay(a) > 0.5)
  if (pc) tips.push({ id: 'pc', text: 'Desktop computer: use sleep mode when you step away for a while.' })

  const charger = appliances.find((a) => has(a, 'charger'))
  if (charger) tips.push({ id: 'charger', text: 'Phone charger: take it out of the socket once the phone is full.' })

  if (tips.length < 3) tips.push({ id: 'label', text: 'Check the label on each appliance and replace example watts with the real figure. Estimates get better with real ratings.' })
  return tips.slice(0, 6)
}
