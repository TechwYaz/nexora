import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { egp } from '../../lib/money'
import { useDeliveryArea, openAreaPicker, toast } from '../../lib/store'

const A = '/assets/product-listing'

type Base = { img: string; badge: string; name: string; desc: string; rating: number; reviews: string; price: number; was?: number; cat: number; brand: string }
const bases: Base[] = [
  { img: `${A}/dbce1.png`, badge: '−20%', name: 'Soundcore Space Q45', desc: 'Wireless noise-canceling headphones', rating: 4.8, reviews: '1.2k', price: 5000, was: 6250, cat: 1, brand: 'Soundcore' },
  { img: `${A}/12270.png`, badge: '−20%', name: 'Soundcore Liberty 4 NC', desc: 'Adaptive ANC · 50-hour battery', rating: 4.7, reviews: '862', price: 4000, was: 5000, cat: 1, brand: 'Soundcore' },
  { img: `${A}/3eee5.png`, badge: 'BEST SELLER', name: 'JBL Flip 6 speaker', desc: 'Waterproof · Portable Bluetooth', rating: 4.8, reviews: '2.1k', price: 4498, was: 5622, cat: 1, brand: 'JBL' },
  { img: `${A}/f0824.png`, badge: 'NEW ARRIVAL', name: 'Amazfit Active 2', desc: 'GPS smartwatch · 10-day battery', rating: 4.6, reviews: '384', price: 5000, cat: 2, brand: 'Amazfit' },
  { img: `${A}/11ca8.png`, badge: '−20%', name: 'Anker Nano 65W charger', desc: 'USB-C fast charging · 3 ports', rating: 4.8, reviews: '940', price: 2000, was: 2500, cat: 3, brand: 'Anker' },
  { img: `${A}/50561.png`, badge: 'TOP RATED', name: 'Logitech Pebble Keys 2', desc: 'Slim wireless keyboard · Oat', rating: 4.7, reviews: '512', price: 2000, cat: 4, brand: 'Logitech' },
]
export type Product = Base & { id: number; b: number; inStock: boolean; free: boolean }

// shortcut: no backend, so the 128-item catalog (plus 12 items under 4★) is generated from the 6 designed products.
const catBases = [[], [0, 1, 2], [3], [4], [5]]
const catTotals = [0, 42, 18, 36, 32]
const editions = ['Black', 'White', 'Navy', 'Sand', 'Bundle', 'Pro']
const perCat = catBases.map((bs, c) => Array.from({ length: Math.max(0, catTotals[c] - bs.length) + (c ? 3 : 0) }, (_, j) => {
  const k = c * 50 + j, b = bs[j % bs.length], base = bases[b]
  const price = Math.round(base.price * (0.5 + ((k * 53) % 100) / 100) / 50) * 50
  const low = j >= catTotals[c] - bs.length // the 3 extra per category are rated below 4★
  const was = k % 3 === 0 ? Math.round(price * 1.25) : undefined
  return { ...base, b, name: `${base.name} · ${editions[j % editions.length]}`, price, was, badge: was ? '−20%' : ['NEW ARRIVAL', 'TOP RATED', 'BEST SELLER'][k % 3], rating: low ? 3.5 + (j % 5) / 10 : 4 + ((k * 7) % 10) / 10, reviews: String(40 + ((k * 37) % 900)), inStock: !low || j % 2 === 0, free: k % 3 !== 1 } // only sub-4★ items go out of stock, so both default filter sets show 128
}))
const rest: Omit<Product, 'id'>[] = []
for (let i = 0; perCat.some(l => i < l.length); i++) perCat.forEach(l => l[i] && rest.push(l[i]))
const catalog: Product[] = [...bases.map((p, b) => ({ ...p, b, inStock: true, free: true })), ...rest].map((p, id) => ({ ...p, id }))

// Tablet/mobile frames use their own photos and two different list prices.
const photos = {
  tablet: ['7baa1272462a95e3a883ed871986e5286865cb4e', 'bf0dde323edb2afc5cede39ed524a914d1c2a883', 'f1514bfae5e7426de4266455887cbe38b1734159', 'a03a72bfda890e9788ee8eba345bf81408a0f21b', 'dc5efcee602e09e4e3e71b65943794cc1149a75f', 'd0030738594141ecaf65dfca47fb840c73003dd9'],
  mobile: ['7baa1272462a95e3a883ed871986e5286865cb4e', 'b7a2c884c0db400ad20de21756c1f0ab77379045', 'ed86296491689f20890a8bd3b1ff73a4215899c2', 'cefc17fdf0cf18c3de9dd1ef11697416663edfdc', '3f1be8fae7c4cdace109cc3da58ec8c605e75c16', '7a6baeec3743bd0b9a2482f7b215b77b07a1f2c4'],
}
const catalogFor = (v: 'tablet' | 'mobile'): Product[] => catalog.map(p => ({ ...p, img: `/img/${photos[v][p.b]}.webp`, ...(p.id === 0 && { badge: '−33%', was: 7500 }), ...(p.id === 2 && { was: 6498 }) }))
const catalogs = { desktop: catalog, tablet: catalogFor('tablet'), mobile: catalogFor('mobile') }

