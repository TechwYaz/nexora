import { Fragment, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { openAreaPicker, toast, useDeliveryArea } from '../../lib/store'
import { CartCount } from '../../components/CartCount'
import { api, apiUrl, forgetAccessToken, isSignedIn, refresh } from '../../lib/api'

const A = '/assets/signin'
// d = desktop 1440 frame, t = tablet 834 frame, m = mobile 390 frame
export type V = 'd' | 't' | 'm'
const px = { d: 'px-[64px]', t: 'px-[32px]', m: 'px-[20px]' }
const categories = ['Fashion', 'Home', 'Groceries', 'Fresh Food', 'Restaurants', 'Personal Care']
const categoryTo: Record<string, string> = { Home: '/', Fashion: '/products?c=fashion', 'Personal Care': '/#personal-care', Groceries: '/grocery', 'Fresh Food': '/grocery?cat=Fruit+%26+veg', Restaurants: '/food' }

function Search() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const go = (e: FormEvent) => {
    e.preventDefault()
    const t = q.trim()
    navigate(t ? `/products?q=${encodeURIComponent(t)}` : '/products')
  }
  return (
    <form role="search" onSubmit={go} className="bg-[#f5f6f8] flex flex-1 gap-[10px] h-[46px] items-center min-w-0 px-[14px] rounded-[10px]">
      <img alt="" className="shrink-0 size-[14px] mb-[2px] mr-[2px]" src={`${A}/ccfbb.svg`} />
      <input
        aria-label="Search" value={q} onChange={e => setQ(e.target.value)}
        placeholder="Search products, groceries & restaurants"
        className="flex-1 min-w-0 bg-transparent outline-none leading-[normal] text-[#152536] placeholder:text-[#697482] text-[12px]"
      />
      <button type="submit" aria-label="Search" className="bg-[#e95c25] flex items-center justify-center rounded-[7px] shrink-0 size-[30px] leading-[normal] text-[20px] text-white cursor-pointer">→</button>
    </form>
  )
}

const brand = (
  <Link to="/" className="flex gap-[7px] items-center shrink-0">
    <span className="bg-[#e95c25] flex items-center justify-center rounded-[9px] size-[30px] font-extrabold leading-[normal] text-[23px] text-white">n</span>
    <span className="font-extrabold leading-[normal] text-[#152536] text-[23px]">NEXORA</span>
  </Link>
)

function Location() {
  return (
  <button type="button" onClick={openAreaPicker} className="flex gap-[7px] items-center shrink-0 h-[31px] text-left cursor-pointer">
    <img alt="" className="h-[17px] w-[14px]" src={`${A}/83bac.svg`} />
    <div className="font-semibold text-[#152536] whitespace-nowrap">
      <p className="font-normal leading-[1.35] text-[#697482] text-[10px]">Deliver to</p>
      <p className="leading-[1.35] text-[12px]">{useDeliveryArea()}⌄</p>
    </div>
  </button>
  )
}

const actions = (
  <nav className="font-medium leading-[normal] text-[#152536] text-[12px] shrink-0 whitespace-pre">
    <Link to="/signin">Account</Link>{'     '}<Link to="/account/settings">Orders</Link>{'     '}<Link to="/cart">Cart · <CartCount /></Link>
  </nav>
)

