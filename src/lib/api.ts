import { useEffect, useSyncExternalStore } from 'react'

// Backend base URL: set VITE_API_URL in .env.local (e.g. https://api.nexora.com); defaults to same-origin /api.
const BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '/api').replace(/\/$/, '')
const TOKEN_KEY = 'nexora.accessToken'

export const accessToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export const isSignedIn = () => Boolean(accessToken())

const rememberAccessToken = (value: unknown) => {
  if (!value || typeof value !== 'object' || !('accessToken' in value)) return
  const token = (value as { accessToken?: unknown }).accessToken
  if (typeof token !== 'string') return
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* private mode: authentication remains available until the page closes */
  }
}

export const forgetAccessToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* nothing to remove */
  }
}

/** Full URL of an API path, for browser redirects such as OAuth sign-in. */
export const apiUrl = (path: string) => `${BASE}/${path}`

// "API down" = server unreachable or a 5xx. A normal 4xx (such as a
// missing route or an authentication error) is an application response, not
// evidence that the server is unavailable.
let down = false
const downSubs = new Set<() => void>()
const setDown = (d: boolean) => d !== down && ((down = d), downSubs.forEach((f) => f()))
export const useApiDown = () => useSyncExternalStore((f) => (downSubs.add(f), () => void downSubs.delete(f)), () => down)

