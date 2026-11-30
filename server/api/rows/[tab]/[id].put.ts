import { EDITABLE, updateRow, clean } from '../../../utils/sheets'

export default defineEventHandler(async (event) => {
  try {
    const tab = getRouterParam(event, 'tab')!
    if (!(EDITABLE as readonly string[]).includes(tab)) throw createError({ statusCode: 404 })
    return updateRow(tab, getRouterParam(event, 'id')!, clean(tab, await readBody(event)))
  } catch (e: any) {
    console.error('PUT error:', e)
    if (e.statusCode) throw e
    throw createError({ statusCode: 500, statusMessage: `Update failed: ${e?.message || e}` })
  }
})
