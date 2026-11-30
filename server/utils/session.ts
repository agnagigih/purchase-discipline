import { createHmac, createHash, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

const DAYS = 30
const sig = (v: string) => createHmac('sha256', process.env.SESSION_SECRET || '').update(v).digest('hex')
const safeEq = (a: string, b: string) => {
  const x = createHash('sha256').update(a).digest(), y = createHash('sha256').update(b).digest()
  return timingSafeEqual(x, y)
}

export const passwordOk = (given: string) => !!process.env.APP_PASSWORD && safeEq(given, process.env.APP_PASSWORD)

export function startSession(event: H3Event) {
  if (!process.env.SESSION_SECRET) throw createError({ statusCode: 500, statusMessage: 'SESSION_SECRET not set' })
  const exp = String(Date.now() + DAYS * 864e5)
  setCookie(event, 's', `${exp}.${sig(exp)}`, {
    httpOnly: true, sameSite: 'lax', secure: !import.meta.dev, path: '/', maxAge: DAYS * 86400,
  })
}

export function hasSession(event: H3Event) {
  const [exp, mac] = (getCookie(event, 's') || '').split('.')
  return !!exp && !!mac && !!process.env.SESSION_SECRET && safeEq(mac, sig(exp)) && Number(exp) > Date.now()
}
