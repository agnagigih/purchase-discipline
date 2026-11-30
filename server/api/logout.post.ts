export default defineEventHandler((event) => {
  deleteCookie(event, 's', { path: '/' })
  return { ok: true }
})
