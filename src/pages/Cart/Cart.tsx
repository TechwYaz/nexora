import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { egp, VAT_RATE } from '../../lib/money'
import { useDeliveryArea, openAreaPicker, toast } from '../../lib/store'

// Nav/footer mirror the shared Figma "Store navigation"/"Footer" components (same as SignIn page), kept local per page.
type V = 'd' | 't' | 'm'
const A = '/assets/cart'
const categories = ['Fashion', 'Home', 'Groceries', 'Fresh Food', 'Restaurants', 'Personal Care']
const categoryTo: Record<string, string> = { Home: '/', Fashion: '/products?c=fashion', 'Personal Care': '/#personal-care', Groceries: '/grocery', 'Fresh Food': '/grocery?cat=Fruit+%26+veg', Restaurants: '/food' }
const pad = { d: 'px-[64px]', t: 'px-[32px]', m: 'px-[20px]' }

function Nav({ v, count }: { v: V; count: number }) {
  const navigate = useNavigate()
  const area = useDeliveryArea()
  const [q, setQ] = useState('')
  const go = () => {
    navigate('/products')
    if (q.trim()) toast(`Showing results for "${q.trim()}"`)
  }
  const search = (
    // no backend: search just opens the product list
    <form role="search" onSubmit={e => { e.preventDefault(); go() }} className="bg-[#f5f6f8] flex flex-1 gap-[10px] h-[46px] items-center min-w-0 px-[14px] rounded-[10px]">
      <img alt="" className="shrink-0 size-[14px] mb-[2px] mr-[2px]" src={`${A}/ccfbb.svg`} />
      <input aria-label="Search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search products, groceries & restaurants"
        className="flex-1 min-w-0 bg-transparent outline-none text-[#152536] placeholder:text-[#697482] text-[12px]" />
      <button type="submit" aria-label="Search" className="bg-[#e95c25] flex items-center justify-center rounded-[7px] shrink-0 size-[30px] text-[20px] text-white cursor-pointer">→</button>
    </form>
  )
  const brand = (
    <Link to="/" className="flex gap-[7px] items-center shrink-0">
      <span className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[30px] font-extrabold text-[23px] text-white">n</span>
      <span className="font-extrabold text-[#152536] text-[23px]">NEXORA</span>
    </Link>
  )
  const location = (
    <button type="button" onClick={openAreaPicker} className="flex gap-[7px] items-center shrink-0 text-left cursor-pointer">
      <img alt="" className="h-[17px] w-[14px]" src={`${A}/83bac.svg`} />
      <div className="font-semibold text-[#152536]">
        <p className="font-normal leading-[15.5px] text-[#697482] text-[10px]">Deliver to</p>
        <p className="leading-[15.5px] text-[12px] whitespace-nowrap">{area}⌄</p>
      </div>
    </button>
  )
  const actions = (
    <nav className="flex gap-[17px] font-medium text-[#152536] text-[12px] shrink-0">
      <Link to="/signin">Account</Link>
      <Link to="/account/settings">Orders</Link>
      <Link to="/cart">Cart · {count}</Link>
    </nav>
  )
  return (
    <header className="bg-white flex flex-col w-full">
      <div className="bg-[#152536] flex h-[30px] items-center justify-center w-full px-[16px]">
        <p className={`text-white text-center truncate ${v === 'm' ? 'text-[9px]' : 'text-[11px]'}`}>20% OFF sitewide · Free delivery on your first EGP 1,750+ order</p>
      </div>
      {v === 'd' ? (
        <div className={`flex gap-[30px] items-center pt-[22px] pb-[16px] w-full max-w-[1440px] mx-auto ${pad.d}`}>
          {brand}{location}{search}{actions}
        </div>
      ) : (
        <div className={`flex flex-col gap-[18px] pb-[16px] w-full ${v === 'm' ? 'pt-[18px]' : 'pt-[22px]'} ${pad[v]}`}>
          <div className="flex items-center justify-between gap-[16px]">{brand}{location}{v === 't' && actions}</div>
          <div className="flex">{search}</div>
          {v === 'm' && (
            <div className="flex h-[20px] items-center justify-between">
              {actions}
              <button type="button" aria-label="Menu" onClick={() => navigate('/products')} className="size-[20px] cursor-pointer"><img alt="" src={`${A}/menu.svg`} width={20} height={20} /></button>
            </div>
          )}
        </div>
      )}
      <div className="border-[#e9ecf0] border-y w-full">
        <nav className={`flex font-medium text-[#152536] max-w-[1440px] mx-auto ${pad[v]} ${v === 'm'
          ? 'flex-wrap gap-x-[12px] py-[11px] text-[11px] leading-[2]'
          : 'gap-[22px] py-[13px] overflow-x-auto whitespace-nowrap text-[13px] leading-[2]'}`}>
          <Link to="/products" className="text-[#e95c25]">Electronics</Link>
          {categories.map(c => <Link key={c} to={categoryTo[c] ?? '/products'}>{c}</Link>)}
          {v === 'd' && <Link to="/products" className="text-[#e95c25]">✦ Weekend offers</Link>}
        </nav>
      </div>
    </header>
  )
}

