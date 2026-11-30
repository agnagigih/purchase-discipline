import { EDITABLE, deleteRow } from '../../../utils/sheets'

export default defineEventHandler(async (event) => {
  const tab = getRouterParam(event, 'tab')!
  if (!(EDITABLE as readonly string[]).includes(tab)) throw createError({ statusCode: 404 })
  await deleteRow(tab, getRouterParam(event, 'id')!)
  return { ok: true }
})
