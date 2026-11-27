import { useEffect, useSyncExternalStore } from 'react'

// Backend base URL: set VITE_API_URL in .env.local (e.g. https://api.nexora.com); defaults to same-origin /api.
const BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '/api').replace(/\/$/, '')

/** Full URL of an API path, for browser redirects such as OAuth sign-in. */
export const apiUrl = (path: string) => `${BASE}/${path}`

// "API down" = server unreachable, a 5xx, or a non-JSON reply (what you get when no backend is running).
// A normal 4xx (e.g. bad promo code, product not found) does not count.
let down = false
const downSubs = new Set<() => void>()
const setDown = (d: boolean) => d !== down && ((down = d), downSubs.forEach((f) => f()))
export const useApiDown = () => useSyncExternalStore((f) => (downSubs.add(f), () => void downSubs.delete(f)), () => down)

/** JSON request. Sends cookies so the backend can use a session for the cart and sign-in. */
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE}/${path}`, {
      method,
      credentials: 'include',
      // FormData (file uploads) goes as multipart; the browser sets its own Content-Type.
      headers: body === undefined || body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    })
  } catch (e) {
    setDown(true)
    throw e
  }
  const json = res.headers.get('content-type')?.includes('json')
  if (res.status >= 500 || (res.status !== 204 && !json)) {
    setDown(true)
    throw new Error(`${method} ${path}: API unavailable (${res.status})`)
  }
  setDown(false)
  if (!res.ok) throw new Error(`${method} ${path} failed: ${res.status}`)
  return (res.status === 204 ? undefined : await res.json()) as T
}

// Shared GET cache: every component reading the same path sees the same response,
// so e.g. all navbars show the same cart count after one update.
type Entry = { data?: unknown; error?: Error; loading: boolean }
const cache = new Map<string, Entry>()
const subs = new Set<() => void>()
const emit = (path: string, e: Entry) => (cache.set(path, e), subs.forEach((f) => f()))
const subscribe = (f: () => void) => (subs.add(f), () => void subs.delete(f))
const IDLE: Entry = { loading: true }

/** Re-fetch `path` for everyone showing it. */
export function refresh(path: string) {
  emit(path, { ...(cache.get(path) ?? IDLE), loading: true })
  return api(path).then(
    (data) => emit(path, { data, loading: false }),
    (error: Error) => emit(path, { error, loading: false }),
  )
}
/** Re-fetch everything on screen (the "Try again" button). */
export const refreshAll = () => [...cache.keys()].forEach((p) => void refresh(p))
/** Replace the cached response (e.g. with what a POST/PATCH returned). */
export const setCached = (path: string, data: unknown) => emit(path, { data, loading: false })

/** GET `path`, cached and shared between components. */
export function useApi<T>(path: string) {
  const entry = useSyncExternalStore(subscribe, () => cache.get(path) ?? IDLE)
  useEffect(() => {
    if (!cache.has(path)) void refresh(path)
  }, [path])
  return entry as { data?: T; error?: Error; loading: boolean }
}
