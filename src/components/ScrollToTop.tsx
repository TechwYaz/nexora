import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    // each page renders all 3 breakpoint layouts, so scroll to the visible copy of the anchor
    const el = hash ? [...document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(hash.slice(1))}"]`)].find(e => e.offsetParent) : null
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}
