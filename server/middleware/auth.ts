// Every /api route except login needs the session cookie.
export default defineEventHandler((event) => {
  const p = event.path
  if (!p.startsWith('/api/') || p.startsWith('/api/login')) return
  if (!hasSession(event)) throw createError({ statusCode: 401, statusMessage: 'Not logged in' })
})
