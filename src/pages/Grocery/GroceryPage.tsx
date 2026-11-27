// Built from Figma frames 10:15172 (desktop) / 10:15347 (tablet) / 10:15522 (mobile).
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { egp } from '../../lib/money'
import { useDeliveryArea, openAreaPicker, toast } from '../../lib/store'
import { useApi } from '../../lib/api'
import { lineFor, setProductQty, useCart, useCartCount } from '../../lib/cart'

export type Variant = 'desktop' | 'tablet' | 'mobile'
const A = '/assets/grocery'
type P = { id: number; img: string; cat: string; badge: string; name: string; desc: string; rating: string; price: number; was?: number }
/** Response of GET /grocery */
type GroceryData = { categories: { name: string; img: string }[]; products: P[] }
const filters: [string, (p: P) => boolean][] = [
  ['All fresh', () => true],
  ['Organic', p => p.badge === 'ORGANIC'],
  ['Local favorites', p => p.badge === 'LOCAL PICK' || p.badge === 'FARM FRESH'],
  ['On offer', p => p.was !== undefined],
  ['Price ⌄', () => true], // shows everything, cheapest first
]
const stars = (p: P) => parseFloat(p.rating.slice(2))
const sorts: [string, ((a: P, b: P) => number) | null][] = [
  ['Popular', null], // design order
  ['Price: low to high', (a, b) => a.price - b.price],
  ['Price: high to low', (a, b) => b.price - a.price],
  ['Top rated', (a, b) => stars(b) - stars(a)],
]
const slots = ['Today, 5–6 PM', 'Today, 7–8 PM', 'Tomorrow, 9–10 AM']

const pad = (v: Variant) => (v === 'desktop' ? 'px-[64px]' : v === 'tablet' ? 'px-[32px]' : 'px-[20px]')

function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-start px-[12px] py-[8px] rounded-[8px] shrink-0 border text-[12px] leading-[normal] whitespace-nowrap ${active ? 'bg-[#fff0e7] border-[#e95c25] text-[#e95c25] font-semibold' : 'bg-white border-[#e9ecf0] text-[#152536]'}`}
    >
      {children}
    </button>
  )
}

function Nav({ v, cart }: { v: Variant; cart: number }) {
  const brand = (
    <Link to="/" className="flex gap-[7px] items-center shrink-0">
      <span className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[30px] font-extrabold text-[23px] text-white leading-[normal]">n</span>
      <span className="font-extrabold text-[#152536] text-[23px] leading-[normal]">NEXORA</span>
    </Link>
  )
  const area = useDeliveryArea()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const location = (
    <button type="button" onClick={openAreaPicker} className="flex gap-[7px] items-center shrink-0 text-left">
      <img alt="" width={14} height={17} className="h-[17px] w-[14px]" src={`${A}/map-pin.svg`} />
      <span className="font-semibold text-[#152536] text-[12px] leading-[16.2px] whitespace-nowrap">
        <span className="block font-normal text-[#697482] text-[10px]">Deliver to</span>
        <span className="block">{area}⌄</span>
      </span>
    </button>
  )
  const search = (
    // No backend: search goes to the product listing.
    <form onSubmit={e => {
      e.preventDefault()
      const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
      if (q) { toast(`Showing results for "${q}"`); navigate('/products') }
    }} className={`bg-[#f5f6f8] flex gap-[10px] h-[46px] items-center px-[14px] rounded-[10px] ${v === 'desktop' ? 'flex-1 min-w-0' : 'w-full'}`}>
      <span className="size-[16px] shrink-0"><img alt="" width={14} height={14} className="size-[14.22px]" src={`${A}/search.svg`} /></span>
      <input name="q" aria-label="Search" placeholder="Search products, groceries & restaurants" className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-[#152536] placeholder:text-[#697482] leading-[normal]" />
      <button type="submit" aria-label="Search" className="bg-[#e95c25] flex items-center justify-center rounded-[7px] size-[30px] shrink-0 text-[20px] text-white leading-[normal]">→</button>
    </form>
  )
  const actions = (
    <p className="font-medium text-[#152536] text-[12px] leading-[normal] whitespace-pre shrink-0">
      <Link to="/signin">Account</Link>{'     '}<Link to="/account/settings">Orders</Link>{'     '}<Link to="/cart">Cart · {cart}</Link>
    </p>
  )
  const cats: [string, string][] = [['Electronics', '/products'], ['Fashion', '/products?c=fashion'], ['Home', '/'], ['Groceries', '/grocery'], ['Fresh Food', '/grocery?cat=Fruit+%26+veg'], ['Restaurants', '/food'], ['Personal Care', '/#personal-care']]
  const sep = v === 'mobile' ? '    ' : '       '
  return (
    <header className="bg-white w-full">
      <div className={`bg-[#152536] flex h-[30px] items-center justify-center overflow-clip ${v === 'mobile' ? 'text-[9px]' : 'text-[11px]'} text-white leading-[normal] whitespace-nowrap`}>
        20% OFF sitewide · Free delivery on your first EGP 1,750+ order
      </div>
      {v === 'desktop' ? (
        <div className={`${pad(v)} pt-[22px] pb-[16px] max-w-[1440px] mx-auto`}>
          <div className="flex gap-[30px] items-center w-full">{brand}{location}{search}{actions}</div>
        </div>
      ) : (
        <div className={`${pad(v)} ${v === 'tablet' ? 'pt-[22px]' : 'pt-[18px]'} pb-[16px] flex flex-col gap-[18px]`}>
          <div className="flex items-center justify-between w-full">{brand}{location}{v === 'tablet' && actions}</div>
          {search}
          {v === 'mobile' && (
            <div className="flex items-center justify-between h-[20px]">
              {actions}
              <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(o => !o)} className="size-[20px] shrink-0">
                <img alt="" width={20} height={20} src={`${A}/menu.svg`} />
              </button>
            </div>
          )}
          {menu && (
            <div className="flex flex-col gap-[10px] text-[13px] font-medium text-[#152536]">
              {cats.map(([c, to]) => <Link key={c} to={to} onClick={() => setMenu(false)}>{c}</Link>)}
            </div>
          )}
        </div>
      )}
      <div className="border-[#e9ecf0] border-y">
        <nav className={`${pad(v)} ${v === 'mobile' ? 'py-[11px] text-[11px] leading-[22px]' : 'py-[13px] text-[13px] leading-[26px]'} max-w-[1440px] mx-auto font-medium text-[#152536] whitespace-pre-wrap`}>
          {cats.map(([c, to]) => <span key={c}><Link to={to} className={c === 'Groceries' ? 'text-[#e95c25]' : ''}>{c}</Link>{sep}</span>)}
          {v === 'desktop' && <><Link to="/products" className="text-[#e95c25]">✦ Weekend offers</Link>{sep}</>}
        </nav>
      </div>
    </header>
  )
}

