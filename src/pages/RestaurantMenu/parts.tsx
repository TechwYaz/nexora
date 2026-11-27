import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { egp } from '../../lib/money'
import { useDeliveryArea, openAreaPicker, toast } from '../../lib/store'
import { useApi } from '../../lib/api'
import { lineFor, setProductQty, useCart, type CartData } from '../../lib/cart'
import { CartCount } from '../../components/CartCount'

// d = Desktop 1440 frame, t = Tablet 834 frame, m = Mobile 390 frame
export type Bp = 'd' | 't' | 'm'

const A = '/assets/restaurant-menu'

type Dish = { id: string; name: string; desc: string; tag: string; price: number; img: string }
type Group = { title: string; copy: string; dishes: Dish[] }
/** Response of GET /restaurants/:id (plain /food asks for /restaurants/featured) */
type Restaurant = {
  id: string; name: string; img: string; cuisine: string; rating: string; time: string; deliveryFee: number
  hours: string; address: string; distance: string; promo?: string; allergyNote?: string; groups: Group[]
}
const feeText = (r: Restaurant) => (r.deliveryFee ? `${egp(r.deliveryFee)} delivery` : 'Free delivery')

const pad = { d: 'px-[64px]', t: 'px-[32px]', m: 'px-[20px]' }
const ink = 'text-[#152536]'
const mute = 'text-[#697482]'

