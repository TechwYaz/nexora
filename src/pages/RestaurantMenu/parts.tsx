import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { egp } from '../../lib/money'
import { useDeliveryArea, openAreaPicker, toast } from '../../lib/store'

// d = Desktop 1440 frame, t = Tablet 834 frame, m = Mobile 390 frame
export type Bp = 'd' | 't' | 'm'

const A = '/assets/restaurant-menu'
const img = (ref: string) => `/img/${ref}.webp`

type Dish = { id: string; name: string; desc: string; tag: string; price: number; img: string; mimg: string }
type Group = { title: string; copy: string; dishes: Dish[] }

const GROUPS: Group[] = [
  { title: 'Signature bowls', copy: 'Your feel-good favorites, made fresh to order.', dishes: [
    { id: 'harvest', name: 'Harvest grain bowl', desc: 'Roasted chickpeas, sweet potato, avocado, brown rice & lemon tahini.', tag: 'Brown rice · Lemon tahini', price: 625, img: '45b460c92a08bf35ab8250321ebd779d0fe0713e', mimg: '45b460c92a08bf35ab8250321ebd779d0fe0713e' },
    { id: 'med', name: 'Mediterranean bowl', desc: 'Crispy falafel, hummus, cucumber, quinoa, pickled onion & herb dressing.', tag: 'Vegetarian · 580 cal', price: 575, img: '43f47748a7ad2cea1f5d874bff9e48419fc226a2', mimg: 'c81515037c11472a542d0a87f536a6ce14b9fb87' },
  ] },
  { title: 'Fresh salads', copy: 'Crisp greens, generous toppings, house-made dressings.', dishes: [
    { id: 'kale', name: 'Kale chicken Caesar', desc: 'Grilled chicken, baby kale, parmesan, sourdough croutons & Caesar dressing.', tag: 'Protein rich · 490 cal', price: 598, img: '64f5a1457bba71f96f04636c71180ad05a0ee9a1', mimg: 'bd3d9dfd3c20377ee2804b21b574538c6a323e91' },
    { id: 'green', name: 'The all-green salad', desc: 'Baby spinach, avocado, edamame, cucumber, seeds & green goddess dressing.', tag: 'Vegan · 410 cal', price: 525, img: 'a54137da75a2cf8a573c18d12432c5d430453eee', mimg: 'c9418cbce2f7715c15ea86219fec41f117eace53' },
  ] },
  { title: 'Something on the side', copy: 'A little extra deliciousness.', dishes: [
    { id: 'hummus', name: 'Hummus & warm pita', desc: 'Creamy chickpea hummus, extra virgin olive oil and warm whole-wheat pita.', tag: 'Vegetarian · 320 cal', price: 225, img: '94db5d494b3f319c41aed9bad32a7577f04fe8d5', mimg: '02b1f5ca2fcbe90743cd00f67538289fd70c07f6' },
    { id: 'soup', name: 'Roasted tomato soup', desc: 'Slow-roasted tomatoes, basil & a swirl of olive oil. Served with sourdough.', tag: 'Vegan · 240 cal', price: 275, img: 'd4023aa847884dd2d7b78c76e343eb5e16ba7055', mimg: '904f015aa28fe529d6bd198bbf39bbd669faea08' },
  ] },
  { title: 'Drinks', copy: 'Freshly squeezed, perfectly refreshing.', dishes: [
    { id: 'lemonade', name: 'House lemonade', desc: 'Fresh lemon, a touch of honey and filtered water. Served chilled.', tag: 'Freshly made · 355 ml', price: 175, img: 'dbc162dabffc8d2b4fe505663e3e106bb1c66172', mimg: '2f4e1c62710c96f4fb14b34659b30bfaace03874' },
    { id: 'water', name: 'Sparkling mineral water', desc: 'Crisp, naturally sparkling mineral water in a chilled glass bottle.', tag: 'Unsweetened · 330 ml', price: 125, img: '8bdaddf0e2efd5be710ac263e266a389c64585c0', mimg: 'b3e4142c8f8cc57075aa7064d7a7a779ad5e8caf' },
  ] },
]
const DISHES = GROUPS.flatMap((g) => g.dishes)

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
      <Link to="/account/settings">Account</Link>{'     '}<Link to="/account/settings" onClick={() => toast('Order history is coming soon')}>Orders</Link>{'     '}<Link to="/cart">Cart · 5</Link>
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
      <img src={img(bp === 'm' ? dish.mimg : dish.img)} alt={dish.name} className={`shrink-0 object-cover rounded-[12px] ${bp === 'm' ? 'w-[96px] h-[112px]' : 'w-[108px] h-[124px]'}`} />
    </div>
  )
}

