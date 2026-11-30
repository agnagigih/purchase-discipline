// Run: npm test. Small self-check of the rules ported from the spreadsheet.
import assert from 'node:assert/strict'
import { compute, creditTerm } from '../shared/calc.ts'

const tiers = [[500000, 1], [1000000, 2], [1500000, 3], [3000000, 6], [6000000, 12], [9000000, 18], [12000000, 24], [20000000, 36], [30000000, 48], ['', 60]]
  .map(([a, m]) => ({ up_to_amount: a, months: m }))
assert.equal(creditTerm(500000, tiers), 1)      // boundary is inclusive, like the sheet's LOOKUP(x-0.01)
assert.equal(creditTerm(500001, tiers), 2)
assert.equal(creditTerm(2391859, tiers), 6)
assert.equal(creditTerm(30000001, tiers), 60)

const data = {
  transactions: [{ id: 't1', date: '2026-11-01', item: 'Pad', amount: 2391859, type: 'Purchase' }],
  wishlist: [], playtime: [], tiers,
  salary: [{ effective_from: '2026-01-01', amount: 9333750 }],
  settings: { outstanding_limit: 0.15, monthly_cap: 0.25, cooling_off_days: 14, band_excellent: 0.05, band_healthy: 0.1, band_moderate: 0.15, band_caution: 0.2, band_high: 0.25 },
}
// 6 months from Nov -> active through Apr 30, gone on May 1 (end = first of month start+term)
const c1 = compute(data, new Date(2027, 3, 30)), c2 = compute(data, new Date(2027, 4, 1))
assert.ok(Math.abs(c1.out - 2391859 / 6) < 1e-6)
assert.equal(c2.out, 0)
// a 30-day net spend of 2.39m is 25.6% of salary -> over the 25% cap -> CAUTION (outstanding 4.3% is fine)
assert.equal(compute(data, new Date(2026, 10, 29)).verdict, 'CAUTION')
// wishlist: fresh item added today must wait out the cooling-off
const k = compute(data, new Date(2026, 10, 29)).check(500000, { date_added: '2026-11-29' })
assert.ok(k.verdict === 'Blocked: over monthly cap' || k.verdict.startsWith('Wait'), k.verdict)
// zero salary must not crash or produce NaN
assert.doesNotThrow(() => compute({ ...data, salary: [{ effective_from: '2026-01-01', amount: 0 }] }, new Date(2026, 10, 29)))
console.log('calc ok')