export function Nav({ v }: { v: V }) {
  const gap = v === 'm' ? '    ' : '       '
  return (
    <header className="bg-white flex flex-col w-full">
      <div className="bg-[#152536] flex h-[30px] items-center justify-center w-full px-[16px]">
        <p className={`leading-[normal] text-white text-center truncate ${v === 'm' ? 'text-[9px]' : 'text-[11px]'}`}>20% OFF sitewide · Free delivery on your first EGP 1,750+ order</p>
      </div>
      <div className={`flex flex-col gap-[18px] pb-[16px] w-full max-w-[1440px] mx-auto ${v === 'm' ? 'pt-[18px]' : 'pt-[22px]'} ${px[v]}`}>
        {v === 'd' ? (
          <div className="flex gap-[30px] items-center w-full">{brand}<Location /><Search />{actions}</div>
        ) : (
          <>
            <div className="flex gap-[16px] items-center justify-between w-full">{brand}<Location />{v === 't' && actions}</div>
            <div className="flex"><Search /></div>
            {v === 'm' && (
              <div className="flex items-center justify-between w-full">
                {actions}
                <Link to="/products" aria-label="Browse categories"><img alt="" width={20} height={20} src={`${A}/menu.svg`} /></Link>
              </div>
            )}
          </>
        )}
      </div>
      <div className="border-[#e9ecf0] border-y w-full">
        {/* Figma strokes sit inside the 14/12px padding, so CSS padding is 1px less */}
        <nav className={`font-medium text-[#152536] whitespace-pre-wrap max-w-[1440px] mx-auto ${px[v]} ${v === 'm' ? 'py-[11px] text-[11px] leading-[22px]' : 'py-[13px] text-[13px] leading-[26px]'}`}>
          <Link to="/products" className="text-[#e95c25]">Electronics</Link>{gap}
          {categories.map(c => <Fragment key={c}><Link to={categoryTo[c] ?? '/products'}>{c}</Link>{gap}</Fragment>)}
          {v === 'd' && <><Link to="/products" className="text-[#e95c25]">✦ Weekend offers</Link>{gap}</>}
        </nav>
      </div>
    </header>
  )
}

export function Story({ v }: { v: 'd' | 't' }) {
  return (
    <div className="bg-[#fff0e7] flex flex-col overflow-hidden rounded-[24px] w-full">
      <div className="flex flex-col gap-[16px] p-[32px]">
        <p className="font-semibold leading-[1.5] text-[#e95c25] text-[10px]">ONE MARKETPLACE. ENDLESS POSSIBILITIES.</p>
        <p className={`font-bold leading-[1.2] text-[#152536] ${v === 'd' ? 'text-[40px]' : 'text-[28px]'}`}>Everything you need. More of what you love.</p>
        <p className="leading-[1.5] text-[#697482] text-[14px]">Your favorite brands, fresh groceries and local flavors. One account for your everyday.</p>
        <p className="leading-[1.5] text-[#e95c25] text-[12px]">★★★★★ Loved by 50,000+ everyday explorers</p>
      </div>
      {v === 'd'
        ? <img alt="Groceries, headphones and sneakers on a warm backdrop" className="h-[390px] w-full object-cover" src="/img/93bf0becdd0bfc33324b8a64f7b4d785888260d3.webp" />
        : <img alt="Groceries, headphones and sneakers on a warm backdrop" className="h-[300px] w-full object-cover" src="/img/b1351e97c8dc882a5ced32db55504c776535aa73.webp" />}
    </div>
  )
}

export function MemberBenefits() {
  return (
    <div className="bg-[#fff0e7] flex flex-col gap-[12px] p-[24px] rounded-[16px] w-full">
      <p className="font-bold leading-[1.2] text-[#152536] text-[22px]">One account. Your whole everyday.</p>
      <p className="leading-[1.5] text-[#697482] text-[13px]">Save your favorites, track every delivery and check out faster.</p>
      <p className="leading-[1.5] text-[#e95c25] text-[12px]">Shopping · Groceries · Restaurants</p>
    </div>
  )
}