/** Low-level request to a documented Spring endpoint. */
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let res: Response
  try {
    const token = accessToken()
    res = await fetch(`${BASE}/${path}`, {
      method,
      credentials: 'include',
      // FormData (file uploads) goes as multipart; the browser sets its own Content-Type.
      headers: {
        ...(body === undefined || body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
    })
  } catch (e) {
    setDown(true)
    throw e
  }
  if (res.status === 401 || res.status === 403) forgetAccessToken()
  if (res.status >= 500) {
    setDown(true)
    throw new Error(`${method} ${path}: API unavailable (${res.status})`)
  }
  setDown(false)
  if (!res.ok) throw new Error(`${method} ${path} failed: ${res.status}`)
  const textBody = await res.text()
  const data = (res.status === 204 || !textBody ? undefined : JSON.parse(textBody)) as T
  // The Spring API returns a JWT from login/register rather than a session cookie.
  if (path === 'auth/login' || path === 'auth/register') rememberAccessToken(data)
  return data
}

type RecordValue = Record<string, unknown>
const record = (value: unknown): RecordValue => value !== null && typeof value === 'object' ? value as RecordValue : {}
const list = (value: unknown): RecordValue[] => Array.isArray(value) ? value.map(record) : []
const text = (value: unknown, fallback = '') => typeof value === 'string' ? value : fallback
const number = (value: unknown, fallback = 0) => typeof value === 'number' ? value : Number.isFinite(Number(value)) && value !== null && value !== '' ? Number(value) : fallback
const bool = (value: unknown, fallback = false) => typeof value === 'boolean' ? value : fallback
const productImage = (product: RecordValue) => text(record(list(product.images)[0]).url, '/assets/product-listing/dbce1.png')

const CATEGORY_IMAGES: Record<string, string> = {
  'headphones-audio': '/assets/product-listing/dbce1.png',
  'smartwatches': '/assets/product-listing/f0824.png',
  'accessories': '/assets/product-listing/11ca8.png',
  'computing': '/assets/product-listing/50561.png',
  'fruit-veg': '/img/60a7a1ea925e82d57a960fda2cd63f34b45be6fb.webp',
  'bakery': '/img/55fffe42e5ead2983b3607ff44a4fe0423a1fb64.webp',
  'dairy-eggs': '/img/fbd2a1c4c8e5586cc32337f0d7c1b7731f8e55ee.webp',
}

const LISTING_CATEGORY_SLUGS = ['', 'headphones-audio', 'smartwatches', 'accessories', 'computing']

const emptyCart = () => ({ items: [], groups: [], fees: { service: 0, express: 0 } })

const CART_GROUPS = [
  { key: 'shop' as const, title: 'Shopping delivery', when: 'Arrives in 2–3 business days', fee: 0 },
  { key: 'grocery' as const, title: 'Grocery delivery', when: 'Today, 5–6 PM', fee: 200 },
  { key: 'food' as const, title: 'Restaurant delivery', when: '30–45 min', fee: 0, note: 'Prepared fresh when your order is placed.' },
]

const listingProduct = (value: unknown) => {
  const product = record(value)
  return {
    id: number(product.id), img: productImage(product), badge: text(product.badge, 'FEATURED'), name: text(product.name),
    desc: text(product.description), rating: number(product.ratingAvg), reviews: String(number(product.reviewCount)),
    price: number(product.price), was: product.originalPrice != null ? number(product.originalPrice) : undefined,
    cat: number(product.categoryId), brand: '', inStock: number(product.stock) > 0, free: true,
  }
}

const groceryProduct = (value: unknown, catNameById: Map<number, string>) => {
  const product = record(value)
  const catId = number(product.categoryId)
  return {
    id: number(product.id), img: productImage(product), cat: catNameById.get(catId) ?? '',
    badge: text(product.badge, 'FRESH PICK'), name: text(product.name),
    desc: text(product.description), rating: `★ ${number(product.ratingAvg).toFixed(1)}`,
    price: number(product.price), was: product.originalPrice != null ? number(product.originalPrice) : undefined,
  }
}

const detailProduct = async (id: string) => {
  const [productRaw, reviewsRaw, categoriesRaw] = await Promise.all([
    request<unknown>(`products/${id}`),
    request<unknown>(`products/${id}/reviews`).catch(() => ({ items: [] })),
    request<unknown>('categories').catch(() => []),
  ])
  const product = record(productRaw)
  const reviewsResponse = record(reviewsRaw)
  const categories = list(categoriesRaw)
  const catName = text(categories.find((c) => number(c.id) === number(product.categoryId))?.name, 'Products')
  const reviews = list(reviewsResponse.items).map((review) => ({
    title: text(review.title, 'Verified purchase'), body: text(review.body), by: 'Verified customer',
  }))
  const images = list(product.images)
  const photos = images.length
    ? images.map((image) => ({ img: text(image.url, '/assets/product-listing/dbce1.png'), label: text(image.alt, text(product.name)) }))
    : [{ img: '/assets/product-listing/dbce1.png', label: text(product.name) }]
  const basePrice = number(product.price)
  const priceTiers = list(product.priceTiers)
  const bundles = priceTiers.length > 1
    ? priceTiers.map((tier) => {
        const minQty = number(tier.minQty, 1)
        const tierPrice = number(tier.price, basePrice)
        return {
          label: minQty <= 1 ? 'Single unit' : `Bundle of ${minQty}`,
          extra: Math.max(0, tierPrice - basePrice),
        }
      })
    : []
  return {
    id: number(product.id), name: text(product.name), kicker: text(product.vertical, 'NEXORA'),
    tagline: text(product.description), category: catName, price: basePrice,
    was: product.originalPrice != null ? number(product.originalPrice) : undefined,
    rating: number(product.ratingAvg), reviewCount: number(product.reviewCount), inStock: number(product.stock) > 0,
    delivery: 'Fast delivery available · Options shown at checkout.',
    photos,
    colors: list(product.colors).map((color) => ({ name: text(color.name), hex: text(color.hex, '#152536') })),
    bundles,
    overview: { title: text(product.name), text: text(product.description) },
    features: list(product.features).map((feature) => ({ value: text(feature.value), label: text(feature.title) })),
    specs: list(product.specs).map((spec) => ({ label: text(spec.label), value: text(spec.value) })), reviews,
  }
}

const homeData = async () => {
  const home = record(await request<unknown>('home'))
  const toCard = (product: RecordValue) => {
    const item = listingProduct(product)
    const green = text(product.vertical) === 'GROCERY' || item.badge === 'ORGANIC' || item.badge === 'FRESH PICK'
    return { id: item.id, img: item.img, badge: item.badge, green, name: item.name, desc: item.desc, rating: `★ ${item.rating.toFixed(1)}`, price: item.price, was: item.was }
  }
  const deals = list(home.featuredProducts).map(toCard)
  const groceries = list(home.groceries).map(toCard)
  const restaurants = list(home.restaurants).map((r) => ({
    id: String(number(r.id, 1)),
    name: text(r.name),
    img: '/img/45b460c92a08bf35ab8250321ebd779d0fe0713e.webp',
    offer: bool(r.isOpen, true) ? 'Free delivery' : 'Closed',
    rating: `★ ${number(r.rating, 4.8).toFixed(1)}`,
    cuisine: text(r.cuisine, 'Local favorites'),
    time: '30–45 min',
    fee: 'Free delivery',
  }))
  return {
    cats: list(home.categories).map((category) => ({
      name: text(category.name),
      img: CATEGORY_IMAGES[text(category.slug)] ?? '/assets/product-listing/dbce1.png',
    })),
    deals,
    groceries,
    best: deals.slice(0, 4),
    picks: deals.slice().reverse().slice(0, 4),
    restaurants,
  }
}

const listingData = async (path: string) => {
  const query = new URLSearchParams(path.slice(path.indexOf('?') + 1))
  const [categoriesRaw, brandsRaw] = await Promise.all([
    request<unknown>('categories').catch(() => []),
    request<unknown>('brands').catch(() => []),
  ])
  const allCategories = list(categoriesRaw)
  const allBrands = list(brandsRaw)

  const qText = (query.get('q') ?? '').trim()
  const page = number(query.get('page'), 1)
  const pageSize = number(query.get('perPage'), 20)
  const sort = query.get('sort') ?? ''
  const minPrice = query.get('minPrice')
  const maxPrice = query.get('maxPrice')
  const minRating = query.get('minRating')
  const inStock = query.get('inStock') === 'true'
  const selectedCats = query.getAll('cat')
  const selectedBrands = query.getAll('brand')

  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    vertical: 'RETAIL',
  })
  if (sort && sort !== 'recommended') params.set('sort', sort)
  if (minPrice && number(minPrice) > 0) params.set('priceMin', minPrice)
  if (maxPrice && number(maxPrice) < 10000) params.set('priceMax', maxPrice)
  selectedCats.forEach((catParam) => {
    const idx = Number(catParam)
    const slug = Number.isInteger(idx) && LISTING_CATEGORY_SLUGS[idx] ? LISTING_CATEGORY_SLUGS[idx] : catParam
    if (slug) params.append('category', slug)
  })
  selectedBrands.forEach((b) => params.append('brand', b))

  const endpoint = qText
    ? `search?q=${encodeURIComponent(qText)}&page=${page}&pageSize=${pageSize}`
    : `products?${params.toString()}`
  const response = record(await request<unknown>(endpoint))
  let items = list(response.items).map(listingProduct)
  if (minRating) items = items.filter((p) => p.rating >= number(minRating))
  if (inStock) items = items.filter((p) => p.inStock)

  const retailCounts = [items.length, ...LISTING_CATEGORY_SLUGS.slice(1).map((slug) => {
    const catObj = allCategories.find((c) => text(c.slug) === slug)
    const cid = number(catObj?.id, -1)
    return items.filter((p) => p.cat === cid).length
  })]
  const total = (minRating || inStock) ? items.length : number(response.total, items.length)
  return {
    items,
    total,
    brands: allBrands.map((b) => text(b.name)).filter(Boolean),
    counts: retailCounts,
  }
}

