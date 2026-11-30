import { iso } from '~~/shared/calc'

export const rp =(n: number) => (Number.isFinite(n) ? 'Rp ' + new Intl.NumberFormat('id-ID').format(Math.round(n)) : '∞')
export const pct = (n: number, d = 1) => (Number.isFinite(n) ? (n * 100).toFixed(d) + '%' : '∞')
export const day = (d: Date | string) =>
  (typeof d === 'string' ? new Date(d + 'T00:00') : d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const todayIso = () => iso(new Date())

export const OPTIONS = {
  type: ['Purchase', 'Sale', 'Loss'],
  category: ['Audio', 'Communication', 'Electronics', 'Entertainment', 'Extraordinary', 'Gaming', 'Gaming Accessories', 'Other', 'Storage', 'Top up'],
  priority: ['Need', 'Want', 'Extraordinary'],
  purpose: ['Long-term hobbies', 'Impulse', 'Productivity', 'For Parent'],
  payment: ['Cash', 'PO'],
  condition: ['New', 'Second'],
}
