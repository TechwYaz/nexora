import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { egp } from '../../lib/money'
import { toast } from '../../lib/store'
import { api, setCached, useApi } from '../../lib/api'

const A = '/assets/seller-settings'
// Empty form shape; real values come from GET /seller/settings. Password fields are never sent by the server.
const EMPTY_FIELDS = {
  companyName: '', email: '', phone: '', area: '', pickup: '', hours: '',
  currentPw: '', newPw: '', confirmPw: '',
  twoFactor: '', activity: '', status: '', services: '', days: '', window: '', payment: '', weight: '', length: '',
}
type Fields = typeof EMPTY_FIELDS
type FieldKey = keyof Fields
const PW_KEYS = ['currentPw', 'newPw', 'confirmPw'] as const

const EMPTY_TOGGLES = {
  zoneAlex: false, zoneCairo: false, zoneDelta: false, zoneUpper: false,
  pickupNotif: false, outNotif: false, delayNotif: false, require2fa: false, cod: false, signature: false,
}
type ToggleKey = keyof typeof EMPTY_TOGGLES
type Toggles = typeof EMPTY_TOGGLES

/** Response of GET /seller/settings (PUT takes the same `fields` + `toggles`). */
type SellerSettingsData = {
  fields: Omit<Fields, (typeof PW_KEYS)[number]>
  toggles: Toggles
  zones: { key: ToggleKey; name: string; time: string; rate: number }[] // rate in EGP per kg
}

const NAV = [
  { label: 'Dashboard', icon: 'nav-dashboard', to: '/', soon: 'Seller dashboard is coming soon' },
  { label: 'Products', icon: 'nav-products', to: '/seller/products/new' },
  { label: 'Shipments', icon: 'nav-shipments', to: '/', soon: 'Shipments dashboard is coming soon' },
  { label: 'Settings', icon: 'nav-settings', to: '/seller/settings', active: true },
]

const TABS = ['Company profile', 'Shipping zones & rates', 'Notifications', 'Account'] as const

function Toggle({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onChange} className="shrink-0 w-[44px] h-[24px]">
      <img src={`${A}/toggle-${on ? 'on' : 'off'}.svg`} width={44} height={24} alt="" />
    </button>
  )
}

function Card({ children, sectionRef, className = '' }: { children: ReactNode; sectionRef?: React.Ref<HTMLElement>; className?: string }) {
  return (
    <section ref={sectionRef} className={`flex flex-col w-full p-[28px] bg-white border border-[#e9ecf0] rounded-[14px] scroll-mt-[24px] ${className}`}>
      {children}
    </section>
  )
}

function CardHead({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-[2px]">
      <h2 className="text-[18px] leading-[normal] font-bold text-[#152536] whitespace-nowrap">{title}</h2>
      {hint && <p className="text-[13px] leading-[normal] text-[#697482] whitespace-nowrap">{hint}</p>}
    </div>
  )
}