function Chip({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick?: () => void }) {
  const cls = `flex shrink-0 px-[11px] py-[8px] rounded-[8px] border text-[12px] leading-[normal] whitespace-nowrap ${active ? 'bg-[#fff0e7] border-[#e95c25] text-[#e95c25] font-semibold' : `bg-white border-[#e9ecf0] ${ink}`}`
  return onClick ? <button type="button" className={cls} onClick={onClick} aria-pressed={active}>{children}</button> : <div className={cls}>{children}</div>
}

// With `name` and qty 0 it renders as the orange "+" add button (same DOM nodes, so "+" always works).
function Stepper({ qty, onChange, name }: { qty: number; onChange: (n: number) => void; name?: string }) {
  const add = name !== undefined && qty === 0
  return (
    <div className={add ? 'contents' : 'flex shrink-0 items-center h-[34px] px-[10px] border border-[#e9ecf0] rounded-[8px] text-[13px] font-semibold leading-[normal] whitespace-pre'}>
      <button type="button" className={add ? 'hidden' : mute} aria-label="Decrease quantity" onClick={() => onChange(qty - 1)}>−</button>
      <span className={add ? 'hidden' : ink}>{`   ${qty}   `}</span>
      <button type="button" aria-label={add ? `Add ${name}` : 'Increase quantity'} onClick={() => onChange(qty + 1)}
        className={add ? 'flex items-center justify-center size-[30px] shrink-0 rounded-[8px] bg-[#e95c25] text-white text-[22px] leading-[normal]' : 'text-[#e95c25]'}>+</button>
    </div>
  )
}

function Soon({ label }: { label: string }) {
  return <button type="button" onClick={() => toast(`${label} is coming soon`)}>{label}</button>
}

function Nav({ bp }: { bp: Bp }) {
  const area = useDeliveryArea()
  const navigate = useNavigate()
  const brand = (
    <Link to="/" className="flex shrink-0 items-center gap-[7px]">
      <span className="flex items-center justify-center size-[30px] rounded-[9px] bg-[#e95c25] text-white text-[23px] font-extrabold leading-[normal]">n</span>
      <span className={`${ink} text-[23px] font-extrabold leading-[normal]`}>NEXORA</span>
    </Link>
  )
  const location = (
    <button type="button" onClick={openAreaPicker} className="flex shrink-0 items-center gap-[7px] text-left">
      <img src={`${A}/pin.svg`} width={14} height={17} alt="" />
      <p className={`${ink} text-[12px] font-semibold leading-[16.2px] whitespace-nowrap`}>
        <span className={`${mute} text-[10px] font-normal`}>Deliver to</span><br />{area}⌄
      </p>
    </button>
  )
  // No backend: search goes to the product listing.
  const search = (
    <form onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q')?.toString().trim(); if (q) toast(`Showing results for "${q}"`); navigate('/products') }} className={`flex items-center gap-[10px] h-[46px] px-[14px] rounded-[10px] bg-[#f5f6f8] ${bp === 'd' ? 'flex-1 min-w-0' : 'self-stretch'}`}>
      <img src={`${A}/search.svg`} width={14} height={14} alt="" className="mr-[2px] mb-[2px]" />
      <input name="q" aria-label="Search" placeholder="Search products, groceries & restaurants" className={`flex-1 min-w-0 bg-transparent outline-none text-[12px] leading-[normal] ${ink} placeholder:text-[#697482]`} />
      <button type="submit" aria-label="Search" className="flex items-center justify-center size-[30px] shrink-0 rounded-[7px] bg-[#e95c25] text-white text-[20px] leading-[normal]">→</button>
    </form>
  )
  const actions = (
    <p className={`${ink} shrink-0 text-[12px] font-medium leading-[normal] whitespace-pre`}>
      <Link to="/account/settings">Account</Link>{'     '}<Link to="/account/settings" onClick={() => toast('Order history is coming soon')}>Orders</Link>{'     '}<Link to="/cart">Cart · <CartCount /></Link>
    </p>
  )
  const sep = bp === 'm' ? '    ' : '       '
  const cats: [string, string, boolean?][] = [['Electronics', '/products'], ['Fashion', '/products?c=fashion'], ['Home', '/'], ['Groceries', '/grocery'], ['Fresh Food', '/grocery?cat=Fruit+%26+veg'], ['Restaurants', '/food', true], ['Personal Care', '/#personal-care']]
  if (bp === 'd') cats.push(['✦ Weekend offers', '/products', true])

  return (
    <header className="bg-white">
      <div className="flex items-center justify-center h-[30px] bg-[#152536]">
        <p className={`text-white whitespace-nowrap leading-[normal] ${bp === 'm' ? 'text-[9px]' : 'text-[11px]'}`}>20% OFF sitewide · Free delivery on your first EGP 1,750+ order</p>
      </div>
      <div className={`max-w-[1440px] mx-auto flex flex-col gap-[18px] pb-[16px] ${pad[bp]} ${bp === 'm' ? 'pt-[18px]' : 'pt-[22px]'}`}>
        {bp === 'd' ? (
          <div className="flex items-center gap-[30px]">{brand}{location}{search}{actions}</div>
        ) : (
          <>
            <div className="flex items-center justify-between">{brand}{location}{bp === 't' && actions}</div>
            {search}
            {bp === 'm' && (
              <div className="flex items-center justify-between">
                {actions}
                <button type="button" aria-label="Menu" className="shrink-0" onClick={() => navigate('/products')}>
                  <img src={`${A}/menu.svg`} width={20} height={20} alt="" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <nav className="border-y border-[#e9ecf0]">
        <p className={`max-w-[1440px] mx-auto ${pad[bp]} font-medium whitespace-pre-wrap ${ink} ${bp === 'm' ? 'py-[11px] text-[11px] leading-[22px]' : 'py-[13px] text-[13px] leading-[26px]'}`}>
          {cats.map(([label, to, hot]) => <span key={label}><Link to={to} className={hot ? 'text-[#e95c25]' : ''}>{label}</Link>{sep}</span>)}
        </p>
      </nav>
    </header>
  )
}

function Footer({ bp }: { bp: Bp }) {
  return (
    <footer className="bg-[#102333]">
      <div className={`max-w-[1440px] mx-auto flex flex-col gap-[16px] py-[28px] ${pad[bp]}`}>
        <Link to="/" className="self-start text-white text-[24px] font-extrabold leading-[normal]">NEXORA.</Link>
        <p className="text-[#acb6c0] text-[12px] leading-[19.2px]">Everything you need. More of what you love. One place for your everyday.</p>
        <p className="text-white text-[12px] leading-[21.6px] whitespace-pre-wrap"><Soon label="Help center" />   ·   <Soon label="Delivery & returns" />   ·   <Soon label="Contact us" /></p>
        <div className="h-px bg-white/[0.125]" />
        <p className="text-[#acb6c0] text-[10px] leading-[18px] whitespace-pre-wrap">
          {'© 2026 Nexora. All rights reserved.    '}<Soon label="Privacy policy" />{'    '}<Soon label="Terms of service" />{`${bp === 'm' ? '\n' : '      '}VISA   Mastercard   Apple Pay`}
        </p>
      </div>
    </footer>
  )
}

function DishCard({ dish, bp, qty, setQty }: { dish: Dish; bp: Bp; qty: number; setQty: (n: number) => void }) {
  return (
    <div className="flex items-center gap-[16px] p-[15px] border border-[#e9ecf0] rounded-[16px] min-w-0">
      <div className="flex flex-col gap-[9px] flex-1 min-w-0">
        <p className={`${ink} text-[15px] font-semibold leading-[18px]`}>{dish.name}</p>
        <p className={`${mute} text-[12px] leading-[18px] tracking-[-0.1px]`}>{dish.desc}</p>
        <p className="text-[#347658] text-[10px] leading-[15px]">{dish.tag}</p>
        <div className="flex items-center justify-between">
          <p className={`${ink} text-[16px] font-bold leading-[normal] whitespace-nowrap`}>{egp(dish.price)}</p>
          <Stepper qty={qty} onChange={setQty} name={dish.name} />
        </div>
      </div>
      <img src={dish.img} alt={dish.name} className={`shrink-0 object-cover rounded-[12px] ${bp === 'm' ? 'w-[96px] h-[112px]' : 'w-[108px] h-[124px]'}`} />
    </div>
  )
}

function Basket({ r, qty, setQty }: { r: Restaurant; qty: (id: string) => number; setQty: (id: string, n: number) => void }) {
  const DISHES = r.groups.flatMap((g) => g.dishes)
  const items = DISHES.filter((d) => qty(d.id) > 0)
  const subtotal = items.reduce((s, d) => s + d.price * qty(d.id), 0)
  const divider = <div className="h-px bg-[#e9ecf0]" />
  return (
    <aside className="flex flex-col gap-[18px] p-[23px] border border-[#e9ecf0] rounded-[16px]">
      <h2 className={`${ink} text-[20px] font-bold leading-[24px]`}>Your {r.name} order</h2>
      <p className={`${mute} text-[12px] leading-[18px]`}>Delivery · {r.time} · {feeText(r)}</p>
      {divider}
      {items.length === 0 && <p className={`${mute} text-[13px] leading-[19.5px]`}>Your basket is empty.</p>}
      {DISHES.map((d) => (
        <div key={d.id} className={qty(d.id) > 0 ? 'contents' : 'hidden'}>
          <p className={`${ink} text-[14px] font-semibold leading-[21px]`}>{d.name}</p>
          <p className={`${mute} text-[12px] leading-[18px]`}>{d.tag}</p>
          <div className="flex items-center justify-between">
            <Stepper qty={qty(d.id)} onChange={(n) => setQty(d.id, n)} />
            <p className={`${ink} text-[16px] font-semibold leading-[normal] whitespace-nowrap`}>{egp(d.price * qty(d.id))}</p>
          </div>
        </div>
      ))}
      {divider}
      <div className="flex items-center gap-[12px]">
        <p className={`${mute} flex-1 min-w-0 text-[13px] leading-[19.5px]`}>Food subtotal</p>
        <p className={`${ink} text-[13px] font-medium leading-[normal] whitespace-nowrap`}>{egp(subtotal)}</p>
      </div>
      <p className={`${mute} text-[11px] leading-[16.5px]`}>Fees and tax calculated at checkout.</p>
      <Link to="/cart" className="flex items-center justify-center h-[46px] px-[20px] rounded-[10px] border border-[#e95c25] bg-[#e95c25] text-white text-[14px] font-semibold leading-[normal] whitespace-nowrap">View cart →</Link>
    </aside>
  )
}

export function Page({ bp }: { bp: Bp }) {
  const { id = 'featured' } = useParams()
  const { data: r, error } = useApi<Restaurant>(`restaurants/${id}`)
  const cart: CartData | undefined = useCart().data
  const qty = (dishId: string) => lineFor(cart, dishId)?.qty ?? 0
  const [picked, setActive] = useState<string>()
  const GROUPS = r?.groups ?? []
  const active = picked ?? GROUPS[0]?.title
  const setQty = (id: string, n: number) => void setProductQty(cart, id, Math.max(0, n)).catch(() => {})
  const gid = (i: number) => `rm-${bp}-group-${i}`
  const go = (i: number) => { setActive(GROUPS[i].title); document.getElementById(gid(i))?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

  const menu = (
    <div className="flex flex-col gap-[32px] flex-1 min-w-0">
      {GROUPS.map((g, i) => (
        <section key={g.title} id={gid(i)} className="flex flex-col gap-[16px] scroll-mt-[16px]">
          <h2 className={`${ink} text-[24px] font-bold leading-[28.8px]`}>{g.title}</h2>
          <p className={`${mute} text-[13px] leading-[19.5px]`}>{g.copy}</p>
          <div className={`grid gap-[16px] ${bp === 'm' ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {g.dishes.map((d) => <DishCard key={d.id} dish={d} bp={bp} qty={qty(d.id)} setQty={(n) => setQty(d.id, n)} />)}
          </div>
        </section>
      ))}
      {r?.allergyNote && <p className={`${mute} text-[11px] leading-[16.5px]`}>{r.allergyNote}</p>}
    </div>
  )
  if (!r) return <div className="bg-white min-w-0"><Nav bp={bp} /><p className={`${mute} text-center text-[14px] py-[120px]`}>{error ? 'We couldn’t load this restaurant.' : 'Loading…'}</p><Footer bp={bp} /></div>
  const basket = <Basket r={r} qty={qty} setQty={setQty} />

  return (
    <div className="bg-white min-w-0">
      <Nav bp={bp} />
      <main className={`max-w-[1440px] mx-auto flex flex-col ${pad[bp]} ${bp === 'm' ? 'gap-[24px] pt-[24px] pb-[40px]' : 'gap-[32px] pt-[32px] pb-[64px]'}`}>
        <p className={`${mute} text-[12px] leading-[18px]`}><Link to="/">Home</Link> / <Link to="/food">Restaurants</Link> / {r.name}</p>
        <img src={r.img} alt={r.name} className={`w-full object-cover rounded-[20px] ${bp === 'm' ? 'h-[200px]' : 'h-[280px]'}`} />
        <div className="flex flex-col gap-[14px]">
          <div className="flex items-center justify-between">
            <h1 className={`${ink} flex-1 min-w-0 font-bold ${bp === 'm' ? 'text-[28px] leading-[33.6px]' : 'text-[36px] leading-[43.2px]'}`}>{r.name}</h1>
            <SaveChip />
          </div>
          <p className={`${mute} text-[14px] leading-[21px]`}>{r.cuisine}</p>
          <div className="flex flex-wrap gap-[12px]">
            <Chip active>★ {r.rating}</Chip><Chip>◷ {r.time}</Chip><Chip>{feeText(r)}</Chip><Chip>{r.hours}</Chip>
          </div>
          <p className={`${mute} text-[12px] leading-[18px]`}>{r.address} · {r.distance} · <button type="button" onClick={() => toast(`${r.name} · ${r.hours} · ${r.address}`)}>Restaurant info ⓘ</button></p>
        </div>
        {r.promo && <div className="p-[18px] rounded-[12px] bg-[#edf4ed]">
          <p className="text-[#347658] text-[13px] font-semibold leading-[19.5px]">{r.promo}</p>
        </div>}
        {bp !== 'd' && (
          <div className="flex flex-wrap gap-[8px]">
            {GROUPS.map((g, i) => <Chip key={g.title} active={active === g.title} onClick={() => go(i)}>{g.title}</Chip>)}
          </div>
        )}
        {bp === 'd' ? (
          <div className="flex items-start gap-[24px]">
            <nav className="flex flex-col items-start gap-[20px] w-[164px] shrink-0">
              <h2 className={`${ink} text-[17px] font-bold leading-[20.4px]`}>Menu</h2>
              {GROUPS.map((g, i) => (
                <button key={g.title} type="button" onClick={() => go(i)} className={`text-left text-[13px] leading-[19.5px] ${active === g.title ? 'text-[#e95c25] font-semibold' : ink}`}>{g.title}</button>
              ))}
              <div className="h-px self-stretch bg-[#e9ecf0]" />
              <button type="button" onClick={() => document.querySelector<HTMLInputElement>('input[name=q]')?.focus()} className={`${mute} text-[12px] leading-[18px]`}>Search menu ⌕</button>
            </nav>
            {menu}
            <div className="w-[300px] shrink-0">{basket}</div>
          </div>
        ) : (
          <>{menu}{basket}</>
        )}
      </main>
      <Footer bp={bp} />
    </div>
  )
}

function SaveChip() {
  const [saved, setSaved] = useState(false)
  return <Chip onClick={() => setSaved(!saved)}>{saved ? '♥ Saved' : '♡ Save'}</Chip>
}
