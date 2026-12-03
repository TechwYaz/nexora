import { useState, type ReactNode, type InputHTMLAttributes } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { egp, VAT_RATE } from '../../lib/money'
import { useDeliveryArea, openAreaPicker, toast } from '../../lib/store'
import { api, refresh } from '../../lib/api'
import { useCart, useCartCount } from '../../lib/cart'

// Prices in EGP; tax = Egyptian VAT on the items subtotal. Same fee rules as the cart page.
const plural = (n: number, w: string) => `${n} ${n === 1 ? w : w + 's'}`
const soon = (label: string) => () => toast(`${label} is coming soon`)

type V = 'd' | 't' | 'm'
const pad = { d: 'px-[64px]', t: 'px-[32px]', m: 'px-[20px]' }

function Nav({ v }: { v: V }) {
  const cats: [string, string, boolean?][] = [
    ['Electronics', '/products', true], ['Fashion', '/products?c=fashion'], ['Home', '/'], ['Groceries', '/grocery'],
    ['Fresh Food', '/grocery?cat=Fruit+%26+veg'], ['Restaurants', '/food'], ['Personal Care', '/#personal-care'], ['✦ Weekend offers', '/products', true],
  ]
  const shown = v === 'd' ? cats : cats.slice(0, 7)
  const sp = v === 'm' ? '    ' : '       '
  const navigate = useNavigate()
  const area = useDeliveryArea()
  const cartCount = useCartCount()
  const brand = (
    <Link to="/" className="flex gap-[7px] items-center shrink-0">
      <span className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[30px] font-extrabold text-[23px] leading-[normal] text-white">n</span>
      <span className="font-extrabold text-[#152536] text-[23px] leading-[normal]">NEXORA</span>
    </Link>
  )
  const location = (
    <button type="button" onClick={openAreaPicker} className="flex gap-[7px] items-center shrink-0 text-left cursor-pointer">
      <img alt="" src="/assets/checkout/83bac.svg" className="h-[17px] w-[14px]" />
      <span className="font-semibold text-[#152536] whitespace-nowrap">
        <span className="block font-normal leading-[16.2px] text-[#697482] text-[10px]">Deliver to</span>
        <span className="block leading-[16.2px] text-[12px]">{area}⌄</span>
      </span>
    </button>
  )
  const search = (
    <form role="search" onSubmit={e => {
      e.preventDefault()
      const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
      navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
    }} className={`bg-[#f5f6f8] flex ${v === 'd' ? 'flex-1 min-w-0' : 'w-full'} gap-[10px] h-[46px] items-center px-[14px] rounded-[10px] shrink-0`}>
      <span className="relative shrink-0 size-[16px]"><img alt="" src="/assets/checkout/ccfbb.svg" className="absolute left-0 top-0 size-[14.22px]" /></span>
      <input name="q" aria-label="Search" placeholder="Search products, groceries & restaurants" className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-[#152536] placeholder:text-[#697482]" />
      <button type="submit" aria-label="Search" className="bg-[#e95c25] flex items-center justify-center rounded-[7px] shrink-0 size-[30px] text-[20px] leading-[normal] text-white">→</button>
    </form>
  )
  const actions = (
    <p className="font-medium text-[#152536] text-[12px] leading-[normal] whitespace-pre shrink-0">
      <Link to="/signin">Account</Link>{'     '}<Link to="/account/settings">Orders</Link>{'     '}<Link to="/cart">Cart · {cartCount}</Link>
    </p>
  )
  return (
    <header className="bg-white flex flex-col w-full">
      <div className="bg-[#152536] flex h-[30px] items-center justify-center w-full px-[16px]">
        <p className={`${v === 'm' ? 'text-[9px]' : 'text-[11px]'} leading-[normal] text-white whitespace-nowrap truncate`}>20% OFF sitewide · Free delivery on your first EGP 1,750+ order</p>
      </div>
      <div className={`${pad[v]} pb-[16px] ${v === 'm' ? 'pt-[18px]' : 'pt-[22px]'} w-full`}>
        {v === 'd' ? (
          <div className="max-w-[1312px] mx-auto flex gap-[30px] items-center w-full">{brand}{location}{search}{actions}</div>
        ) : (
          <div className="flex flex-col gap-[18px]">
            <div className="flex items-center justify-between gap-[12px]">{brand}{location}{v === 't' && actions}</div>
            {search}
            {v === 'm' && (
              <div className="flex items-center justify-between">
                {actions}
                <button type="button" aria-label="Menu" onClick={() => navigate('/products')} className="size-[20px] cursor-pointer"><img src="/assets/checkout/menu.svg" width={20} height={20} alt="" /></button>
              </div>
            )}
          </div>
        )}
      </div>
      <nav className={`border-[#e9ecf0] border-y ${pad[v]} ${v === 'm' ? 'py-[12px]' : 'py-[14px] overflow-x-auto'} w-full`}>
        <p className={`max-w-[1312px] mx-auto font-medium text-[#152536] ${v === 'm' ? 'text-[11px] leading-[22px] whitespace-pre-wrap' : 'text-[13px] leading-[26px] whitespace-pre'}`}>
          {shown.map(([n, to, hi]) => <span key={n}><Link to={to} className={hi ? 'text-[#e95c25]' : ''}>{n}</Link>{sp}</span>)}
        </p>
      </nav>
    </header>
  )
}

function Footer({ v }: { v: V }) {
  return (
    <footer className={`bg-[#102333] ${pad[v]} py-[28px] w-full`}>
      <div className="max-w-[1312px] mx-auto flex flex-col gap-[16px]">
        <Link to="/" className="font-extrabold text-[24px] text-white leading-[29px]">NEXORA.</Link>
        <p className="leading-[19.2px] text-[#acb6c0] text-[12px]">Everything you need. More of what you love. One place for your everyday.</p>
        <p className="leading-[21.6px] text-[12px] text-white whitespace-pre-wrap">
          {['Help center', 'Delivery & returns', 'Contact us'].map((l, i) => <span key={l}>{i ? '   ·   ' : ''}<button type="button" onClick={soon(l)} className="cursor-pointer">{l}</button></span>)}
        </p>
        <div className="bg-[rgba(255,255,255,0.13)] h-px w-full" />
        <p className="leading-[18px] text-[#acb6c0] text-[10px] whitespace-pre-wrap">
          {'© 2026 Nexora. All rights reserved.    '}<button type="button" onClick={soon('Privacy policy')} className="cursor-pointer">Privacy policy</button>{'    '}<button type="button" onClick={soon('Terms of service')} className="cursor-pointer">Terms of service</button>{v === 'm' ? '\n' : '      '}{`VISA   Mastercard   Apple Pay`}
        </p>
      </div>
    </footer>
  )
}

const box = 'border border-[#e9ecf0] focus-within:border-[#e95c25] flex flex-col min-h-[64px] px-[13px] py-[9px] rounded-[10px] w-full'
const lbl = 'leading-[1.7] text-[#697482] text-[10px]'
const val = 'leading-[22.1px] text-[13px] text-[#152536] bg-transparent outline-none w-full'

function Field({ label, className = '', ...rest }: { label: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`${box} ${className}`}>
      <span className={lbl}>{label}</span>
      <input className={`${val} placeholder:text-[#a3abb5]`} {...rest} />
    </label>
  )
}

