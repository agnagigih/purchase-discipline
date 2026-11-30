import { JWT } from 'google-auth-library'
import { readAll } from '../utils/sheets'

let jwt: JWT | undefined

async function call(path: string, init: Record<string, any> = {}): Promise<any> {
  const { SHEET_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY } = process.env
  if (!SHEET_ID || !GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY) {
    throw createError({ statusCode: 500, statusMessage: 'Missing SHEET_ID / GOOGLE_CLIENT_EMAIL / GOOGLE_PRIVATE_KEY' })
  }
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

const enc = encodeURIComponent
const UNF = 'valueRenderOption=UNFORMATTED_VALUE'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { key, value } = body

  if (!key || typeof key !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Missing key' })
  }

  try {
    // Read Settings tab to find the row with this key
    const res = await call(`/values/Settings?${UNF}`)
    const rows = (res as any)?.values || []
    const [header = [], ...dataRows] = rows

    const keyColIndex = header.findIndex((h: string) => h.toLowerCase() === 'key')
    const valueColIndex = header.findIndex((h: string) => h.toLowerCase() === 'value')

    if (keyColIndex < 0 || valueColIndex < 0) {
      throw createError({ statusCode: 500, statusMessage: 'Settings sheet missing key or value columns' })
    }

    // Find the row with this key
    let rowNum = -1
    for (let i = 0; i < dataRows.length; i++) {
      if (dataRows[i]?.[keyColIndex] === key) {
        rowNum = i + 2 // +2 because rows are 1-indexed and we skipped header
        break
      }
    }

    if (rowNum < 0) {
      throw createError({ statusCode: 404, statusMessage: `Setting "${key}" not found` })
    }

    // Update the value cell
    const col = String.fromCharCode(65 + valueColIndex)
    const range = `/values/${enc(`Settings!${col}${rowNum}`)}?valueInputOption=RAW`
    await call(range, {
      method: 'PUT', body: { values: [[String(value)]] },
    })

    // Return updated data
    const updated = await readAll()
    return { success: true, settings: updated.settings }
  } catch (e: any) {
    console.error('Settings update error:', e)
    if (e.statusCode) throw e
    throw createError({
      statusCode: 500,
      statusMessage: e.message || 'Failed to update settings',
    })
  }
})
