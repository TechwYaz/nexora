import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { egp } from '../../lib/money'
import { toast } from '../../lib/store'
import { api, isSignedIn, refresh, useApi } from '../../lib/api'

const A = '/assets/seller-add-product'
// whole pounds after discount
const off = (n: number, pct: number) => Math.round((n * (100 - pct)) / 100)

const NAV = [
  { label: 'Dashboard', icon: '32-90', to: '/seller/products/new', soon: 'Seller dashboard is coming soon' },
  { label: 'Products', icon: '32-97', to: '/seller/products/new', active: true },
  { label: 'Shipments', icon: '32-104', to: '/seller/products/new', soon: 'Shipments dashboard is coming soon' },
  { label: 'Settings', icon: '32-112', to: '/seller/settings' },
]

function Sidebar() {
  const company = useApi<{ name: string }>('seller/company').data?.name ?? ''
  return (
    <aside className="flex w-[248px] shrink-0 flex-col gap-[28px] border-r border-[#e9ecf0] bg-white px-[20px] py-[28px]">
      <Link to="/" className="flex items-center gap-[10px]">
        <span className="flex h-[36px] w-[36px] items-center justify-center rounded-[10px] bg-[#e95c25] text-[18px] font-bold text-white">N</span>
        <span className="flex flex-col">
          <span className="text-[18px] font-bold leading-[normal] text-[#152536]">Nexora</span>
          <span className="text-[12px] leading-[normal] text-[#697482]">Shipping portal</span>
        </span>
      </Link>
      <nav className="flex flex-col gap-[4px]">
        {NAV.map((n) => (
          <Link
            key={n.label}
            to={n.to}
            onClick={n.soon ? (e) => { e.preventDefault(); toast(n.soon) } : undefined}
            className={`flex items-center gap-[12px] rounded-[10px] p-[12px] text-[14px] leading-[normal] ${n.active ? 'bg-[#fff4ee] font-bold text-[#152536]' : 'font-semibold text-[#697482]'}`}
          >
            <img src={`${A}/${n.icon}.svg`} width={20} height={20} alt="" />
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="flex-1" />
      <div className="flex items-center gap-[10px]">
        <span className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#fff4ee] text-[12px] font-bold text-[#152536]">{company.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</span>
        <span className="flex flex-col">
          <span className="text-[13px] font-semibold leading-[normal] text-[#152536]">{company}</span>
          <span className="text-[12px] leading-[normal] text-[#697482]">Shipping partner</span>
        </span>
      </div>
    </aside>
  )
}

const inputCls = 'w-full min-w-0 appearance-none bg-transparent p-0 text-[15px] leading-[18px] text-[#152536] outline-none'

function Field({ label, children, className = '', box = 'border border-[#e9ecf0] bg-white' }: { label: string; children: ReactNode; className?: string; box?: string }) {
  return (
    <label className={`flex h-[80px] flex-col gap-[6px] ${className}`}>
      <span className="text-[13px] font-semibold leading-[normal] text-[#152536]">{label}</span>
      <span className={`flex items-center rounded-[10px] p-[14px] ${box}`}>{children}</span>
    </label>
  )
}

const Text = ({ label, hint, className, name, onChange }: { label: string; hint: string; className?: string; name: string; onChange?: (v: string) => void }) => (
  <Field label={label} className={className}>
    <input name={name} className={`${inputCls} placeholder:text-[#a3abb5]`} placeholder={hint} onChange={onChange && ((e) => onChange(e.target.value))} />
  </Field>
)

const Select = ({ label, options, name }: { label: string; options: string[]; name: string }) => (
  <Field label={label} className="min-w-0 flex-1">
    <select name={name} className={inputCls} defaultValue={options[0]}>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  </Field>
)

const btn = 'flex h-[48px] shrink-0 items-center justify-center rounded-[10px] border px-[16px] text-[14px] font-semibold leading-[normal]'
const primary = `${btn} border-[#e95c25] bg-[#e95c25] text-white`
const secondary = `${btn} border-[#e9ecf0] bg-white text-[#152536]`

export default function SellerAddProduct() {
  const categories = useApi<{ id: number; name: string; slug: string; vertical?: string }[]>('categories').data ?? []
  const [input, setInput] = useState('')
  const [applied, setApplied] = useState<number | null>(null)
  const [price, setPrice] = useState('')
  const [title, setTitle] = useState('')
  const [tierPrices, setTierPrices] = useState({ bundle2: '', refurbished: '' })
  const [saving, setSaving] = useState(false)

  const num = (v: string) => parseFloat(v.replace(/[^0-9.]/g, '')) || 0
  const base = num(price)
  const pct = applied ?? 0
  // [label, price, key of an editable tier price (none for the base price)]
  const tiers: [string, number, keyof typeof tierPrices | null][] = [['Single unit', base, null], ['Bundle of 2', num(tierPrices.bundle2), 'bundle2'], ['Refurbished', num(tierPrices.refurbished), 'refurbished']]

  const apply = (raw: string) => {
    const p = parseFloat(raw.replace(/[^0-9.]/g, ''))
    if (p > 0 && p <= 100) { setApplied(p); toast(`${p}% discount applied`) }
    else toast('Enter a discount between 1% and 100%')
  }

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isSignedIn()) return toast('Please sign in first to add products')
    const form = e.currentTarget
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (!f.name?.trim()) return toast('Enter a product name')
    if (!base) return toast('Enter a price')
    const matchedCat = categories.find((c) => c.name.toLowerCase() === (f.category ?? '').toLowerCase())
      ?? categories.find((c) => c.vertical === 'RETAIL')
    const finalPrice = applied ? off(base, applied) : base
    setSaving(true)
    api<{ id: number }>('seller/products', 'POST', {
      name: f.name.trim(),
      description: f.description || undefined,
      categoryId: matchedCat?.id,
      stock: num(f.stock ?? ''),
      price: finalPrice,
      originalPrice: applied ? base : undefined,
      badge: applied ? `−${applied}%` : undefined,
      vertical: 'RETAIL',
      isActive: true,
      priceTiers: tiers
        .filter(([, p]) => p > 0)
        .map(([, p], index) => ({ minQty: index === 0 ? 1 : index + 1, price: applied ? off(p, applied) : p })),
    })
      .then(async (created) => {
        if (applied && created?.id) {
          await api(`seller/products/${created.id}/discount`, 'POST', { type: 'PERCENTAGE', value: applied, isActive: true }).catch(() => {})
        }
        void refresh('home')
        toast('Product saved')
        form.reset()
        setPrice('')
        setTitle('')
        setTierPrices({ bundle2: '', refurbished: '' })
        setApplied(null)
        setInput('')
      })
      .catch(() => toast('We couldn’t save the product. Please try again.'))
      .finally(() => setSaving(false))
  }

  return (
    <div className="overflow-x-auto bg-[#f7f8fa]">
      <form onSubmit={save} className="flex min-h-screen min-w-[1280px] font-sans leading-[normal]">
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col gap-[24px] p-[40px]">
          <header className="flex items-center gap-[16px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <h1 className="text-[28px] font-bold leading-[normal] text-[#152536]">Add product</h1>
              <p className="text-[14px] leading-[normal] text-[#697482]">Create a listing and set the price your shipping partners will fulfil.</p>
            </div>
            <div className="flex items-center gap-[8px] rounded-[10px] border border-[#e9ecf0] bg-white px-[14px] py-[10px]">
              <img src={`${A}/33-121.svg`} width={8} height={8} alt="" />
              <span className="whitespace-nowrap text-[13px] font-semibold leading-[normal] text-[#152536]">Shipping company view</span>
            </div>
          </header>

          <section className="flex items-center gap-[24px] rounded-[14px] border border-[#f6c9b3] bg-[#fff4ee] p-[20px]">
            <div className="flex min-w-0 flex-1 flex-col gap-[4px]">
              <h2 className="text-[16px] font-bold leading-[normal] text-[#152536]">Apply a discount</h2>
              <p className="text-[13px] leading-[normal] text-[#697482]">Type a percentage and every price on this page updates.</p>
            </div>
            <input
              aria-label="Discount percentage"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(input) } }}
              className={`h-[48px] w-[160px] shrink-0 rounded-[10px] bg-white px-[14px] text-[16px] font-bold leading-[normal] text-[#152536] outline-none ${applied ? 'border border-[#e9ecf0]' : 'border-2 border-[#e95c25]'}`}
            />
            <div className="flex shrink-0 gap-[8px]">
              {[10, 20, 30].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => { setInput(`${c}%`); apply(`${c}`) }}
                  className={`flex h-[40px] w-[60px] items-center justify-center rounded-[20px] border text-[14px] font-semibold leading-[normal] ${applied === c ? 'border-[#e95c25] bg-[#e95c25] text-white' : 'border-[#e9ecf0] bg-white text-[#152536]'}`}
                >
                  {c}%
                </button>
              ))}
            </div>
            {applied && (
              <div className="flex shrink-0 items-center gap-[8px] rounded-[10px] bg-[#e6f4ec] px-[14px] py-[12px]">
                <img src={`${A}/33-305.svg`} width={18} height={18} alt="" />
                <span className="whitespace-nowrap text-[14px] font-semibold leading-[normal] text-[#1f7a4d]">{applied}% discount applied</span>
              </div>
            )}
            {/* one button node for both states so it never unmounts mid-interaction */}
            <button
              type="button"
              onClick={() => (applied ? (setApplied(null), toast('Discount removed')) : apply(input))}
              className={applied ? secondary : primary}
            >
              {applied ? 'Remove' : 'Apply discount'}
            </button>
          </section>

          <div className="flex items-start gap-[24px]">
            <section className="flex min-w-0 flex-1 flex-col gap-[20px] rounded-[14px] border border-[#e9ecf0] bg-white p-[28px]">
              <h2 className="text-[18px] font-bold leading-[normal] text-[#152536]">Product details</h2>
              <Text label="Product name" name="name" hint="e.g. Wireless headphones" onChange={setTitle} />
              <Field label="Description">
                <textarea name="description" rows={1} className={`${inputCls} h-[18px] resize-none overflow-hidden placeholder:text-[#a3abb5]`} placeholder="What makes this product great?" />
              </Field>
              <div className="flex gap-[16px]">
                <Select name="category" label="Category" options={['Electronics', 'Home & Kitchen', 'Fashion', 'Sports', 'Beauty']} />
                <Text label="SKU" name="sku" hint="e.g. ABC-123" className="min-w-0 flex-1" />
              </div>
              <div className="flex gap-[16px]">
                <Text label="Weight (kg)" name="weight" hint="0.0" className="min-w-0 flex-1" />
                <Text label="Dimensions (cm)" name="dimensions" hint="L × W × H" className="min-w-0 flex-1" />
              </div>
              <div className="flex gap-[16px]">
                <Select name="shippingClass" label="Shipping class" options={['Standard parcel', 'Large parcel', 'Express', 'Freight']} />
                <Field label="Stock quantity" className="min-w-0 flex-1">
                  <input name="stock" type="number" min={0} className={`${inputCls} [appearance:textfield] placeholder:text-[#a3abb5]`} placeholder="0" />
                </Field>
              </div>
            </section>

            <div className="flex w-[420px] shrink-0 flex-col gap-[24px]">
              <section className="flex flex-col gap-[18px] rounded-[14px] border border-[#e9ecf0] bg-white p-[28px]">
                <h2 className="text-[18px] font-bold leading-[normal] text-[#152536]">Pricing</h2>
                <Field label="Price (editable)">
                  <input className={`${inputCls} placeholder:text-[#a3abb5]`} inputMode="decimal" placeholder="EGP 0" value={price} onChange={(e) => setPrice(e.target.value)} />
                </Field>
                <Field label="Price after discount" box={applied ? 'border-2 border-[#e95c25] bg-[#fff4ee]' : 'border border-[#e9ecf0] bg-white'}>
                  <input readOnly className={`${inputCls} ${applied ? 'font-bold' : ''}`} value={egp(off(base, pct))} />
                </Field>
                <p className={`text-[13px] font-semibold leading-[normal] ${applied ? 'text-[#1f7a4d]' : 'text-[#697482]'}`}>
                  {applied ? `You save ${egp(base - off(base, pct))} per unit` : 'No discount applied'}
                </p>
              </section>
              <section className="flex flex-col gap-[14px] rounded-[14px] border border-[#e9ecf0] bg-white p-[24px]">
                <h2 className="text-[14px] font-semibold leading-[normal] text-[#697482]">Storefront preview</h2>
                <div className="flex items-center gap-[16px]">
                  <img src={`${A}/33-193.svg`} width={84} height={84} alt="" />
                  <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
                    <span className="text-[15px] font-semibold leading-[normal] text-[#152536]">{title || 'Your product name'}</span>
                    <div className="flex items-center gap-[8px]">
                      <span className="text-[20px] font-bold leading-[normal] text-[#152536]">{egp(off(base, pct))}</span>
                      {applied && (
                        <>
                          <span className="text-[14px] leading-[normal] text-[#697482] line-through">{egp(base)}</span>
                          <span className="rounded-[6px] bg-[#e6f4ec] px-[8px] py-[3px] text-[12px] font-bold leading-[normal] text-[#1f7a4d]">-{applied}%</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <section className="flex flex-col gap-[12px] rounded-[14px] border border-[#e9ecf0] bg-white p-[28px]">
            <div className="flex flex-col gap-[2px]">
              <h2 className="text-[18px] font-bold leading-[normal] text-[#152536]">Price tiers</h2>
              <p className="text-[13px] leading-[normal] text-[#697482]">{applied ? `${applied}% discount applied to every tier` : 'Discount will apply to every tier'}</p>
            </div>
            <div className="flex gap-[16px] py-[8px] text-[12px] font-semibold leading-[normal] text-[#697482]">
              <span className="flex-1">Tier</span><span className="flex-1">Price</span><span className="flex-1">After discount</span>
            </div>
            {tiers.map(([name, p, key]) => (
              <div key={name} className="flex items-center gap-[16px] border-t border-[#e9ecf0] py-[14px] text-[14px] leading-[normal] text-[#152536]">
                <span className="flex-1 font-semibold">{name}</span>
                {key ? (
                  <input aria-label={`${name} price`} inputMode="decimal" placeholder="EGP 0 (optional)" value={tierPrices[key]} onChange={(e) => setTierPrices((t) => ({ ...t, [key]: e.target.value }))}
                    className={`flex-1 min-w-0 bg-transparent outline-none placeholder:text-[#a3abb5] ${applied && p ? 'text-[#697482] line-through' : ''}`} />
                ) : <span className={`flex-1 ${applied ? 'text-[#697482] line-through' : ''}`}>{egp(p)}</span>}
                <span className="flex-1 font-bold">{p ? egp(off(p, pct)) : '—'}</span>
              </div>
            ))}
          </section>

          <div className="flex justify-end gap-[12px]">
            <Link to="/" className={secondary}>Cancel</Link>
            <button type="submit" disabled={saving} className={`${primary} disabled:opacity-60`}>{saving ? 'Saving…' : 'Save product'}</button>
          </div>
        </main>
      </form>
    </div>
  )
}
