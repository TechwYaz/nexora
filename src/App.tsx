import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import Overlays from './components/Overlays'
import Home from './pages/Home'
import ProductListing from './pages/ProductListing'
import ProductDetails from './pages/ProductDetails'
import Grocery from './pages/Grocery'
import RestaurantMenu from './pages/RestaurantMenu'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import SignIn from './pages/SignIn'
import SellerAddProduct from './pages/SellerAddProduct'
import SellerSettings from './pages/SellerSettings'
import CustomerSettings from './pages/CustomerSettings'

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Overlays />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<ProductListing />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/grocery" element={<Grocery />} />
        <Route path="/food/:id?" element={<RestaurantMenu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/seller/products/new" element={<SellerAddProduct />} />
        <Route path="/seller/settings" element={<SellerSettings />} />
        <Route path="/account/settings" element={<CustomerSettings />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}
