import { useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from '../../lib/store'
import { api, forgetAccessToken, setCached, useApi } from '../../lib/api'

const A = '/assets/customer-settings'

/* ---------- small building blocks ---------- */

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative w-[44px] h-[24px] shrink-0 rounded-full transition-colors ${on ? 'bg-[#e95c25]' : 'bg-[#cdd3db]'}`}
    >
      <span className={`absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white transition-all ${on ? 'left-[23px]' : 'left-[3px]'}`} />
    </button>
  )
}

function Btn({ children, className = '', onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-[48px] shrink-0 flex items-center justify-center px-[16px] bg-white border border-[#e9ecf0] rounded-[10px] text-[14px] font-semibold text-[#152536] whitespace-nowrap ${className}`}
    >
      {children}
    </button>
  )
}

function Action({ children, red, onClick }: { children: ReactNode; red?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`text-[13px] leading-[16px] font-semibold whitespace-nowrap ${red ? 'text-[#b93838]' : 'text-[#e95c25]'}`}>
      {children}
    </button>
  )
}

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="shrink-0 px-[9px] py-[5px] bg-[#e6f4ec] rounded-[6px] text-[12px] font-semibold text-[#1f7a4d] whitespace-nowrap leading-[15px]">
      {children}
    </span>
  )
}

const boxCls =
  'w-full h-[48px] px-[14px] bg-white border border-[#e9ecf0] rounded-[10px] text-[15px] text-[#152536] placeholder:text-[#152536] outline-none focus:border-[#e95c25]'

