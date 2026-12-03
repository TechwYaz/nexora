import { api, isSignedIn, setCached, useApi } from './api'
import { toast } from './store'

export type Group = 'shop' | 'grocery' | 'food'
/** One cart line. `id` is the line id, `productId` the product/dish it is for. */
export type Item = { id: string; productId: string; group: Group; name: string; sub: string; price: number; qty: number; img: string }
export type DeliveryGroup = { key: Group; title: string; when: string; fee: number; note?: string }
/** Response of GET /cart (and of every cart write below). */
export type CartData = {
  items: Item[]
  groups: DeliveryGroup[]
  fees: { service: number; express: number }
  promo?: { code: string; discount: number }
}

export const useCart = () => useApi<CartData>('cart')
export const useCartCount = () => (useCart().data?.items ?? []).reduce((s, x) => s + x.qty, 0)
/** The cart line for a product, if it is in the cart. */
export const lineFor = (cart: CartData | undefined, productId: string | number) => cart?.items.find((x) => x.productId === String(productId))

// Every write returns the updated cart, which replaces the cached GET /cart for all pages.
const write = (method: string, path: string, body?: unknown) => {
  if (!isSignedIn()) {
    const err = new Error('Sign in required')
    toast('Please sign in to manage your cart')
    return Promise.reject(err)
  }
  return api<CartData>(path, method, body).then(
    (cart) => (setCached('cart', cart), cart),
    (e: Error) => {
      toast('Couldn’t update your cart. Please try again.')
      throw e
    },
  )
}

export const addToCart = (productId: string | number, qty = 1, options?: Record<string, string>) => {
  // Spring expects numeric product IDs and the field name `quantity`.
  // Product options are visual selections for now; the backend supports IDs when
  // those records are available, so we do not send display labels as IDs.
  void options
  return write('POST', 'cart/items', { productId: Number(productId), quantity: qty })
}
export const setLineQty = (lineId: string, qty: number) =>
  qty > 0 ? write('PATCH', `cart/items/${lineId}`, { quantity: qty }) : write('DELETE', `cart/items/${lineId}`)
/** Set a product's quantity whether or not it is in the cart yet (used by the +/− steppers). */
export const setProductQty = (cart: CartData | undefined, productId: string | number, qty: number) => {
  const line = lineFor(cart, productId)
  return line ? setLineQty(line.id, qty) : qty > 0 ? addToCart(productId, qty) : Promise.resolve(cart)
}
/** The server checks the code and returns the cart with `promo` set; a 4xx means invalid. */
export const applyPromo = (code: string) => api<CartData>('cart/promo', 'POST', { code }).then((cart) => (setCached('cart', cart), cart))