export const categories = ['All electronics', 'Headphones & audio', 'Smartwatches', 'Accessories', 'Computing']
export const brands = ['Soundcore', 'Anker', 'JBL', 'Logitech', 'Amazfit']
export const PRICE_MAX = 10000
const sorts: [string, (a: Product, b: Product) => number][] = [
  ['Recommended', (a, b) => a.id - b.id],
  ['Price low–high', (a, b) => a.price - b.price || a.id - b.id],
  ['Price high–low', (a, b) => b.price - a.price || a.id - b.id],
  ['Rating', (a, b) => b.rating - a.rating || a.id - b.id],
]
const PER_PAGE = 6

/** All listing state (filters, sort, page) shared by the sidebar/chips/toolbar/grid/pagination of one layout. */
export function useListing(v: Variant, defaults: { stock: boolean }) {
  const [cats, setCats] = useState([0])
  const [brandSel, setBrandSel] = useState<string[]>([])
  const [rating, setRating] = useState(true)
  const [stock, setStock] = useState(defaults.stock)
  const [free, setFree] = useState(false)
  const [min, setMin] = useState(0)
  const [max, setMax] = useState(PRICE_MAX)
  const [sort, setSort] = useState(0)
  const [page, setPage] = useState(1)
  // every filter/sort change jumps back to page 1
  const on = <T,>(f: (x: T) => void) => (x: T) => { f(x); setPage(1) }
  const list = catalogs[v]
    .filter(p => (cats.includes(0) || cats.includes(p.cat)) && (!brandSel.length || brandSel.includes(p.brand)) && (!rating || p.rating >= 4) && (!stock || p.inStock) && (!free || p.free) && p.price >= min && p.price <= max)
    .sort(sorts[sort][1])
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const cur = Math.min(page, pages)
  return {
    cats, brandSel, rating, stock, free, min, max, sort, sortLabel: sorts[sort][0], page: cur, pages, total: list.length,
    items: list.slice((cur - 1) * PER_PAGE, cur * PER_PAGE),
    setPage,
    setCats: on(setCats), setBrands: on(setBrandSel), setRating: on(setRating), setStock: on(setStock), setFree: on(setFree), setMin: on(setMin), setMax: on(setMax),
    toggleCat: on((i: number) => setCats(c => {
      if (i === 0) return [0]
      const n = c.includes(i) ? c.filter(x => x !== i && x !== 0) : [...c.filter(x => x !== 0), i]
      return n.length ? n : [0]
    })),
    nextSort: () => { setSort(s => (s + 1) % sorts.length); setPage(1) },
    reset: () => { setCats([0]); setBrandSel([]); setRating(true); setStock(defaults.stock); setFree(false); setMin(0); setMax(PRICE_MAX); setSort(0); setPage(1) },
  }
}
export type Listing = ReturnType<typeof useListing>

