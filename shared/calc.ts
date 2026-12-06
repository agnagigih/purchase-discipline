// All business logic ported from the spreadsheet formulas. Pure functions, no imports,
// so it runs in the browser (and in the test) unchanged.
export type Row = Record<string, any>
export interface Data {
  transactions: Row[]; wishlist: Row[]; playtime: Row[]
  settings: Row; salary: Row[]; tiers: Row[]
}

export const parseDate = (s: string) => {
  const [y, m, d] = String(s).slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const sod = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const monthStart = (d: Date, n = 0) => new Date(d.getFullYear(), d.getMonth() + n, 1)
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const isOut = (t: Row) => t.type !== 'Sale' // Purchase + Loss = money out

// Credit simulation: amount -> number of "installment" months (CreditTiers tab).
export function creditTerm(amount: number, tiers: Row[]) {
  const a = Math.abs(amount)
  const blank = (t: Row) => t.up_to_amount === '' || t.up_to_amount == null
  for (const t of tiers) if (!blank(t) && a <= Number(t.up_to_amount)) return Number(t.months)
  return Number(tiers.find(blank)?.months ?? 60)
}

export function salaryAt(salary: Row[], date: Date) {
  const s = [...salary].sort((a, b) => a.effective_from.localeCompare(b.effective_from))
  let v = Number(s[0]?.amount ?? 0)
  for (const r of s) if (parseDate(r.effective_from) <= date) v = Number(r.amount)
  return v
}

export function commitments(d: Data) {
  return d.transactions.map(t => {
    const signed = (isOut(t) ? 1 : -1) * Number(t.amount) // sales reduce what you owe
    const term = creditTerm(signed, d.tiers)
    const start = parseDate(t.date)
    // spreadsheet: EOMONTH(start, term-1)+1 = first day of month (start month + term)
    return { tx: t, term, monthly: signed / term, start, end: new Date(start.getFullYear(), start.getMonth() + term, 1) }
  })
}
type Commit = ReturnType<typeof commitments>
const outstandingAt = (cs: Commit, date: Date, excludeLoss = false) =>
  cs.reduce((s, c) => s + (c.start <= date && date < c.end && !(excludeLoss && c.tx.type === 'Loss') ? c.monthly : 0), 0)

const BANDS = ['band_excellent', 'band_healthy', 'band_moderate', 'band_caution', 'band_high']
const BAND_NAMES = ['Excellent', 'Healthy', 'Moderate', 'Caution', 'High']
export const statusOf = (ratio: number, s: Row) => {
  for (let i = 0; i < BANDS.length; i++) if (ratio <= Number(s[BANDS[i]])) return BAND_NAMES[i]
  return 'Restricted'
}

const mon = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
const dmy = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export function compute(data: Data, todayIn: Date = new Date()) {
  const today = sod(todayIn)
  const s = data.settings
  const limit = Number(s.outstanding_limit ?? 0.15)
  const cap = Number(s.monthly_cap ?? 0.25)
  const cooling = Number(s.cooling_off_days ?? 14)
  const salary = salaryAt(data.salary, today)
  const ratio = (x: number, sal = salary) => (sal > 0 ? x / sal : x > 0 ? Infinity : 0) // salary 0 => guard
  const cs = commitments(data)
  const tx = data.transactions

  // --- outstanding ---
  const out = outstandingAt(cs, today)
  const forecast = Array.from({ length: 12 }, (_, i) => {
    const date = i === 0 ? today : monthStart(today, i)
    const v = outstandingAt(cs, date)
    return { date, label: mon(date), value: v, ratio: ratio(v) }
  })
  let earliestUnderLimit: Date | null = null
  for (let i = 0; i < 120 && !earliestUnderLimit; i++) {
    const date = i === 0 ? today : monthStart(today, i)
    if (ratio(outstandingAt(cs, date)) <= limit) earliestUnderLimit = date
  }

  // --- real cash spend, last 30 / 90 days ---
  const win = (days: number) => {
    const from = addDays(today, -days)
    let spent = 0, sold = 0
    for (const t of tx) {
      const d = parseDate(t.date)
      if (d > from && d <= today) isOut(t) ? (spent += Number(t.amount)) : (sold += Number(t.amount))
    }
    return { spent, sold, net: spent - sold }
  }
  const w30 = win(30), w90 = win(90)
  const r30 = ratio(w30.net), r90 = ratio(w90.net / 3)
  const room30 = cap * salary - w30.net, room90 = 3 * cap * salary - w90.net

  // --- verdict (Spending Control!D4 / D7) ---
  const rOut = ratio(out)
  const verdict = rOut > limit || r90 > cap ? 'STOP' : r30 > cap ? 'CAUTION' : 'GO'
  const reasons: string[] = []
  if (rOut > limit)
    reasons.push(`Outstanding ${pct0(rOut)} is over your ${pct0(limit)} limit` +
      (earliestUnderLimit ? ` (clears ${mon(earliestUnderLimit)} if you buy nothing).` : '.'))
  if (r90 > cap) reasons.push(`Last 90 days averaged ${pct0(r90)} of salary a month, over your ${pct0(cap)} cap.`)
  if (r30 > cap && rOut <= limit && r90 <= cap) reasons.push('Last 30 days is over your cap.')
  if (!reasons.length) reasons.push('Within all limits. Still wait out the cooling-off first.')

  // --- "Can I buy this?" ---
  const check = (price: number, w: Row = {}) => {
    const term = creditTerm(price, data.tiers)
    const monthly = price / term
    const planned = w.planned_date ? parseDate(w.planned_date) : w.date_added ? addDays(parseDate(w.date_added), cooling) : null
    const at = planned && planned > today ? planned : today
    const outRatio = ratio(outstandingAt(cs, at) + monthly)
    const netRatio = ratio(w30.net + price)
    const v =
      w.status === 'Bought' || w.status === 'Dropped' ? w.status
      : !w.date_added ? 'Enter date added'
      : outRatio > limit ? 'Blocked: outstanding too high'
      : netRatio > cap ? 'Blocked: over monthly cap'
      : planned && today < planned ? `Wait until ${dmy(planned)}`
      : 'OK to buy'
    return { term, monthly, planned, outRatio, netRatio, verdict: v }
  }
  const wishlist = data.wishlist.map(w => ({ ...w, ...check(Number(w.price), w) }))
  const moneyNotSpent = data.wishlist.filter(w => w.status === 'Dropped').reduce((a, w) => a + Number(w.price), 0)

  // --- monthly history ---
  const monthly: Row[] = []
  if (tx.length) {
    const first = tx.map(t => t.date).sort()[0]
    for (let m = monthStart(parseDate(first)); m <= today; m = monthStart(m, 1)) {
      const next = monthStart(m, 1)
      let spent = 0, sold = 0
      for (const t of tx) {
        const d = parseDate(t.date)
        if (d >= m && d < next) isOut(t) ? (spent += Number(t.amount)) : (sold += Number(t.amount))
      }
      const sal = salaryAt(data.salary, m), net = spent - sold
      monthly.push({ month: m, label: mon(m), spent, sold, net, salary: sal, cap: cap * sal, ratio: ratio(net, sal),
        status: sal <= 0 ? 'No salary' : net / sal > cap ? 'Over cap' : 'Within cap' })
    }
  }
  const overCap = monthly.filter(m => m.status === 'Over cap').length

  // --- spending by category (last 30 days) ---
  const categoryMap: Record<string, number> = {}
  const from30 = addDays(today, -30)
  for (const t of tx) {
    const d = parseDate(t.date)
    if (d > from30 && d <= today && isOut(t)) {
      const cat = t.category || 'Other'
      categoryMap[cat] = (categoryMap[cat] || 0) + Number(t.amount)
    }
  }
  const byCategory = Object.entries(categoryMap)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)

  // --- annual summary ---
  const annual: Row[] = []
  if (tx.length) {
    const y0 = parseDate(tx.map(t => t.date).sort()[0]).getFullYear()
    for (let y = y0; y <= today.getFullYear(); y++) {
      let exp = 0, rec = 0
      for (const t of tx) if (parseDate(t.date).getFullYear() === y) isOut(t) ? (exp += Number(t.amount)) : (rec += Number(t.amount))
      const months = y === today.getFullYear() ? today.getMonth() + 1 : 12 // sheet hardcoded 10 for 2026
      annual.push({ year: y, expenses: exp, recoupment: rec, result: rec - exp, avgMonth: (rec - exp) / months })
    }
  }
  const total = annual.reduce((a, r) => a + r.result, 0)
  const years = (today.getTime() - parseDate(String(s.tracking_start ?? '2023-02-13')).getTime()) / (365 * 864e5)

  // --- value tracker (replaces Switch Value) ---
  const byId = Object.fromEntries(tx.map(t => [t.id, t]))
  const kids = (id: string) => data.playtime.filter(p => p.parent_tx_id === id)
  const value = data.playtime.map(p => {
    const t = byId[p.tx_id] ?? {}
    const children = kids(p.tx_id)
    const isParent = children.length > 0
    const hours = isParent ? children.reduce((a, c) => a + Number(c.hours || 0), 0) : Number(p.hours || 0)
    const price = Number(t.amount || 0)
    const pph = hours ? price / hours : 0
    const score = hours ? Math.log(1 + hours) / (price / (isParent ? 5e6 : 1e6)) : 0 // sheet: console used 5m, games 1m
    return { ...p, item: t.item ?? '(missing transaction)', price, hours, isParent, pph, score,
      rating: hours ? rate(pph, [[2500, 'Exceptional'], [5000, 'Excellent'], [10000, 'Great'], [15000, 'Good'], [25000, 'Fair'], [40000, 'Expensive']], 'Poor') : 'Not Played',
      grade: hours ? gradeOf(score) : 'Not Played' }
  })
  const played = value.filter(v => !v.isParent && v.hours > 0)
  const avgScore = played.length ? played.reduce((a, v) => a + v.score, 0) / played.length : 0

  return { today, salary, limit, cap, cooling, out, rOut, outStatus: statusOf(rOut, s),
    forecast, earliestUnderLimit, w30, w90, r30, r90, room30, room90, verdict, reasons, check, wishlist, moneyNotSpent,
    monthly, overCap, annual, total, avgPerYear: total / years, byCategory, value, avgScore, avgGrade: avgScore ? gradeOf(avgScore) : '-' }
}

const pct0 = (x: number) => `${Math.round(x * 100)}%`
const rate = (x: number, steps: [number, string][], last: string) => steps.find(([m]) => x < m)?.[1] ?? last
const gradeOf = (f: number) => (f >= 5.5 ? 'Exceptional' : f >= 4.8 ? 'Great' : f >= 4 ? 'Good' : f >= 3.2 ? 'Fair' : f >= 2.5 ? 'Expensive' : 'Poor')
