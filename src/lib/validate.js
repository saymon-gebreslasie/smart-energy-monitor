const isNum = (v) => v !== '' && v !== null && Number.isFinite(Number(v))

/** Returns an object of field -> translation key. Empty object means the entry is valid. */
export function validateAppliance(f) {
  const e = {}
  const name = String(f.name || '').trim()
  if (!name) e.name = 'v.name.required'
  else if (name.length > 40) e.name = 'v.name.long'

  const qty = Number(f.qty)
  if (!isNum(f.qty) || !Number.isInteger(qty) || qty < 1 || qty > 99) e.qty = 'v.qty'

  if (f.input === 'watts') {
    if (!isNum(f.watts) || Number(f.watts) <= 0 || Number(f.watts) > 10000) e.watts = 'v.watts'
    if (!isNum(f.hours) || Number(f.hours) <= 0 || Number(f.hours) > 24) e.hours = 'v.hours'
  } else {
    const max = f.input === 'kwhMonth' ? 3000 : f.input === 'kwhCycle' ? 20 : 100
    if (!isNum(f.kwh) || Number(f.kwh) <= 0 || Number(f.kwh) > max) e.kwh = `v.${f.input}`
    if (f.input === 'kwhCycle' && (!isNum(f.cyclesPerWeek) || Number(f.cyclesPerWeek) <= 0 || Number(f.cyclesPerWeek) > 70)) {
      e.cyclesPerWeek = 'v.cycles'
    }
  }
  return e
}

export function validateTariff(v) {
  if (v === '' || v === null) return 'v.tariff.required'
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0) return 'v.tariff.positive'
  if (n > 100) return 'v.tariff.high'
  return ''
}