type Variant = 'desktop' | 'tablet' | 'mobile'

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start overflow-clip px-[12px] py-[8px] rounded-[8px] shrink-0 border border-solid text-[12px] leading-[normal] whitespace-nowrap ${active ? 'bg-[#fff0e7] border-[#e95c25] text-[#e95c25] font-semibold' : 'bg-white border-[#e9ecf0] text-[#152536] font-normal'}`}
    >
      {children}
    </button>
  )
}

export function Nav({ v, cart }: { v: Variant; cart: number }) {
  const area = useDeliveryArea()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const px = v === 'desktop' ? 'px-[64px] max-w-[1440px] mx-auto' : v === 'tablet' ? 'px-[32px]' : 'px-[20px]'
  const brand = (
    <Link to="/" className="flex gap-[7px] items-center shrink-0">
      <span className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[30px] font-extrabold text-[23px] text-white leading-[normal]">n</span>
      <span className="font-extrabold text-[#152536] text-[23px] leading-[normal]">NEXORA</span>
    </Link>
  )
  const location = (
    <button type="button" onClick={openAreaPicker} className="flex gap-[7px] items-center shrink-0 text-left h-[31px]">
      <img alt="" className="h-[17px] w-[14px]" src={`${A}/83bac.svg`} />
      <span className="font-semibold text-[#152536] whitespace-nowrap">
        <span className="block font-normal leading-[1.35] text-[#697482] text-[10px]">Deliver to</span>
        <span className="block leading-[1.35] text-[12px]">{area}⌄</span>
      </span>
    </button>
  )
  const search = (
    <form onSubmit={e => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q')?.toString().trim(); navigate('/products'); if (q) toast(`Showing results for "${q}"`) }} className={`bg-[#f5f6f8] flex gap-[10px] h-[46px] items-center px-[14px] rounded-[10px] ${v === 'desktop' ? 'flex-1 min-w-px' : 'w-full'}`}>
      <img alt="" className="size-[16px] pr-[1.78px] pb-[1.78px]" src={`${A}/ccfbb.svg`} />
      <input name="q" placeholder="Search products, groceries & restaurants" className="flex-1 min-w-px bg-transparent outline-none text-[12px] text-[#152536] placeholder:text-[#697482] leading-[normal]" />
      <button type="submit" className="bg-[#e95c25] flex items-center justify-center rounded-[7px] size-[30px] shrink-0 text-[20px] text-white leading-[normal]">→</button>
    </form>
  )
  const actions = (
    <p className="font-medium text-[#152536] text-[12px] leading-[normal] whitespace-pre shrink-0">
      <Link to="/signin">Account</Link>{'     '}<Link to="/account/settings">Orders</Link>{'     '}<Link to="/cart">Cart · {cart}</Link>
    </p>
  )
  const cats: [string, string][] = [['Fashion', '/products?c=fashion'], ['Home', '/'], ['Groceries', '/grocery'], ['Fresh Food', '/grocery?cat=Fruit+%26+veg'], ['Restaurants', '/food'], ['Personal Care', '/#personal-care']]
  const sep = v === 'mobile' ? '    ' : '       '
  return (
    <header className="bg-white w-full">
      <div className={`bg-[#152536] flex h-[30px] items-center justify-center overflow-clip ${v === 'mobile' ? 'text-[9px]' : 'text-[11px]'} text-white leading-[normal]`}>
        20% OFF sitewide · Free delivery on your first EGP 1,750+ order
      </div>
      {v === 'desktop' ? (
        <div className={`${px} pt-[22px] pb-[16px]`}>
          <div className="flex gap-[30px] items-center w-full">{brand}<div className="pt-[0.5px]">{location}</div>{search}{actions}</div>
        </div>
      ) : (
        <div className={`${px} ${v === 'tablet' ? 'pt-[22px]' : 'pt-[18px]'} pb-[16px] flex flex-col gap-[18px]`}>
          <div className="flex items-center justify-between w-full">{brand}{location}{v === 'tablet' && actions}</div>
          {search}
          {v === 'mobile' && (
            <div className="flex items-center justify-between h-[20px]">
              {actions}
              <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(m => !m)} className="size-[20px] flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#152536" strokeWidth="1.7" strokeLinecap="round"><path d="M3.334 4.166h13.332M3.334 10h13.332M3.334 15.834h13.332" /></svg>
              </button>
            </div>
          )}
          {v === 'mobile' && menu && (
            <div className="flex flex-col gap-[10px] text-[13px] font-medium text-[#152536] leading-[normal]">
              {([['Groceries', '/grocery'], ['Restaurants', '/food'], ['Account settings', '/account/settings'], ['Sign in', '/signin']] as const).map(([l, to]) => <Link key={to} to={to}>{l}</Link>)}
            </div>
          )}
        </div>
      )}
      <nav className="border-[#e9ecf0] border-y"><div className={`${px} ${v === 'mobile' ? 'py-[11px] text-[11px]' : 'py-[13px] text-[13px]'} font-medium text-[#152536] leading-[2] whitespace-pre-wrap`}>
        <Link to="/products" className="text-[#e95c25]">Electronics</Link>{sep}
        {cats.map(([c, to]) => <span key={c}><Link to={to}>{c}</Link>{sep}</span>)}
        {v === 'desktop' && <><Link to="/products" className="text-[#e95c25]">✦ Weekend offers</Link>{sep}</>}
      </div></nav>
    </header>
  )
}

const Soon = ({ l }: { l: string }) => <button type="button" onClick={() => toast(`${l} is coming soon`)} className="cursor-pointer">{l}</button>

