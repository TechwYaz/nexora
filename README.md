# Nexora

A multi-vendor marketplace front end (electronics, groceries, restaurants) for Alexandria, Egypt.
Built from a Figma design with **React 19 + TypeScript + Vite + Tailwind CSS**. It has no data of its own: every product, cart and account detail comes from a backend API (being built separately).

Built by Yassin Tamer, using AI coding tools to speed up turning the Figma designs into code.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # type-check + production build
```

**Connecting the API:** create `.env.local` with

```bash
VITE_API_URL=https://your-backend.com/api
```

and restart `npm run dev`. Without it, the app calls `/api` on the same domain. Until the backend is running, pages show empty sections and a red **"Can't reach the Nexora server"** banner.

---

## How it was built

### 1. Figma → code, one frame per breakpoint
The Figma file has three frames for every page: **desktop (1440px)**, **tablet (834px)** and **mobile (390px)**.
Instead of making one layout "squish" between sizes, each page has a `Desktop.tsx`, `Tablet.tsx` and `Mobile.tsx` that match their frame exactly.

`src/components/Responsive.tsx` picks which one is shown using Tailwind breakpoints:

| Screen width | Layout  | Tailwind |
|--------------|---------|----------|
| < 768px      | Mobile  | (default) |
| 768–1279px   | Tablet  | `md:`     |
| ≥ 1280px     | Desktop | `xl:`     |

The breakpoints are set in `tailwind.config.js`.
**Trade-off:** all three layouts are in the DOM at once (two are hidden with CSS). It's simple and pixel-faithful, but it means more DOM and some things (like element IDs) exist three times.

### 2. Shared parts per page
To avoid copying code three times, each page keeps its shared pieces (nav, footer, product card, filters) in a `parts.tsx` / `Content.tsx` file. The three breakpoint files just arrange those pieces. A small helper `pick(v, desktop, tablet, mobile)` chooses a value per breakpoint.

### 3. Routing — `src/App.tsx`
React Router (`BrowserRouter`), one route per page:

| Route | Page |
|-------|------|
| `/` | Home |
| `/products` | Product listing (electronics) — `?c=fashion` shows a "coming soon" page |
| `/product/:id` | Product details |
| `/grocery` | Grocery — `?cat=Fruit+%26+veg` preselects a category |
| `/food/:id` | Restaurant menu (plain `/food` shows the featured restaurant) |
| `/cart`, `/checkout` | Cart and checkout |
| `/signin` | Sign in |
| `/account/settings` | Customer settings |
| `/seller/settings`, `/seller/products/new` | Seller pages |

Unknown URLs fall back to Home.

### 4. App-wide state without a library — `src/lib/store.ts`
A tiny store built on React's `useSyncExternalStore` (no Redux/Zustand). It holds:
- the **delivery area** (saved in `localStorage`, wrapped in `try/catch` so private mode doesn't crash),
- the **area-picker** popup open/closed,
- **toast** messages (auto-disappear after 2.8s).

`src/components/Overlays.tsx` is mounted once in `App` and renders the area picker (closes on Escape / click outside, uses `role="dialog"`) and the toasts (`aria-live` so screen readers announce them).

Page-specific state (filters, sorting, form edits) is plain `useState` inside the page. Data from the server is not kept here; see section 8.

### 5. Money — `src/lib/money.ts`
`egp(n)` formats every price the same way (`EGP 1,750`, decimals only when real). `VAT_RATE = 0.14` (Egyptian VAT) is used at checkout.

### 6. Making the buttons work
After the layouts matched Figma, every button and link was wired up:
- navigation buttons → `<Link>` to the right route,
- filters, sorting, pagination, quantity steppers → real state,
- actions that talk to the server (add to cart, place order, sign in, save settings) → API calls (section 8),
- features that don't exist yet (e.g. "Help center") → a "coming soon" toast instead of doing nothing.

A scan confirmed no `<button>`/`<a>` is left without a handler or a real link.

### 7. Navbar fixes
- **Home** goes to `/` (it used to go to products), and it's the highlighted item on the home page.
- **Fresh Food** opens the grocery page with *Fruit & veg* selected — the grocery category lives in the URL (`useSearchParams`), so links can preselect it and refresh keeps it.
- **Fashion** shows a "coming soon" page, since the catalog only has electronics so far.
- **Personal Care** scrolls to the self-care products on the home page (`/#personal-care`). `src/components/ScrollToTop.tsx` scrolls to the top on page change, or to the visible copy of the anchor when the URL has a `#hash`.