export function SignInForm() {
  const navigate = useNavigate()
  const [signedIn, setSignedIn] = useState(isSignedIn())
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [register, setRegister] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const signOut = () => {
    api('auth/logout', 'POST').catch(() => {}).finally(() => {
      forgetAccessToken()
      setSignedIn(false)
      void refresh('cart')
      toast('Signed out')
    })
  }
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    // The Spring API returns a JWT; api() stores it and adds it to later requests.
    api(register ? 'auth/register' : 'auth/login', 'POST', register
      ? { firstName: email.split('@')[0] || 'Nexora', lastName: 'Customer', email, password }
      : { email, password, rememberMe: remember })
      .then(() => { setSignedIn(true); void refresh('cart'); toast(register ? 'Account created — welcome to Nexora!' : 'Welcome back!'); navigate('/') })
      .catch(() => setError(register ? 'We couldn’t create your account. That email may already be registered.' : 'That email and password don’t match. Please try again.'))
      .finally(() => setBusy(false))
  }
  const forgot = () => {
    if (!email) return setError('Enter your email first, then tap “Forgot password?”.')
    api('auth/forgot-password', 'POST', { email }).then(() => toast(`Password reset link sent to ${email}`), () => toast('We couldn’t send the reset link. Please try again.'))
  }
  const oauth = (provider: 'google' | 'apple') => { window.location.href = apiUrl(`auth/${provider}`) }
  const outline = 'cursor-pointer bg-white border border-[#e9ecf0] flex h-[46px] items-center justify-center px-[20px] rounded-[10px] w-full font-semibold leading-[normal] text-[#152536] text-[14px]'
  if (signedIn) {
    return (
      <div className="flex flex-col gap-[20px] w-full">
        <div className="flex flex-col gap-[12px]">
          <p className="font-semibold leading-[1.5] text-[#e95c25] text-[11px]">YOUR NEXORA ACCOUNT</p>
          <h1 className="font-bold leading-[1.2] text-[#152536] text-[34px]">You’re signed in.</h1>
          <p className="leading-[1.5] text-[#697482] text-[14px]">Manage your profile, addresses, seller store, or sign out of this browser.</p>
        </div>
        <Link to="/account/settings" className="bg-[#e95c25] border border-[#e95c25] flex h-[46px] items-center justify-center px-[20px] rounded-[10px] w-full font-semibold leading-[normal] text-[14px] text-white">Account settings →</Link>
        <Link to="/seller/products/new" className={outline}>Seller portal · Add product</Link>
        <Link to="/seller/settings" className={outline}>Seller settings</Link>
        <button type="button" onClick={signOut} className={outline}>Sign out</button>
      </div>
    )
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-[24px] w-full">
      <div className="flex flex-col gap-[12px]">
        <p className="font-semibold leading-[1.5] text-[#e95c25] text-[11px]">YOUR EVERYDAY STARTS HERE</p>
        <h1 className="font-bold leading-[1.2] text-[#152536] text-[34px]">{register ? 'Create your account.' : 'Welcome back.'}</h1>
        <p className="leading-[1.5] text-[#697482] text-[14px]">{register ? 'Save your favorites, manage orders and sell on Nexora.' : 'Sign in for fresh finds, local favorites and a little more everyday joy.'}</p>
      </div>
      <div className="flex flex-col gap-[18px]">
        <label className="border border-[#e9ecf0] flex flex-col min-h-[64px] px-[14px] py-[10px] rounded-[10px] focus-within:border-[#e95c25]">
          <span className="leading-[1.7] text-[#697482] text-[10px]">Email address</span>
          <input type="email" name="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)}
            className="leading-[1.7] text-[13px] text-[#152536] placeholder:text-[#152536] outline-none bg-transparent" />
        </label>
        <div className="flex flex-col gap-[8px]">
          <label htmlFor="signin-password" className="font-semibold leading-[1.5] text-[#152536] text-[12px]">Password</label>
          <div className="border border-[#e9ecf0] flex h-[48px] items-center gap-[12px] px-[14px] rounded-[10px] focus-within:border-[#e95c25]">
            <input id="signin-password" type={showPassword ? 'text' : 'password'} name="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••••••" className="flex-1 min-w-0 leading-[normal] text-[15px] text-[#697482] placeholder:text-[#697482] outline-none bg-transparent" />
            <button type="button" onClick={() => setShowPassword(s => !s)} aria-pressed={showPassword}
              className="cursor-pointer font-semibold leading-[normal] text-[#e95c25] text-[12px]">{showPassword ? 'Hide' : 'Show'}</button>
          </div>
        </div>
        <div className="flex items-start justify-between leading-[normal] text-[12px] whitespace-nowrap">
          <label className="text-[#152536] cursor-pointer select-none">
            <input type="checkbox" className="sr-only" checked={remember} onChange={e => setRemember(e.target.checked)} />
            {remember ? '■' : '□'} Remember me
          </label>
          <button type="button" onClick={forgot} className="font-semibold text-[#e95c25] cursor-pointer">Forgot password?</button>
        </div>
        {error && <p role="alert" className="text-[#b42318] text-[12px] leading-[1.5]">{error}</p>}
        <button type="submit" disabled={busy} className="disabled:opacity-60 cursor-pointer bg-[#e95c25] border border-[#e95c25] flex h-[46px] items-center justify-center px-[20px] rounded-[10px] w-full font-semibold leading-[normal] text-[14px] text-white">
          {busy ? (register ? 'Creating account…' : 'Signing in…') : (register ? 'Create account →' : 'Sign in →')}
        </button>
      </div>
      <div className="flex gap-[16px] items-center">
        <div className="bg-[#e9ecf0] flex-1 h-px" />
        <p className="leading-[normal] text-[#697482] text-[12px]">or</p>
        <div className="bg-[#e9ecf0] flex-1 h-px" />
      </div>
      <button type="button" onClick={() => oauth('google')} className={outline}>Continue with Google</button>
      <button type="button" onClick={() => oauth('apple')} className={outline}>Continue with Apple</button>
      <p className="flex flex-wrap gap-[6px] justify-center leading-[normal] text-[13px]">
        <span className="text-[#697482]">{register ? 'Already have an account?' : 'New to Nexora?'}</span>
        <button type="button" onClick={() => { setRegister(v => !v); setError('') }} className="font-semibold text-[#e95c25] cursor-pointer">{register ? 'Sign in' : 'Create an account'}</button>
      </p>
      <p className="leading-[1.5] text-[#697482] text-[11px]">By continuing, you agree to our <Soon label="Terms of service" /> and <Soon label="Privacy policy" />.</p>
    </form>
  )
}

