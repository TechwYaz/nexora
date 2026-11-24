import type { ComponentType } from 'react'

// Renders the Figma frame built for the current breakpoint.
export default function Responsive({ desktop: D, tablet: T, mobile: M }: { desktop: ComponentType; tablet: ComponentType; mobile: ComponentType }) {
  return (
    <>
      <div className="hidden xl:block"><D /></div>
      <div className="hidden md:block xl:hidden"><T /></div>
      <div className="md:hidden"><M /></div>
    </>
  )
}
