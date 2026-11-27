// Nav 10:14673 / 10:14837 / 10:15001 and footer 10:14829 / 10:14993 / 10:15165.
import { Fragment } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { openAreaPicker, toast, useDeliveryArea } from '../../lib/store'
import { CartCount } from '../../components/CartCount'

const A = '/assets/product-details'
export type Variant = 'desktop' | 'tablet' | 'mobile'

const categories: [string, string][] = [
  ['Fashion', '/products?c=fashion'], ['Home', '/'], ['Groceries', '/grocery'], ['Fresh Food', '/grocery?cat=Fruit+%26+veg'],
  ['Restaurants', '/food'], ['Personal Care', '/#personal-care'],
]

const Brand = () => (
  <Link to="/" className="flex gap-[7px] items-center shrink-0">
    <span className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[30px] font-extrabold text-[23px] leading-[normal] text-white">n</span>
    <span className="font-extrabold text-[#152536] text-[23px] leading-[normal]">NEXORA</span>
  </Link>
)

const Location = () => (
  <button type="button" onClick={openAreaPicker} className="flex gap-[7px] items-center shrink-0 text-left">
    <img alt="" width={14} height={17} className="h-[17px] w-[14px]" src={`${A}/83bac.svg`} />
    <p className="font-semibold leading-[15.5px] text-[#152536] text-[12px] whitespace-nowrap">
      <span className="font-normal text-[#697482] text-[10px]">Deliver to</span>
      <br />{useDeliveryArea()}⌄
    </p>
  </button>
)

const Actions = () => (
  <p className="font-medium text-[#152536] text-[12px] leading-[normal] whitespace-pre shrink-0">
    <Link to="/signin">Account</Link>{'     '}<Link to="/account/settings">Orders</Link>{'     '}<Link to="/cart">Cart · <CartCount /></Link>
  </p>
)

const Search = ({ grow }: { grow?: boolean }) => {
  const navigate = useNavigate()
  return (
  // No backend: submitting just navigates to the listing page.
  <form
    onSubmit={e => {
      e.preventDefault()
      const q = String(new FormData(e.currentTarget).get('q') ?? '').trim()
      if (q) toast(`Showing results for "${q}"`)
      navigate('/products')
    }}
    className={`bg-[#f5f6f8] flex gap-[10px] h-[46px] items-center px-[14px] rounded-[10px] ${grow ? 'flex-1 min-w-0' : 'w-full'}`}
  >
    <img alt="" width={16} height={16} className="shrink-0 size-[16px]" src={`${A}/search.svg`} />
    <input
      name="q"
      aria-label="Search"
      placeholder="Search products, groceries & restaurants"
      className="flex-1 min-w-0 bg-transparent outline-none text-[#152536] placeholder:text-[#697482] text-[12px] leading-[normal]"
    />
    <button type="submit" aria-label="Search" className="bg-[#e95c25] flex items-center justify-center rounded-[7px] shrink-0 size-[30px] text-[20px] leading-[normal] text-white">→</button>
  </form>
  )
}

export function Nav({ v }: { v: Variant }) {
  const navigate = useNavigate()
  const m = v === 'mobile'
  const sep = m ? '    ' : '       '
  return (
    <header className="bg-white flex flex-col w-full">
      <div className="bg-[#152536] flex h-[30px] items-center justify-center w-full">
        <p className={`text-white whitespace-nowrap leading-[normal] ${m ? 'text-[9px]' : 'text-[11px]'}`}>20% OFF sitewide · Free delivery on your first EGP 1,750+ order</p>
      </div>
      <div className={`flex flex-col gap-[18px] pb-[16px] w-full max-w-[1440px] mx-auto ${v === 'desktop' ? 'pt-[22px] px-[64px]' : v === 'tablet' ? 'pt-[22px] px-[32px]' : 'pt-[18px] px-[20px]'}`}>
        {v === 'desktop' ? (
          <div className="flex gap-[30px] items-center w-full">
            <Brand /><Location /><Search grow /><Actions />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between w-full">
              <Brand /><Location />{!m && <Actions />}
            </div>
            <Search />
            {m && (
              <div className="flex items-center justify-between w-full">
                <Actions />
                <button type="button" aria-label="Menu" onClick={() => navigate('/products')} className="flex"><img alt="" width={20} height={20} className="size-[20px]" src={`${A}/menu.svg`} /></button>
              </div>
            )}
          </>
        )}
      </div>
      <div className="border-[#e9ecf0] border-y w-full">
        <p className={`font-medium text-[#152536] whitespace-pre-wrap max-w-[1440px] mx-auto ${v === 'desktop' ? 'px-[64px] py-[13px] text-[13px] leading-[26px]' : v === 'tablet' ? 'px-[32px] py-[13px] text-[13px] leading-[26px]' : 'px-[20px] py-[11px] text-[11px] leading-[22px]'}`}>
          <Link to="/products" className="text-[#e95c25]">Electronics</Link>{sep}
          {categories.map(([c, to]) => <Fragment key={c}><Link to={to}>{c}</Link>{sep}</Fragment>)}
          {v === 'desktop' && <><Link to="/products" className="text-[#e95c25]">✦ Weekend offers</Link>{sep}</>}
        </p>
      </div>
    </header>
  )
}

const Soon = ({ l }: { l: string }) => (
  <button type="button" onClick={() => toast(`${l} is coming soon`)} className="hover:underline">{l}</button>
)

export function Footer({ v }: { v: Variant }) {
  return (
    <footer className="bg-[#102333] w-full">
      <div className={`flex flex-col gap-[16px] py-[28px] max-w-[1440px] mx-auto ${v === 'desktop' ? 'px-[64px]' : v === 'tablet' ? 'px-[32px]' : 'px-[20px]'}`}>
        <p className="font-extrabold text-[24px] leading-[normal] text-white">NEXORA.</p>
        <p className="leading-[19.2px] text-[#acb6c0] text-[12px]">Everything you need. More of what you love. One place for your everyday.</p>
        <p className="leading-[21.6px] text-[12px] text-white whitespace-pre-wrap">
          <Soon l="Help center" />{'   ·   '}<Soon l="Delivery & returns" />{'   ·   '}<Soon l="Contact us" />
        </p>
        <div className="bg-[#ffffff]/[0.125] h-px w-full" />
        <p className="leading-[18px] text-[#acb6c0] text-[10px] whitespace-pre-wrap">
          {'© 2026 Nexora. All rights reserved.    '}<Soon l="Privacy policy" />{'    '}<Soon l="Terms of service" />
          {`${v === 'mobile' ? '\n' : '      '}VISA   Mastercard   Apple Pay`}
        </p>
      </div>
    </footer>
  )
}
