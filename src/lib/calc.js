// All figures are estimates calculated from user-entered ratings and hours.
export const DAYS_PER_MONTH = 30

const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : 0
}

/** Estimated energy per day (kWh) for one appliance entry. */
export function kwhPerDay(a) {
  const qty = num(a.qty)
  switch (a.input) {
    case 'watts':
      return (num(a.watts) * num(a.hours) * qty) / 1000
    case 'kwhDay':
      return num(a.kwh) * qty
    case 'kwhCycle':
      return (num(a.kwh) * num(a.cyclesPerWeek) * qty) / 7
    case 'kwhMonth':
      return (num(a.kwh) * qty) / DAYS_PER_MONTH
    default:
      return 0
  }
}

export const kwhPerMonth = (a) => kwhPerDay(a) * DAYS_PER_MONTH

export function totals(appliances) {
  const day = appliances.reduce((sum, a) => sum + kwhPerDay(a), 0)
  return { day, month: day * DAYS_PER_MONTH }
}

/** Cost in ETB, or null when no valid tariff has been entered. */
export function cost(kwh, tariff) {
  const t = Number(tariff)
  return Number.isFinite(t) && t > 0 ? kwh * t : null
}

/** Share of daily use per category (every category the household uses), largest first. */
export function shareByCategory(appliances) {
  const { day } = totals(appliances)
  const sums = new Map()
  for (const a of appliances) sums.set(a.category || 'Other', (sums.get(a.category || 'Other') || 0) + kwhPerDay(a))
  return [...sums.entries()]
    .map(([name, kwh]) => ({ id: name, name, kwh, share: day > 0 ? kwh / day : 0 }))
    .filter((r) => r.kwh > 0)
    .sort((x, y) => y.kwh - x.kwh)
}

/** Appliances sorted by daily use, largest first, with their share of the total. */
export function ranking(appliances) {
  const { day } = totals(appliances)
  return appliances
    .map((a) => {
      const kwh = kwhPerDay(a)
      return { id: a.id, name: a.name, kwh, share: day > 0 ? kwh / day : 0 }
    })
    .sort((x, y) => y.kwh - x.kwh)
}

/** Top n appliances plus one combined "Others" row. */
export function topWithOthers(rows, n = 4) {
  if (rows.length <= n + 1) return rows
  const rest = rows.slice(n)
  return [
    ...rows.slice(0, n),
    { id: 'others', name: 'Others', kwh: rest.reduce((s, r) => s + r.kwh, 0), share: rest.reduce((s, r) => s + r.share, 0) },
  ]
}

/** Energy saved per day if a watts-based appliance ran for newHours instead. */
export function whatIfSaving(a, newHours) {
  if (a.input !== 'watts') return null
  const now = kwhPerDay(a)
  const after = kwhPerDay({ ...a, hours: newHours })
  const day = now - after
  return { day, month: day * DAYS_PER_MONTH }
}