function Field({ label, value, onChange, type = 'text', placeholder }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string
}) {
  return (
    <label className="flex-1 min-w-0 h-[80px] flex flex-col gap-[6px]">
      <span className="text-[13px] font-semibold text-[#152536] leading-[16px]">{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={boxCls} />
    </label>
  )
}

function SelectField({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]
}) {
  return (
    <label className="flex-1 min-w-0 h-[80px] flex flex-col gap-[6px]">
      <span className="text-[13px] font-semibold text-[#152536] leading-[16px]">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${boxCls} appearance-none cursor-pointer`}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  )
}

function Card({ id, children, danger }: { id?: string; children: ReactNode; danger?: boolean }) {
  return (
    <section
      id={id}
      className={`scroll-mt-[24px] w-full flex flex-col gap-[20px] p-[27px] bg-white border rounded-[14px] ${danger ? 'border-[#f0d6d3]' : 'border-[#e9ecf0]'}`}
    >
      {children}
    </section>
  )
}

function Intro({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex flex-col gap-[4px]">
      <h2 className="text-[18px] font-bold text-[#152536] leading-[22px]">{title}</h2>
      <p className="text-[13px] text-[#697482] leading-[18px]">{desc}</p>
    </div>
  )
}

function Preference({ title, desc, on, onChange }: { title: string; desc: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-[20px] pt-[15px] pb-[16px] border-t border-[#e9ecf0]">
      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
        <p className="text-[14px] font-semibold text-[#152536] leading-[17px]">{title}</p>
        <p className="text-[13px] text-[#697482] leading-[18px]">{desc}</p>
      </div>
      <Toggle on={on} onChange={onChange} label={title} />
    </div>
  )
}

function Detail({ title, desc, wrap }: { title: string; desc: string; wrap?: boolean }) {
  return (
    <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
      <p className="text-[14px] font-semibold text-[#152536] leading-[17px] whitespace-nowrap">{title}</p>
      <p className={`text-[13px] text-[#697482] leading-[16px] ${wrap ? '' : 'whitespace-nowrap'}`}>{desc}</p>
    </div>
  )
}

/* ---------- sidebar ---------- */

const NAV = [
  { label: 'Overview', icon: 'nav-overview', to: '/', soon: 'Account overview is coming soon' },
  { label: 'My orders', icon: 'nav-orders', to: '/cart', soon: 'Order history is coming soon' },
  { label: 'Track deliveries', icon: 'nav-track', to: '/cart', soon: 'Delivery tracking is coming soon' },
  { label: 'Settings', icon: 'nav-settings', to: '/account/settings', active: true },
]

function Sidebar({ name, short }: { name: string; short: string }) {
  return (
    <aside className="w-[248px] shrink-0 self-stretch flex flex-col gap-[28px] px-[20px] py-[28px] bg-white border-r border-[#e9ecf0]">
      <Link to="/" className="flex items-center gap-[10px]">
        <span className="w-[36px] h-[36px] flex items-center justify-center bg-[#e95c25] rounded-[10px] text-[18px] font-bold text-white">N</span>
        <span className="flex flex-col">
          <span className="text-[18px] font-bold text-[#152536] leading-[22px]">Nexora</span>
          <span className="text-[12px] text-[#697482] leading-[15px]">My account</span>
        </span>
      </Link>
      <nav className="flex flex-col gap-[4px]">
        {NAV.map((n) => (
          <Link
            key={n.label}
            to={n.to}
            onClick={() => n.soon && toast(n.soon)}
            className={`flex items-center gap-[12px] p-[12px] rounded-[10px] text-[14px] leading-[17px] ${n.active ? 'bg-[#fff4ee] font-bold text-[#152536]' : 'font-semibold text-[#697482] hover:bg-[#f7f8fa]'}`}
          >
            <img src={`${A}/${n.icon}.svg`} width={20} height={20} alt="" />
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="flex-1" />
      <Link to="/signin" onClick={() => forgetAccessToken()} title="Sign out" className="flex items-center gap-[10px]">
        <span className="w-[36px] h-[36px] flex items-center justify-center bg-[#fff4ee] rounded-full text-[12px] font-bold text-[#152536]">{short}</span>
        <span className="flex flex-col">
          <span className="text-[13px] font-semibold text-[#152536] leading-[16px]">{name}</span>
          <span className="text-[12px] text-[#697482] leading-[15px]">Customer</span>
        </span>
      </Link>
    </aside>
  )
}

/* ---------- page ---------- */

const TABS = [
  { label: 'All settings', target: null },
  { label: 'Profile & security', target: 'profile' },
  { label: 'Delivery & payments', target: 'delivery' },
  { label: 'Preferences & privacy', target: 'notifications' },
]

const ALERTS = [
  { title: 'Order confirmations & receipts', desc: 'Order placed, payment received and refunds.' },
  { title: 'Delivery updates', desc: 'Dispatched, out for delivery and delivered.' },
  { title: 'Delays & delivery issues', desc: 'Changes to your delivery or action required.' },
  { title: 'Offers & recommendations', desc: 'Optional deals, new arrivals and personalized picks.' },
]
const CHANNELS = ['Email', 'SMS', 'Push']
type Addr = { id: number; label: string; icon: string; line: string; note: string }
type Card = { id: number; brand: string; name: string; exp: string }
type Device = { id: number; icon: string; title: string; desc: string; current?: boolean }
const PW_EMPTY = { cur: '', next: '', confirm: '' }
/** Response of GET /me/settings; PUT /me/settings takes the same shape (minus devices). */
type AccountSettings = {
  form: { first: string; last: string; email: string; phone: string; window: string; instructions: string; language: string; country: string; currency: string; tz: string }
  switches: { twoFactor: boolean; callBefore: boolean; safePlace: boolean; personalized: boolean; analytics: boolean }
  alerts: boolean[][] // rows = ALERTS, cols = CHANNELS
  photo: string | null
  devices: Device[]
  addresses: Addr[]
  defaultAddressId: number
  cards: Card[] // only brand / last-4 label / expiry: full card numbers never reach the frontend
  defaultCardId: number
}
const initials = (f: AccountSettings['form']) => `${f.first[0] ?? ''}${f.last[0] ?? ''}`.toUpperCase()

const editCls = 'w-full px-[8px] py-[4px] bg-white border border-[#e9ecf0] rounded-[6px] outline-none focus:border-[#e95c25]'

export default function Desktop() {
  const { data, error } = useApi<AccountSettings>('me/settings')
  if (!data) return <p className="min-h-screen bg-[#f7f8fa] pt-[120px] text-center text-[14px] text-[#697482]">{error ? 'We couldn’t load your settings. Please sign in and try again.' : 'Loading your settings…'}</p>
  // key: a fresh server copy (after save) resets the form to it
  return <SettingsForm key={JSON.stringify(data)} initial={data} />
}

function SettingsForm({ initial }: { initial: AccountSettings }) {
  const navigate = useNavigate()
  const [tab, setTab] = useState(0)
  const [form, setForm] = useState({ ...initial.form, ...PW_EMPTY })
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }))
  const [sw, setSw] = useState(initial.switches)
  const tog = (k: keyof typeof sw) => (v: boolean) => setSw((s) => ({ ...s, [k]: v }))
  const [alerts, setAlerts] = useState(initial.alerts)
  const [photo, setPhoto] = useState<string | null>(initial.photo)
  const fileRef = useRef<HTMLInputElement>(null)
  const [devices, setDevices] = useState(initial.devices)
  const [addrs, setAddrs] = useState(initial.addresses)
  const [defAddr, setDefAddr] = useState(initial.defaultAddressId)
  const [editing, setEditing] = useState<number | null>(null)
  const patchAddr = (id: number, p: Partial<Addr>) => setAddrs((l) => l.map((a) => (a.id === id ? { ...a, ...p } : a)))
  const [cards, setCards] = useState(initial.cards)
  const [defCard, setDefCard] = useState(initial.defaultCardId)
  const [editCard, setEditCard] = useState<number | null>(null)
  const home = addrs.find((a) => a.id === defAddr)

  const removeAddr = (a: Addr) => {
    const rest = addrs.filter((x) => x.id !== a.id)
    setAddrs(rest)
    if (a.id === defAddr && rest[0]) setDefAddr(rest[0].id)
    toast(`${a.label} address removed`)
  }
  const addAddr = () => {
    const id = Math.max(0, ...addrs.map((a) => a.id)) + 1
    setAddrs([...addrs, { id, label: 'New address', icon: '85-3198', line: 'Street, Area, Alexandria 21615, Egypt', note: 'Delivery instructions' }])
    if (!addrs.length) setDefAddr(id)
    setEditing(id)
    toast('New address added — fill in the details')
  }
  const removeCard = (c: Card) => {
    const rest = cards.filter((x) => x.id !== c.id)
    setCards(rest)
    if (c.id === defCard && rest[0]) setDefCard(rest[0].id)
    toast(`${c.name} removed`)
  }
  const updatePassword = () => {
    if (!form.cur || !form.next) return toast('Enter your current and new password')
    if (form.next !== form.confirm) return toast('New passwords don’t match')
    if (form.next.length < 12) return toast('Use at least 12 characters')
    api('me/password', 'POST', { current: form.cur, new: form.next }).then(
      () => { setForm((f) => ({ ...f, ...PW_EMPTY })); toast('Password updated') },
      () => toast('Your current password is incorrect'),
    )
  }
  const cancel = () => {
    setForm({ ...initial.form, ...PW_EMPTY }); setSw(initial.switches); setAlerts(initial.alerts)
    setAddrs(initial.addresses); setDefAddr(initial.defaultAddressId); setCards(initial.cards); setDefCard(initial.defaultCardId)
    toast('Changes discarded')
  }
  const save = () => {
    const { cur: _c, next: _n, confirm: _f, ...profile } = form
    const body = { form: profile, switches: sw, alerts, photo, addresses: addrs, defaultAddressId: defAddr, cards, defaultCardId: defCard }
    api<AccountSettings>('me/settings', 'PUT', body).then(
      (saved) => { setCached('me/settings', saved); toast('Settings saved') },
      () => toast('We couldn’t save your settings. Please try again.'),
    )
  }
  const signOut = (id?: number) => api(id ? `me/sessions/${id}` : 'me/sessions', 'DELETE')
  const closeAccount = (msg: string, done: string, kind: 'deactivate' | 'delete') => {
    if (!window.confirm(msg)) return
    api(`me/${kind}`, 'POST').then(() => { toast(done); navigate('/signin') }, () => toast('That didn’t work. Please try again.'))
  }

  const goTab = (i: number) => {
    setTab(i)
    const t = TABS[i].target
    if (t) document.getElementById(t)?.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa] overflow-x-auto">
      <div className="min-w-[1280px] flex items-stretch font-sans">
        <Sidebar name={`${form.first} ${form.last}`} short={initials(form)} />
        <form onSubmit={(e) => { e.preventDefault(); save() }} className="flex-1 min-w-0 flex flex-col gap-[24px] p-[40px]">
          {/* Page header */}
          <div className="flex items-center gap-[16px]">
            <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
              <h1 className="text-[28px] font-bold text-[#152536] leading-[34px]">Settings</h1>
              <p className="text-[14px] text-[#697482] leading-[17px]">Manage your profile, deliveries, payments, preferences and account security.</p>
            </div>
            <div className="flex items-center gap-[8px] px-[14px] py-[10px] bg-white border border-[#e9ecf0] rounded-[10px]">
              <img src={`${A}/85-2834.svg`} width={8} height={8} alt="" />
              <span className="text-[13px] font-semibold text-[#152536] leading-[16px] whitespace-nowrap">Customer view</span>
            </div>
          </div>

          {/* Settings navigation */}
          <div className="flex gap-[8px] border-b border-[#e9ecf0]">
            {TABS.map((t, i) => (
              <button
                key={t.label}
                type="button"
                onClick={() => goTab(i)}
                className={`-mb-px px-[16px] pt-[12px] pb-[9px] border-b-[3px] text-[14px] leading-[17px] whitespace-nowrap ${tab === i ? 'border-[#e95c25] font-bold text-[#152536]' : 'border-transparent font-semibold text-[#697482]'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Personal profile */}
          <Card id="profile">
            <Intro title="Personal profile" desc="Your personal details help us keep you informed and deliver to the right person." />
            <div className="flex items-center gap-[20px]">
              {photo ? (
                <img src={photo} width={88} height={88} alt="Profile photo" className="shrink-0 w-[88px] h-[88px] rounded-full object-cover" />
              ) : (
                <span className="w-[88px] h-[88px] shrink-0 flex items-center justify-center bg-[#fff4ee] rounded-full text-[28px] font-bold text-[#152536]">{initials(form)}</span>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  if (f.size > 5 * 1024 * 1024) return toast('Photo must be 5 MB or smaller')
                  const body = new FormData()
                  body.append('photo', f)
                  api<{ url: string }>('me/photo', 'POST', body).then(({ url }) => { setPhoto(url); toast('Profile photo updated') }, () => toast('Photo upload failed'))
                }}
              />
              <div className="flex-1 min-w-0 flex flex-col gap-[8px]">
                <p className="text-[14px] font-semibold text-[#152536] leading-[17px]">Profile photo</p>
                <div className="flex items-center gap-[16px]">
                  <Btn className="w-[190px]" onClick={() => fileRef.current?.click()}>Upload / change photo</Btn>
                  <Action onClick={() => { if (!photo) return toast('No photo to remove'); api('me/photo', 'DELETE').then(() => { setPhoto(null); toast('Profile photo removed') }, () => toast('Could not remove photo')) }}>Remove photo</Action>
                </div>
                <p className="text-[12px] text-[#697482] leading-[15px] whitespace-nowrap">JPG or PNG, up to 5 MB. A square photo works best.</p>
              </div>
              <div className="flex flex-col items-end gap-[8px]">
                <Badge>Verified account</Badge>
                <p className="text-[12px] text-[#697482] leading-[15px] whitespace-nowrap">Customer since March 2024</p>
              </div>
            </div>
            <div className="flex gap-[16px]">
              <Field label="First name" value={form.first} onChange={set('first')} />
              <Field label="Last name" value={form.last} onChange={set('last')} />
            </div>
            <div className="flex gap-[16px]">
              <Field label="Email address" type="email" value={form.email} onChange={set('email')} />
              <Field label="Mobile number" type="tel" value={form.phone} onChange={set('phone')} />
            </div>
            <div className="flex gap-[16px] text-[12px] text-[#1f7a4d] leading-[15px]">
              <p className="flex-1 min-w-0">Email verified · Used for receipts and account recovery</p>
              <p className="flex-1 min-w-0">Phone verified · Used for delivery updates</p>
            </div>
          </Card>

          {/* Password & security */}
          <Card>
            <Intro title="Password & security" desc="Keep your account protected and manage where you’re signed in." />
            <div className="flex gap-[16px]">
              <Field label="Current password" type="password" placeholder="Enter current password" value={form.cur} onChange={set('cur')} />
              <Field label="New password" type="password" placeholder="Enter new password" value={form.next} onChange={set('next')} />
              <Field label="Confirm new password" type="password" placeholder="Re-enter new password" value={form.confirm} onChange={set('confirm')} />
            </div>
            <div className="flex items-center gap-[16px]">
              <p className="flex-1 min-w-0 text-[13px] text-[#697482] leading-[16px]">Use at least 12 characters with a mix of uppercase, lowercase, numbers and symbols.</p>
              <Btn className="w-[144px]" onClick={updatePassword}>Update password</Btn>
            </div>
            <Preference
              title="Two-factor authentication"
              desc="Enabled with your authenticator app. A code is required when signing in on a new device."
              on={sw.twoFactor}
              onChange={tog('twoFactor')}
            />
            <div className="flex items-start gap-[24px] pb-[4px]">
              <Action onClick={() => toast(sw.twoFactor ? 'Authenticator management is coming soon' : 'Turn on two-factor authentication first')}>Manage authenticator</Action>
              <Action onClick={() => window.alert('Recovery codes (each works once):\n\n4F7K-9QX2  M2PL-8ZD4  T6WB-3RJN  H9CE-5VAY\nQ3NU-7GKS  Z8DF-2LMT  R5YH-6BWP  K1XJ-4ECV')}>View recovery codes</Action>
              <p className="text-[12px] text-[#697482] leading-[15px] whitespace-nowrap">8 unused recovery codes</p>
            </div>
            <div className="flex items-center gap-[16px]">
              <Detail title="Devices & sessions" desc={`${devices.length} active session${devices.length === 1 ? '' : 's'}. Don’t recognize a device? Sign it out.`} />
              <Btn
                className="w-[197px]"
                onClick={() => {
                  if (devices.length < 2) return toast('No other devices are signed in')
                  signOut().then(() => { setDevices((d) => d.filter((x) => x.current)); toast('Signed out of all other devices') }, () => toast('That didn’t work. Please try again.'))
                }}
              >
                Sign out other devices
              </Btn>
            </div>
            <div className="flex flex-col">
              {devices.map((d) => (
                <div key={d.id} className="flex items-center gap-[14px] pt-[13px] pb-[14px] border-t border-[#e9ecf0]">
                  <img src={`${A}/${d.icon}.svg`} width={20} height={20} alt="" />
                  <Detail title={d.title} desc={d.desc} />
                  {d.current ? (
                    <Badge>This device</Badge>
                  ) : (
                    <Action onClick={() => signOut(d.id).then(() => { setDevices((l) => l.filter((x) => x.id !== d.id)); toast(`Signed out of ${d.title}`) }, () => toast('That didn’t work. Please try again.'))}>Sign out</Action>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Addresses & delivery */}
          <Card id="delivery">
            <Intro title="Addresses & delivery preferences" desc="Choose where your orders arrive and how you’d like to receive them." />
            <div className="flex items-center gap-[16px]">
              <p className="flex-1 min-w-0 text-[14px] font-semibold text-[#152536] leading-[17px]">Saved delivery addresses ({addrs.length})</p>
              <Btn className="w-[114px]" onClick={addAddr}>Add address</Btn>
            </div>
            <div className="flex items-start gap-[16px] flex-wrap">
              {addrs.map((a) => {
                const def = a.id === defAddr
                const ed = editing === a.id
                return (
                  <div key={a.id} className={`flex-1 min-w-[calc(50%-8px)] flex flex-col gap-[12px] p-[19px] border rounded-[10px] ${def ? 'bg-[#fffcfa] border-[#f6c9b3]' : 'bg-white border-[#e9ecf0]'}`}>
                    <div className="flex items-center gap-[10px]">
                      <img src={`${A}/${a.icon}.svg`} width={20} height={20} alt="" />
                      {ed ? (
                        <input aria-label="Address label" value={a.label} onChange={(e) => patchAddr(a.id, { label: e.target.value })} className={`flex-1 min-w-0 text-[14px] font-semibold text-[#152536] ${editCls}`} />
                      ) : (
                        <p className="flex-1 min-w-0 text-[14px] font-semibold text-[#152536] leading-[17px]">{a.label}</p>
                      )}
                      {def && <Badge>Default delivery</Badge>}
                    </div>
                    <p className="text-[14px] font-semibold text-[#152536] leading-[17px] whitespace-nowrap">{form.first} {form.last} · {form.phone}</p>
                    {ed ? (
                      <>
                        <input aria-label="Address" value={a.line} onChange={(e) => patchAddr(a.id, { line: e.target.value })} className={`text-[13px] text-[#697482] ${editCls}`} />
                        <input aria-label="Delivery note" value={a.note} onChange={(e) => patchAddr(a.id, { note: e.target.value })} className={`text-[12px] text-[#697482] ${editCls}`} />
                      </>
                    ) : (
                      <>
                        <p className="text-[13px] text-[#697482] leading-[19.5px]">{a.line}</p>
                        <p className="text-[12px] text-[#697482] leading-[15px]">{a.note}</p>
                      </>
                    )}
                    <div className="flex gap-[20px]">
                      <Action onClick={() => { setEditing(ed ? null : a.id); if (ed) toast(`${a.label} address saved`) }}>{ed ? 'Done' : 'Edit'}</Action>
                      {!def && <Action onClick={() => { setDefAddr(a.id); toast(`${a.label} is now your default delivery address`) }}>Set as default</Action>}
                      <Action red onClick={() => removeAddr(a)}>Remove</Action>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex gap-[16px]">
              <SelectField
                label="Preferred delivery window"
                value={form.window}
                onChange={set('window')}
                options={['Weekdays, 9:00 AM – 5:00 PM', 'Weekdays, 5:00 PM – 9:00 PM', 'Weekends, 10:00 AM – 6:00 PM', 'Any time']}
              />
              <Field label="Default delivery instructions" value={form.instructions} onChange={set('instructions')} />
            </div>
            <div className="flex flex-col">
              <Preference
                title="Call before delivery"
                desc="Ask the courier to call your verified mobile number before arriving."
                on={sw.callBefore}
                onChange={tog('callBefore')}
              />
              <Preference
                title="Leave in a safe place"
                desc="Off — hand the parcel to me or my nominated recipient. Never leave it unattended."
                on={sw.safePlace}
                onChange={tog('safePlace')}
              />
            </div>
            <p className="text-[12px] text-[#697482] leading-[15px] whitespace-nowrap">Delivery windows are preferences, not a guarantee. Availability depends on the courier and your address.</p>
          </Card>

          {/* Payment methods */}
          <Card>
            <Intro title="Payment methods" desc="Securely manage the cards you use at checkout. Your full card details are never displayed." />
            <div className="flex items-center gap-[16px]">
              <p className="flex-1 min-w-0 text-[14px] font-semibold text-[#152536] leading-[17px]">Saved cards ({cards.length})</p>
              <Btn className="w-[167px]" onClick={() => toast('Card entry opens at checkout — your card is verified there securely')}>Add payment method</Btn>
            </div>
            <div className="flex flex-col">
              {cards.map((c) => {
                const def = c.id === defCard
                const ed = editCard === c.id
                return (
                  <div key={c.id} className="flex items-center gap-[16px] pt-[15px] pb-[16px] border-t border-[#e9ecf0]">
                    <span className="w-[58px] h-[36px] shrink-0 flex items-center justify-center border border-[#e9ecf0] rounded-[6px] text-[12px] font-bold text-[#152536]">{c.brand}</span>
                    <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                      <div className="flex items-center gap-[12px]">
                        <p className="text-[14px] font-semibold text-[#152536] leading-[17px] whitespace-nowrap">{c.name}</p>
                        {def && <Badge>Default</Badge>}
                      </div>
                      {ed ? (
                        <label className="flex items-center gap-[8px] text-[13px] text-[#697482] leading-[16px]">
                          Expires
                          <input
                            value={c.exp}
                            onChange={(e) => setCards((l) => l.map((x) => (x.id === c.id ? { ...x, exp: e.target.value } : x)))}
                            className={`w-[90px] text-[13px] text-[#152536] ${editCls}`}
                          />
                        </label>
                      ) : (
                        <p className="text-[13px] text-[#697482] leading-[16px] whitespace-nowrap">Expires {c.exp} · {form.first} {form.last}</p>
                      )}
                    </div>
                    {!def && <Action onClick={() => { setDefCard(c.id); toast(`${c.name} is now your default card`) }}>Set as default</Action>}
                    <Action onClick={() => { setEditCard(ed ? null : c.id); if (ed) toast('Card details saved') }}>{ed ? 'Done' : 'Edit'}</Action>
                    <Action red onClick={() => removeCard(c)}>Remove</Action>
                  </div>
                )
              })}
            </div>
            <p className="text-[13px] text-[#697482] leading-[16px] whitespace-nowrap">
              {home ? `Default billing address: ${home.label}, ${home.line.split(',')[0]}, Alexandria · Edit with your card details.` : 'Add an address to set your billing address.'}
            </p>
          </Card>

          {/* Notifications */}
          <Card id="notifications">
            <Intro title="Notifications" desc="Choose the alerts you receive and where we send them. Switches below apply to each channel." />
            <div className="flex gap-[24px] p-[16px] bg-[#f7f8fa] rounded-[10px]">
              {[
                ['Email', form.email || 'Not set'],
                ['SMS', form.phone || 'Not set'],
                ['Push notifications', 'Enabled for this account'],
              ].map(([c, d]) => (
                <div key={c} className="flex-1 min-w-0 flex flex-col gap-[5px]">
                  <p className="text-[13px] font-semibold text-[#152536] leading-[16px]">{c}</p>
                  <p className="text-[12px] text-[#697482] leading-[15px]">{d}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col">
              <div className="flex gap-[24px] pb-[12px] text-[12px] font-semibold text-[#697482] leading-[15px]">
                <p className="flex-1 min-w-0">ALERT TYPE</p>
                {CHANNELS.map((c) => <p key={c} className="w-[70px] text-center">{c}</p>)}
              </div>
              {ALERTS.map((a, r) => (
                <div key={a.title} className="flex items-center gap-[24px] pt-[15px] pb-[16px] border-t border-[#e9ecf0]">
                  <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                    <p className="text-[14px] font-semibold text-[#152536] leading-[17px]">{a.title}</p>
                    <p className="text-[13px] text-[#697482] leading-[16px]">{a.desc}</p>
                  </div>
                  {CHANNELS.map((c, i) => (
                    <div key={c} className="w-[70px] flex justify-center">
                      <Toggle
                        label={`${a.title} — ${c}`}
                        on={alerts[r][i]}
                        onChange={(v) => setAlerts((m) => m.map((row, ri) => (ri === r ? row.map((x, ci) => (ci === i ? v : x)) : row)))}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p className="text-[12px] text-[#697482] leading-[18px]">Security notices and essential account messages are always sent by email. Marketing is off on all channels.</p>
          </Card>

          {/* Language & region */}
          <Card>
            <Intro title="Language & region" desc="Set how Nexora displays content, prices and delivery times." />
            <div className="flex gap-[16px]">
              <SelectField label="Display language" value={form.language} onChange={set('language')} options={['English', 'العربية']} />
              <SelectField label="Country / region" value={form.country} onChange={set('country')} options={['Egypt']} />
            </div>
            <div className="flex gap-[16px]">
              <SelectField label="Preferred currency" value={form.currency} onChange={set('currency')} options={['Egyptian pound (EGP)']} />
              <SelectField label="Time zone" value={form.tz} onChange={set('tz')} options={['Cairo (GMT+2)']} />
            </div>
          </Card>

          {/* Privacy & your data */}
          <Card>
            <Intro title="Privacy & your data" desc="You’re in control of your information and how it’s used." />
            <div className="flex flex-col">
              <Preference
                title="Personalized recommendations"
                desc="Use your browsing and order history to tailor product suggestions. This does not enable marketing alerts."
                on={sw.personalized}
                onChange={tog('personalized')}
              />
              <Preference
                title="Optional analytics"
                desc="Share anonymous usage data to help improve Nexora. Essential cookies remain enabled."
                on={sw.analytics}
                onChange={tog('analytics')}
              />
            </div>
            <div className="flex items-center gap-[20px]">
              <Detail wrap title="Download your data" desc="Request a copy of your profile, order history and saved preferences by email." />
              <Btn className="w-[174px]" onClick={() => api('me/export', 'POST').then(() => toast(`Data export requested — we’ll email ${form.email} within 48 hours`), () => toast('That didn’t work. Please try again.'))}>Request data export</Btn>
            </div>
            <div className="flex gap-[24px]">
              <Action onClick={() => { tog('analytics')(false); toast('Only essential cookies are enabled — optional analytics turned off') }}>Manage cookies</Action>
              <Action onClick={() => toast('Privacy policy is coming soon')}>Privacy policy</Action>
            </div>
          </Card>

          {/* Account management */}
          <Card danger>
            <div className="flex flex-col gap-[4px]">
              <h2 className="text-[18px] font-bold text-[#152536] leading-[22px]">Account management</h2>
              <p className="text-[13px] text-[#697482] leading-[16px]">Your account is active. These actions require you to verify your identity.</p>
            </div>
            <div className="flex items-center gap-[24px]">
              <Detail wrap title="Take a break" desc="Temporarily deactivate your account. Sign in again to reactivate it." />
              <Btn className="w-[167px]" onClick={() => closeAccount('Deactivate your account? You can reactivate it by signing in again.', 'Your account has been deactivated', 'deactivate')}>Deactivate account</Btn>
            </div>
            <div className="flex items-center gap-[24px] pt-[19px] border-t border-[#e9ecf0]">
              <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                <p className="text-[14px] font-semibold text-[#b93838] leading-[17px]">Permanently delete account</p>
                <p className="text-[13px] text-[#697482] leading-[19.5px]">Delete your profile and saved details. This cannot be undone. Complete any open orders first; legally required records may be retained.</p>
              </div>
              <Action red onClick={() => closeAccount('Permanently delete your account? This cannot be undone.', 'Your account deletion has been requested', 'delete')}>Delete account</Action>
            </div>
          </Card>

          {/* Save bar */}
          <div className="flex items-center gap-[12px]">
            <p className="flex-1 min-w-0 text-[13px] text-[#697482] leading-[16px]">Review your preferences, then save your changes.</p>
            <Btn className="w-[88px]" onClick={cancel}>Cancel</Btn>
            <button type="submit" className="w-[128px] h-[48px] shrink-0 flex items-center justify-center bg-[#e95c25] border border-[#e95c25] rounded-[10px] text-[14px] font-semibold text-white whitespace-nowrap">
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