const groceryData = async () => {
  const [responseRaw, categoriesRaw] = await Promise.all([
    request<unknown>('grocery/products?page=1&pageSize=48'),
    request<unknown>('categories').catch(() => []),
  ])
  const response = record(responseRaw)
  const categories = list(categoriesRaw).filter((c) => text(c.vertical) === 'GROCERY')
  const catNameById = new Map<number, string>(categories.map((c) => [number(c.id), text(c.name)]))
  return {
    categories: categories.map((c) => ({
      name: text(c.name),
      img: CATEGORY_IMAGES[text(c.slug)] ?? '/img/60a7a1ea925e82d57a960fda2cd63f34b45be6fb.webp',
    })),
    products: list(response.items).map((p) => groceryProduct(p, catNameById)),
  }
}

const restaurantData = async (id: string) => {
  const [restaurantRaw, menuRaw] = await Promise.all([
    request<unknown>(`restaurants/${id}`).catch(() => ({})),
    request<unknown>(`restaurants/${id}/menu`),
  ])
  const r = record(restaurantRaw)
  const menu = list(menuRaw)
  const groups = new Map<string, RecordValue[]>()
  menu.forEach((item) => {
    const section = text(item.section, 'Menu')
    groups.set(section, [...(groups.get(section) ?? []), item])
  })
  const firstImg = text(menu[0]?.imageUrl, '/img/45b460c92a08bf35ab8250321ebd779d0fe0713e.webp')
  return {
    id: String(number(r.id, 1) || id),
    name: text(r.name, `Restaurant ${id}`),
    img: firstImg,
    cuisine: text(r.cuisine, 'Local favorites'),
    rating: number(r.rating, 4.8).toFixed(1),
    time: '30–45 min',
    deliveryFee: 0,
    hours: bool(r.isOpen, true) ? 'Open · 10 AM–11 PM' : 'Closed',
    address: 'Smouha, Alexandria',
    distance: '1.8 km away',
    groups: [...groups].map(([title, items]) => ({
      title,
      copy: '',
      dishes: items.map((item) => ({
        id: String(item.productId ?? item.id),
        name: text(item.name),
        desc: text(item.description),
        tag: bool(item.isAvailable, true) ? '' : 'Unavailable',
        price: number(item.price),
        img: text(item.imageUrl, '/img/45b460c92a08bf35ab8250321ebd779d0fe0713e.webp'),
      })),
    })),
  }
}

