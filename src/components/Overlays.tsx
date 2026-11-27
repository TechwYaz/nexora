import { useEffect } from 'react'
import { AREAS, closeAreaPicker, setArea, useStore } from '../lib/store'
import { refreshAll, useApiDown } from '../lib/api'

// Mounted once in App: toasts, the "Deliver to" area picker, and the API-down banner.
export default function Overlays() {
  const { picker, toasts, area } = useStore((s) => s)
  const down = useApiDown()
  useEffect(() => {
    if (!picker) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAreaPicker()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [picker])
  return (
    <>
      {down && (
        <div role="alert" className="fixed inset-x-0 top-0 z-40 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-[#b42318] px-4 py-3 text-center text-[13px] leading-[normal] text-white">
          <span><strong className="font-semibold">Can’t reach the Nexora server.</strong> Products, your cart and orders can’t load right now.</span>
          <button type="button" onClick={refreshAll} className="rounded-[8px] bg-white px-3 py-1.5 font-semibold text-[#b42318]">Try again</button>
        </div>
      )}
      {picker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#152536]/40 p-4" onClick={closeAreaPicker}>
          <div role="dialog" aria-modal="true" aria-labelledby="area-title" className="w-full max-w-[400px] rounded-[16px] bg-white p-6 shadow-[0px_16px_40px_0px_rgba(21,37,54,0.18)]" onClick={(e) => e.stopPropagation()}>
            <p className="text-[11px] font-semibold uppercase leading-[normal] text-[#e95c25]">Deliver to</p>
            <h2 id="area-title" className="mt-1 text-[20px] font-bold leading-[normal] text-[#152536]">Choose your area in Alexandria</h2>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {AREAS.map((a) => (
                <button key={a} autoFocus={a === area} onClick={() => setArea(a)} className={`h-[42px] rounded-[10px] border text-[13px] font-medium ${a === area ? 'border-[#e95c25] bg-[#fdf0ea] text-[#e95c25]' : 'border-[#e9ecf0] text-[#152536] hover:border-[#152536]'}`}>
                  {a}
                </button>
              ))}
            </div>
            <button onClick={closeAreaPicker} className="mt-4 h-[42px] w-full rounded-[10px] text-[13px] font-semibold text-[#697482] hover:text-[#152536]">Cancel</button>
          </div>
        </div>
      )}
      <div aria-live="polite" className="pointer-events-none fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2">
        {toasts.map((t) => (
          <div key={t.id} className="rounded-[10px] bg-[#152536] px-4 py-3 text-[13px] font-medium leading-[normal] text-white shadow-[0px_8px_24px_0px_rgba(21,37,54,0.25)]">{t.text}</div>
        ))}
      </div>
    </>
  )
}