export function Footer({ v }: { v: Variant }) {
  const px = v === 'desktop' ? 'px-[64px]' : v === 'tablet' ? 'px-[32px]' : 'px-[20px]'
  return (
    <footer className="bg-[#102333] w-full">
      <div className={`flex flex-col gap-[16px] items-start ${px} py-[28px] ${v === 'desktop' ? 'max-w-[1440px] mx-auto' : ''}`}>
        <Link to="/" className="font-extrabold text-[24px] text-white leading-[normal]">NEXORA.</Link>
        <p className="leading-[1.6] text-[#acb6c0] text-[12px]">Everything you need. More of what you love. One place for your everyday.</p>
        <p className="leading-[1.8] text-[12px] text-white whitespace-pre-wrap"><Soon l="Help center" />{'   ·   '}<Soon l="Delivery & returns" />{'   ·   '}<Soon l="Contact us" /></p>
        <div className="bg-[rgba(255,255,255,0.13)] h-px w-full" />
        <p className="leading-[1.8] text-[#acb6c0] text-[10px] whitespace-pre-wrap">{'© 2026 Nexora. All rights reserved.    '}<Soon l="Privacy policy" />{'    '}<Soon l="Terms of service" />{`${v === 'mobile' ? '\n' : '      '}VISA   Mastercard   Apple Pay`}</p>
      </div>
    </footer>
  )
}

export function ProductCard({ p, v, onAdd }: { p: Product; v: Variant; onAdd: () => void }) {
  const m = v === 'mobile'
  return (
    <div className="bg-white flex flex-col overflow-clip relative rounded-[16px] shadow-[0px_4px_16px_0px_rgba(21,37,54,0.03)]">
      {/* inside stroke like Figma: border must not add to card height */}
      <span className="pointer-events-none absolute inset-0 z-10 rounded-[16px] border border-[#e9ecf0]" />
      <Link to="/product" className={`block ${m ? 'h-[152px]' : 'h-[210px]'} w-full`}>
        <img alt={p.name} className="size-full object-cover" src={p.img} />
      </Link>
      <span className="absolute bg-[#fff0e7] left-[9px] top-[9px] px-[7px] py-[5px] rounded-[5px] font-bold text-[#e95c25] text-[8px] leading-[normal] whitespace-nowrap">{p.badge}</span>
      <div className={`flex flex-col gap-[12px] ${m ? 'p-[12px]' : 'p-[16px]'} w-full`}>
        <div className={`font-semibold text-[#152536] ${m ? 'min-h-[100px]' : 'min-h-[88px]'}`}>
          <Link to="/product" className={`block leading-[1.5] ${m ? 'text-[12px]' : 'text-[14px]'}`}>{p.name}</Link>
          <p className="font-normal leading-[1.5] text-[#697482] text-[11px]">{p.desc}</p>
          <p className="font-normal leading-[1.5] text-[#e95c25] text-[11px]">★ {p.rating.toFixed(1)} ({p.reviews})</p>
        </div>
        <div className="flex items-center justify-between w-full">
          <div className="font-bold text-[#152536] whitespace-nowrap leading-[normal] h-[32px] flex flex-col justify-center">
            <p className={m ? 'text-[16px]' : 'text-[18px]'}>{egp(p.price)}</p>
            {p.was && <p className={`font-normal line-through text-[#697482] text-[10px]`}>{egp(p.was)}</p>}
          </div>
          <button type="button" aria-label={`Add ${p.name} to cart`} onClick={() => { onAdd(); toast('Added to cart') }} className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[32px] shrink-0 text-[23px] text-white leading-[normal]">+</button>
        </div>
      </div>
    </div>
  )
}

export function CategoryChips({ L }: { L: Listing }) {
  return (
    <div className="flex flex-wrap gap-[8px] items-start w-full">
      {categories.map((c, i) => <Chip key={c} active={L.cats.length === 1 && L.cats[0] === i} onClick={() => L.setCats([i])}>{c}</Chip>)}
    </div>
  )
}

export function Pagination({ L }: { L: Listing }) {
  const { page, pages, setPage } = L
  const go = (n: number) => { setPage(n); window.scrollTo({ top: 0 }) }
  const nums = [...new Set([1, 2, 3, page - 1, page, page + 1, pages])].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b)
  return (
    <div className="flex flex-wrap gap-[8px] items-start justify-center pt-[12px] w-full">
      <Chip onClick={() => go(Math.max(1, page - 1))}>←</Chip>
      {nums.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - nums[i - 1] > 1 && <Chip onClick={() => go(Math.ceil((n + nums[i - 1]) / 2))}>…</Chip>}
          <Chip active={page === n} onClick={() => go(n)}>{n}</Chip>
        </span>
      ))}
      <Chip onClick={() => go(Math.min(pages, page + 1))}>→</Chip>
    </div>
  )
}