const buildCartData = async (rawCart: unknown) => {
  if (rawCart === null || rawCart === undefined) return emptyCart()
  const cart = record(rawCart)
  const rawItems = list(cart.items)
  const items = await Promise.all(rawItems.map(async (line) => {
    const product = record(await request<unknown>(`products/${number(line.productId)}`).catch(() => ({})))
    const vertical = text(product.vertical)
    const group = vertical === 'GROCERY' ? 'grocery' : vertical === 'FOOD' ? 'food' : 'shop'
    return {
      id: String(line.id),
      productId: String(line.productId),
      group,
      name: text(product.name, 'Product'),
      sub: text(product.description),
      price: number(product.price),
      qty: number(line.quantity, 1),
      img: productImage(product),
    }
  }))
  return { items, groups: CART_GROUPS, fees: { service: items.length ? 25 : 0, express: 120 } }
}

const cartData = async () => {
  if (!accessToken()) return emptyCart()
  // The Spring API stores carts against authenticated users.
  const rawCart = await request<unknown>('cart').catch(() => null)
  return buildCartData(rawCart)
}

const ZONE_KEY_BY_NAME: Record<string, string> = {
  Alexandria: 'zoneAlex',
  'Cairo & Giza': 'zoneCairo',
  Cairo: 'zoneCairo',
  Delta: 'zoneDelta',
  'Upper Egypt': 'zoneUpper',
}

const sellerSettings = async () => {
  const [company, zones, notifications] = await Promise.all([
    request<unknown>('seller/company'), request<unknown>('seller/shipping-zones'), request<unknown>('seller/notifications'),
  ])
  const c = record(company)
  const n = record(notifications)
  const zoneList = list(zones)
  const zoneToggles: Record<string, boolean> = {
    zoneAlex: false, zoneCairo: false, zoneDelta: false, zoneUpper: false,
  }
  const mappedZones = zoneList.map((zone, idx) => {
    const name = text(zone.name)
    const key = ZONE_KEY_BY_NAME[name] ?? `zone${idx}`
    zoneToggles[key] = bool(zone.isActive, true)
    return { id: number(zone.id), key, name, time: text(zone.deliveryTime), rate: number(zone.rate) }
  })
  return {
    fields: { companyName: text(c.name), email: text(c.contactEmail), phone: text(c.phone), area: text(c.address), pickup: text(c.address), hours: '9:00 AM – 10:00 PM', activity: 'Active', status: 'Verified', services: 'Nexora Express', days: 'Sat – Thu', window: '9:00 AM – 6:00 PM', payment: 'Card, Cash on delivery', weight: '25 kg', length: '120 cm', twoFactor: 'Authenticator' },
    toggles: {
      ...zoneToggles,
      pickupNotif: bool(n.email), outNotif: bool(n.push), delayNotif: bool(n.sms), require2fa: false, cod: true, signature: false,
    },
    zones: mappedZones,
  }
}

