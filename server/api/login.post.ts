export default defineEventHandler(async (event) => {
  const { password } = (await readBody(event)) || {}
  if (typeof password !== 'string' || !passwordOk(password)) {
    await new Promise(r => setTimeout(r, 600)) // ponytail: flat delay only; use a long password. Add real rate limiting if it's ever shared
    throw createError({ statusCode: 401, statusMessage: 'Wrong password' })
  }
  startSession(event)
  return { ok: true }
})
