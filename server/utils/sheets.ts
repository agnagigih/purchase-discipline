// Google Sheets as the database, via the plain REST API (no googleapis package).
import { JWT } from 'google-auth-library'

export const EDITABLE = ['Transactions', 'Wishlist', 'Playtime'] as const
const READ = ['Transactions', 'Wishlist', 'Playtime', 'Settings', 'Salary', 'CreditTiers']
const DATE_KEYS = new Set(['date', 'date_added', 'planned_date', 'effective_from'])
const NUMERIC = new Set(['amount', 'price', 'hours'])

let jwt: JWT | undefined
async function call(path: string, init: Record<string, any> = {}): Promise<any> {
  const { SHEET_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY } = process.env
  if (!SHEET_ID || !GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY)
    throw createError({ statusCode: 500, statusMessage: 'Missing SHEET_ID / GOOGLE_CLIENT_EMAIL / GOOGLE_PRIVATE_KEY' })
  jwt ??= new JWT({
    email: GOOGLE_CLIENT_EMAIL,
    key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  const { token } = await jwt.getAccessToken()
  try {
    return await $fetch(`https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}${path}`, {
      ...init, headers: { Authorization: `Bearer ${token}` },
    })
  } catch (e: any) {
    throw createError({ statusCode: 502, statusMessage: `Sheets API: ${e?.data?.error?.message || e.message}` })
  }
}

const serialToIso = (n: number) => new Date(Date.UTC(1899, 11, 30) + n * 864e5).toISOString().slice(0, 10)
const enc = encodeURIComponent
const UNF = 'valueRenderOption=UNFORMATTED_VALUE'

function toObjs(values: any[][] = [], keep: (r: any[]) => boolean = r => r[0] !== undefined && r[0] !== '') {
  const [h = [], ...rows] = values
  return rows.filter(keep).map(r =>
    Object.fromEntries(h.map((k: string, i: number) => {
      let v = r[i] ?? ''
      if (DATE_KEYS.has(k) && typeof v === 'number') v = serialToIso(v)
      else if (NUMERIC.has(k)) v = Number(v) || 0
      return [k, v]
    })))
}

export async function readAll() {
  const q = READ.map(t => `ranges=${enc(t)}`).join('&')
  const res = await call(`/values:batchGet?${UNF}&${q}`)
  const v = (i: number) => res.valueRanges[i].values as any[][]
  const settings = Object.fromEntries(toObjs(v(3)).map(r => [r.key, r.value]))
  if (typeof settings.tracking_start === 'number') settings.tracking_start = serialToIso(settings.tracking_start)
  return {
    transactions: toObjs(v(0)), wishlist: toObjs(v(1)), playtime: toObjs(v(2)), settings,
    salary: toObjs(v(4)), tiers: toObjs(v(5), r => r[1] !== undefined && r[1] !== ''), // last tier has a blank amount
  }
}

async function sheet(tab: string) {
  const rows: any[][] = (await call(`/values/${enc(tab)}?${UNF}`)).values || []
  return { header: rows[0] as string[], keys: rows.map(r => String(r?.[0] ?? '')) }
}

const PREFIX: Record<string, string> = { Transactions: 't', Wishlist: 'w' }
function nextId(tab: string, keys: string[]) {
  const n = Math.max(0, ...keys.map(k => parseInt(k.replace(/\D/g, ''), 10) || 0)) + 1
  return `${PREFIX[tab]}${String(n).padStart(3, '0')}`
}

export async function addRow(tab: string, obj: Record<string, any>) {
  const { header, keys } = await sheet(tab)
  if (!obj[header[0]]) obj[header[0]] = nextId(tab, keys)
  if (keys.includes(String(obj[header[0]]))) throw createError({ statusCode: 409, statusMessage: 'Already exists' })
  await call(`/values/${enc(tab)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: 'POST', body: { values: [header.map(k => obj[k] ?? '')] },
  })
  return obj
}

async function rowNumber(tab: string, key: string) {
  const s = await sheet(tab)
  const i = s.keys.findIndex((k, idx) => idx > 0 && k === key)
  console.log(`rowNumber(${tab}, ${key}):`, { found: i >= 0, rowNum: i + 1, keys: s.keys.slice(0, 5) })
  if (i < 0) throw createError({ statusCode: 404, statusMessage: 'Not found' })
  return { ...s, n: i + 1 }
}

export async function updateRow(tab: string, key: string, obj: Record<string, any>) {
  try {
    console.log(`updateRow start:`, { tab, key, objKeys: Object.keys(obj) })
    const { header, n } = await rowNumber(tab, key)
    console.log(`updateRow headers:`, { n, headerCount: header.length, headers: header })
    obj[header[0]] = key
    const values = [header.map(k => {
      const v = obj[k] ?? ''
      const result = typeof v === 'number' ? String(v) : String(v).trim()
      return result
    })]
    console.log(`updateRow values:`, { rowNum: n, valuesCount: values[0].length, firstFewValues: values[0].slice(0, 5) })
    const range = `/values/${enc(`${tab}!A${n}`)}?valueInputOption=RAW`
    console.log(`updateRow calling sheet API:`, { range })
    await call(range, {
      method: 'PUT', body: { values },
    })
    console.log(`updateRow success`)
    return obj
  } catch (e: any) {
    console.error('updateRow error:', { tab, key, errorMsg: e?.message || e?.statusMessage || String(e) })
    throw e
  }
}

// ponytail: delete = clear the row (blank rows are ignored on read). Real row removal needs the numeric sheet gid via batchUpdate.
export async function deleteRow(tab: string, key: string) {
  const { n } = await rowNumber(tab, key)
  await call(`/values/${enc(`${tab}!A${n}:Z${n}`)}:clear`, { method: 'POST' })
}

// Validate + coerce what the browser sends before it touches the sheet.
export function clean(tab: string, body: any) {
  if (!body || typeof body !== 'object') throw createError({ statusCode: 400, statusMessage: 'Bad body' })
  const o: Record<string, any> = {}
  for (const [k, v] of Object.entries(body)) o[k] = NUMERIC.has(k) ? Number(v) : typeof v === 'string' ? v.trim() : v
  console.log(`clean(${tab}):`, { amount: o.amount, date: o.date, item: o.item, type: o.type })
  const bad = (m: string) => {
    console.error(`clean validation failed: ${m}`, o)
    throw createError({ statusCode: 400, statusMessage: m })
  }
  const isoDate = (s: any) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
  if (tab === 'Transactions') {
    if (!isoDate(o.date)) bad('date must be yyyy-mm-dd')
    if (!o.item) bad('item required')
    if (!(o.amount > 0)) bad('amount must be > 0')
    if (!['Purchase', 'Sale', 'Loss'].includes(o.type)) bad('bad type')
  } else if (tab === 'Wishlist') {
    if (!o.item) bad('item required')
    if (!(o.price > 0)) bad('price must be > 0')
    if (!isoDate(o.date_added)) bad('date_added must be yyyy-mm-dd')
    if (o.planned_date && !isoDate(o.planned_date)) bad('planned_date must be yyyy-mm-dd')
  } else if (tab === 'Playtime') {
    if (!o.tx_id) bad('tx_id required')
    if (!(o.hours >= 0)) bad('hours must be >= 0')
  }
  console.log(`clean(${tab}) passed validation`)
  return o
}