const saveSellerSettings = async (body: unknown) => {
  const payload = record(body)
  const fields = record(payload.fields)
  const toggles = record(payload.toggles)
  const currentZones = list(await request<unknown>('seller/shipping-zones').catch(() => []))
  const updatedZones = currentZones.map((zone, idx) => {
    const key = ZONE_KEY_BY_NAME[text(zone.name)] ?? `zone${idx}`
    return {
      name: text(zone.name),
      deliveryTime: text(zone.deliveryTime),
      rate: number(zone.rate),
      isActive: key in toggles ? bool(toggles[key]) : bool(zone.isActive, true),
    }
  })

  await Promise.all([
    request('seller/company', 'PUT', {
      name: text(fields.companyName),
      contactEmail: text(fields.email),
      phone: text(fields.phone),
      address: text(fields.area || fields.pickup),
    }),
    updatedZones.length ? request('seller/shipping-zones', 'PUT', updatedZones) : Promise.resolve(),
    request('seller/notifications', 'PUT', {
      email: bool(toggles.pickupNotif),
      push: bool(toggles.outNotif),
      sms: bool(toggles.delayNotif),
    }),
    ...(payload.password ? [request('seller/password', 'PUT', {
      currentPassword: text(record(payload.password).current),
      newPassword: text(record(payload.password).new),
      confirmPassword: text(record(payload.password).new),
    })] : []),
  ])
  return sellerSettings()
}

const accountSettings = async () => {
  const [profile, addresses, prefs, notifications, sessions] = await Promise.all([
    request<unknown>('users/me'), request<unknown>('users/me/addresses'), request<unknown>('users/me/preferences'), request<unknown>('users/me/notification-destinations'), request<unknown>('auth/sessions'),
  ])
  const p = record(profile)
  const n = record(notifications)
  const sessionList = list(sessions)
  const latestSessionId = sessionList.length ? Math.max(...sessionList.map((s) => number(s.id))) : -1
  const addrList = list(addresses)
  return {
    form: { first: text(p.firstName), last: text(p.lastName), email: text(p.email), phone: text(p.mobile), window: 'Weekdays, 9:00 AM – 5:00 PM', instructions: '', language: 'English', country: 'Egypt', currency: 'Egyptian pound (EGP)', tz: 'Cairo (GMT+2)' },
    switches: { twoFactor: false, callBefore: false, safePlace: false, personalized: bool(record(prefs).enabled), analytics: false },
    alerts: Array.from({ length: 4 }, () => [bool(n.email), bool(n.sms), bool(n.push)]),
    photo: text(p.avatarUrl) || null,
    devices: sessionList.map((session) => ({
      id: number(session.id),
      icon: '85-3198',
      title: `${text(session.deviceName, 'Web')} · ${text(session.browser, 'Browser')}`,
      desc: text(session.lastActiveAt, 'Active session'),
      current: number(session.id) === latestSessionId,
    })),
    addresses: addrList.map((address) => ({
      id: number(address.id),
      label: text(address.label, 'Address'),
      icon: '85-3198',
      line: [text(address.addressLine1), text(address.city), text(address.country)].filter(Boolean).join(', '),
      note: text(address.instructions),
    })),
    defaultAddressId: number(addrList.find((address) => bool(address.isDefault))?.id || addrList[0]?.id),
    cards: [],
    defaultCardId: 0,
  }
}