These links were tested by clicking them in a headless browser on 8 pages × 3 screen sizes.

### 8. Getting data from the API — `src/lib/api.ts` and `src/lib/cart.ts`
At first all data (products, restaurants, cart, profile) was hardcoded in the code. It was all removed so the front end only shows what the API returns.

- **`api(path, method, body)`**: one helper for every request. It sends JSON (or `FormData` for photo uploads), includes cookies so the backend can keep a session, and throws on errors.
- **`useApi(path)`**: React hook for GET requests. Responses are **cached and shared**: if three navbars read `/cart`, it is fetched once, and when the cart changes they all update together.
- **API-down banner**: if the server can't be reached, returns a 5xx, or returns a web page instead of JSON (what happens when no backend is running), `Overlays.tsx` shows a red banner with **Try again**. A normal error, like a wrong promo code, doesn't trigger it.
- **`cart.ts`**: all cart actions (add, change quantity, remove, promo code). Every action returns the updated cart, which replaces the cached one, so every "Cart · N" count stays correct.
- **Loading and empty states**: while data loads the page shows "Loading…", and sections with no data stay hidden instead of crashing.
- **Security**: card numbers are never sent to our API (the card fields have no `name`, so they aren't in the form data). They should go to a payment provider such as Stripe or Paymob. Promo codes are checked by the server, not in the browser.

Each response's JSON shape is written as a TypeScript type next to the code that uses it, so the backend team knows exactly what to return.

| Endpoint | Used by | Type |
|----------|---------|------|
| `GET /home` | Home | `HomeData` in `pages/Home/parts.tsx` |
| `GET /products?cat=&brand=&minRating=&inStock=&freeDelivery=&minPrice=&maxPrice=&sort=&page=&perPage=` | Product listing (server filters, sorts and pages) | `ProductPage` in `pages/ProductListing/parts.tsx` |
| `GET /products/:id` | Product details | `ProductDetail` in `pages/ProductDetails/Content.tsx` |
| `GET /grocery` | Grocery | `GroceryData` in `pages/Grocery/GroceryPage.tsx` |
| `GET /restaurants/:id` (`featured` for plain `/food`) | Restaurant menu | `Restaurant` in `pages/RestaurantMenu/parts.tsx` |
| `GET /cart` · `POST /cart/items` · `PATCH`/`DELETE /cart/items/:id` · `POST /cart/promo` | Cart, all add-to-cart buttons, navbar counts | `CartData` in `lib/cart.ts` |
| `POST /orders` | Checkout | form fields + delivery choices |
| `POST /auth/signin` · `POST /auth/forgot-password` · `GET /auth/google`, `/auth/apple` | Sign in | — |
| `GET`/`PUT /me/settings` · `POST /me/password` · `POST /me/photo` · `DELETE /me/sessions[/:id]` · `POST /me/export` · `POST /me/deactivate`, `/me/delete` | Customer settings | `AccountSettings` in `pages/CustomerSettings/Desktop.tsx` |
| `GET`/`PUT /seller/settings` · `POST /seller/products` | Seller pages | `SellerSettingsData` in `pages/SellerSettings/index.tsx` |

Every write returns JSON (or `204 No Content`). If the backend is on a different domain, it must allow CORS **with credentials**, because requests send cookies.

### 9. Favicon
`public/favicon.svg` is the Nexora "n" mark from the navbar (replaced the default Vite logo).

---

## Known limitations (good to mention in a discussion)
- **Backend in progress**: until the API is live, pages are empty and the error banner shows.
- **Payments**: card fields are UI only and need to be connected to a payment provider.
- **Still in the code**: category lists, menu labels and the seller logo upload (preview only, not uploaded yet).
- Navbar code is repeated in several pages' `parts.tsx` instead of one shared `<Nav>` component.
- Rendering all three breakpoint layouts at once costs some performance.
- No automated tests in the repo yet.

## Project structure
```
src/
  App.tsx                 routes
  components/             Responsive, Overlays (toasts, area picker, API-down banner),
                          ScrollToTop, CartCount
  lib/                    api.ts (requests + cache + API-down), cart.ts (cart actions),
                          store.ts (shared UI state), money.ts (EGP + VAT)
  pages/<Page>/           Desktop.tsx, Tablet.tsx, Mobile.tsx, index.tsx + shared parts
public/
  assets/, img/           images exported from Figma
  favicon.svg
```