// Pages that don't exist yet: inline text button that just announces it.
function Soon({ label }: { label: string }) {
  return <button type="button" onClick={() => toast(`${label} is coming soon`)} className="cursor-pointer">{label}</button>
}

export function TrustNotes() {
  return (
    <div className="flex flex-wrap gap-[20px] justify-center leading-[normal] text-[#697482] text-[12px] w-full">
      <p>✓ Safe &amp; secure shopping</p>
      <p>✓ Real people, ready to help</p>
    </div>
  )
}

export function Footer({ v }: { v: V }) {
  return (
    <footer className="bg-[#102333] w-full">
      <div className={`flex flex-col gap-[16px] py-[28px] max-w-[1440px] mx-auto ${px[v]}`}>
        <p className="font-extrabold leading-[normal] text-[24px] text-white">NEXORA.</p>
        <p className="leading-[1.6] text-[#acb6c0] text-[12px]">Everything you need. More of what you love. One place for your everyday.</p>
        <p className="leading-[1.8] text-[12px] text-white whitespace-pre-wrap"><Soon label="Help center" />{'   ·   '}<Soon label="Delivery & returns" />{'   ·   '}<Soon label="Contact us" /></p>
        <div className="bg-[rgba(255,255,255,0.125)] h-px w-full" />
        <p className="leading-[1.8] text-[#acb6c0] text-[10px] whitespace-pre-wrap">
          {'© 2026 Nexora. All rights reserved.    '}<Soon label="Privacy policy" />{'    '}<Soon label="Terms of service" />{v === 'm' ? '\n' : '      '}{'VISA   Mastercard   Apple Pay'}
        </p>
      </div>
    </footer>
  )
}
