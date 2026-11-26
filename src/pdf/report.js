import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import { DAYS_PER_MONTH, cost, kwhPerDay, ranking, totals } from '../lib/calc.js'
import { fmtEtb, fmtKwh, fmtKwh2, fmtPct } from '../lib/format.js'
import { buildTips } from '../lib/tips.js'
import { describeHours, describePower } from '../lib/describe.js'

const INK = [19, 78, 74], TEAL = [15, 118, 110], AMBER = [245, 158, 11], MIST = [241, 245, 249], SLATE = [100, 116, 139], TEXT = [30, 41, 59]
const M = 16 // page margin, mm
const ETHIOPIC = /[\u1200-\u139f]/

/** Builds the household report and returns the jsPDF document. */
export async function createReport({ t, an, lang, locale, name, isDemo, appliances, tariff }) {
  const sum = totals(appliances)
  const rows = ranking(appliances)
  const tips = buildTips(appliances, an).map((x) => t(x.key, x.vars))

  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  let font = 'helvetica'
  // Amharic, or any Ethiopic text a user typed, needs the embedded Ethiopic font.
  if (lang === 'am' || [name, ...appliances.map(an)].some((s) => ETHIOPIC.test(s))) {
    const [{ default: regular }, { default: bold }] = await Promise.all([import('./fonts/ethiopicRegular.js'), import('./fonts/ethiopicBold.js')])
    doc.addFileToVFS('NotoSansEth-Regular.ttf', regular)
    doc.addFileToVFS('NotoSansEth-Bold.ttf', bold)
    doc.addFont('NotoSansEth-Regular.ttf', 'NotoSansEth', 'normal')
    doc.addFont('NotoSansEth-Bold.ttf', 'NotoSansEth', 'bold')
    font = 'NotoSansEth'
  }
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const style = (size, weight = 'normal', color = TEXT) => { doc.setFont(font, weight); doc.setFontSize(size); doc.setTextColor(...color) }
  let y = 0

  // Header
  doc.setFillColor(...INK); doc.rect(0, 0, W, 34, 'F')
  doc.setFillColor(...AMBER); doc.rect(0, 34, W, 1.4, 'F')
  style(19, 'bold', [255, 255, 255]); doc.text('Smart Energy Monitor', M, 15)
  style(11, 'normal', [204, 251, 241]); doc.text(t('pdf.title'), M, 24, { maxWidth: W - 2 * M - 50 })
  const date = new Date().toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' })
  style(8.5, 'normal', [204, 251, 241]); doc.text(t('pdf.generated', { date }), W - M, 15, { align: 'right', maxWidth: 60 })

  // Household
  y = 46
  style(8.5, 'normal', SLATE); doc.text(t('pdf.household'), M, y)
  style(16, 'bold', INK); doc.text(name, M, y + 7, { maxWidth: W - 2 * M })
  y += 13
  if (isDemo) { style(8.5, 'bold', [180, 83, 9]); doc.text(t('pdf.demoNote'), M, y); y += 5 }

  // Summary boxes
  y += 3
  const monthCost = cost(sum.month, tariff)
  const boxes = [
    [t('pdf.daily'), `${fmtKwh(sum.day)} kWh`, `${t('u.kwhDay')}`],
    [t('pdf.monthly'), `${fmtKwh(sum.month)} kWh`, t('est.assume', { days: DAYS_PER_MONTH })],
    [t('pdf.cost'), monthCost === null ? '-' : `ETB ${fmtEtb(monthCost)}`, monthCost === null ? t('pdf.noRate') : t('pdf.rate', { rate: Number(tariff).toFixed(2) })],
    [t('pdf.count'), String(appliances.length), ''],
  ]
  const gap = 4, bw = (W - 2 * M - gap * 3) / 4, bh = 30
  boxes.forEach(([label, value, sub], i) => {
    const x = M + i * (bw + gap)
    doc.setFillColor(...MIST); doc.roundedRect(x, y, bw, bh, 2.5, 2.5, 'F')
    style(7.5, 'normal', SLATE); doc.text(doc.splitTextToSize(label, bw - 6).slice(0, 2), x + 3, y + 5.5)
    style(value.length > 11 ? 12 : 14, 'bold', INK); doc.text(value, x + 3, y + 17)
    style(7, 'normal', SLATE); doc.text(doc.splitTextToSize(sub, bw - 6).slice(0, 2), x + 3, y + 22.5)
  })
  y += bh + 10

  const heading = (title) => {
    if (y > H - 50) { doc.addPage(); y = 20 }
    style(13, 'bold', INK); doc.text(title, M, y)
    doc.setFillColor(...AMBER); doc.rect(M, y + 2, 12, 0.9, 'F')
    y += 7
  }
  const tableBase = {
    margin: { left: M, right: M, bottom: 22 },
    styles: { font, fontSize: 8.5, cellPadding: 2.2, textColor: TEXT, lineColor: [221, 228, 236], lineWidth: 0 },
    headStyles: { fillColor: INK, textColor: [255, 255, 255], fontStyle: 'bold', font },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    footStyles: { fillColor: MIST, textColor: INK, fontStyle: 'bold', font },
  }

  // 1. Appliance list
  heading(t('pdf.appliances'))
  autoTable(doc, {
    ...tableBase, startY: y,
    head: [[t('col.appliance'), t('pdf.col.cat'), t('col.qty'), t('col.power'), t('col.hours'), t('col.kwh'), t('pdf.col.month')]],
    body: appliances.map((a) => [an(a), t(`cat.${a.category}`), a.qty, describePower(a, t), describeHours(a, t), fmtKwh2(kwhPerDay(a)), fmtKwh(kwhPerDay(a) * DAYS_PER_MONTH)]),
    foot: [[t('pdf.total'), '', '', '', '', fmtKwh2(sum.day), fmtKwh(sum.month)]],
    showFoot: 'lastPage',
    columnStyles: { 2: { halign: 'center' }, 5: { halign: 'right' }, 6: { halign: 'right' } },
    didParseCell: (d) => { if (d.section !== 'body' && [5, 6].includes(d.column.index)) d.cell.styles.halign = 'right' },
  })
  y = doc.lastAutoTable.finalY + 10

  // 2. Ranking with proportional bars
  heading(t('pdf.ranking'))
  const top = rows[0]?.kwh || 1
  autoTable(doc, {
    ...tableBase, startY: y,
    head: [['#', t('col.appliance'), t('col.kwh'), t('pdf.col.share'), '']],
    body: rows.map((r, i) => [i + 1, an(appliances.find((a) => a.id === r.id)), fmtKwh2(r.kwh), fmtPct(r.share), '']),
    columnStyles: { 0: { cellWidth: 9, halign: 'center' }, 2: { halign: 'right', cellWidth: 24 }, 3: { halign: 'right', cellWidth: 18 }, 4: { cellWidth: 52 } },
    didParseCell: (d) => { if (d.section === 'head' && [2, 3].includes(d.column.index)) d.cell.styles.halign = 'right' },
    didDrawCell: (d) => {
      if (d.section !== 'body' || d.column.index !== 4) return
      const bx = d.cell.x + 2, bwid = d.cell.width - 4, by = d.cell.y + d.cell.height / 2 - 1.5
      doc.setFillColor(...MIST); doc.roundedRect(bx, by, bwid, 3, 1.5, 1.5, 'F')
      doc.setFillColor(...(d.row.index === 0 ? AMBER : TEAL)); doc.roundedRect(bx, by, Math.max(1.5, bwid * (rows[d.row.index].kwh / top)), 3, 1.5, 1.5, 'F')
    },
  })
  y = doc.lastAutoTable.finalY + 10

  // 3. Suggestions
  heading(t('pdf.tips'))
  tips.forEach((text) => {
    const lines = doc.splitTextToSize(text, W - 2 * M - 8)
    const h = lines.length * 4.6 + 3
    if (y + h > H - 22) { doc.addPage(); y = 20 }
    doc.setFillColor(...AMBER); doc.circle(M + 1.5, y - 1, 1.1, 'F')
    style(9.5, 'normal', TEXT); doc.text(lines, M + 6, y)
    y += h
  })

  // Footer on every page
  const pages = doc.getNumberOfPages()
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i)
    doc.setDrawColor(221, 228, 236); doc.setLineWidth(0.3); doc.line(M, H - 17, W - M, H - 17)
    style(7.5, 'normal', SLATE)
    doc.text(doc.splitTextToSize(t('pdf.disclaimer'), W - 2 * M - 34), M, H - 12)
    doc.text(t('pdf.page', { n: i, total: pages }), W - M, H - 12, { align: 'right' })
  }
  return doc
}

export async function downloadReport(opts) {
  const doc = await createReport(opts)
  const d = new Date()
  doc.save(`smart-energy-report-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.pdf`)
}
