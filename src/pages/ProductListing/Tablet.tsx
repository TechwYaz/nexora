import { useState } from 'react'
import { Nav, Footer, ProductGrid, CategoryChips, Pagination, Intro, Toolbar, CompactFilters, footnote, useListing } from './parts'

export default function Tablet() {
  const [cart, setCart] = useState(5)
  const L = useListing('tablet', { stock: true })
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="tablet" cart={cart} />
      <main className="flex flex-col gap-[32px] pb-[64px] pt-[32px] px-[32px] items-start w-full">
        <Intro v="tablet" />
        <CategoryChips L={L} />
        <div className="flex flex-col gap-[20px] w-full">
          <Toolbar L={L} />
          <CompactFilters L={L} />
          <ProductGrid L={L} v="tablet" cols="grid-cols-2 gap-[20px]" onAdd={() => setCart(c => c + 1)} />
          <Pagination L={L} />
          <p className="leading-[1.5] text-[#697482] text-[12px]">{footnote}</p>
        </div>
      </main>
      <Footer v="tablet" />
    </div>
  )
}
