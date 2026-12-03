import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { egp } from '../../lib/money'
import { openAreaPicker, toast, useDeliveryArea } from '../../lib/store'
import { useApi } from '../../lib/api'
import { addToCart, useCartCount } from '../../lib/cart'

export type V = 'desktop' | 'tablet' | 'mobile'
type Product = { id: number; img: string; badge: string; green: boolean; name: string; desc: string; rating: string; price: number; was?: number }
type Restaurant = { id: string; name: string; img: string; offer: string; rating: string; cuisine: string; time: string; fee: string }
/** Response of GET /home */
export type HomeData = { cats: { name: string; img: string }[]; deals: Product[]; groceries: Product[]; best: Product[]; picks: Product[]; restaurants: Restaurant[] }

const A = '/assets/home'
const ink = 'text-[#152536]'
const grey = 'text-[#697482]'

// Pick a value per breakpoint frame.
const pick = <T,>(v: V, d: T, t: T, m: T) => (v === 'desktop' ? d : v === 'tablet' ? t : m)

const catRoute = (name: string) =>
  name === 'Fresh Food' ? '/grocery?cat=Fruit+%26+veg'
  : name === 'Fruit & veg' || name === 'Bakery' || name === 'Dairy & eggs' ? `/grocery?cat=${encodeURIComponent(name)}`
  : name === 'Groceries' ? '/grocery'
  : name === 'Restaurants' ? '/food'
  : name === 'Home' ? '/'
  : name === 'Fashion' ? '/products?c=fashion'
  : name === 'Personal Care' ? '/#personal-care'
  : '/products'

function Brand() {
  return (
    <Link to="/" className="flex gap-[7px] items-center shrink-0">
      <span className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[30px] font-extrabold text-[23px] text-white leading-[normal]">n</span>
      <span className={`font-extrabold ${ink} text-[23px] leading-[normal]`}>NEXORA</span>
    </Link>
  )
}

function Location() {
  return (
    <button type="button" onClick={openAreaPicker} className="flex gap-[7px] items-center shrink-0 text-left">
      <img alt="" width={18} height={18} src={`${A}/8-13624.svg`} />
      <span className="flex flex-col gap-[2px] whitespace-nowrap leading-[normal]">
        <span className={`${grey} text-[10px]`}>Deliver to</span>
        <span className={`${ink} text-[12px] font-semibold`}>{useDeliveryArea()}⌄</span>
      </span>
    </button>
  )
}

function Search({ v }: { v: V }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  return (
    <form onSubmit={e => {
      e.preventDefault()
      const t = q.trim()
      navigate(t ? `/products?q=${encodeURIComponent(t)}` : '/products')
    }} className={`bg-[#f5f6f8] flex gap-[10px] h-[46px] items-center px-[16px] rounded-[10px] ${v === 'desktop' ? 'flex-1 min-w-0' : 'w-full'}`}>
      <img alt="" width={20} height={20} src={`${A}/8-13774.svg`} className="shrink-0" />
      <label className="relative flex-1 min-w-0 self-stretch flex items-center">
        {/* Visible placeholder that can wrap like the mobile frame; the input stays accessible via aria-label. */}
        {!q && <span aria-hidden className={`pointer-events-none absolute inset-x-0 ${grey} text-[13px] leading-[normal]`}>Search products, groceries &amp; restaurants</span>}
        <input value={q} onChange={e => setQ(e.target.value)} aria-label="Search products, groceries & restaurants" className={`w-full bg-transparent outline-none ${ink} text-[13px] leading-[normal]`} />
      </label>
      <button type="submit" aria-label="Search" className="shrink-0"><img alt="" width={30} height={30} src={`${A}/8-12601.svg`} /></button>
    </form>
  )
}