// Pages that don't exist yet: say so instead of a dead link.
const soon = (label: string) => (
  <button type="button" onClick={() => toast(`${label} is coming soon`)} className="cursor-pointer hover:underline">{label}</button>
)

function Footer({ v }: { v: V }) {
  return (
    <footer className="bg-[#102333] w-full">
      <div className={`flex flex-col gap-[16px] py-[28px] max-w-[1440px] mx-auto ${pad[v]}`}>
        <Link to="/" className="font-extrabold text-[24px] text-white">NEXORA.</Link>
        <p className="leading-[1.6] text-[#acb6c0] text-[12px]">Everything you need. More of what you love. One place for your everyday.</p>
        <p className="leading-[1.8] text-[12px] text-white whitespace-pre-wrap">{soon('Help center')}{'   ·   '}{soon('Delivery & returns')}{'   ·   '}{soon('Contact us')}</p>
        <div className="bg-[rgba(255,255,255,0.13)] h-px w-full" />
        <p className="leading-[1.8] text-[#acb6c0] text-[10px] whitespace-pre-wrap">{'© 2026 Nexora. All rights reserved.    '}{soon('Privacy policy')}{'    '}{soon('Terms of service')}{`${v === 'm' ? '\n' : '      '}VISA   Mastercard   Apple Pay`}</p>
      </div>
    </footer>
  )
}

type Group = 'shop' | 'grocery' | 'food'
type Item = { id: string; group: Group; name: string; sub: string; price: number; qty: number; img: string }

const initialItems: Item[] = [
  { id: 'q45', group: 'shop', name: 'Soundcore Space Q45', sub: 'Champagne · Headphones only', price: 5000, qty: 1, img: 'dbce1.png' },
  { id: 'avo', group: 'grocery', name: 'Organic Hass avocados', sub: 'Perfectly ripe · Pack of 3', price: 250, qty: 2, img: 'd5bc7.png' },
  { id: 'straw', group: 'grocery', name: 'Sweet strawberries', sub: 'Farm fresh · 450 g', price: 200, qty: 1, img: 'b26ca.png' },
  { id: 'bowl', group: 'food', name: 'Harvest grain bowl', sub: 'Brown rice · Lemon tahini', price: 625, qty: 1, img: '70ffe.png' },
]

const groups: { key: Group; title: string; when: string; fee: number; note?: string }[] = [
  { key: 'shop', title: 'Shopping', when: 'Standard delivery · Mon, Oct 19', fee: 0 },
  { key: 'grocery', title: 'Fresh groceries', when: 'Today, Oct 16 · 5–6 PM', fee: 200, note: 'Substitutions: Contact me before replacing an item.' },
  { key: 'food', title: 'Green Bowl Kitchen', when: 'ASAP · 15–25 min', fee: 0, note: 'Prepared fresh. Delivered separately from your groceries.' },
]

const SERVICE_FEE = 75 // EGP
const PROMO = 'ALEX10' // 10% off items subtotal
const money = egp
const fee = (n: number) => (n ? money(n) : 'FREE')
const plural = (n: number, w: string, ws = w + 's') => `${n} ${n === 1 ? w : ws}`

