import { EDITABLE, addRow, clean } from '../../../utils/sheets'

export default defineEventHandler(async (event) => {
  const tab = getRouterParam(event, 'tab')!
  if (!(EDITABLE as readonly string[]).includes(tab)) throw createError({ statusCode: 404 })
  return addRow(tab, clean(tab, await readBody(event)))
})
