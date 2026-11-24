import { useState } from 'react'
import { Nav, Footer, ProductGrid, CategoryChips, Pagination, Intro, Toolbar, CompactFilters, footnote, useListing } from './parts'

export default function Mobile() {
  const [cart, setCart] = useState(5)
  const L = useListing('mobile', { stock: true })
  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v="mobile" cart={cart} />
      <main className="flex flex-col gap-[24px] pb-[40px] pt-[24px] px-[20px] items-start w-full">
        <Intro v="mobile" />
        <CategoryChips L={L} />
        <div className="flex flex-col gap-[20px] w-full">
          <Toolbar L={L} />
          <CompactFilters L={L} />
          <ProductGrid L={L} v="mobile" cols="grid-cols-2 gap-[12px]" onAdd={() => setCart(c => c + 1)} />
          <Pagination L={L} />
          <p className="leading-[1.5] text-[#697482] text-[12px]">{footnote}</p>
        </div>
      </main>
      <Footer v="mobile" />
    </div>
  )
}