function SwitchRow({ title, desc, on, onChange }: { title: string; desc: string; on: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center gap-[16px] py-[16px] border-t border-[#e9ecf0]">
      <div className="flex flex-col gap-[2px] flex-1 min-w-0">
        <p className="text-[14px] leading-[normal] font-semibold text-[#152536] whitespace-nowrap">{title}</p>
        <p className="text-[13px] leading-[normal] text-[#697482] whitespace-nowrap">{desc}</p>
      </div>
      <Toggle on={on} onChange={onChange} label={title} />
    </div>
  )
}

const btnSecondary = 'h-[48px] px-[16px] flex items-center justify-center bg-white border border-[#e9ecf0] rounded-[10px] text-[14px] leading-[normal] font-semibold text-[#152536] whitespace-nowrap'

export default function SellerSettings() {
  const { data, error } = useApi<SellerSettingsData>('seller/settings')
  // unsaved edits on top of the server values
  const [fieldEdits, setFieldEdits] = useState<Partial<Fields>>({})
  const [toggleEdits, setToggleEdits] = useState<Partial<Toggles>>({})
  const [saving, setSaving] = useState(false)
  const fields: Fields = { ...EMPTY_FIELDS, ...data?.fields, ...fieldEdits }
  const toggles: Toggles = { ...EMPTY_TOGGLES, ...data?.toggles, ...toggleEdits }
  const discard = () => { setFieldEdits({}); setToggleEdits({}) }
  const save = () => {
    if (fields.newPw !== fields.confirmPw) return toast('New passwords don’t match')
    const { currentPw, newPw, confirmPw: _, ...rest } = fields
    setSaving(true)
    api<SellerSettingsData>('seller/settings', 'PUT', { fields: rest, toggles, ...(newPw && { password: { current: currentPw, new: newPw } }) })
      .then(saved => { setCached('seller/settings', saved); discard(); toast('Settings saved') }, () => toast('We couldn’t save your settings. Please try again.'))
      .finally(() => setSaving(false))
  }
  const [tab, setTab] = useState(0)
  const cards = useRef<(HTMLElement | null)[]>([])
  const pickers = useRef<(HTMLInputElement | null)[]>([])
  const [previews, setPreviews] = useState<(string | undefined)[]>([])

  const pick = (i: number, file: File | undefined, done: string) => {
    if (!file?.type.startsWith('image/')) return
    if (previews[i]) URL.revokeObjectURL(previews[i]!)
    const url = URL.createObjectURL(file)
    setPreviews((p) => Object.assign([...p], { [i]: url }))
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '')
      if (!dataUrl) return
      const endpoint = i === 1 ? 'seller/company/logo' : 'users/me/photo'
      const body = i === 1 ? { logoUrl: dataUrl } : { avatarUrl: dataUrl }
      api(endpoint, 'POST', body).then(() => toast(done), () => toast('Upload failed'))
    }
    reader.readAsDataURL(file)
  }

  const flip = (k: ToggleKey) => setToggleEdits((t) => ({ ...t, [k]: !toggles[k] }))

  const field = (key: FieldKey, label: string, type = 'text') => (
    <label className="flex flex-col gap-[6px] flex-1 min-w-0 h-[80px]">
      <span className="text-[13px] leading-[normal] font-semibold text-[#152536]">{label}</span>
      <input
        type={type}
        value={fields[key]}
        onChange={(e) => setFieldEdits((f) => ({ ...f, [key]: e.target.value }))}
        className="w-full h-[48px] px-[14px] bg-white border border-[#e9ecf0] rounded-[10px] text-[15px] leading-[normal] text-[#152536] outline-none focus:border-[#e95c25]"
      />
    </label>
  )
  const pair = (a: ReactNode, b: ReactNode) => <div className="flex gap-[16px] w-full">{a}{b}</div>

  const goTab = (i: number) => {
    setTab(i)
    cards.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="overflow-x-auto bg-[#f7f8fa]">
      <div className="flex min-w-[1280px] min-h-screen bg-[#f7f8fa] font-sans">
        <aside className="flex flex-col gap-[28px] w-[248px] shrink-0 px-[20px] py-[28px] bg-white border-r border-[#e9ecf0]">
          <Link to="/" className="flex items-center gap-[10px] self-start">
            <span className="flex items-center justify-center w-[36px] h-[36px] bg-[#e95c25] rounded-[10px] text-[18px] leading-[normal] font-bold text-white">N</span>
            <span className="flex flex-col">
              <span className="text-[18px] leading-[normal] font-bold text-[#152536]">Nexora</span>
              <span className="text-[12px] leading-[normal] text-[#697482]">Shipping portal</span>
            </span>
          </Link>
          <nav className="flex flex-col gap-[4px] w-full">
            {NAV.map((n) => (
              <Link
                key={n.label}
                to={n.to}
                onClick={() => n.soon && toast(n.soon)}
                className={`flex items-center gap-[12px] p-[12px] rounded-[10px] text-[14px] leading-[normal] whitespace-nowrap ${
                  n.active ? 'bg-[#fff4ee] font-bold text-[#152536]' : 'font-semibold text-[#697482] hover:bg-[#f7f8fa]'
                }`}
              >
                <img src={`${A}/${n.icon}.svg`} width={20} height={20} alt="" />
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex-1" />
          <div className="flex items-center gap-[10px]">
            <span className="flex items-center justify-center w-[36px] h-[36px] bg-[#fff4ee] rounded-full text-[12px] leading-[normal] font-bold text-[#152536]">{fields.companyName.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()}</span>
            <span className="flex flex-col">
              <span className="text-[13px] leading-[normal] font-semibold text-[#152536]">{fields.companyName}</span>
              <span className="text-[12px] leading-[normal] text-[#697482]">Shipping partner</span>
            </span>
          </div>
        </aside>

        <form className="flex flex-col gap-[24px] flex-1 min-w-0 p-[40px]" onSubmit={(e) => { e.preventDefault(); save() }}>
          {error && <p role="alert" className="text-[#b42318] text-[13px]">We couldn’t load your settings.</p>}
          <header className="flex items-center gap-[16px]">
            <div className="flex flex-col gap-[4px] flex-1 min-w-0">
              <h1 className="text-[28px] leading-[normal] font-bold text-[#152536]">Settings</h1>
              <p className="text-[14px] leading-[normal] text-[#697482] whitespace-nowrap">
                Manage your shipping company profile, zones, rates, alerts, and account security.
              </p>
            </div>
            <div className="flex items-center gap-[8px] px-[14px] py-[10px] bg-white border border-[#e9ecf0] rounded-[10px]">
              <img src={`${A}/dot.svg`} width={8} height={8} alt="" />
              <span className="text-[13px] leading-[normal] font-semibold text-[#152536] whitespace-nowrap">Shipping company view</span>
            </div>
          </header>

          <div role="tablist" className="flex items-start gap-[8px] border-b border-[#e9ecf0]">
            {TABS.map((t, i) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === i}
                onClick={() => goTab(i)}
                className={`px-[16px] pt-[12px] text-[14px] leading-[normal] whitespace-nowrap ${
                  tab === i ? 'pb-[12px] border-b-[3px] border-[#e95c25] font-bold text-[#152536]' : 'pb-[12px] font-semibold text-[#697482]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <Card sectionRef={(el) => { cards.current[0] = el }} className="gap-[20px]">
            <CardHead title="Company profile" />
            {pair(field('companyName', 'Company name'), field('email', 'Contact email', 'email'))}
            {pair(field('phone', 'Phone', 'tel'), field('area', 'Service area'))}
            {pair(field('pickup', 'Pickup address'), field('hours', 'Operating hours'))}
          </Card>

          <Card sectionRef={(el) => { cards.current[1] = el }}>
            <CardHead title="Shipping zones & rates" hint="Set delivery time and rate per kg for each zone." />
            <div className="h-[12px]" />
            <div className="flex gap-[16px] py-[8px] text-[12px] leading-[normal] font-semibold text-[#697482]">
              <span className="flex-1 min-w-0">Zone</span>
              <span className="flex-1 min-w-0">Delivery time</span>
              <span className="flex-1 min-w-0">Rate per kg</span>
              <span className="w-[44px] h-[16px]">Active</span>
            </div>
            {(data?.zones ?? []).map(({ key: k, name: zone, time, rate }) => (
              <div key={k} className="flex items-center gap-[16px] py-[14px] border-t border-[#e9ecf0] text-[14px] leading-[normal] text-[#152536]">
                <span className="flex-1 min-w-0 font-semibold">{zone}</span>
                <span className="flex-1 min-w-0">{time}</span>
                <span className="flex-1 min-w-0">{egp(rate)}</span>
                <Toggle on={Boolean(toggles[k])} onChange={() => flip(k)} label={`${zone} active`} />
              </div>
            ))}
          </Card>

          <Card sectionRef={(el) => { cards.current[2] = el }}>
            <CardHead title="Notifications" />
            <div className="h-[8px]" />
            <SwitchRow title="Pickup scheduled" desc="Email me when a merchant books a pickup." on={toggles.pickupNotif} onChange={() => flip('pickupNotif')} />
            <SwitchRow title="Out for delivery" desc="Notify me when drivers start their route." on={toggles.outNotif} onChange={() => flip('outNotif')} />
            <SwitchRow title="Delay alerts" desc="Alert me when a shipment is running late." on={toggles.delayNotif} onChange={() => flip('delayNotif')} />
          </Card>

          <Card sectionRef={(el) => { cards.current[3] = el }} className="gap-[20px]">
            <CardHead title="Account security" hint="Manage passwords, access, and verification for your shipping company account." />
            {pair(field('currentPw', 'Current password', 'password'), field('newPw', 'New password', 'password'))}
            {pair(field('confirmPw', 'Confirm password', 'password'), field('twoFactor', 'Two-factor auth'))}
            {pair(field('activity', 'Recent activity'), field('status', 'Account status'))}
            <SwitchRow title="Require 2FA for admin actions" desc="Enforce two-factor authentication for password changes and account recovery." on={toggles.require2fa} onChange={() => flip('require2fa')} />
          </Card>

          <Card className="gap-[20px]">
            <CardHead title="Shipping services" hint="Configure supported services, delivery windows, and handling preferences." />
            {pair(field('services', 'Carrier partners'), field('days', 'Delivery days'))}
            {pair(field('window', 'Delivery window'), field('payment', 'Payment methods'))}
            {pair(field('weight', 'Max parcel weight'), field('length', 'Max parcel length'))}
            <SwitchRow title="Allow cash on delivery" desc="Enable COD for merchants and display it in the shipping checkout flow." on={toggles.cod} onChange={() => flip('cod')} />
            <SwitchRow title="Require signature on delivery" desc="Ask drivers to collect a signature before marking a shipment as delivered." on={toggles.signature} onChange={() => flip('signature')} />
          </Card>

          <Card className="gap-[20px]">
            <CardHead title="Profile photo & company logo" hint="Upload the branding assets used across your shipping company profile and merchant-facing pages." />
            <div className="flex gap-[16px]">
              {[
                { mark: 'DE', radius: 'rounded-full', title: 'Profile photo', hint: 'JPG or PNG, 1:1 aspect ratio', btn: 'Change photo', done: 'Profile photo updated' },
                { mark: 'N', radius: 'rounded-[12px]', title: 'Company logo', hint: 'SVG or PNG, transparent background', btn: 'Change logo', done: 'Company logo updated' },
              ].map((u, i) => (
                <div key={u.title} className="flex flex-col items-start gap-[12px] flex-1 min-w-0">
                  <span className={`flex items-center justify-center w-[88px] h-[88px] overflow-hidden bg-[#fff4ee] ${u.radius} text-[28px] leading-[normal] font-bold text-[#e95c25]`}>
                    {previews[i] ? <img src={previews[i]} alt={u.title} className="w-full h-full object-cover" /> : u.mark}
                  </span>
                  <div className="flex flex-col gap-[4px]">
                    <p className="text-[14px] leading-[normal] font-semibold text-[#152536]">{u.title}</p>
                    <p className="text-[13px] leading-[normal] text-[#697482]">{u.hint}</p>
                  </div>
                  {/* No upload backend: the chosen image is only previewed locally */}
                  <input ref={(el) => { pickers.current[i] = el }} type="file" accept="image/*" hidden onChange={(e) => pick(i, e.target.files?.[0], u.done)} />
                  <button type="button" className={btnSecondary} onClick={() => pickers.current[i]?.click()}>{u.btn}</button>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex justify-end gap-[12px]">
            <button type="button" className={btnSecondary} onClick={() => { discard(); toast('Changes discarded') }}>
              Cancel
            </button>
            <button type="submit" disabled={saving || !data} className="disabled:opacity-60 h-[48px] px-[16px] flex items-center justify-center bg-[#e95c25] border border-[#e95c25] rounded-[10px] text-[14px] leading-[normal] font-semibold text-white whitespace-nowrap">
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
