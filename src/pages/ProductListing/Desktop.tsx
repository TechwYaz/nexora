import { useState } from 'react'
import { Nav, Footer, ProductGrid, CategoryChips, Pagination, Intro, Toolbar, Chip, footnote, useListing, categories, brands, PRICE_MAX, type Listing } from './parts'
import { egp } from '../../lib/money'

const Divider = () => <div className="bg-[#e9ecf0] h-px w-full" />
const H = ({ children }: { children: React.ReactNode }) => <p className="font-bold leading-[1.2] text-[#152536] text-[15px]">{children}</p>

const counts = [128, 42, 18, 36, 32]
const Box = ({ on, onClick, children, className = 'block leading-[32px] text-left' }: { on: boolean; onClick: () => void; children: React.ReactNode; className?: string }) => (
  <button type="button" role="checkbox" aria-checked={on} onClick={onClick} className={className}>{on ? '☑' : '□'} {children}</button>
)
// Thumbs are opacity-0 range inputs over the designed knob images, so dragging/keyboard work.
const thumb = 'absolute inset-x-0 top-0 h-[20px] w-full appearance-none bg-transparent opacity-0 pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-[14px] [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-[14px] [&::-moz-range-thumb]:cursor-pointer'
const STEP = 2500

function Sidebar({ L }: { L: Listing }) {
  const pct = (n: number) => `calc(${(n / PRICE_MAX) * 100}% - ${(n / PRICE_MAX) * 14}px)`
  return (
    <aside className="flex flex-col gap-[18px] items-start shrink-0 w-[216px]">
      <div className="flex items-start justify-between w-full">
        <p className="flex-1 font-bold leading-[1.2] text-[#152536] text-[20px]">Filters</p>
        <button type="button" onClick={L.reset} className="text-[#e95c25] text-[12px] leading-[normal]">Reset all</button>
      </div>
      <Divider />
      <H>Category</H>
      <div className="text-[#152536] text-[12px] w-full">
        {categories.map((c, i) => <Box key={c} on={L.cats.includes(i)} onClick={() => L.toggleCat(i)}>{c} ({counts[i]})</Box>)}
      </div>
      <Divider />
      <H>Price range</H>
      <div className="flex flex-col h-[20px] justify-center relative w-full">
        <div className="bg-[#e9ecf0] h-[4px] rounded-[2px] w-full" />
        <div className="absolute bg-[#e95c25] h-[4px] rounded-[2px] top-[8px]" style={{ left: `${(L.min / PRICE_MAX) * 100}%`, right: `${100 - (L.max / PRICE_MAX) * 100}%` }} />
        <img alt="" className="absolute size-[14px] top-[3px] pointer-events-none" style={{ left: pct(L.min) }} src="/assets/product-listing/725fd.svg" />
        <img alt="" className="absolute size-[14px] top-[3px] pointer-events-none" style={{ left: pct(L.max) }} src="/assets/product-listing/725fd.svg" />
        <input type="range" aria-label="Minimum price" min={0} max={PRICE_MAX} step={250} value={L.min} onChange={e => L.setMin(Math.min(+e.target.value, L.max))} className={thumb} />
        <input type="range" aria-label="Maximum price" min={0} max={PRICE_MAX} step={250} value={L.max} onChange={e => L.setMax(Math.max(+e.target.value, L.min))} className={thumb} />
      </div>
      <div className="flex gap-[8px] items-start">
        <Chip onClick={() => L.setMin(L.min + STEP >= L.max ? 0 : L.min + STEP)}>{egp(L.min)}</Chip>
        <Chip onClick={() => L.setMax(L.max - STEP <= L.min ? PRICE_MAX : L.max - STEP)}>{egp(L.max)}</Chip>
      </div>
      <Divider />
      <H>Customer rating</H>
      <Box on={L.rating} onClick={() => L.setRating(!L.rating)} className="leading-[1.5] text-[#e95c25] text-[13px] text-left">★★★★☆ &amp; up</Box>
      <Divider />
      <H>Brand</H>
      <div className="text-[#152536] text-[12px] w-full">
        {brands.map(b => <Box key={b} on={L.brandSel.includes(b)} onClick={() => L.setBrands(L.brandSel.includes(b) ? L.brandSel.filter(x => x !== b) : [...L.brandSel, b])}>{b}</Box>)}
      </div>
      <Divider />
      <p className="leading-[1.5] text-[#152536] text-[12px]">
        <Box on={L.stock} onClick={() => L.setStock(!L.stock)} className="">In stock only</Box> · <Box on={L.free} onClick={() => L.setFree(!L.free)} className="">Free delivery</Box>
      </p>
    </aside>
  )
}

export default function Desktop() {
  const [cart, setCart] = useState(5)
  const L = useListing('desktop', { stock: false })
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="desktop" cart={cart} />
      <main className="flex flex-col gap-[32px] items-start pb-[64px] pt-[32px] px-[64px] max-w-[1440px] mx-auto w-full">
        <Intro v="desktop" />
        <CategoryChips L={L} />
        <div className="flex gap-[32px] items-start w-full">
          <Sidebar L={L} />
          <div className="flex flex-1 flex-col gap-[20px] min-w-px">
            <Toolbar L={L} />
            <ProductGrid L={L} v="desktop" cols="grid-cols-3 gap-[20px]" onAdd={() => setCart(c => c + 1)} />
            <Pagination L={L} />
            <p className="leading-[1.5] text-[#697482] text-[12px]">{footnote}</p>
          </div>
        </div>
      </main>
      <Footer v="desktop" />
    </div>
  )
}