function Actions({ v, cart }: { v: V; cart: number }) {
  const items: [string, string, string][] = [['8-13633', 'Account', '/signin'], ['8-13636', 'Orders', '/account/settings'], ['8-13639', `Cart · ${cart}`, '/cart']]
  return (
    <div className={`flex items-center shrink-0 ${v === 'mobile' ? 'gap-[24px]' : 'gap-[22px]'}`}>
      {items.map(([icon, label, to]) => (
        <Link key={icon} to={to} className="flex gap-[6px] items-center">
          <img alt="" width={19} height={19} src={`${A}/${icon}.svg`} />
          <span className={`font-medium ${ink} text-[12px] leading-[normal] whitespace-nowrap`}>{label}</span>
        </Link>
      ))}
    </div>
  )
}

const menuLinks: [string, string][] = [['Shop all', '/products'], ['Groceries', '/grocery'], ['Restaurants', '/food'], ['Cart', '/cart'], ['Account settings', '/account/settings'], ['Sell on Nexora', '/seller/settings']]

function MobileMenu() {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}><img alt="" width={21} height={21} src={`${A}/8-13918.svg`} /></button>
      {open && (
        <div className="absolute right-0 top-[30px] z-30 w-[200px] bg-white rounded-[10px] border border-[#e9ecf0] shadow-[0px_8px_24px_0px_rgba(21,37,54,0.12)] py-[6px] flex flex-col">
          {menuLinks.map(([l, to]) => <Link key={l} to={to} className={`px-[14px] py-[9px] ${ink} text-[13px] font-medium leading-[normal]`}>{l}</Link>)}
        </div>
      )}
    </div>
  )
}

export function Nav({ v, cart }: { v: V; cart: number }) {
  const px = pick(v, 'px-[64px]', 'px-[32px]', 'px-[20px]')
  const cats = ['Electronics', 'Fashion', 'Home', 'Groceries', 'Fresh Food', 'Restaurants', 'Personal Care']
  return (
    <header className="bg-white w-full">
      <div className={`bg-[#152536] flex h-[30px] items-center justify-center text-white leading-[normal] whitespace-nowrap ${v === 'mobile' ? 'text-[10px]' : 'text-[11px]'}`}>
        20% OFF sitewide · Free delivery on your first EGP 1,750+ order
      </div>
      <div className={`max-w-[1440px] mx-auto flex flex-col ${px} ${pick(v, 'pt-[22px] gap-[20px]', 'pt-[22px] gap-[20px]', 'pt-[18px] gap-[18px]')} pb-[16px]`}>
        {v === 'desktop' ? (
          <div className="flex gap-[30px] items-center w-full"><Brand /><Location /><Search v={v} /><Actions v={v} cart={cart} /></div>
        ) : (
          <>
            <div className="flex items-center justify-between w-full"><Brand /><Location />{v === 'tablet' && <Actions v={v} cart={cart} />}</div>
            <Search v={v} />
            {v === 'mobile' && (
              <div className="flex items-center justify-between w-full">
                <Actions v={v} cart={cart} />
                <MobileMenu />
              </div>
            )}
          </>
        )}
      </div>
      <nav className="border-y border-[#e9ecf0]">
        <div className={`max-w-[1440px] mx-auto flex items-center ${px} ${pick(v, 'gap-[36px] py-[13px] text-[13px] leading-[16px]', 'flex-wrap gap-[22px] py-[13px] text-[13px] leading-[16px]', 'flex-wrap gap-[16px] py-[11px] text-[11px] leading-[13px]')} whitespace-nowrap`}>
          {cats.map(c => (
            <Link key={c} to={catRoute(c)} className={c === 'Home' ? 'font-semibold text-[#e95c25]' : `font-medium ${ink}`}>{c}</Link>
          ))}
          {v === 'desktop' && <Link to="/products" className="font-semibold text-[#e95c25]">✦ Weekend offers</Link>}
        </div>
      </nav>
    </header>
  )
}

function Arrow({ dark }: { dark?: boolean }) {
  return <img alt="" width={17} height={17} src={`${A}/${dark ? '8-13783' : '8-13780'}.svg`} />
}