function Basket({ cart, setQty }: { cart: Record<string, number>; setQty: (id: string, n: number) => void }) {
  const items = DISHES.filter((d) => cart[d.id] > 0)
  const subtotal = items.reduce((s, d) => s + d.price * cart[d.id], 0)
  const divider = <div className="h-px bg-[#e9ecf0]" />
  return (
    <aside className="flex flex-col gap-[18px] p-[23px] border border-[#e9ecf0] rounded-[16px]">
      <h2 className={`${ink} text-[20px] font-bold leading-[24px]`}>Your Green Bowl order</h2>
      <p className={`${mute} text-[12px] leading-[18px]`}>Delivery · 15–25 min · Free delivery</p>
      {divider}
      {items.length === 0 && <p className={`${mute} text-[13px] leading-[19.5px]`}>Your basket is empty.</p>}
      {DISHES.map((d) => (
        <div key={d.id} className={cart[d.id] > 0 ? 'contents' : 'hidden'}>
          <p className={`${ink} text-[14px] font-semibold leading-[21px]`}>{d.name}</p>
          <p className={`${mute} text-[12px] leading-[18px]`}>{d.tag}</p>
          <div className="flex items-center justify-between">
            <Stepper qty={cart[d.id]} onChange={(n) => setQty(d.id, n)} />
            <p className={`${ink} text-[16px] font-semibold leading-[normal] whitespace-nowrap`}>{egp(d.price * cart[d.id])}</p>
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
  const [cart, setCart] = useState<Record<string, number>>({ harvest: 1 })
  const [active, setActive] = useState(GROUPS[0].title)
  const setQty = (id: string, n: number) => setCart((c) => ({ ...c, [id]: Math.max(0, n) }))
  const gid = (i: number) => `rm-${bp}-group-${i}`
  const go = (i: number) => { setActive(GROUPS[i].title); document.getElementById(gid(i))?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

  const menu = (
    <div className="flex flex-col gap-[32px] flex-1 min-w-0">
      {GROUPS.map((g, i) => (
        <section key={g.title} id={gid(i)} className="flex flex-col gap-[16px] scroll-mt-[16px]">
          <h2 className={`${ink} text-[24px] font-bold leading-[28.8px]`}>{g.title}</h2>
          <p className={`${mute} text-[13px] leading-[19.5px]`}>{g.copy}</p>
          <div className={`grid gap-[16px] ${bp === 'm' ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {g.dishes.map((d) => <DishCard key={d.id} dish={d} bp={bp} qty={cart[d.id] ?? 0} setQty={(n) => setQty(d.id, n)} />)}
          </div>
        </section>
      ))}
      <p className={`${mute} text-[11px] leading-[16.5px]`}>Please tell us about any allergies before ordering. Our kitchen handles nuts, dairy, gluten and sesame.</p>
    </div>
  )
  const basket = <Basket cart={cart} setQty={setQty} />

  return (
    <div className="bg-white min-w-0">
      <Nav bp={bp} />
      <main className={`max-w-[1440px] mx-auto flex flex-col ${pad[bp]} ${bp === 'm' ? 'gap-[24px] pt-[24px] pb-[40px]' : 'gap-[32px] pt-[32px] pb-[64px]'}`}>
        <p className={`${mute} text-[12px] leading-[18px]`}><Link to="/">Home</Link> / <Link to="/food">Restaurants</Link> / Green Bowl Kitchen</p>
        <img src={img('45b460c92a08bf35ab8250321ebd779d0fe0713e')} alt="Green Bowl Kitchen" className={`w-full object-cover rounded-[20px] ${bp === 'm' ? 'h-[200px]' : 'h-[280px]'}`} />
        <div className="flex flex-col gap-[14px]">
          <div className="flex items-center justify-between">
            <h1 className={`${ink} flex-1 min-w-0 font-bold ${bp === 'm' ? 'text-[28px] leading-[33.6px]' : 'text-[36px] leading-[43.2px]'}`}>Green Bowl Kitchen</h1>
            <SaveChip />
          </div>
          <p className={`${mute} text-[14px] leading-[21px]`}>Healthy · Bowls · Salads · Fresh & feel-good</p>
          <div className="flex flex-wrap gap-[12px]">
            <Chip active>★ 4.9 (860+)</Chip><Chip>◷ 15–25 min</Chip><Chip>Free delivery</Chip><Chip>Open until 9 PM</Chip>
          </div>
          <p className={`${mute} text-[12px] leading-[18px]`}>24 Fawzy Moaz St, Smouha · 1.3 km away · <button type="button" onClick={() => toast('Green Bowl Kitchen · Open daily until 9 PM · 24 Fawzy Moaz St, Smouha')}>Restaurant info ⓘ</button></p>
        </div>
        <div className="p-[18px] rounded-[12px] bg-[#edf4ed]">
          <p className="text-[#347658] text-[13px] font-semibold leading-[19.5px]">Fresh, local, and made for you. Free delivery on your Green Bowl order.</p>
        </div>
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
