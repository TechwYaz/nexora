import { useCartCount } from '../lib/cart'

/** Live number of items in the cart, for the "Cart · N" navbar links. */
export const CartCount = () => <>{useCartCount()}</>
