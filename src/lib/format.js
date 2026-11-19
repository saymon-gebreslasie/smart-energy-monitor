const make = (max) => new Intl.NumberFormat('en-US', { maximumFractionDigits: max, minimumFractionDigits: 0 })
const f0 = make(0), f1 = make(1), f2 = make(2)

export function fmtKwh(n) {
  if (!Number.isFinite(n)) return '0'
  const abs = Math.abs(n)
  return (abs >= 100 ? f0 : abs >= 1 ? f1 : f2).format(n)
}

export function fmtEtb(n) {
  if (n === null || !Number.isFinite(n)) return '-'
  return (Math.abs(n) >= 100 ? f0 : f1).format(n)
}

export const fmtPct = (fraction) => `${Math.round(fraction * 100)}%`
export const fmtNum = (n) => f2.format(n)

const fixed2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const fmtKwh2 = (n) => (Number.isFinite(n) ? fixed2.format(n) : '0.00')
