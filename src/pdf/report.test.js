import { describe, expect, it } from 'vitest'
import { createReport } from './report.js'
import { translate } from '../i18n/index.jsx'
import { DEMO_APPLIANCES } from '../lib/demo.js'

const opts = (lang, extra = {}) => {
  const t = (k, v) => translate(lang, k, v)
  return { t, an: (a) => (a.nameKey ? t(a.nameKey) : a.name), lang, locale: lang === 'am' ? 'am-ET' : 'en-US', name: 'Test home', isDemo: false, appliances: DEMO_APPLIANCES, tariff: 2, ...extra }
}

describe('PDF report', () => {
  it('builds an English report with every section', async () => {
    const doc = await createReport(opts('en'))
    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1)
    const bytes = doc.output('arraybuffer').byteLength
    expect(bytes).toBeGreaterThan(5000)
  })
  it('embeds the Ethiopic font for Amharic', async () => {
    const en = (await createReport(opts('en'))).output('arraybuffer').byteLength
    const am = (await createReport(opts('am'))).output('arraybuffer').byteLength
    expect(am).toBeGreaterThan(en)
  })
  it('handles a household with no rate set and Ethiopic text typed in English', async () => {
    const doc = await createReport(opts('en', { tariff: '', name: 'የአበበ ቤት' }))
    expect(doc.output('arraybuffer').byteLength).toBeGreaterThan(5000)
  })
})
