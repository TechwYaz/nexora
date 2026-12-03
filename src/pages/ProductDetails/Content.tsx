// Content frames: desktop 10:14693, tablet 10:14857, mobile 10:15023.
import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { egp } from '../../lib/money'
import { toast, useDeliveryArea } from '../../lib/store'
import { useApi } from '../../lib/api'
import { addToCart } from '../../lib/cart'
import type { Variant } from './Chrome'

/** Response of GET /products/:id */
type ProductDetail = {
  id: number; name: string; kicker: string; tagline: string; category: string
  price: number; was?: number; rating: number; reviewCount: number; inStock: boolean; delivery: string
  photos: { img: string; label: string }[]
  colors: { name: string; hex: string }[]
  bundles: { label: string; extra: number }[]
  overview: { title: string; text: string }
  features: { value: string; label: string }[]
  specs: { label: string; value: string }[]
  reviews: { title: string; body: string; by: string }[]
}
const n = (x: number) => x.toLocaleString('en-US')

export default function Content({ variant }: { variant: Variant }) {
  const [photo, setPhoto] = useState(0)
  const [color, setColor] = useState(0)
  const [bundle, setBundle] = useState(0)
  const [qty, setQty] = useState(1)
  const [saved, setSaved] = useState(false)
  const [tab, setTab] = useState(0)
  const [allReviews, setAllReviews] = useState(false)
  const navigate = useNavigate()
  const area = useDeliveryArea()
  const sections = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)]
  const { id } = useParams()
  const { data: p, error } = useApi<ProductDetail>(`products/${id}`)
  const d = variant === 'desktop'
  const m = variant === 'mobile'
  if (!p) return <p className="max-w-[1440px] mx-auto py-[120px] text-center text-[#697482] text-[14px]">{error ? 'We couldn’t load this product.' : 'Loading…'}</p>

  const { photos, colors, bundles, reviews } = p
  const total = (p.price + (bundles[bundle]?.extra ?? 0)) * qty
  const save = p.was ? p.was - p.price : 0
  const tabs = ['Overview', 'Specifications', `Reviews (${n(p.reviewCount)})`]
  const goTab = (i: number) => { setTab(i); sections[i].current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }

  return (
    <div className={`flex flex-col items-start w-full max-w-[1440px] mx-auto ${d ? 'gap-[32px] pt-[32px] px-[64px] pb-[64px]' : m ? 'gap-[24px] pt-[24px] px-[20px] pb-[40px]' : 'gap-[32px] pt-[32px] px-[32px] pb-[64px]'}`}>
      <p className="leading-[18px] text-[#697482] text-[12px] w-full">
        <Link to="/">Home</Link> / <Link to="/products">{p.category}</Link> / {p.name}
      </p>
      <div className={`flex items-start w-full ${d ? 'gap-[64px]' : m ? 'flex-col gap-[24px]' : 'gap-[28px]'}`}>
        <div className={`flex flex-col gap-[14px] items-start shrink-0 ${d ? 'w-[620px]' : m ? 'w-full' : 'w-[330px]'}`}>
          <div className="relative w-full">
            <img alt={photos[photo]?.label ?? p.name} src={photos[photo]?.img} className={`block object-cover rounded-[20px] w-full ${d ? 'h-[492px]' : m ? 'h-[330px]' : 'h-[350px]'}`} />
            {p.was && <div className="absolute left-[16px] top-[16px] bg-[#fff0e7] border border-[#e95c25] px-[12px] py-[9px] rounded-[8px]">
              <p className="font-semibold leading-[normal] text-[#e95c25] text-[12px] whitespace-nowrap">−{Math.round((save / p.was) * 100)}% · Save {egp(save)}</p>
            </div>}
          </div>
          <div className="flex gap-[12px] items-start w-full">
            {photos.map((ph, i) => (
              <button key={ph.img} type="button" aria-pressed={i === photo} onClick={() => setPhoto(i)} className="flex flex-1 flex-col gap-[6px] items-start min-w-0 text-left">
                <span className={`border flex flex-col p-[3px] rounded-[10px] w-full ${i === photo ? 'border-[#e95c25]' : 'border-[#e9ecf0]'}`}>
                  <img alt="" src={ph.img} className={`block object-cover rounded-[7px] w-full ${m ? 'h-[66px]' : 'h-[84px]'}`} />
                </span>
                <span className="leading-[15px] text-[#697482] text-[10px] w-full">{ph.label}</span>
              </button>
            ))}
          </div>
          <p className="leading-[16.5px] text-[#697482] text-[11px] w-full">Images are for illustration.{colors[color] && ` ${colors[color].name} finish shown.`}</p>
        </div>

        <div className="flex flex-1 flex-col gap-[20px] items-start min-w-0 w-full">
          <p className="font-semibold leading-[16.5px] text-[#e95c25] text-[11px]">{p.kicker}</p>
          <h1 className={`font-bold leading-[38.4px] text-[#152536] text-[32px] ${m ? 'pr-[4px]' : ''}`}>{p.name}</h1>
          <p className="leading-[21px] text-[#697482] text-[14px]">{p.tagline}</p>
          <button type="button" onClick={() => goTab(2)} className="leading-[19.5px] text-[#e95c25] text-[13px] whitespace-pre-wrap text-left">{`★★★★★ ${p.rating}  ·  ${n(p.reviewCount)} reviews`}</button>
          <div className="flex gap-[14px] items-baseline whitespace-nowrap leading-[normal]">
            <p className="font-bold text-[#152536] text-[32px]">{egp(p.price)}</p>
            {p.was && <p className="line-through text-[#697482] text-[16px]">{egp(p.was)}</p>}
            {p.was && <p className="text-[#347658] text-[12px]">Save {egp(save)}</p>}
          </div>
          <div className="bg-[#e9ecf0] h-px w-full" />
          {colors.length > 0 && (
            <>
              <p className="font-semibold leading-[19.5px] text-[#152536] text-[13px]">Color: {colors[color]?.name}</p>
              <div className="flex gap-[12px] items-start">
                {colors.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    aria-pressed={i === color}
                    onClick={() => setColor(i)}
                    className={`flex items-center justify-center rounded-full size-[34px] ${i === color ? 'border-2 border-[#e95c25]' : 'border border-[#e9ecf0]'}`}
                  >
                    <span className="rounded-full size-[26px]" style={{ background: c.hex }} />
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="flex flex-wrap gap-[8px] items-start">
            {bundles.map((b, i) => (
              <button
                key={b.label}
                type="button"
                aria-pressed={i === bundle}
                onClick={() => setBundle(i)}
                className={`border px-[12px] py-[9px] rounded-[8px] text-[12px] leading-[normal] whitespace-nowrap ${i === bundle ? 'bg-[#fff0e7] border-[#e95c25] font-semibold text-[#e95c25]' : 'bg-white border-[#e9ecf0] text-[#152536]'}`}
              >
                {b.label}{b.extra ? ` +${egp(b.extra)}` : ''}
              </button>
            ))}
          </div>
          <p className={`leading-[18px] text-[12px] ${p.inStock ? 'text-[#347658]' : 'text-[#697482]'}`}>{p.inStock ? '● In stock · Ready to ship' : '○ Out of stock'}</p>
          <div className="flex gap-[12px] items-center w-full">
            <div className="border border-[#e9ecf0] flex h-[34px] items-center px-[10px] rounded-[8px] shrink-0 font-semibold text-[13px] leading-[normal] text-[#152536]">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty(q => Math.max(1, q - 1))} className="text-[#697482]">−</button>
              <span className="whitespace-pre">{`   ${qty}   `}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty(q => q + 1)} className="text-[#e95c25]">+</button>
            </div>
            <button type="button" onClick={() => addToCart(p.id, qty, { color: colors[color]?.name ?? '', bundle: bundles[bundle]?.label ?? '' }).then(() => { toast(`Added ${qty} × ${p.name} to cart`); navigate('/cart') }, () => {})} className="bg-[#e95c25] border border-[#e95c25] flex flex-1 h-[46px] items-center justify-center min-w-0 px-[20px] rounded-[10px]">
              <span className="font-semibold text-[14px] leading-[normal] text-white whitespace-nowrap">Add to Cart · {egp(total)}</span>
            </button>
          </div>
          <button type="button" aria-pressed={saved} onClick={() => { toast(saved ? 'Removed from saved items' : 'Saved for later'); setSaved(s => !s) }} className="bg-white border border-[#e9ecf0] flex h-[46px] items-center justify-center px-[20px] rounded-[10px] w-full">
            <span className="font-semibold text-[#152536] text-[14px] leading-[normal] whitespace-nowrap">{saved ? '♥ Saved' : '♡ Save for later'}</span>
          </button>
          <div className="bg-[#f5f6f8] flex flex-col gap-[12px] items-start p-[18px] rounded-[12px] w-full">
            <p className="font-semibold leading-[19.5px] text-[#152536] text-[13px] w-full">{p.delivery}</p>
            <p className="leading-[18px] text-[#697482] text-[12px] w-full">To {area} · Order within 5 hrs 24 min</p>
            <div className="bg-[#e9ecf0] h-px w-full" />
            <p className="leading-[18px] text-[#152536] text-[12px] w-full whitespace-pre-wrap">{`✓ 30-day easy returns   ·   18-month warranty`}</p>
            <p className="leading-[18px] text-[#152536] text-[12px] w-full">✓ Sold and shipped by Nexora</p>
          </div>
        </div>
      </div>

      <div className={`border-[#e9ecf0] border-b flex font-semibold items-start py-[16px] text-[13px] leading-[normal] w-full whitespace-nowrap ${m ? 'gap-[20px]' : 'gap-[36px]'}`}>
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            onClick={() => goTab(i)}
            className={i === tab ? 'text-[#e95c25]' : 'text-[#152536]'}
          >
            {t}
          </button>
        ))}
      </div>

      <div ref={sections[0]} className="flex flex-col gap-[20px] items-start w-full scroll-mt-[16px]">
        <h2 className="font-bold leading-[31.2px] text-[#152536] text-[26px] w-full">{p.overview.title}</h2>
        <p className="leading-[21px] text-[#697482] text-[14px] w-full">
          {p.overview.text}
        </p>
        <div className={`gap-[16px] grid w-full ${m ? 'grid-cols-2' : 'grid-cols-4'}`}>
          {p.features.map(({ value: val, label: l }) => (
            <div key={l} className="bg-[#f5f6f8] flex flex-col gap-[8px] items-start p-[20px] rounded-[12px] min-w-0">
              <p className="font-bold text-[#152536] text-[24px] leading-[normal] whitespace-nowrap">{val}</p>
              <p className="leading-[18px] text-[#697482] text-[12px] w-full">{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div ref={sections[1]} className="bg-white border border-[#e9ecf0] flex flex-col gap-[20px] items-start p-[24px] rounded-[16px] w-full scroll-mt-[16px]">
        <h2 className="font-bold leading-[24px] text-[#152536] text-[20px] w-full">Technical specifications</h2>
        {p.specs.map(({ label: k, value: val }) => (
          <div key={k} className="flex flex-col gap-[10px] items-start w-full text-[13px]">
            <div className="flex gap-[12px] items-center w-full">
              <p className="flex-1 leading-[19.5px] min-w-0 text-[#697482]">{k}</p>
              {!m && <p className="font-medium leading-[normal] text-[#152536] shrink-0 whitespace-nowrap">{val}</p>}
            </div>
            {m && <p className="leading-[19.5px] text-[#152536] w-full">{val}</p>}
            <div className="bg-[#e9ecf0] h-px w-full" />
          </div>
        ))}
      </div>

      <div ref={sections[2]} className="flex flex-col gap-[20px] items-start w-full scroll-mt-[16px]">
        <h2 className="font-bold leading-[31.2px] text-[#152536] text-[26px] w-full">Loved by everyday listeners</h2>
        <div className="flex gap-[16px] items-center w-full whitespace-nowrap leading-[normal]">
          <p className="font-bold text-[#152536] text-[38px]">{p.rating}</p>
          <div className="flex flex-col gap-[4px] items-start">
            <p className="text-[#e95c25] text-[18px]">★★★★★</p>
            <p className="text-[#697482] text-[12px]">Based on {n(p.reviewCount)} verified reviews</p>
          </div>
        </div>
        <div className={`gap-[20px] grid w-full ${m ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {(allReviews ? reviews : reviews.slice(0, 2)).map(({ title, body, by }) => (
            <div key={title + by} className="border border-[#e9ecf0] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] min-w-0">
              <p className="leading-[19.5px] text-[#e95c25] text-[13px] w-full">★★★★★ · Verified purchase</p>
              <p className="font-semibold leading-[21px] text-[#152536] text-[14px] w-full">{title}</p>
              <p className="leading-[19.5px] text-[#697482] text-[13px] w-full">{body}</p>
              <p className="leading-[16.5px] text-[#152536] text-[11px] w-full">{by}</p>
            </div>
          ))}
        </div>
        {reviews.length > 2 && <button type="button" onClick={() => { setAllReviews(a => !a); setTab(2) }} className="bg-white border border-[#e9ecf0] flex h-[46px] items-center justify-center px-[20px] rounded-[10px]">
          <span className="font-semibold text-[#152536] text-[14px] leading-[normal] whitespace-nowrap">{allReviews ? 'Show fewer reviews' : 'Read all reviews →'}</span>
        </button>}
      </div>
    </div>
  )
}