function Hero({ v }: { v: V }) {
  const img = pick(v, '93bf0becdd0bfc33324b8a64f7b4d785888260d3', 'b1351e97c8dc882a5ced32db55504c776535aa73', 'ff2f7ed8614301b48e7da2ba75994629e21a3d68')
  return (
    <div className={`bg-[#fff0e7] rounded-[24px] overflow-clip flex w-full ${v === 'mobile' ? 'flex-col' : 'items-center'}`}>
      <div className={`flex-1 min-w-0 ${pick(v, 'pt-[40px] pr-[24px] pb-[40px] pl-[48px]', 'pt-[40px] pr-[12px] pb-[40px] pl-[32px]', 'pt-[30px] px-[24px] pb-[12px]')}`}>
        <div className={`flex flex-col ${v === 'mobile' ? 'gap-[20px]' : 'gap-[24px]'}`}>
          <div className="flex gap-[8px] items-center">
            <span className="bg-[#e95c25] h-[2px] w-[20px]" />
            <span className="font-bold text-[#e95c25] text-[10px] leading-[normal] whitespace-nowrap">20% OFF SITEWIDE · THIS WEEK ONLY</span>
          </div>
          <h1 className={`font-normal ${ink} ${v === 'desktop' ? '[text-wrap:balance]' : ''} ${pick(v, 'text-[56px] leading-[60.48px]', 'text-[43px] leading-[46.44px]', 'text-[39px] leading-[42.12px]')}`}>Everything You Need. All in One Place.</h1>
          <p className={`${grey} ${v === 'mobile' ? 'text-[14px] leading-[22.4px]' : 'text-[16px] leading-[25.6px]'}`}>
            From everyday essentials to your next favorite meal. Shop the brands you love, fresh groceries, and local flavors—delivered to your door.
          </p>
          <div className="flex gap-[10px]">
            <Link to="/products" className="bg-[#e95c25] border border-[#e95c25] rounded-[10px] h-[48px] px-[16px] flex gap-[10px] items-center justify-center font-semibold text-[14px] text-white leading-[normal] whitespace-nowrap">Shop Now<Arrow /></Link>
            <Link to="/food" className={`bg-white border border-[#e9ecf0] rounded-[10px] h-[48px] px-[16px] flex gap-[10px] items-center justify-center font-semibold text-[14px] ${ink} leading-[normal] whitespace-nowrap`}>Explore Food<Arrow dark /></Link>
          </div>
          <p className={`${grey} text-[11px] leading-[normal] whitespace-pre`}>★★★★★  Loved by 50,000+ everyday explorers</p>
        </div>
      </div>
      <img alt="" src={`/img/${img}.webp`} className={`object-cover shrink-0 ${pick(v, 'w-[610px] h-[460px]', 'w-[310px] h-[460px]', 'w-full h-[260px]')}`} />
    </div>
  )
}