const saveAccountSettings = async (body: unknown) => {
  const payload = record(body)
  const form = record(payload.form)
  const switches = record(payload.switches)
  const alerts = Array.isArray(payload.alerts) ? payload.alerts as boolean[][] : []
  const submittedAddrs = list(payload.addresses)
  const defaultAddressId = number(payload.defaultAddressId)

  await Promise.all([
    request('users/me', 'PATCH', {
      firstName: text(form.first),
      lastName: text(form.last),
      email: text(form.email),
      mobile: text(form.phone),
    }),
    request('users/me/preferences', 'PUT', {
      key: 'personalized',
      enabled: bool(switches.personalized),
    }),
    request('users/me/notification-destinations', 'PUT', {
      email: alerts.some((row) => Boolean(row?.[0])),
      sms: alerts.some((row) => Boolean(row?.[1])),
      push: alerts.some((row) => Boolean(row?.[2])),
    }),
    ...(payload.photo === null ? [request('users/me/photo', 'DELETE').catch(() => {})] : []),
  ])

  const existingAddrs = list(await request<unknown>('users/me/addresses'))
  const existingIds = new Set(existingAddrs.map((a) => number(a.id)))
  const submittedIds = new Set(submittedAddrs.map((a) => number(a.id)))

  for (const existing of existingAddrs) {
    const eid = number(existing.id)
    if (!submittedIds.has(eid)) {
      await request(`users/me/addresses/${eid}`, 'DELETE')
    }
  }

  let resolvedDefaultId = defaultAddressId
  for (const addr of submittedAddrs) {
    const aid = number(addr.id)
    const parts = text(addr.line).split(',').map((s) => s.trim()).filter(Boolean)
    const dto = {
      label: text(addr.label, 'Address'),
      recipient: `${text(form.first)} ${text(form.last)}`.trim() || 'Customer',
      addressLine1: parts[0] || text(addr.line, 'Alexandria'),
      city: parts[1] || 'Alexandria',
      country: parts[parts.length - 1] || 'Egypt',
      instructions: text(addr.note),
    }
    if (existingIds.has(aid)) {
      await request(`users/me/addresses/${aid}`, 'PUT', dto)
    } else {
      const created = record(await request<unknown>('users/me/addresses', 'POST', dto))
      if (aid === defaultAddressId) resolvedDefaultId = number(created.id)
    }
  }
  if (resolvedDefaultId > 0) {
    await request(`users/me/addresses/${resolvedDefaultId}/default`, 'PATCH').catch(() => {})
  }
  return accountSettings()
}

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })

const uploadUserPhoto = async (body: unknown) => {
  let avatarUrl = ''
  if (body instanceof FormData) {
    const file = body.get('photo')
    if (file instanceof File) avatarUrl = await fileToDataUrl(file)
  } else {
    avatarUrl = text(record(body).avatarUrl)
  }
  const user = record(await request<unknown>('users/me/photo', 'POST', { avatarUrl }))
  return { url: text(user.avatarUrl, avatarUrl) }
}

const placeOrder = async (body: unknown) => {
  const payload = record(body)
  const recipient = `${text(payload.firstName)} ${text(payload.lastName)}`.trim() || 'Customer'
  const address = record(await request<unknown>('users/me/addresses', 'POST', {
    label: 'Checkout delivery',
    recipient,
    addressLine1: text(payload.street),
    addressLine2: text(payload.apartment) || undefined,
    city: text(payload.city, 'Alexandria'),
    region: text(payload.governorate, 'Alexandria'),
    postalCode: text(payload.postalCode),
    country: 'Egypt',
    instructions: text(payload.instructions) || undefined,
  }))
  const deliveryOptions = list(await request<unknown>(`checkout/delivery-options?addressId=${number(address.id)}`).catch(() => []))
  const shippingCode = text(payload.shipping, 'standard')
  const matchedOpt = deliveryOptions.find((o) => text(o.code).toLowerCase() === shippingCode.toLowerCase()) ?? deliveryOptions[0]
  const rawPay = text(payload.payment, 'card').toLowerCase()
  const paymentMethod = rawPay === 'card' ? 'CARD' : rawPay === 'cash' || rawPay === 'cod' ? 'CASH' : 'WALLET'
  const intent = record(await request<unknown>('checkout/payment-intent', 'POST', { paymentMethod }))
  return request('orders', 'POST', {
    addressId: number(address.id),
    deliveryOptionId: matchedOpt ? number(matchedOpt.id) : undefined,
    paymentMethod,
    paymentToken: text(intent.paymentToken),
  })
}

