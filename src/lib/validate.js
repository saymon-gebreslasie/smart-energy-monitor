const isNum = (v) => v !== '' && v !== null && Number.isFinite(Number(v))

/** Returns an object of field -> message. Empty object means the entry is valid. */
export function validateAppliance(f) {
  const e = {}
  const name = String(f.name || '').trim()
  if (!name) e.name = 'Enter a name, for example "Television".'
  else if (name.length > 40) e.name = 'Keep the name under 40 characters.'

  const qty = Number(f.qty)
  if (!isNum(f.qty) || !Number.isInteger(qty) || qty < 1 || qty > 99) e.qty = 'Enter a whole number from 1 to 99.'

  if (f.input === 'watts') {
    if (!isNum(f.watts) || Number(f.watts) <= 0 || Number(f.watts) > 10000) e.watts = 'Enter watts between 1 and 10,000. Check the label.'
    if (!isNum(f.hours) || Number(f.hours) <= 0 || Number(f.hours) > 24) e.hours = 'Enter hours per day between 0.1 and 24.'
  } else {
    const max = f.input === 'kwhMonth' ? 3000 : f.input === 'kwhCycle' ? 20 : 100
    if (!isNum(f.kwh) || Number(f.kwh) <= 0 || Number(f.kwh) > max) e.kwh = `Enter a kWh value between 0.01 and ${max}.`
    if (f.input === 'kwhCycle' && (!isNum(f.cyclesPerWeek) || Number(f.cyclesPerWeek) <= 0 || Number(f.cyclesPerWeek) > 70)) {
      e.cyclesPerWeek = 'Enter cycles per week between 0.5 and 70.'
    }
  }
  return e
}

export function validateTariff(v) {
  if (v === '' || v === null) return 'Enter your rate in ETB per kWh.'
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0) return 'Enter a rate greater than 0.'
  if (n > 100) return 'That looks too high. Rates are usually a few ETB per kWh.'
  return ''
}