function Promises({ v }: { v: V }) {
  const m = v === 'mobile'
  const items = [
    ['Fast, reliable delivery', 'Your favorites, on your schedule'],
    ['Quality you can trust', 'Great brands. Fresh picks. Always.'],
    ['Easy & secure shopping', 'Safe payments, simple returns'],
  ]
  const icons = m ? ['8-13177', '8-13182', '8-13187'] : ['8-12089', '8-12095', '8-12101']
  return (
    <div className={`flex w-full ${m ? 'gap-[12px] py-[8px]' : 'gap-[24px] py-[4px]'}`}>
      {items.map(([t, d], i) => (
        <div key={t} className={`flex-1 min-w-0 flex items-center ${m ? 'gap-[7px]' : 'gap-[12px]'}`}>
          <img alt="" width={m ? 28 : 42} height={m ? 28 : 42} src={`${A}/${icons[i]}.svg`} className="shrink-0" />
          <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
            <p className={`font-semibold ${ink} ${m ? 'text-[10px] leading-[14px]' : 'text-[13px] leading-[18.2px]'}`}>{t}</p>
            {!m && <p className={`${grey} text-[11px] leading-[normal]`}>{d}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}

// Deal timer: counts down from 08:24:16 and restarts so the deal never "expires" in the demo.
function Countdown() {
  const [left, setLeft] = useState(8 * 3600 + 24 * 60 + 16)
  useEffect(() => {
    const id = setInterval(() => setLeft(s => (s > 0 ? s - 1 : 8 * 3600 + 24 * 60 + 16)), 1000)
    return () => clearInterval(id)
  }, [])
  const two = (n: number) => String(n).padStart(2, '0')
  return <span className="tabular-nums">{two(Math.floor(left / 3600))} : {two(Math.floor(left / 60) % 60)} : {two(left % 60)}</span>
}

function Heading({ v, title, link, to, sub }: { v: V; title: string; link: string; to: string; sub?: ReactNode }) {
  const m = v === 'mobile'
  const head = (
    <div className="flex gap-[12px] items-center w-full">
      <h2 className={`flex-1 min-w-0 font-bold ${ink} leading-[normal] ${m ? 'text-[23px]' : 'text-[28px]'}`}>{title}</h2>
      <Link to={to} className={`shrink-0 font-semibold text-[#e95c25] leading-[normal] whitespace-nowrap ${m ? 'text-[12px]' : 'text-[14px]'}`}>{link}</Link>
    </div>
  )
  if (!sub) return head
  return <div className="flex flex-col gap-[8px] w-full">{head}{typeof sub === 'string' ? <p className={`${grey} text-[13px] leading-[normal]`}>{sub}</p> : sub}</div>
}

function CategoryCard({ v, c }: { v: V; c: { name: string; img: string } }) {
  return (
    <Link to={catRoute(c.name)} className="flex flex-col gap-[12px] items-center min-w-0">
      <img alt="" src={c.img} className={`w-full object-cover rounded-[16px] ${pick(v, 'h-[124px]', 'h-[130px]', 'h-[115px]')}`} />
      <span className={`font-semibold ${ink} leading-[normal] whitespace-nowrap ${v === 'mobile' ? 'text-[12px]' : 'text-[13px]'}`}>{c.name}</span>
    </Link>
  )
}

function ProductCard({ v, p, onAdd }: { v: V; p: Product; onAdd: (p: Product) => void }) {
  const m = v === 'mobile'
  const [saved, setSaved] = useState(false)
  return (
    <div className="relative bg-white rounded-[16px] overflow-clip flex flex-col shadow-[0px_4px_16px_0px_rgba(21,37,54,0.027)] min-w-0">
      {/* inside stroke like Figma: does not add to card size */}
      <span className="pointer-events-none absolute inset-0 z-10 rounded-[16px] border border-[#e9ecf0]" />
      <div className={`relative bg-[#f5f6f8] w-full ${m ? 'h-[152px]' : 'h-[214px]'}`}>
        <Link to={`/product/${p.id}`}><img alt={p.name} src={p.img} className="size-full object-cover" /></Link>
        {p.badge && <span className={`absolute left-[10px] top-[10px] px-[7px] py-[5px] rounded-[5px] font-bold leading-[normal] whitespace-nowrap ${m ? 'text-[8px]' : 'text-[9px]'} ${p.green ? 'bg-[#edf4ed] text-[#347658]' : 'bg-[#fff0e7] text-[#e95c25]'}`}>{p.badge}</span>}
        {!m && (
          <button type="button" aria-label={`Save ${p.name}`} aria-pressed={saved} onClick={() => setSaved(s => !s)} className={`absolute right-[12px] top-[10px] ${saved ? 'opacity-60' : ''}`}>
            <img alt="" width={28} height={28} src={`${A}/8-12169.svg`} />
          </button>
        )}
      </div>
      <div className={`flex flex-col gap-[8px] ${m ? 'p-[12px]' : 'p-[16px]'}`}>
        <Link to={`/product/${p.id}`} className={`font-semibold ${ink} ${m ? 'text-[12px] leading-[16.8px] min-h-[34px]' : 'text-[14px] leading-[19.6px]'}`}>{p.name}</Link>
        <p className={`${grey} overflow-hidden ${m ? 'text-[10px] leading-[14px] h-[30px]' : 'text-[11px] leading-[15.4px] h-[18px]'}`}>{p.desc}</p>
        <p className={`${grey} leading-[normal] whitespace-nowrap ${m ? 'text-[10px]' : 'text-[11px]'}`}><span className="text-[#e95c25]">★ </span>{p.rating}</p>
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-[3px] font-bold leading-[normal] whitespace-nowrap">
            <span className={`${ink} ${m ? 'text-[16px]' : 'text-[18px]'}`}>{egp(p.price)}</span>
            {p.was && <span className={`font-normal line-through ${grey} ${v === 'desktop' ? 'text-[12px]' : 'text-[10px]'}`}>{egp(p.was)}</span>}
          </div>
          <button type="button" aria-label={`Add ${p.name} to cart`} onClick={() => onAdd(p)} className="shrink-0"><img alt="" width={34} height={34} src={`${A}/8-12179.svg`} /></button>
        </div>
      </div>
    </div>
  )
}

function RestaurantCard({ v, r }: { v: V; r: Restaurant }) {
  return (
    <Link to={`/food/${r.id}`} className="relative bg-white rounded-[16px] overflow-clip flex flex-col shadow-[0px_4px_16px_0px_rgba(21,37,54,0.027)] min-w-0">
      <span className="pointer-events-none absolute inset-0 z-10 rounded-[16px] border border-[#e9ecf0]" />
      <div className={`relative w-full ${v === 'mobile' ? 'h-[210px]' : 'h-[190px]'}`}>
        <img alt={r.name} src={r.img} className="size-full object-cover" />
        <span className={`absolute left-[12px] bottom-[12px] bg-white rounded-[6px] px-[10px] py-[6px] font-semibold ${ink} text-[10px] leading-[normal] whitespace-nowrap`}>{r.offer}</span>
      </div>
      <div className="flex flex-col gap-[9px] p-[16px] leading-[13px] whitespace-nowrap">
        <div className="flex items-start justify-between">
          <span className={`${ink} text-[14px] leading-[17px]`}>{r.name}</span>
          <span className="text-[#e95c25] text-[10px]">{r.rating}</span>
        </div>
        <span className={`${grey} text-[11px]`}>{r.cuisine}</span>
        <div className="flex items-start justify-between text-[11px]">
          <span className={grey}>{r.time}</span>
          <span className="font-medium text-[#347658]">{r.fee}</span>
        </div>
      </div>
    </Link>
  )
}

function ActionLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className={`self-start bg-white border border-[#e9ecf0] rounded-[10px] h-[38px] px-[14px] flex items-center font-semibold text-[13px] ${ink} leading-[normal] whitespace-nowrap`}>{children}</Link>
}

function GroceryCampaign({ v }: { v: V }) {
  const m = v === 'mobile'
  return (
    <div className="bg-[#edf4ed] rounded-[16px] overflow-clip flex items-center w-full">
      <div className={`flex-1 min-w-0 flex flex-col gap-[12px] ${m ? 'p-[20px]' : 'p-[28px]'}`}>
        <p className="font-bold text-[#347658] text-[9px] leading-[normal] whitespace-nowrap">FRESH FINDS. LESS RUNNING AROUND.</p>
        <p className={`font-bold ${ink} ${m ? 'text-[25px] leading-[28.75px]' : 'text-[32px] leading-[36.8px]'}`}>Fresh from the market. Straight to your door.</p>
        <p className={`${grey} text-[12px] leading-[18px]`}>Seasonal produce, pantry staples &amp; little daily delights.</p>
        <ActionLink to="/grocery">Shop Groceries</ActionLink>
      </div>
      {!m && <img alt="" src={`/img/${v === 'desktop' ? 'e2f6aeb5afcdc2cf66c3c46cc13c27a7a1375267' : '23eb33bc30d12182099cb2bdac7017b370fde49f'}.webp`} className={`object-cover shrink-0 h-[220px] ${v === 'desktop' ? 'w-[510px]' : 'w-[270px]'}`} />}
    </div>
  )
}

function Banners({ v }: { v: V }) {
  const imgs = pick(v,
    ['a6c53c43cf41c81c4ccce4c51e685a5104b91286', '19588c2a571d8b1260b972d01a505e4e05a32234'],
    ['fd24e3e3d8e937e1b138914c6c4e5d5ae97d4515', 'ee9728626da96fb8d601d9d2accb2538be5a55a2'],
    ['9883a1b651524454f1a565b77569298d05c31ffb', '896c47092fbb00a1c35816db01007f1db6b9c6dd'])
  const items = [
    { bg: 'bg-[#fff0e7]', eyebrow: 'A LITTLE EXTRA, ON US', title: 'Your first order,\n20% happier.', terms: 'Use WELCOME20. Your everyday starts here.', cta: 'Start shopping', to: '/products' },
    { bg: 'bg-[#f1f2f7]', eyebrow: 'DINNER PLANS? SORTED.', title: 'Less cooking.\nMore living.', terms: 'Your local favorites, ready when you are.', cta: 'Find your next meal', to: '/food' },
  ]
  return (
    <div className={`grid gap-[20px] w-full ${v === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
      {items.map((b, i) => (
        <div key={b.cta} className={`${b.bg} rounded-[16px] overflow-clip flex items-center min-w-0 ${v === 'mobile' ? 'h-[248px]' : 'h-[240px]'}`}>
          <div className={`flex-1 min-w-0 flex flex-col gap-[12px] py-[24px] pr-[8px] ${v === 'mobile' ? 'pl-[20px]' : 'pl-[28px]'}`}>
            <p className="font-bold text-[#e95c25] text-[8px] leading-[normal]">{b.eyebrow}</p>
            <p className={`font-bold ${ink} whitespace-pre-line ${pick(v, 'text-[29px] leading-[32.48px]', 'text-[23px] leading-[25.76px]', 'text-[24px] leading-[26.88px]')}`}>{b.title}</p>
            <p className={`${grey} text-[10px] leading-[15px]`}>{b.terms}</p>
            <ActionLink to={b.to}>{b.cta}</ActionLink>
          </div>
          <img alt="" src={`/img/${imgs[i]}.webp`} className={`object-cover shrink-0 self-stretch h-full ${pick(v, 'w-[240px]', 'w-[100px]', 'w-[128px]')}`} />
        </div>
      ))}
    </div>
  )
}

export function Content({ v, onAdd }: { v: V; onAdd: (p: Product) => void }) {
  // Until GET /home answers, every list is empty and its section stays hidden.
  const { data } = useApi<HomeData>('home')
  const d: HomeData = { cats: [], deals: [], groceries: [], best: [], picks: [], restaurants: [], ...data }
  const m = v === 'mobile'
  const pgrid = `grid w-full ${pick(v, 'grid-cols-4 gap-[20px]', 'grid-cols-2 gap-[20px]', 'grid-cols-2 gap-[12px]')}`
  const products = (list: Product[]) => <div className={pgrid}>{list.map(p => <ProductCard key={p.name} v={v} p={p} onAdd={onAdd} />)}</div>
  return (
    <main className={`max-w-[1440px] mx-auto flex flex-col ${pick(v, 'pt-[32px] px-[64px] pb-[64px] gap-[48px]', 'pt-[32px] px-[32px] pb-[64px] gap-[48px]', 'pt-[20px] px-[20px] pb-[40px] gap-[36px]')}`}>
      <section className="flex flex-col gap-[24px]"><Hero v={v} /><Promises v={v} /></section>
      {d.cats.length > 0 && (
        <section className="flex flex-col gap-[20px]">
          <Heading v={v} title="Your world, one cart" link="Explore all →" to="/products" />
          <div className={`grid w-full ${pick(v, 'grid-cols-8 gap-[16px]', 'grid-cols-4 gap-[16px]', 'grid-cols-2 gap-[12px]')}`}>{d.cats.map(c => <CategoryCard key={c.name} v={v} c={c} />)}</div>
        </section>
      )}
      {d.deals.length > 0 && (
        <section className="flex flex-col gap-[20px]">
          <Heading v={v} title="Today's Deals" link="All deals →" to="/products" sub={
            <div className="flex gap-[10px] items-center">
              <p className={`${grey} leading-[normal] whitespace-nowrap ${m ? 'text-[11px]' : 'text-[13px]'}`}>Good finds. Even better prices.</p>
              <span className="bg-[#fff0e7] rounded-[5px] px-[9px] py-[5px] font-semibold text-[#e95c25] text-[10px] leading-[normal] whitespace-nowrap">Ends in <Countdown /></span>
            </div>
          } />
          {products(d.deals)}
        </section>
      )}
      <section className="flex flex-col gap-[20px]">
        <GroceryCampaign v={v} />
        {d.groceries.length > 0 && <>
        <Heading v={v} title="Fresh groceries, daily" link="Shop fresh →" to="/grocery" />
        {products(d.groceries)}</>}
      </section>
      {d.restaurants.length > 0 && (
        <section className="flex flex-col gap-[20px]">
          <Heading v={v} title="Good food. Great neighbors." link="All restaurants →" to="/food" sub="Popular restaurants near you, delivered while it’s delicious." />
          <div className={`grid gap-[20px] w-full ${pick(v, 'grid-cols-4', 'grid-cols-2', 'grid-cols-1')}`}>{d.restaurants.map(r => <RestaurantCard key={r.name} v={v} r={r} />)}</div>
        </section>
      )}
      <Banners v={v} />
      {d.best.length > 0 && (
        <section id="personal-care" className="flex flex-col gap-[20px] scroll-mt-[16px]">
          <Heading v={v} title="The crowd favorites" link="View all →" to="/products" sub="Best sellers for a reason. Discover what everyone is loving." />
          {products(d.best)}
        </section>
      )}
      {d.picks.length > 0 && (
        <section className="flex flex-col gap-[20px]">
          <Heading v={v} title="Picked for your everyday" link="View all →" to="/products" sub="A few things we think you’ll love, inspired by your recent browsing." />
          {products(d.picks)}
        </section>
      )}
    </main>
  )
}

const soon = (label: string) => toast(`${label} is coming soon`)

const footerGroups: [string, [string, string][]][] = [
  ['Discover', [['Shop all categories', '/products'], ['Today’s deals', '/products'], ['Fresh groceries', '/grocery'], ['Restaurants near you', '/food'], ['Nexora gift cards', '/products']]],
  ['Here to help', [['Help center', ''], ['Track your order', '/account/settings'], ['Delivery & returns', ''], ['Payment options', ''], ['Contact us', '']]],
  ['Our world', [['About Nexora', ''], ['Our story', ''], ['Careers', ''], ['Sell on Nexora', '/seller/settings'], ['Become a delivery partner', '']]],
]

export function Footer({ v }: { v: V }) {
  const m = v === 'mobile'
  const divider = <div className="bg-white/[0.125] h-px w-full" />
  return (
    <footer className="bg-[#102333] w-full">
      <div className={`max-w-[1440px] mx-auto flex flex-col gap-[32px] ${pick(v, 'pt-[40px] px-[64px]', 'pt-[40px] px-[32px]', 'pt-[32px] px-[20px]')} pb-[24px]`}>
        <div className={`flex w-full ${m ? 'flex-col gap-[18px]' : 'gap-[24px] items-center'}`}>
          <div className={`flex flex-col ${m ? 'gap-[18px]' : 'flex-1 min-w-0 gap-[8px]'}`}>
            <p className={`text-white leading-[normal] ${v === 'desktop' ? 'text-[29px]' : 'text-[25px]'}`}>A little inspiration. A lot to love.</p>
            <p className={`text-[#acb6c0] text-[12px] ${m ? 'leading-[18px]' : 'leading-[normal]'}`}>{m ? 'Fresh finds, local flavors and offers worth opening.' : 'Fresh finds, local flavors and offers worth opening. Welcome to your everyday.'}</p>
          </div>
          {/* No backend: newsletter signup confirms locally and clears the field. */}
          <form onSubmit={e => {
            e.preventDefault()
            const email = e.currentTarget.elements.namedItem('email') as HTMLInputElement
            if (!email.checkValidity() || !email.value) { toast('Please enter a valid email address'); email.focus(); return }
            toast("You're on the list — welcome to Nexora!")
            e.currentTarget.reset()
          }} noValidate className={`bg-white rounded-[10px] h-[48px] flex gap-[8px] items-start pl-[15px] pr-[6px] shrink-0 ${m ? 'w-full' : 'w-[360px]'}`}>
            <input type="email" name="email" required placeholder="Enter your email address" aria-label="Email address" className={`flex-1 min-w-0 h-[15px] bg-transparent outline-none ${ink} placeholder:text-[#697482] text-[12px] leading-[normal]`} />
            <button type="submit" className="bg-[#e95c25] rounded-[7px] w-[90px] h-[36px] shrink-0 font-semibold text-white text-[12px] leading-[normal]">Join the list</button>
          </form>
        </div>
        {divider}
        <div className={`grid w-full ${pick(v, 'grid-cols-[450fr_225fr_225fr_315fr] gap-x-[32px]', 'grid-cols-[195fr_150fr_150fr_180fr] gap-x-[32px]', 'grid-cols-2 gap-[28px]')}`}>
          <div className={`flex flex-col gap-[16px] min-w-0 ${m ? 'col-span-2' : ''}`}>
            <Link to="/" className="font-extrabold text-white text-[26px] leading-[normal]">NEXORA<span className="text-[#e95c25]">.</span></Link>
            <p className="max-w-[260px] text-[#acb6c0] text-[12px] leading-[20.4px]">Everything you need. More of what you love. One place for your everyday.</p>
            <div className="relative w-[114px] h-[30px]">
              <img alt="" width={114} height={30} src={`${A}/8-12530.svg`} />
              {['Instagram', 'Facebook', 'YouTube'].map((s, i) => <button key={s} type="button" onClick={() => soon(`Nexora on ${s}`)} aria-label={s} className="absolute top-0 size-[30px]" style={{ left: i * 42 }} />)}
            </div>
          </div>
          {footerGroups.map(([title, links]) => (
            <div key={title} className="flex flex-col gap-[14px] min-w-0">
              <p className="text-white text-[12px] leading-[normal]">{title}</p>
              {links.map(([l, to]) => to
                ? <Link key={l} to={to} className="text-[#acb6c0] text-[11px] leading-[17px]">{l}</Link>
                : <button key={l} type="button" onClick={() => soon(l)} className="text-left text-[#acb6c0] text-[11px] leading-[17px]">{l}</button>)}
            </div>
          ))}
        </div>
        {divider}
        <div className={`flex flex-wrap items-center w-full text-[10px] leading-[normal] whitespace-nowrap ${m ? 'gap-[18px]' : 'justify-between'}`}>
          <p className="text-[#acb6c0]">© 2026 Nexora. All rights reserved.</p>
          <div className="flex gap-[16px] text-[#acb6c0]">{['Privacy policy', 'Terms of service', 'Cookie settings'].map(l => <button key={l} type="button" onClick={() => soon(l)}>{l === 'Cookie settings' ? 'Cookies' : l}</button>)}</div>
          <div className="flex gap-[6px]">
            {['VISA', 'Mastercard', 'Apple Pay'].map(p => <span key={p} className={`bg-white/[0.937] rounded-[4px] px-[8px] py-[5px] ${ink} text-[9px]`}>{p}</span>)}
          </div>
        </div>
      </div>
    </footer>
  )
}

export function Page({ v }: { v: V }) {
  const cart = useCartCount()
  return (
    <div className="bg-white [font-optical-sizing:none]">
      <Nav v={v} cart={cart} />
      <Content v={v} onAdd={p => addToCart(p.id).then(() => toast(`Added ${p.name} to cart`), () => {})} />
      <Footer v={v} />
    </div>
  )
}
