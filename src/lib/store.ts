import { useSyncExternalStore } from 'react'

// Tiny app-wide store: delivery area (persisted), toasts, and the area-picker overlay.
export const AREAS = ['Smouha', 'Sidi Gaber', 'Stanley', 'Gleem', 'Roushdy', 'Sporting', 'Miami', 'Montaza', 'San Stefano', 'Agami'] as const
export type Area = (typeof AREAS)[number]

type State = { area: Area; picker: boolean; toasts: { id: number; text: string }[] }
const read = (): Area => {
  try {
    const a = localStorage.getItem('nexora.area') as Area | null
    return a && (AREAS as readonly string[]).includes(a) ? a : 'Smouha'
  } catch {
    return 'Smouha'
  }
}
let state: State = { area: read(), picker: false, toasts: [] }
const subs = new Set<() => void>()
const set = (p: Partial<State>) => {
  state = { ...state, ...p }
  subs.forEach((f) => f())
}
const subscribe = (f: () => void) => (subs.add(f), () => void subs.delete(f))
export const useStore = <T,>(pick: (s: State) => T) => useSyncExternalStore(subscribe, () => pick(state))

/** "Smouha, Alexandria" — use wherever the design showed the delivery location. */
export const useDeliveryArea = () => useStore((s) => s.area) + ', Alexandria'
export const openAreaPicker = () => set({ picker: true })
export const closeAreaPicker = () => set({ picker: false })
export const setArea = (area: Area) => {
  try {
    localStorage.setItem('nexora.area', area)
  } catch {
    /* private mode: keep in memory only */
  }
  set({ area, picker: false })
  toast(`Delivering to ${area}, Alexandria`)
}

let nextId = 1
/** Short confirmation message, e.g. for actions that would hit a backend. */
export const toast = (text: string) => {
  const id = nextId++
  set({ toasts: [...state.toasts, { id, text }] })
  setTimeout(() => set({ toasts: state.toasts.filter((t) => t.id !== id) }), 2800)
}
