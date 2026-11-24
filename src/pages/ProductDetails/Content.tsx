// Content frames: desktop 10:14693, tablet 10:14857, mobile 10:15023.
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { egp } from '../../lib/money'
import { toast, useDeliveryArea } from '../../lib/store'
import type { Variant } from './Chrome'

const img = (r: string) => `/img/${r}.webp`
const labels = ['Overview', 'Side profile', 'Ear cushion', 'Travel case']
// Each frame uses its own thumbnail photographs (first one is the shared main photo).
const thumbs: Record<Variant, string[]> = {
  desktop: ['7baa1272462a95e3a883ed871986e5286865cb4e', 'a6693718c480e563617467d6b28351ca3253e547', '2a0e7277fd1835db3a5000d2a1b9afb945656559', '2546502c62721267e5934bb48d1c98ad09439947'],
  tablet: ['7baa1272462a95e3a883ed871986e5286865cb4e', '9eeb092fe99634cc8f63c5b8dd7183d8acef0063', '6f46771fa08bf987b33da5bddbff34446dd421e1', 'f22255a1897d59fe7bae704c36486166edaa975b'],
  mobile: ['7baa1272462a95e3a883ed871986e5286865cb4e', '4299c24a1fd8c59ecb1f154fac6dbc1768806535', '73fb464196e3581620138d88ebd122dfd9df2917', 'f995f74bd632b03f040bba324253b626babda47d'],
}
// The design names only "Champagne"; the other two swatch names are not in the Figma file.
const colors = [
  { name: 'Champagne', hex: '#ddcfb7' },
  { name: 'Midnight', hex: '#242933' },
  { name: 'Ivory', hex: '#f2f0e9' },
]
// Prices in EGP (US$ ×50). Desktop frame shows a 20% discount, tablet/mobile frames show 33%.
const PRICE = 5000
const deal = {
  desktop: { badge: `−20% · Save ${egp(1250)}`, was: egp(6250), save: `Save ${egp(1250)}` },
  tablet: { badge: `−33% · Save ${egp(2500)}`, was: egp(7500), save: `Save ${egp(2500)}` },
  mobile: { badge: `−33% · Save ${egp(2500)}`, was: egp(7500), save: `Save ${egp(2500)}` },
}
const bundles = [
  { label: 'Headphones only', extra: 0 },
  { label: `With travel adapter +${egp(750)}`, extra: 750 },
]
const features = [
  ['98%', 'Noise reduction'],
  ['50 hrs', 'Battery with ANC'],
  ['Hi-Res', 'LDAC wireless audio'],
  ['2 devices', 'Multipoint connection'],
]
const specs = [
  ['Driver size', '40 mm dynamic drivers'],
  ['Connectivity', 'Bluetooth 5.3 · 3.5 mm AUX'],
  ['Battery life', '50 hours ANC on · 65 hours ANC off'],
  ['Charging', 'USB-C · 5 min charge = 4 hours playback'],
  ['Weight', '292 g'],
  ['In the box', 'Headphones, case, USB-C cable, AUX cable'],
]
const reviews = [
  ['My new commute essential', 'The noise cancellation is excellent on the subway. Comfortable enough to wear all day, and the battery just keeps going.', 'Maya R. · October 2026'],
  ['Premium sound without the price tag', 'Clear vocals, rich bass and a lovely champagne finish. Switching between my laptop and phone is seamless.', 'James L. · October 2026'],
]
// Revealed by "Read all reviews →".
const moreReviews = [
  ['Perfect for working from home', 'Blocks out the street noise in Smouha completely. Calls sound clear and the cushions stay comfortable for hours.', 'Nour A. · September 2026'],
  ['Great value for the quality', 'Sounds as good as headphones twice the price. The app EQ lets me dial in exactly the bass I like.', 'Omar H. · September 2026'],
]
const tabs = ['Overview', 'Specifications', 'Reviews (1,248)']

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
  const total = (PRICE + bundles[bundle].extra) * qty
  const goTab = (i: number) => { setTab(i); sections[i].current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  const d = variant === 'desktop'
  const m = variant === 'mobile'
  const photos = thumbs[variant]

  return (
    <div className={`flex flex-col items-start w-full max-w-[1440px] mx-auto ${d ? 'gap-[32px] pt-[32px] px-[64px] pb-[64px]' : m ? 'gap-[24px] pt-[24px] px-[20px] pb-[40px]' : 'gap-[32px] pt-[32px] px-[32px] pb-[64px]'}`}>
      <p className="leading-[18px] text-[#697482] text-[12px] w-full">
        <Link to="/">Home</Link> / <Link to="/products">Electronics</Link> / <Link to="/products">Headphones</Link> / Space Q45
      </p>
      <div className={`flex items-start w-full ${d ? 'gap-[64px]' : m ? 'flex-col gap-[24px]' : 'gap-[28px]'}`}>
        <div className={`flex flex-col gap-[14px] items-start shrink-0 ${d ? 'w-[620px]' : m ? 'w-full' : 'w-[330px]'}`}>
          <div className="relative w-full">
            <img alt={labels[photo]} src={img(photos[photo])} className={`block object-cover rounded-[20px] w-full ${d ? 'h-[492px]' : m ? 'h-[330px]' : 'h-[350px]'}`} />
            <div className="absolute left-[16px] top-[16px] bg-[#fff0e7] border border-[#e95c25] px-[12px] py-[9px] rounded-[8px]">
              <p className="font-semibold leading-[normal] text-[#e95c25] text-[12px] whitespace-nowrap">{deal[variant].badge}</p>
            </div>
          </div>
          <div className="flex gap-[12px] items-start w-full">
            {photos.map((p, i) => (
              <button key={p} type="button" aria-pressed={i === photo} onClick={() => setPhoto(i)} className="flex flex-1 flex-col gap-[6px] items-start min-w-0 text-left">
                <span className={`border flex flex-col p-[3px] rounded-[10px] w-full ${i === photo ? 'border-[#e95c25]' : 'border-[#e9ecf0]'}`}>
                  <img alt="" src={img(p)} className={`block object-cover rounded-[7px] w-full ${m ? 'h-[66px]' : 'h-[84px]'}`} />
                </span>
                <span className="leading-[15px] text-[#697482] text-[10px] w-full">{labels[i]}</span>
              </button>
            ))}
          </div>
          <p className="leading-[16.5px] text-[#697482] text-[11px] w-full">Images are for illustration. {colors[color].name} finish shown.</p>
        </div>

        <div className="flex flex-1 flex-col gap-[20px] items-start min-w-0 w-full">
          <p className="font-semibold leading-[16.5px] text-[#e95c25] text-[11px]">SOUNDCORE · WIRELESS AUDIO</p>
          <h1 className={`font-bold leading-[38.4px] text-[#152536] text-[32px] ${m ? 'pr-[4px]' : ''}`}>Soundcore Space Q45</h1>
          <p className="leading-[21px] text-[#697482] text-[14px]">More music. Less of everything else. Adaptive noise cancellation for your everyday escape.</p>
          <button type="button" onClick={() => goTab(2)} className="leading-[19.5px] text-[#e95c25] text-[13px] whitespace-pre-wrap text-left">{`★★★★★ 4.8  ·  1,248 reviews`}</button>
          <div className="flex gap-[14px] items-baseline whitespace-nowrap leading-[normal]">
            <p className="font-bold text-[#152536] text-[32px]">{egp(PRICE)}</p>
            <p className="line-through text-[#697482] text-[16px]">{deal[variant].was}</p>
            <p className="text-[#347658] text-[12px]">{deal[variant].save}</p>
          </div>
          <div className="bg-[#e9ecf0] h-px w-full" />
          <p className="font-semibold leading-[19.5px] text-[#152536] text-[13px]">Color: {colors[color].name}</p>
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
          <div className="flex flex-wrap gap-[8px] items-start">
            {bundles.map((b, i) => (
              <button
                key={b.label}
                type="button"
                aria-pressed={i === bundle}
                onClick={() => setBundle(i)}
                className={`border px-[12px] py-[9px] rounded-[8px] text-[12px] leading-[normal] whitespace-nowrap ${i === bundle ? 'bg-[#fff0e7] border-[#e95c25] font-semibold text-[#e95c25]' : 'bg-white border-[#e9ecf0] text-[#152536]'}`}
              >
                {b.label}
              </button>
            ))}
          </div>
          <p className="leading-[18px] text-[#347658] text-[12px]">● In stock · Ready to ship</p>
          <div className="flex gap-[12px] items-center w-full">
            <div className="border border-[#e9ecf0] flex h-[34px] items-center px-[10px] rounded-[8px] shrink-0 font-semibold text-[13px] leading-[normal] text-[#152536]">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty(q => Math.max(1, q - 1))} className="text-[#697482]">−</button>
              <span className="whitespace-pre">{`   ${qty}   `}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty(q => q + 1)} className="text-[#e95c25]">+</button>
            </div>
            <button type="button" onClick={() => { toast(`Added ${qty} × Soundcore Space Q45 to cart`); navigate('/cart') }} className="bg-[#e95c25] border border-[#e95c25] flex flex-1 h-[46px] items-center justify-center min-w-0 px-[20px] rounded-[10px]">
              <span className="font-semibold text-[14px] leading-[normal] text-white whitespace-nowrap">Add to Cart · {egp(total)}</span>
            </button>
          </div>
          <button type="button" aria-pressed={saved} onClick={() => { toast(saved ? 'Removed from saved items' : 'Saved for later'); setSaved(s => !s) }} className="bg-white border border-[#e9ecf0] flex h-[46px] items-center justify-center px-[20px] rounded-[10px] w-full">
            <span className="font-semibold text-[#152536] text-[14px] leading-[normal] whitespace-nowrap">{saved ? '♥ Saved' : '♡ Save for later'}</span>
          </button>
          <div className="bg-[#f5f6f8] flex flex-col gap-[12px] items-start p-[18px] rounded-[12px] w-full">
            <p className="font-semibold leading-[19.5px] text-[#152536] text-[13px] w-full">Free delivery · Mon, Oct 19</p>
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
        <h2 className="font-bold leading-[31.2px] text-[#152536] text-[26px] w-full">Your soundtrack, uninterrupted.</h2>
        <p className="leading-[21px] text-[#697482] text-[14px] w-full">
          From the morning commute to your longest flight, Space Q45 makes room for the sounds you love. Premium comfort meets powerful, personalized listening.
        </p>
        <div className={`gap-[16px] grid w-full ${m ? 'grid-cols-2' : 'grid-cols-4'}`}>
          {features.map(([val, l]) => (
            <div key={val} className="bg-[#f5f6f8] flex flex-col gap-[8px] items-start p-[20px] rounded-[12px] min-w-0">
              <p className="font-bold text-[#152536] text-[24px] leading-[normal] whitespace-nowrap">{val}</p>
              <p className="leading-[18px] text-[#697482] text-[12px] w-full">{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div ref={sections[1]} className="bg-white border border-[#e9ecf0] flex flex-col gap-[20px] items-start p-[24px] rounded-[16px] w-full scroll-mt-[16px]">
        <h2 className="font-bold leading-[24px] text-[#152536] text-[20px] w-full">Technical specifications</h2>
        {specs.map(([k, val]) => (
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
          <p className="font-bold text-[#152536] text-[38px]">4.8</p>
          <div className="flex flex-col gap-[4px] items-start">
            <p className="text-[#e95c25] text-[18px]">★★★★★</p>
            <p className="text-[#697482] text-[12px]">Based on 1,248 verified reviews</p>
          </div>
        </div>
        <div className={`gap-[20px] grid w-full ${m ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {(allReviews ? [...reviews, ...moreReviews] : reviews).map(([title, body, by]) => (
            <div key={title} className="border border-[#e9ecf0] flex flex-col gap-[12px] items-start p-[24px] rounded-[16px] min-w-0">
              <p className="leading-[19.5px] text-[#e95c25] text-[13px] w-full">★★★★★ · Verified purchase</p>
              <p className="font-semibold leading-[21px] text-[#152536] text-[14px] w-full">{title}</p>
              <p className="leading-[19.5px] text-[#697482] text-[13px] w-full">{body}</p>
              <p className="leading-[16.5px] text-[#152536] text-[11px] w-full">{by}</p>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => { setAllReviews(a => !a); setTab(2) }} className="bg-white border border-[#e9ecf0] flex h-[46px] items-center justify-center px-[20px] rounded-[10px]">
          <span className="font-semibold text-[#152536] text-[14px] leading-[normal] whitespace-nowrap">{allReviews ? 'Show fewer reviews' : 'Read all reviews →'}</span>
        </button>
      </div>
    </div>
  )
}