export default function CartPage({ v }: { v: V }) {
  const [items, setItems] = useState(initialItems)
  const [code, setCode] = useState('')
  const [promo, setPromo] = useState(false)
  const applyCode = () => {
    if (code.trim().toUpperCase() === PROMO) {
      setPromo(true)
      toast('ALEX10 applied — 10% off your items')
    } else toast('That code isn’t valid')
  }
  const setQty = (id: string, d: number) => setItems(xs => xs.map(x => (x.id === id ? { ...x, qty: Math.max(1, x.qty + d) } : x)))
  const remove = (id: string) => setItems(xs => xs.filter(x => x.id !== id))

  const active = groups.filter(g => items.some(x => x.group === g.key))
  const count = items.reduce((s, x) => s + x.qty, 0)
  const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0)
  const feeOf = (k: Group) => (active.some(g => g.key === k) ? groups.find(g => g.key === k)!.fee : 0)
  const service = items.length ? SERVICE_FEE : 0
  const vat = Math.round(subtotal * VAT_RATE)
  const discount = promo ? Math.round(subtotal * 0.1) : 0
  const total = subtotal - discount + feeOf('shop') + feeOf('grocery') + feeOf('food') + service + vat
  const deliveries = plural(active.length, 'separate delivery', 'separate deliveries')

  const m = v === 'm'
  const area = useDeliveryArea()
  const btn = 'flex h-[46px] items-center justify-center px-[20px] rounded-[10px] border font-semibold text-[14px] whitespace-nowrap'

  const summary = (
    <div className={`flex flex-col gap-[20px] ${v === 'd' ? 'w-[400px] shrink-0' : 'w-full'}`}>
      <div className="bg-white border border-[#e9ecf0] flex flex-col gap-[18px] p-[23px] rounded-[16px] shadow-[0px_4px_16px_0px_rgba(21,37,54,0.03)] w-full">
        <h2 className="font-bold leading-[1.2] text-[#152536] text-[22px]">Order summary</h2>
        <p className="leading-[1.5] text-[#697482] text-[12px]">{plural(count, 'item')} · {deliveries}</p>
        <div className="bg-[#e9ecf0] h-px w-full" />
        <dl className="grid grid-cols-[1fr_auto] gap-x-[12px] text-[13px] leading-[32px]">
          {[
            ['Items subtotal', money(subtotal)],
            ['Shopping delivery', fee(feeOf('shop'))],
            ['Grocery delivery', fee(feeOf('grocery'))],
            ['Restaurant delivery', fee(feeOf('food'))],
            ['Service fee', money(service)],
            ['VAT (14%)', money(vat)],
            ...(discount ? [[`Promo ${PROMO}`, '−' + money(discount)]] : []),
          ].map(([k, val]) => [
            <dt key={k} className="text-[#697482]">{k}</dt>,
            <dd key={k + 'v'} className="font-medium text-[#152536] text-right whitespace-nowrap">{val}</dd>,
          ])}
        </dl>
        <div className="bg-[#e9ecf0] h-px w-full" />
        <div className="flex gap-[12px] items-center text-[#152536]">
          <p className="flex-1 font-semibold leading-[1.5] text-[18px]">Total</p>
          <p className="font-bold text-[22px] whitespace-nowrap">{money(total)}</p>
        </div>
        <Link to="/checkout" className={`${btn} bg-[#e95c25] border-[#e95c25] text-white w-full`}>Continue to checkout →</Link>
        <p className="leading-[1.5] text-[#697482] text-[11px]">Secure checkout · All major cards accepted</p>
      </div>
      <form onSubmit={e => { e.preventDefault(); applyCode() }} className="border border-[#e9ecf0] flex flex-col gap-[12px] p-[19px] rounded-[16px] w-full">
        <label className="border border-[#e9ecf0] flex flex-col min-h-[64px] px-[13px] py-[9px] rounded-[10px] focus-within:border-[#e95c25]">
          <span className="leading-[1.7] text-[#697482] text-[10px]">Have a promo code?</span>
          <input name="promo" value={code} onChange={e => setCode(e.target.value)} placeholder="Enter promo code" className="leading-[1.7] text-[13px] text-[#152536] placeholder:text-[#152536] outline-none bg-transparent" />
        </label>
        <button type="submit" className={`${btn} bg-white border-[#e9ecf0] text-[#152536] w-full cursor-pointer`}>Apply code</button>
      </form>
      <div className="flex flex-col gap-[12px] leading-[1.5] text-[#697482] text-[12px]">
        <p>✓ Safe &amp; secure payments</p>
        <p>✓ Easy returns on eligible shopping items</p>
        <p>✓ Freshness guaranteed on groceries</p>
      </div>
    </div>
  )

  return (
    // Figma "normal" line-height is CSS normal (not Tailwind's leading-normal = 1.5)
    <div className="bg-white flex flex-col w-full leading-[normal]">
      <Nav v={v} count={count} />
      <main className={`flex flex-col w-full max-w-[1440px] mx-auto ${m ? 'gap-[24px] pt-[24px] pb-[40px]' : 'gap-[32px] pt-[32px] pb-[64px]'} ${pad[v]}`}>
        <div className="flex flex-col gap-[12px]">
          <p className="leading-[1.5] text-[#697482] text-[12px]"><Link to="/">Home</Link> / Your cart</p>
          <h1 className={`font-bold text-[#152536] ${m ? 'text-[28px] leading-[34px]' : 'text-[36px] leading-[43px]'}`}>Your everyday, in one cart</h1>
          <p className="leading-[1.5] text-[#697482] text-[14px]">{plural(count, 'item')} you’ll love. {plural(active.length, 'delivery', 'deliveries')}, thoughtfully coordinated.</p>
        </div>
        <div className={`bg-[#fff0e7] flex p-[16px] rounded-[12px] text-[13px] whitespace-nowrap ${m ? 'gap-[20px]' : 'gap-[36px]'}`}>
          <p className="font-semibold leading-[16px] text-[#e95c25]">① Cart</p>
          <p className="leading-[16px] text-[#697482]">② Checkout</p>
          <p className="leading-[16px] text-[#697482]">③ Enjoy</p>
        </div>
        <div className={`flex items-start w-full ${v === 'd' ? 'gap-[32px]' : 'flex-col gap-[28px]'}`}>
          <div className="flex flex-1 flex-col gap-[24px] min-w-0 w-full">
            <div className="bg-[#f5f6f8] flex gap-[12px] items-start p-[18px] rounded-[12px]">
              <div className="flex flex-1 flex-col gap-[4px] leading-[1.5] min-w-0">
                <p className="font-semibold text-[#152536] text-[13px]">Delivering to {area}</p>
                <p className="text-[#697482] text-[12px]">24 Fawzy Moaz St, Smouha</p>
              </div>
              <button type="button" onClick={openAreaPicker} className="font-semibold text-[#e95c25] text-[12px] cursor-pointer">Change</button>
            </div>
            {active.map(g => {
              const gi = items.filter(x => x.group === g.key)
              return (
                <section key={g.key} className="border border-[#e9ecf0] flex flex-col gap-[18px] p-[19px] rounded-[16px]">
                  <div className="flex gap-[12px] items-center">
                    <div className="flex flex-1 flex-col gap-[6px] min-w-0">
                      <h2 className="font-bold leading-[22px] text-[#152536] text-[18px]">{g.title} · {plural(gi.reduce((s, x) => s + x.qty, 0), 'item')}</h2>
                      <p className="leading-[1.5] text-[#697482] text-[12px]">{g.when}</p>
                    </div>
                    <p className="font-semibold text-[#347658] text-[12px] whitespace-nowrap">{fee(g.fee)}</p>
                  </div>
                  {gi.map(x => (
                    <div key={x.id} className="flex flex-col gap-[18px]">
                      <div className="bg-[#e9ecf0] h-px w-full" />
                      <div className={`flex items-start py-[8px] ${m ? 'gap-[12px]' : 'gap-[20px]'}`}>
                        <Link to="/product" className="shrink-0">
                          <img alt={x.name} src={`${A}/${x.img}`} className={`object-cover rounded-[12px] ${m ? 'h-[82px] w-[78px]' : 'size-[100px]'}`} />
                        </Link>
                        <div className="flex flex-1 flex-col gap-[10px] min-w-0">
                          <Link to="/product" className={`font-semibold text-[#152536] ${m ? 'text-[13px] leading-[20px]' : 'text-[15px] leading-[23px]'}`}>{x.name}</Link>
                          <p className="leading-[1.5] text-[#697482] text-[12px]">{x.sub}</p>
                          <p className="leading-[1.5] text-[#697482] text-[12px]">{money(x.price)} each</p>
                          <div className="flex items-center justify-between">
                            <div className="border border-[#e9ecf0] flex h-[34px] items-center px-[10px] rounded-[8px] font-semibold text-[13px] text-[#152536]">
                              <button type="button" aria-label={`Decrease ${x.name}`} onClick={() => setQty(x.id, -1)} disabled={x.qty <= 1} className="text-[#697482]">−</button>
                              <span className="whitespace-pre" aria-live="polite">{`   ${x.qty}   `}</span>
                              <button type="button" aria-label={`Increase ${x.name}`} onClick={() => setQty(x.id, 1)} className="text-[#e95c25]">+</button>
                            </div>
                            <button type="button" onClick={() => remove(x.id)} className="text-[#697482] text-[11px] whitespace-nowrap">Remove</button>
                            <p className={`font-bold text-[#152536] whitespace-nowrap ${m ? 'text-[15px]' : 'text-[18px]'}`}>{money(x.price * x.qty)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {g.note && <p className="leading-[1.5] text-[#697482] text-[11px]">{g.note}</p>}
                </section>
              )
            })}
            <Link to="/products" className={`${btn} bg-white border-[#e9ecf0] text-[#152536] self-start`}>← Continue shopping</Link>
          </div>
          {summary}
        </div>
      </main>
      <Footer v={v} />
    </div>
  )
}