/** Frontend API façade: maps page models to the Spring API's documented routes and DTOs. */
async function compatibleApi<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  if (method === 'GET' && path === 'home') return homeData() as Promise<T>
  if (method === 'GET' && path === 'grocery') return groceryData() as Promise<T>
  if (method === 'GET' && /^restaurants\/[^/]+$/.test(path)) return restaurantData(path.split('/')[1]) as Promise<T>
  if (method === 'GET' && /^products\/[^/]+$/.test(path)) return detailProduct(path.split('/')[1]) as Promise<T>
  if (method === 'GET' && path.startsWith('products?')) return listingData(path) as Promise<T>
  if (method === 'GET' && path === 'cart') return cartData() as Promise<T>
  if (path === 'cart/items' || /^cart\/items\/\d+$/.test(path)) {
    const rawCart = await request<unknown>(path, method, body)
    return buildCartData(rawCart) as Promise<T>
  }
  if (method === 'GET' && path === 'seller/settings') return sellerSettings() as Promise<T>
  if (method === 'PUT' && path === 'seller/settings') return saveSellerSettings(body) as Promise<T>
  if (method === 'GET' && path === 'me/settings') return accountSettings() as Promise<T>
  if (method === 'PUT' && path === 'me/settings') return saveAccountSettings(body) as Promise<T>
  if (method === 'POST' && path === 'me/photo') return uploadUserPhoto(body) as Promise<T>
  if (method === 'DELETE' && path === 'me/photo') return request<T>('users/me/photo', 'DELETE')
  if (path === 'me/password') return request<T>('users/me/password', method, { currentPassword: record(body).current, newPassword: record(body).new, confirmPassword: record(body).new })
  if (method === 'DELETE' && path === 'me/sessions') return request<T>('auth/sessions/logout-others', 'POST')
  if (method === 'DELETE' && /^me\/sessions\/\d+$/.test(path)) return request<T>(`auth/sessions/${path.split('/')[2]}`, 'DELETE')
  if (method === 'POST' && path === 'orders') return placeOrder(body) as Promise<T>
  if (path === 'auth/signin') return request<T>('auth/login', method, body)
  return request<T>(path, method, body)
}

/** JSON request from a page. */
export const api = <T,>(path: string, method = 'GET', body?: unknown) => compatibleApi<T>(path, method, body)

// Shared GET cache: every component reading the same path sees the same response,
// so e.g. all navbars show the same cart count after one update.
type Entry = { data?: unknown; error?: Error; loading: boolean }
const cache = new Map<string, Entry>()
const subs = new Set<() => void>()
const emit = (path: string, e: Entry) => (cache.set(path, e), subs.forEach((f) => f()))
const subscribe = (f: () => void) => (subs.add(f), () => void subs.delete(f))
const IDLE: Entry = { loading: true }

/** Re-fetch `path` for everyone showing it. */
export function refresh(path: string) {
  emit(path, { ...(cache.get(path) ?? IDLE), loading: true })
  return api(path).then(
    (data) => emit(path, { data, loading: false }),
    (error: Error) => emit(path, { error, loading: false }),
  )
}
/** Re-fetch everything on screen (the "Try again" button). */
export const refreshAll = () => [...cache.keys()].forEach((p) => void refresh(p))
/** Replace the cached response (e.g. with what a POST/PATCH returned). */
export const setCached = (path: string, data: unknown) => emit(path, { data, loading: false })

/** GET `path`, cached and shared between components. */
export function useApi<T>(path: string) {
  const entry = useSyncExternalStore(subscribe, () => cache.get(path) ?? IDLE)
  useEffect(() => {
    if (!cache.has(path)) void refresh(path)
  }, [path])
  return entry as { data?: T; error?: Error; loading: boolean }
}
