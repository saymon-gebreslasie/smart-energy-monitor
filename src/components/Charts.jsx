import { useEffect, useRef } from 'react'
import { ArcElement, BarController, BarElement, CategoryScale, Chart, DoughnutController, LineController, LineElement, LinearScale, PointElement, Tooltip } from 'chart.js'
import { fmtKwh, fmtKwh2, fmtPct } from '../lib/format.js'
import { useI18n } from '../i18n/index.jsx'

Chart.register(ArcElement, BarController, BarElement, CategoryScale, DoughnutController, LineController, LineElement, LinearScale, PointElement, Tooltip)
Chart.defaults.font.family = 'Figtree, ui-sans-serif, system-ui, sans-serif'
Chart.defaults.color = '#64748B'

export const PALETTE = ['#134E4A', '#0F766E', '#F59E0B', '#14B8A6', '#FCD34D', '#94A3B8', '#B45309', '#5EEAD4']
export const PALETTE_DARK = ['#F59E0B', '#2DD4BF', '#FCD34D', '#5EEAD4', '#94A3B8', '#CCFBF1', '#FDBA74', '#99F6E4']

const pick = (dark) => (dark ? PALETTE_DARK : PALETTE)

/** The signature element: one band, split by how much each appliance uses. */
export function LoadBand({ rows, dark = false, height = 20 }) {
  const { t } = useI18n()
  const colors = pick(dark)
  const live = rows.filter((r) => r.kwh > 0)
  const summary = live.map((r) => `${r.name} ${fmtPct(r.share)}`).join(', ')
  return (
    <div role="img" aria-label={t('chart.band', { list: summary })} className="flex gap-[3px] w-full" style={{ height }}>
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


const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const TOOLTIP = { backgroundColor: '#134E4A', padding: 10, cornerRadius: 10, titleFont: { weight: '700' }, displayColors: false }

/** Mounts a Chart.js chart on a canvas and rebuilds it when the data changes. */
function useChart(build, key) {
  const ref = useRef(null)
  useEffect(() => {
    const chart = new Chart(ref.current, build())
    return () => chart.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return ref
}

/** Draws each bar's value at its end, so numbers are visible without hovering. */
const valueLabels = (format, horizontal) => ({
  id: 'valueLabels',
  afterDatasetsDraw(chart) {
    const { ctx } = chart
    const data = chart.data.datasets[0].data
    ctx.save()
    ctx.font = '700 12px Figtree, sans-serif'
    ctx.fillStyle = '#134E4A'
    chart.getDatasetMeta(0).data.forEach((bar, i) => {
      ctx.textAlign = horizontal ? 'left' : 'center'
      ctx.textBaseline = horizontal ? 'middle' : 'bottom'
      const x = horizontal ? bar.x + 8 : bar.x
      const y = horizontal ? bar.y : bar.y - 6
      ctx.lineWidth = 4
      ctx.strokeStyle = '#fff'
      ctx.lineJoin = 'round'
      ctx.strokeText(format(data[i]), x, y)
      ctx.fillText(format(data[i]), x, y)
    })
    ctx.restore()
  },
})

export function Doughnut({ rows, size = 200, value, caption }) {
  const { t, lang } = useI18n()
  const live = rows.filter((r) => r.kwh > 0)
  const key = JSON.stringify(live.map((r) => [r.name, r.kwh]))
  const ref = useChart(() => ({
    type: 'doughnut',
    data: { labels: live.map((r) => r.name), datasets: [{ data: live.map((r) => r.kwh), backgroundColor: live.map((_, i) => PALETTE[i % PALETTE.length]), borderColor: '#fff', borderWidth: 4, hoverOffset: 6 }] },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '70%', animation: reduced() ? false : { duration: 800 },
      plugins: { legend: { display: false }, tooltip: { ...TOOLTIP, callbacks: { label: (c) => `${fmtKwh(c.parsed)} kWh (${fmtPct(live[c.dataIndex].share)})` } } },
    },
  }), key + lang)
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <canvas ref={ref} role="img" aria-label={t('chart.share', { list: live.map((x) => `${x.name} ${fmtPct(x.share)}`).join(', ') })} />
      <div className="absolute inset-0 grid place-content-center text-center pointer-events-none">
        <span className="num text-3xl text-ink leading-none">{value}</span>
        <span className="hint mt-1">{caption}</span>
      </div>
    </div>
  )
}

export function BarList({ rows }) {
  const { t, lang } = useI18n()
  const key = JSON.stringify(rows.map((r) => [r.name, r.kwh]))
  const ref = useChart(() => ({
    type: 'bar',
    data: { labels: rows.map((r) => r.name), datasets: [{ data: rows.map((r) => r.kwh), backgroundColor: rows.map((_, i) => (i === 0 ? '#F59E0B' : '#0F766E')), borderRadius: 8, barThickness: 14 }] },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: reduced() ? false : { duration: 700 },
      layout: { padding: { right: 56 } },
      scales: { x: { display: false, beginAtZero: true }, y: { grid: { display: false }, border: { display: false }, ticks: { color: '#1E293B', font: { size: 13, weight: '600' } } } },
      plugins: { legend: { display: false }, tooltip: { ...TOOLTIP, callbacks: { label: (c) => `${fmtKwh2(c.parsed.x)} ${t('u.kwhDay')}` } } },
    },
    plugins: [valueLabels(fmtKwh2, true)],
  }), key + lang)
  return (
    <div style={{ height: rows.length * 42 + 8 }}>
      <canvas ref={ref} role="img" aria-label={t('chart.perDay', { list: rows.map((r) => `${r.name} ${fmtKwh2(r.kwh)}`).join(', ') })} />
    </div>
  )
}

export function Columns({ items, unit, average }) {
  const { lang } = useI18n()
  const key = JSON.stringify([items, average, unit]) + lang
  const best = Math.max(...items.map((d) => d.value))
  const ref = useChart(() => ({
    data: {
      labels: items.map((d) => d.label),
      datasets: [
        { type: 'bar', data: items.map((d) => d.value), backgroundColor: items.map((d) => (d.value === best ? '#F59E0B' : '#0F766E')), borderRadius: 8, maxBarThickness: 34 },
        ...(average ? [{ type: 'line', data: items.map(() => average), borderColor: '#64748B', borderDash: [5, 5], borderWidth: 1.5, pointRadius: 0, pointHoverRadius: 0 }] : []),
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: reduced() ? false : { duration: 700 },
      layout: { padding: { top: 18 } },
      scales: { y: { display: false, beginAtZero: true, grace: '8%' }, x: { grid: { display: false }, border: { color: '#dde4ec' } } },
      plugins: { legend: { display: false }, tooltip: { ...TOOLTIP, filter: (c) => c.datasetIndex === 0, callbacks: { label: (c) => `${fmtKwh(c.parsed.y)} ${unit}` } } },
    },
    plugins: [valueLabels(fmtKwh, false)],
  }), key)
  if (!items.length) return null
  return (
    <div className="h-[220px]">
      <canvas ref={ref} role="img" aria-label={`${unit}: ${items.map((d) => `${d.label} ${fmtKwh(d.value)}`).join(', ')}`} />
    </div>
  )
}
