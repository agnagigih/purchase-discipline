import { compute } from '~~/shared/calc'

// One shared copy of the sheet data + everything derived from it.
export function useData() {
  const data = useState<any>('data', () => null)
  const err = useState<string>('err', () => '')
  const busy = useState<boolean>('busy', () => false)
  const c = computed(() => (data.value ? compute(data.value, new Date()) : null))

  const fail = (e: any) => {
    if (e?.statusCode === 401 || e?.response?.status === 401) return navigateTo('/login')
    err.value = e?.data?.statusMessage || e?.statusMessage || e?.message || 'Something went wrong'
  }
  async function load() {
    busy.value = true
    try { data.value = await $fetch('/api/data'); err.value = '' } catch (e) { fail(e) } finally { busy.value = false }
  }
  // POST/PUT/DELETE a row, then refresh. Returns true on success.
  async function save(method: 'POST' | 'PUT' | 'DELETE', url: string, body?: any) {
    busy.value = true
    try { await $fetch(url, { method, body }); await load(); return true } catch (e) { fail(e); return false } finally { busy.value = false }
  }
  const ensure = () => { if (!data.value) load() }
  return { data, c, err, busy, load, save, ensure }
}