const soon = (label: string) => <button type="button" onClick={() => toast(`${label} is coming soon`)}>{label}</button>

function Footer({ v }: { v: Variant }) {
  return (
    <footer className="bg-[#102333] w-full">
      <div className={`flex flex-col gap-[16px] items-start ${pad(v)} py-[28px] max-w-[1440px] mx-auto`}>
        <Link to="/" className="font-extrabold text-[24px] text-white leading-[normal]">NEXORA.</Link>
        <p className="leading-[19.2px] text-[#acb6c0] text-[12px]">Everything you need. More of what you love. One place for your everyday.</p>
        <p className="leading-[21.6px] text-[12px] text-white whitespace-pre-wrap">{soon('Help center')}{'   ·   '}{soon('Delivery & returns')}{'   ·   '}{soon('Contact us')}</p>
        <div className="bg-white/[0.125] h-px w-full" />
        <p className="leading-[18px] text-[#acb6c0] text-[10px] whitespace-pre-wrap">{'© 2026 Nexora. All rights reserved.    '}{soon('Privacy policy')}{'    '}{soon('Terms of service')}{`${v === 'mobile' ? '\n' : '      '}VISA   Mastercard   Apple Pay`}</p>
      </div>
    </footer>
  )
}

function ProductCard({ p, v, qty, setQty }: { p: P; v: Variant; qty: number; setQty: (n: number) => void }) {
  const m = v === 'mobile'
  return (
    <div className="bg-white border border-[#e9ecf0] flex flex-col overflow-clip relative rounded-[16px] shadow-[0px_4px_16px_0px_rgba(21,37,54,0.027)]">
      <Link to={`/product/${p.id}`} className={`block shrink-0 -mt-px ${m ? 'h-[152px]' : 'h-[210px]'} w-full`}>
        <img alt={p.name} className="size-full object-cover" src={p.img} />
      </Link>
      <span className="absolute bg-[#edf4ed] left-[10px] top-[10px] px-[7px] py-[5px] rounded-[5px] font-bold text-[#347658] text-[8px] leading-[10px] whitespace-nowrap">{p.badge}</span>
      <div className={`flex flex-col flex-1 gap-[12px] ${m ? 'p-[12px] pb-[11px]' : 'p-[16px] pb-[15px]'} w-full`}>
        <div className={`font-semibold text-[#152536] leading-[1.5] ${m ? 'h-[100px]' : 'h-[88px]'}`}>
          <Link to={`/product/${p.id}`} className={`block ${m ? 'text-[12px]' : 'text-[14px]'}`}>{p.name}</Link>
          <p className="font-normal text-[#697482] text-[11px]">{p.desc}</p>
          <p className="font-normal text-[#e95c25] text-[11px]">{p.rating}</p>
        </div>
        <div className="flex items-center justify-between w-full mt-auto">
          <div className="font-bold text-[#152536] whitespace-nowrap leading-[normal]">
            <p className={m ? 'text-[16px]' : 'text-[18px]'}>{egp(p.price)}</p>
            {p.was && <p className="font-normal line-through text-[#697482] text-[10px]">{egp(p.was)}</p>}
          </div>
          {qty > 0 ? (
            <div className="flex items-center h-[34px] px-[10px] rounded-[8px] border border-[#e9ecf0] text-[13px] font-semibold leading-[normal] whitespace-pre text-[#152536]">
              <button type="button" aria-label={`Remove one ${p.name}`} className="text-[#697482]" onClick={() => setQty(qty - 1)}>−</button>
              <span>{`   ${qty}   `}</span>
              <button type="button" aria-label={`Add one ${p.name}`} className="text-[#e95c25]" onClick={() => setQty(qty + 1)}>+</button>
            </div>
          ) : (
            <button type="button" aria-label={`Add ${p.name} to cart`} onClick={() => { setQty(1); toast(`Added ${p.name} to your basket`) }} className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[32px] shrink-0 text-[23px] text-white leading-[normal]">+</button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function GroceryPage({ v }: { v: Variant }) {
  const m = v === 'mobile'
  const d = v === 'desktop'
  const { categories = [], products = [] } = useApi<GroceryData>('grocery').data ?? {}
  const cart = useCart().data
  const cartCount = useCartCount()
  const qty = (id: number) => lineFor(cart, id)?.qty ?? 0
  // category lives in the URL so navbar links like Fresh Food can preselect it
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat')
  const setCat = (c: string | null) => setParams(c ? { cat: c } : {}, { replace: true })
  const [filter, setFilter] = useState(0)
  const [sort, setSort] = useState(0)
  const [slot, setSlot] = useState(0)
  const sortBy = filter === 4 ? 1 : sort
  const shown = products.map((p, i) => ({ p, i }))
    .filter(({ p }) => (!cat || p.cat === cat) && filters[filter][1](p))
    .sort((a, b) => sorts[sortBy][1]?.(a.p, b.p) ?? a.i - b.i)
  // basket = the grocery lines of the real cart
  const count = products.reduce((s, p) => s + qty(p.id), 0)
  const total = products.reduce((s, p) => s + qty(p.id) * p.price, 0)

  return (
    <div className="bg-white w-full">
      <Nav v={v} cart={cartCount} />
      <main className={`flex flex-col ${m ? 'gap-[24px] pt-[24px] pb-[40px]' : 'gap-[32px] pt-[32px] pb-[64px]'} ${pad(v)} ${d ? 'max-w-[1440px] mx-auto' : ''}`}>
        <div className="flex flex-col gap-[12px]">
          <p className="leading-[18px] text-[#697482] text-[12px]"><Link to="/">Home</Link> / Groceries</p>
          <h1 className={`font-bold text-[#152536] ${m ? 'text-[28px] leading-[33.6px]' : 'text-[36px] leading-[43.2px]'}`}>Fresh groceries, daily</h1>
          <p className="leading-[21px] text-[#697482] text-[14px]">The market comes to you. Picked with care, delivered fresh.</p>
        </div>

        <div className="bg-[#edf4ed] flex items-center overflow-clip rounded-[20px]">
          <div className={`flex flex-col gap-[12px] items-start flex-1 min-w-0 ${m ? 'p-[24px]' : 'p-[32px]'}`}>
            <p className="font-semibold leading-[15px] text-[#347658] text-[10px]">FRESH FINDS. LESS RUNNING AROUND.</p>
            <p className={`font-bold text-[#152536] ${m ? 'text-[26px] leading-[31.2px]' : 'text-[32px] leading-[38.4px]'}`}>Fresh from the market. Straight to your door.</p>
            <p className="leading-[19.5px] text-[#697482] text-[13px]">Seasonal produce, pantry staples &amp; little daily delights.</p>
            <Chip onClick={() => { const n = (slot + 1) % slots.length; setSlot(n); toast(`Delivery slot: ${slots[n]}`) }}>◷ {slots[slot]} · {egp(200)} delivery</Chip>
          </div>
          {!m && <img alt="Crate of fresh market produce" className={`object-cover shrink-0 h-[240px] ${d ? 'w-[510px]' : 'w-[280px]'}`} src="/img/e2f6aeb5afcdc2cf66c3c46cc13c27a7a1375267.webp" />}
        </div>

        <section className="flex flex-col gap-[16px]">
          <h2 className="font-bold leading-[26.4px] text-[#152536] text-[22px]">What’s on your list?</h2>
          <div className={`grid gap-[12px] ${m ? 'grid-cols-3' : 'grid-cols-6'}`}>
            {categories.map(c => (
              <button key={c.name} type="button" aria-pressed={cat === c.name} onClick={() => setCat(cat === c.name ? null : c.name)} className="flex flex-col gap-[10px] items-center min-w-0">
                <span className={`block w-full p-[2px] rounded-[14px] border ${cat === c.name ? 'border-[#e95c25]' : 'border-[#e9ecf0]'}`}>
                  <img alt="" className={`block w-full object-cover rounded-[11px] ${m ? 'h-[80px]' : 'h-[110px]'}`} src={c.img} />
                </span>
                <span className={`font-semibold leading-[normal] whitespace-nowrap ${m ? 'text-[11px]' : 'text-[13px]'} ${cat === c.name ? 'text-[#e95c25]' : 'text-[#152536]'}`}>{c.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-[20px]">
          <div className="flex items-center justify-between">
            <h2 className={`flex-1 min-w-0 font-bold text-[#152536] ${m ? 'text-[24px] leading-[28.8px]' : 'text-[28px] leading-[33.6px]'}`}>Fresh picks for you</h2>
            <Chip onClick={() => { const n = (sortBy + 1) % sorts.length; setSort(n); if (filter === 4) setFilter(0); toast(`Sorted by ${sorts[n][0].toLowerCase()}`) }}>Sort: {sorts[sortBy][0]} ⌄</Chip>
          </div>
          <div className="flex flex-wrap gap-[8px]">
            {filters.map(([f], i) => <Chip key={f} active={filter === i} onClick={() => setFilter(i)}>{f}</Chip>)}
          </div>
          <p className="leading-[18px] text-[#697482] text-[12px]">{shown.length} fresh {shown.length === 1 ? 'favorite' : 'favorites'}{cat ? ` in ${cat}` : ''} · Prices per pack unless marked</p>
          <div className={`grid ${d ? 'grid-cols-4 gap-[20px]' : v === 'tablet' ? 'grid-cols-2 gap-[20px]' : 'grid-cols-2 gap-[12px]'}`}>
            {shown.length === 0 && <p className="col-span-full text-[13px] text-[#697482]">Nothing here yet — try another aisle or filter.</p>}
            {shown.map(({ p }) => (
              <ProductCard key={p.id} p={p} v={v} qty={qty(p.id)} setQty={n => void setProductQty(cart, p.id, n).catch(() => {})} />
            ))}
          </div>
        </section>

        <div className={`bg-[#fff0e7] flex flex-wrap items-center gap-[16px] rounded-[16px] ${m ? 'p-[16px]' : 'p-[24px]'}`}>
          <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
            <p className="font-semibold leading-[21px] text-[#152536] text-[14px]">Fresh picks, ready to go</p>
            <p className="leading-[18px] text-[#697482] text-[12px]">{count} grocery {count === 1 ? 'item' : 'items'} · {slots[slot]}</p>
          </div>
          <Link to="/cart" className={`bg-[#e95c25] border border-[#e95c25] flex items-center justify-center h-[46px] px-[20px] rounded-[10px] font-semibold text-[14px] text-white leading-[normal] whitespace-nowrap shrink-0 ${m ? 'w-[172px]' : ''}`}>View basket · {egp(total)} →</Link>
        </div>

        <div className="bg-[#f5f6f8] flex flex-col gap-[8px] p-[20px] rounded-[16px]">
          <p className="font-semibold leading-[21px] text-[#152536] text-[14px]">Picked fresh. Packed with care.</p>
          <p className="leading-[19.5px] text-[#697482] text-[13px]">Not happy with your produce? Let us know within 24 hours and we’ll make it right. If an item is unavailable, your shopper will contact you before making a substitution.</p>
        </div>
      </main>
      <Footer v={v} />
    </div>
  )
}
