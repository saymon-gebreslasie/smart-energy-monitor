import { fmtKwh, fmtKwh2, fmtPct } from '../lib/format.js'

export const PALETTE = ['#134E4A', '#0F766E', '#F59E0B', '#14B8A6', '#FCD34D', '#94A3B8']
export const PALETTE_DARK = ['#F59E0B', '#2DD4BF', '#FCD34D', '#5EEAD4', '#94A3B8', '#CCFBF1']

const pick = (dark) => (dark ? PALETTE_DARK : PALETTE)

/** The signature element: one band, split by how much each appliance uses. */
export function LoadBand({ rows, dark = false, height = 20 }) {
  const colors = pick(dark)
  const live = rows.filter((r) => r.kwh > 0)
  const summary = live.map((r) => `${r.name} ${fmtPct(r.share)}`).join(', ')
  return (
    <div role="img" aria-label={`Share of daily use: ${summary}`} className="flex gap-[3px] w-full" style={{ height }}>
      {live.map((r, i) => (
        <div key={r.id} title={`${r.name}: ${fmtKwh(r.kwh)} kWh/day`} className="band-seg rounded-full"
          style={{ flex: `${r.kwh} 1 0`, minWidth: 8, background: colors[i % colors.length], animationDelay: `${i * 90}ms` }} />
      ))}
    </div>
  )
}

export function Legend({ rows, dark = false, className = '' }) {
  const colors = pick(dark)
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 text-[.9rem] ${className}`}>
      {rows.filter((r) => r.kwh > 0).map((r, i) => (
        <li key={r.id ?? r.name} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: colors[i % colors.length] }} />
          <span>{r.name}</span>
          <span className={`num text-[.95rem] ${dark ? 'text-white' : 'text-ink'}`}>{fmtPct(r.share)}</span>
        </li>
      ))}
    </ul>
  )
}

export function Doughnut({ rows, size = 190, thickness = 24, value, caption }) {
  const colors = PALETTE
  const live = rows.filter((r) => r.kwh > 0)
  const r = (size - thickness) / 2
  const C = 2 * Math.PI * r
  const gap = live.length > 1 ? 4 : 0
  let acc = 0
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img"
        aria-label={`Share of use: ${live.map((x) => `${x.name} ${fmtPct(x.share)}`).join(', ')}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EEF2F6" strokeWidth={thickness} />
        {live.map((x, i) => {
          const len = Math.max(x.share * C - gap, 1)
          const el = (
            <circle key={x.id ?? x.name} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors[i % colors.length]}
              strokeWidth={thickness} strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc}
              transform={`rotate(-90 ${size / 2} ${size / 2})`} />
          )
          acc += x.share * C
          return el
        })}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="num text-3xl text-ink leading-none">{value}</span>
        <span className="hint mt-1">{caption}</span>
      </div>
    </div>
  )
}

export function BarList({ rows, unit = 'kWh/day' }) {
  const max = Math.max(...rows.map((r) => r.kwh), 0.0001)
  return (
    <ol className="grid gap-3.5">
      {rows.map((r, i) => (
        <li key={r.id}>
          <div className="flex items-baseline justify-between gap-3 text-[.95rem]">
            <span className="font-semibold">{r.name}</span>
            <span><span className="num text-ink">{fmtKwh2(r.kwh)}</span> <span className="hint">{unit}</span></span>
          </div>
          <div className="mt-1.5 h-3 rounded-full bg-mist overflow-hidden">
            <div className="band-seg h-full rounded-full" style={{ width: `${(r.kwh / max) * 100}%`, background: i === 0 ? '#F59E0B' : '#0F766E', animationDelay: `${i * 60}ms` }} />
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Columns({ items, unit, average }) {
  if (!items.length) return null
  const W = 320, H = 170, base = 140, top = 14
  const max = Math.max(...items.map((d) => d.value), average || 0) * 1.08
  const step = W / items.length
  const bw = Math.min(30, step * 0.55)
  const y = (v) => base - (v / max) * (base - top)
  const best = Math.max(...items.map((d) => d.value))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img"
      aria-label={`${unit}: ${items.map((d) => `${d.label} ${fmtKwh(d.value)}`).join(', ')}`}>
      <line x1="0" x2={W} y1={base} y2={base} stroke="#dde4ec" />
      {average ? (
        <g>
          <line x1="0" x2={W} y1={y(average)} y2={y(average)} stroke="#64748B" strokeDasharray="4 4" />
        </g>
      ) : null}
      {items.map((d, i) => {
        const cx = step * i + step / 2
        return (
          <g key={d.label + i}>
            <rect x={cx - bw / 2} y={y(d.value)} width={bw} height={base - y(d.value)} rx="7" fill={d.value === best ? '#F59E0B' : '#0F766E'} />
            <text x={cx} y={y(d.value) - 5} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#134E4A" stroke="#fff" strokeWidth="4" paintOrder="stroke">{fmtKwh(d.value)}</text>
            <text x={cx} y={base + 18} textAnchor="middle" fontSize="11" fill="#64748B">{d.label}</text>
          </g>
        )
      })}
    </svg>
  )
}