function SelectField({ label, options, name }: { label: string; options: string[]; name?: string }) {
  const [value, setValue] = useState(options[0])
  return (
    <label className={`${box} relative`}>
      <span className={lbl}>{label}</span>
      <span className={val}>{value} ⌄</span>
      <select name={name} value={value} onChange={e => setValue(e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer">
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </label>
  )
}

function Check({ children, initial }: { children: ReactNode; initial: boolean }) {
  const [on, setOn] = useState(initial)
  return (
    <label className={`leading-[18px] text-[12px] w-full cursor-pointer ${on ? 'text-[#152536]' : 'text-[#697482]'}`}>
      <input type="checkbox" checked={on} onChange={e => setOn(e.target.checked)} className="sr-only" />
      {on ? '☑' : '□'} {children}
    </label>
  )
}

function Option({ name, checked, onSelect, title, sub, fee }: { name: string; checked: boolean; onSelect: () => void; title: string; sub: string; fee: string }) {
  return (
    <label className={`border ${checked ? 'bg-[#fff0e7] border-[#e95c25]' : 'bg-white border-[#e9ecf0]'} flex gap-[12px] items-center p-[15px] rounded-[12px] w-full cursor-pointer`}>
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      <span className={`text-[19px] leading-[23px] ${checked ? 'text-[#e95c25]' : 'text-[#697482]'}`}>{checked ? '◉' : '○'}</span>
      <span className="flex flex-1 flex-col gap-[4px] min-w-0">
        <span className="font-semibold text-[#152536] text-[13px] leading-[19.5px]">{title}</span>
        <span className="text-[#697482] text-[12px] leading-[18px]">{sub}</span>
      </span>
      <span className="font-semibold text-[#152536] text-[12px] leading-[15px] whitespace-nowrap">{fee}</span>
    </label>
  )
}

const card = 'bg-white border border-[#e9ecf0] flex flex-col gap-[20px] p-[23px] rounded-[16px] w-full'
const h2 = 'font-bold leading-[24px] text-[#152536] text-[20px] w-full'
const muted = 'leading-[18px] text-[#697482] text-[12px] w-full'
const sub = 'font-semibold leading-[21px] text-[#152536] text-[14px] w-full'
const divider = <div className="bg-[#e9ecf0] h-px w-full" />

export default function CheckoutPage({ v }: { v: V }) {
  const [shipping, setShipping] = useState<'standard' | 'express'>('standard')
  const [grocery, setGrocery] = useState('today')
  const [meal, setMeal] = useState('asap')
  const [pay, setPay] = useState('card')
  const navigate = useNavigate()
  const { data } = useCart()
  const [placing, setPlacing] = useState(false)
  const EXPRESS = data?.fees.express ?? 0
  const items = data?.items ?? []
  // only delivery groups that have items in the cart
  const groups = (data?.groups ?? []).map(g => ({ ...g, items: items.filter(x => x.group === g.key) })).filter(g => g.items.length)
  const group = (k: string) => groups.find(g => g.key === k)
  const [shop, groc, food] = [group('shop'), group('grocery'), group('food')]
  const count = items.reduce((s, x) => s + x.qty, 0)
  const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0)
  const vat = Math.round(subtotal * VAT_RATE)
  const service = items.length ? data?.fees.service ?? 0 : 0
  const shipFee = !shop ? 0 : shipping === 'express' ? EXPRESS : shop.fee
  const fees = { grocery: groc?.fee ?? 0, food: food?.fee ?? 0 }
  const total = egp(subtotal + shipFee + fees.grocery + fees.food + service + vat)
  const free = (n: number) => (n ? egp(n) : 'FREE')
  const m = v === 'm'
  const d = v === 'd'

  return (
    <div className="bg-white flex flex-col w-full">
      <Nav v={v} />
      <main className={`${pad[v]} ${m ? 'pt-[24px] pb-[40px]' : 'pt-[32px] pb-[64px]'} w-full`}>
        {/* no backend: placing the order just confirms locally */}
        <form onSubmit={e => {
          e.preventDefault()
          if (!items.length || placing) return
          // Card fields have no `name`, so they are never sent here: card data must go to the payment provider, not our API.
          const form = Object.fromEntries(new FormData(e.currentTarget))
          setPlacing(true)
          api('orders', 'POST', { ...form, shipping, grocery, meal, payment: pay })
            .then(() => { void refresh('cart'); toast('Order placed — thank you!'); navigate('/') })
            .catch(() => toast('We couldn’t place your order. Please try again.'))
            .finally(() => setPlacing(false))
        }} className={`max-w-[1312px] mx-auto flex flex-col ${m ? 'gap-[24px]' : 'gap-[32px]'}`}>
          <div className="flex flex-col gap-[12px]">
            <p className="leading-[18px] text-[#697482] text-[12px]"><Link to="/">Home</Link> / <Link to="/cart">Cart</Link> / Checkout</p>
            <h1 className={`font-bold text-[#152536] ${m ? 'text-[28px] leading-[33.6px]' : 'text-[36px] leading-[43.2px]'}`}>A few details. Then it’s yours.</h1>
            <p className="leading-[21px] text-[#697482] text-[14px]">Secure checkout for your everyday essentials.</p>
          </div>
          <div className={`bg-[#fff0e7] flex ${m ? 'gap-[20px]' : 'gap-[36px]'} p-[16px] rounded-[12px] text-[13px] leading-[16px] whitespace-nowrap`}>
            <Link to="/cart" className="text-[#347658]">✓ Cart</Link>
            <p className="font-semibold text-[#e95c25]">② Checkout</p>
            <p className="text-[#697482]">③ Enjoy</p>
          </div>
          <div className={`flex ${d ? 'flex-row items-start gap-[32px]' : 'flex-col gap-[28px]'}`}>
            <div className="flex flex-1 flex-col gap-[24px] min-w-0 w-full">
              <section className={card}>
                <h2 className={h2}>1. Contact &amp; delivery address</h2>
                <div className={`grid ${m ? 'grid-cols-1' : 'grid-cols-2'} gap-[16px]`}>
                  <Field name="firstName" required label="First name" placeholder="Alex" autoComplete="given-name" />
                  <Field name="lastName" required label="Last name" placeholder="Morgan" autoComplete="family-name" />
                  <Field name="email" required label="Email address" placeholder="you@email.com" type="email" autoComplete="email" className={d ? 'col-start-1' : ''} />
                  <Field name="phone" required label="Phone number" placeholder="+20 1XX XXX XXXX" type="tel" autoComplete="tel" className={d ? 'col-start-1' : ''} />
                </div>
                <Field name="street" required label="Street address" placeholder="Street and number" autoComplete="address-line1" />
                <Field name="apartment" label="Apartment, suite, etc." placeholder="Apt, floor" autoComplete="address-line2" />
                <div className={`grid ${m ? 'grid-cols-1' : 'grid-cols-3'} gap-[16px]`}>
                  <Field name="city" required label="City" defaultValue="Alexandria" autoComplete="address-level2" />
                  <SelectField name="governorate" label="Governorate" options={['Alexandria', 'Cairo', 'Giza', 'Beheira', 'Matrouh']} />
                  <Field name="postalCode" label="Postal code" placeholder="21615" inputMode="numeric" autoComplete="postal-code" />
                </div>
                <label className={box}>
                  <span className={lbl}>Delivery instructions (optional)</span>
                  <textarea name="instructions" rows={1} placeholder="e.g. Ring the buzzer, leave at my door" className={`${val} resize-none [field-sizing:content]`} />
                </label>
                <Check initial>Save this address for next time</Check>
              </section>

              <section className={card}>
                <h2 className={h2}>2. Choose your deliveries</h2>
                <p className={muted}>Your shopping, groceries and meal arrive separately.</p>
                {!groups.length && <p className={muted}>Your cart is empty.</p>}
                {shop && <>
                  <p className={sub}>{shop.title} · {shop.items.map(x => x.name).join(', ')}</p>
                  <Option name="shipping" checked={shipping === 'standard'} onSelect={() => setShipping('standard')} title="Standard delivery" sub={shop.when} fee={free(shop.fee)} />
                  <Option name="shipping" checked={shipping === 'express'} onSelect={() => setShipping('express')} title="Express delivery" sub="Tomorrow · 9 AM–6 PM" fee={egp(EXPRESS)} />
                </>}
                {groc && <>
                  {shop && divider}
                  <p className={sub}>{groc.title} · {plural(groc.items.reduce((s, x) => s + x.qty, 0), 'item')}</p>
                  <Option name="grocery" checked={grocery === 'today'} onSelect={() => setGrocery('today')} title={groc.when} sub="Temperature-controlled delivery" fee={free(groc.fee)} />
                  <SelectField name="grocerySlot" label="Change grocery time slot" options={['Today, 5–6 PM', 'Today, 6–7 PM', 'Today, 7–8 PM', 'Tomorrow, 9–10 AM']} />
                  <Check initial>Contact me before making substitutions</Check>
                </>}
                {food && <>
                  {(shop || groc) && divider}
                  <p className={sub}>{food.title} · {plural(food.items.reduce((s, x) => s + x.qty, 0), 'item')}</p>
                  <Option name="meal" checked={meal === 'asap'} onSelect={() => setMeal('asap')} title={food.when} sub="Prepared fresh when your order is placed" fee={free(food.fee)} />
                  <p className="leading-[16.5px] text-[#697482] text-[11px] w-full">Restaurant orders cannot be changed once preparation begins.</p>
                </>}
              </section>

              <section className={card}>
                <h2 className={h2}>3. Payment details</h2>
                <p className={muted}>Your payment information is encrypted and secure.</p>
                <div role="radiogroup" className="flex flex-wrap gap-[8px]">
                  {[['card', 'Credit / debit card', 'min-w-[143px]'], ['apple', 'Apple Pay', 'min-w-[81px]'], ['paypal', 'PayPal', 'min-w-[63px]']].map(([id, name, w]) => (
                    <button key={id} type="button" role="radio" aria-checked={pay === id} onClick={() => setPay(id)}
                      className={`${w} text-left border px-[11px] py-[8px] rounded-[8px] text-[12px] leading-[15px] whitespace-nowrap ${pay === id ? 'bg-[#fff0e7] border-[#e95c25] font-semibold text-[#e95c25]' : 'bg-white border-[#e9ecf0] text-[#152536]'}`}>
                      {pay === id ? `◉ ${name}` : name}
                    </button>
                  ))}
                </div>
                <Field label="Name on card" placeholder="Name as it appears on card" autoComplete="cc-name" />
                <Field label="Card number" placeholder="1234  5678  9012  3456" inputMode="numeric" autoComplete="cc-number" />
                <div className="flex gap-[16px]">
                  <Field label="Expiry date" placeholder="MM / YY" autoComplete="cc-exp" className="flex-1 min-w-0" />
                  <Field label="Security code" placeholder="CVC" type="password" inputMode="numeric" maxLength={4} autoComplete="cc-csc" className="flex-1 min-w-0" />
                </div>
                <Check initial>Billing address is the same as delivery address</Check>
                <Check initial={false}>Save this card securely for future orders</Check>
              </section>
            </div>

            <aside className={`flex flex-col ${d ? 'gap-[20px] w-[400px] shrink-0' : 'gap-[28px] w-full'}`}>
              <section className={`${card} !gap-[18px] shadow-[0px_4px_16px_0px_rgba(21,37,54,0.027)]`}>
                <h2 className="font-bold leading-[26.4px] text-[#152536] text-[22px]">Order review</h2>
                <p className={muted}>{plural(count, 'item')} · {groups.length} separate {groups.length === 1 ? 'delivery' : 'deliveries'}</p>
                {divider}
                <div className="flex gap-[12px] text-[#152536]">
                  <div className="flex-1 min-w-0 text-[11px] leading-[30px]">
                    {items.map(x => <p key={x.id}><Link to={`/product/${x.productId}`}>{x.qty} × {x.name}</Link></p>)}
                  </div>
                  <div className="text-[12px] text-right whitespace-nowrap leading-[30px]">
                    {items.map(x => <p key={x.id}>{egp(x.price * x.qty)}</p>)}
                  </div>
                </div>
                {divider}
                <div className="flex gap-[12px] text-[13px] leading-[32px]">
                  <div className="flex-1 min-w-0 text-[#697482]">
                    <p>Items subtotal</p><p>Shopping delivery</p><p>Grocery delivery</p><p>Restaurant delivery</p><p>Service fee</p><p>VAT (14%)</p>
                  </div>
                  <div className="font-medium text-[#152536] text-right whitespace-nowrap">
                    <p>{egp(subtotal)}</p><p>{free(shipFee)}</p><p>{free(fees.grocery)}</p><p>{free(fees.food)}</p><p>{egp(service)}</p><p>{egp(vat)}</p>
                  </div>
                </div>
                {divider}
                <div className="flex gap-[12px] items-center text-[#152536]">
                  <p className="flex-1 font-semibold leading-[27px] text-[18px]">Total</p>
                  <p className="font-bold text-[22px] leading-[27px] whitespace-nowrap">{total}</p>
                </div>
                <button type="submit" disabled={!items.length || placing} className="bg-[#e95c25] border border-[#e95c25] flex h-[46px] items-center justify-center px-[20px] rounded-[10px] w-full font-semibold text-[14px] leading-[normal] text-white cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed">
                  {placing ? 'Placing order…' : `Place order · ${total}`}
                </button>
                <p className="leading-[16.5px] text-[#697482] text-[11px]">By placing your order, you agree to our Terms of service.</p>
              </section>
              {d ? (
                <section className={card}>
                  <h2 className={h2}>Need a hand?</h2>
                  <p className="leading-[19.5px] text-[#697482] text-[13px]">Our team is here for you, every day from 7 AM to 11 PM.</p>
                  <button type="button" onClick={() => toast('Chat is coming soon — call us on +20 3 123 4567')} className="cursor-pointer text-left font-semibold leading-[19.5px] text-[#e95c25] text-[13px]">Chat with us →</button>
                </section>
              ) : (
                <p className="leading-[18px] text-[#697482] text-[12px]">Need a hand? Visit our Help center or chat with us.</p>
              )}
            </aside>
          </div>
        </form>
      </main>
      <Footer v={v} />
    </div>
  )
}