export function Intro({ v }: { v: Variant }) {
  return (
    <div className="flex flex-col gap-[12px] items-start w-full">
      <p className="leading-[1.5] text-[#697482] text-[12px]"><Link to="/">Home</Link> / Electronics</p>
      <h1 className={`font-bold leading-[1.2] text-[#152536] ${v === 'mobile' ? 'text-[28px]' : 'text-[36px]'}`}>Electronics for your everyday</h1>
      <p className="leading-[1.5] text-[#697482] text-[14px]">Smart essentials. Great brands. Better prices.</p>
    </div>
  )
}

export function Toolbar({ L }: { L: Listing }) {
  return (
    <div className="flex items-center justify-between w-full">
      <p className="flex-1 min-w-px leading-[1.5] text-[#697482] text-[13px]">Showing {L.items.length} of {L.total} products</p>
      <Chip onClick={L.nextSort}>Sort: {L.sortLabel} ⌄</Chip>
    </div>
  )
}

export function ProductGrid({ L, v, cols, onAdd }: { L: Listing; v: Variant; cols: string; onAdd: () => void }) {
  if (!L.items.length) return (
    <div className="w-full py-[48px] flex flex-col items-center gap-[12px] text-[13px] text-[#697482]">
      No products match these filters.
      <Chip active onClick={L.reset}>Reset all</Chip>
    </div>
  )
  return <div className={`grid ${cols} w-full`}>{L.items.map(p => <ProductCard key={p.id} p={p} v={v} onAdd={onAdd} />)}</div>
}

const PRICE_STEPS = [PRICE_MAX, 7500, 5000, 2500]

// Tablet/mobile replace the sidebar with compact filter chips.
export function CompactFilters({ L }: { L: Listing }) {
  const narrowed = L.min > 0 || L.max < PRICE_MAX
  const count = [!L.cats.includes(0), L.brandSel.length > 0, L.rating, L.stock, L.free, narrowed].filter(Boolean).length
  const brand = L.brandSel.length === 1 ? L.brandSel[0] : null
  const nextBrand = () => L.setBrands(brand === brands[brands.length - 1] ? [] : [brands[brand ? brands.indexOf(brand) + 1 : 0]])
  const summary = [L.cats.includes(0) ? 'All electronics' : L.cats.map(c => categories[c]).join(', '), L.stock && 'In stock', L.rating && '4 stars & up', L.free && 'Free delivery', narrowed && `${egp(L.min)} – ${egp(L.max)}`, brand].filter(Boolean).join(' · ')
  return (
    <div className="flex flex-col gap-[10px] w-full">
      <div className="flex flex-wrap gap-[8px]">
        <Chip active={count > 0} onClick={() => { L.reset(); toast('Filters reset') }}>☷ Filters · {count}</Chip>
        <Chip active={narrowed} onClick={() => L.setMax(PRICE_STEPS[(PRICE_STEPS.indexOf(L.max) + 1) % PRICE_STEPS.length] ?? PRICE_MAX)}>Price: {egp(L.min)} – {egp(L.max)} ⌄</Chip>
        <Chip onClick={() => L.setRating(!L.rating)}>{L.rating ? '★ 4 & up' : '★ Any rating'} ⌄</Chip>
        <Chip active={!!brand} onClick={nextBrand}>{brand ?? 'Brand'} ⌄</Chip>
      </div>
      <p className="leading-[1.5] text-[#697482] text-[11px]">{summary}</p>
    </div>
  )
}

export const footnote = 'Thoughtfully chosen tech. Every purchase includes secure payment and easy returns.'

export function ComingSoon({ v }: { v: Variant }) {
  const px = v === 'desktop' ? 'px-[64px] max-w-[1440px] mx-auto' : v === 'tablet' ? 'px-[32px]' : 'px-[20px]'
  return (
    <div className="bg-white flex flex-col w-full min-h-screen">
      <Nav v={v} cart={5} />
      <main className={`flex-1 flex flex-col gap-[12px] items-start w-full py-[64px] ${px}`}>
        <p className="leading-[1.5] text-[#697482] text-[12px]"><Link to="/">Home</Link> / Fashion</p>
        <h1 className={`font-bold leading-[1.2] text-[#152536] ${v === 'mobile' ? 'text-[28px]' : 'text-[36px]'}`}>Fashion is coming soon</h1>
        <p className="leading-[1.5] text-[#697482] text-[14px]">No products yet. We're curating the collection — check back soon.</p>
        <Link to="/products" className="mt-[8px] bg-[#e95c25] rounded-[10px] h-[44px] px-[16px] flex items-center font-semibold text-[14px] text-white">Shop all products</Link>
      </main>
      <Footer v={v} />
    </div>
  )
}
