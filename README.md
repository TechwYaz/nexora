# Nexora

A multi-vendor marketplace front end (electronics, groceries, restaurants) for Alexandria, Egypt.
Built from a Figma design with **React 19 + TypeScript + Vite + Tailwind CSS**. There is no backend; all data is local.

Built by Yassin Tamer, using AI coding tools to speed up turning the Figma designs into code.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # type-check + production build
```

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
To avoid copying code three times, each page keeps its shared pieces (nav, footer, product card, filters, data) in a `parts.tsx` / `Content.tsx` file. The three breakpoint files just arrange those pieces. A small helper `pick(v, desktop, tablet, mobile)` chooses a value per breakpoint.

### 3. Routing — `src/App.tsx`
React Router (`BrowserRouter`), one route per page:

| Route | Page |
|-------|------|
| `/` | Home |
| `/products` | Product listing (electronics) — `?c=fashion` shows a "coming soon" page |
| `/product` | Product details |
| `/grocery` | Grocery — `?cat=Fruit+%26+veg` preselects a category |
| `/food` | Restaurant menu |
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

Page-specific state (filters, sorting, pagination, quantities) is plain `useState` inside the page.

### 5. Money — `src/lib/money.ts`
`egp(n)` formats every price the same way (`EGP 1,750`, decimals only when real). `VAT_RATE = 0.14` (Egyptian VAT) is used at checkout.

### 6. Making the buttons work
After the layouts matched Figma, every button and link was wired up:
- navigation buttons → `<Link>` to the right route,
- filters, sorting, pagination, quantity steppers → real state,
- actions that would need a server (e.g. "Help center", saving settings) → a toast message instead of doing nothing.

A scan confirmed no `<button>`/`<a>` is left without a handler or a real link.

### 7. Navbar fixes
- **Home** goes to `/` (it used to go to products), and it's the highlighted item on the home page.
- **Fresh Food** opens the grocery page with *Fruit & veg* selected — the grocery category lives in the URL (`useSearchParams`), so links can preselect it and refresh keeps it.
- **Fashion** shows a "coming soon" page, since the catalog only has electronics so far.
- **Personal Care** scrolls to the self-care products on the home page (`/#personal-care`). `src/components/ScrollToTop.tsx` scrolls to the top on page change, or to the visible copy of the anchor when the URL has a `#hash`.

These links were tested by clicking them in a headless browser on 8 pages × 3 screen sizes.

### 8. Fake catalog
The product listing has 128 products, generated in `ProductListing/parts.tsx` from the 6 designed products (different editions/prices/ratings) so filters and pagination have something real to work on.

### 9. Favicon
`public/favicon.svg` is the Nexora "n" mark from the navbar (replaced the default Vite logo).

---

## Known limitations (good to mention in a discussion)
- **No backend** — products, orders and sign-in are local only; actions that need a server show a toast.
- **Cart count is per page** (local `useState`), not shared across pages yet. A next step would be moving it into `store.ts`.
- Navbar code is repeated in several pages' `parts.tsx` instead of one shared `<Nav>` component.
- Rendering all three breakpoint layouts at once costs some performance.
- No automated tests in the repo yet.

## Project structure
```
src/
  App.tsx                 routes
  components/             Responsive, Overlays (toasts + area picker), ScrollToTop
  lib/                    store.ts (shared state), money.ts (EGP + VAT)
  pages/<Page>/           Desktop.tsx, Tablet.tsx, Mobile.tsx, index.tsx + shared parts
public/
  assets/, img/           images exported from Figma
  favicon.svg
```
