# NEXORA – Inferred API & Data Spec (from Figma)

Source: https://www.figma.com/design/5j8BcZFWLJP9Js1foJ1Zxe/Untitled (page "NEXORA")

**How this was built:** derived from the Figma layer tree (frame, section and text/input layer names) across all screens. Endpoints, field types and validation are *inferred* from those names, so treat them as a starting contract, not final. Confirm with the backend team and check the visual details in Figma (exact copy, states, error messages).

---

## 1. Screens found

| Section | Screens (Desktop / Tablet / Mobile) |
|---|---|
| Design System | Foundations, Components (not API-driven) |
| Homepage | Homepage (Marketplace content, Footer) |
| Shopping | Product listing, Product details |
| Grocery | Grocery shopping |
| Food Delivery | Restaurant menu |
| Cart & Checkout | Checkout, Cart |
| Authentication | Sign in |
| Seller Console | Components, Add product (incl. "Discount applied" state), Settings |
| Customer | Settings (profile, password & security, preferences, sessions, addresses) |

---

## 2. Endpoints

### 2.1 Auth
| Method | Endpoint | Purpose / screen |
|---|---|---|
| POST | `/auth/login` | Sign-in form |
| POST | `/auth/logout` | Customer actions menu |
| POST | `/auth/forgot-password` | "Password recovery" link |
| POST | `/auth/register` | "Create account" link |
| GET | `/auth/sessions` | Active sessions / signed-in devices |
| POST | `/auth/sessions/logout-others` | "Sign out other devices" |

**POST /auth/login**
| Field | Type | Required | Notes |
|---|---|---|---|
| email | string (email) | yes | |
| password | string | yes | |
| rememberMe | boolean | no | "Remember me" checkbox |

Response: `{ accessToken, refreshToken, user: { id, firstName, lastName, email } }`

### 2.2 Homepage & search
| Method | Endpoint | Purpose / screen |
|---|---|---|
| GET | `/home` | Homepage: announcement bar ("Delivery offer"), categories, marketplace content |
| GET | `/search?q=&category=` | Search bar and "Search submit" |
| GET | `/delivery-location` | Header "Delivery location / Address" |
| PUT | `/users/me/delivery-location` | Change delivery address from the header |

### 2.3 Catalog
| Method | Endpoint | Purpose / screen |
|---|---|---|
| GET | `/categories` | Category navigation (Electronics categories) |
| GET | `/products` | Product listing grid |
| GET | `/products/:id` | Product details |
| GET | `/products/:id/reviews` | Review collection / review cards (paginated) |
| GET | `/products/:id/reviews/summary` | Average rating, review count, stars breakdown |
| GET | `/grocery/products` | Grocery shopping |
| GET | `/restaurants/:id/menu` | Food Delivery restaurant menu |

**GET /products** query params
| Param | Type | Notes |
|---|---|---|
| category | string[] | "Category choices" |
| brand | string[] | "Brand choices" |
| priceMin / priceMax | number | "Price slider" and "Price inputs" |
| sort | enum | e.g. relevance, price_asc, price_desc, rating |
| page / pageSize | integer | "Pagination" |

**Product (list item / detail)**
| Field | Type | Required | Notes |
|---|---|---|---|
| id | string | yes | |
| name | string | yes | "Product details" |
| brand | string | no | |
| images[] | { url, alt } | yes | "Product gallery", "Gallery thumbnails" |
| price | number (currency minor units or decimal) | yes | "Current price" |
| originalPrice | number | no | "Original price" (strikethrough) |
| savings | number / percent | no | "Savings" |
| discountPercent | integer | no | "Sale badge" |
| badge | string | no | "Product badge" |
| colors[] | { name, hex } | no | "Color options / swatch" |
| bundleOptions[] | object | no | "Bundle options" |
| features[] | { title, value } | no | "Feature highlights" |
| specifications[] | { label, value } | no | "Specification" tab |
| rating | number (0–5) | no | "Average rating" |
| reviewCount | integer | no | "Review count" |
| stock / inStock | integer / boolean | yes | Drives the "Add to cart" state |
| delivery | object | no | "Delivery and guarantees" |

**Review**
| Field | Type | Required |
|---|---|---|
| id | string | yes |
| author | string | yes |
| rating | integer (1–5) | yes |
| title / body | string | no |
| createdAt | datetime | yes |

### 2.4 Cart & checkout
| Method | Endpoint | Purpose / screen |
|---|---|---|
| GET | `/cart` | Cart page, mini cart |
| POST | `/cart/items` | "Add to cart" |
| PATCH | `/cart/items/:id` | "Quantity control" |
| DELETE | `/cart/items/:id` | Remove item |
| GET | `/checkout/delivery-options?addressId=` | "Delivery option" (fee, description) |
| POST | `/checkout/payment-intent` | Payment methods (card tokenization, see below) |
| POST | `/orders` | "Action" button on checkout |
| GET | `/orders/:id` | Order confirmation / order summary |

**POST /cart/items**
| Field | Type | Required |
|---|---|---|
| productId | string | yes |
| quantity | integer (≥1) | yes |
| colorId / bundleId | string | no |

**PATCH /cart/items/:id**: `quantity` (integer ≥1, ≤ stock).

**POST /orders**
| Field | Type | Required | Notes |
|---|---|---|---|
| addressId | string | yes | "Address fields" / saved address |
| deliveryOptionId | string | yes | "Delivery option" |
| paymentMethod | enum (card, cod, wallet) | yes | "Payment methods" / "Filter chip" |
| paymentToken | string | if card | Never send raw card data (PCI scope) |
| items | array | computed | from cart |

**Order summary (response)**: `{ items[], subtotal, deliveryFee, discount, tax, total, currency }`. The design shows "Line amounts", "Charge labels", "Charge amounts" and "Order amount" blocks.

**Checkout form – card fields** ("Card security fields"): cardNumber, expiry (MM/YY), cvc. These must go to a PCI-compliant payment provider (token), not to your own API.

**Checkout form – address fields** ("Address fields", "Locality fields"): recipient, addressLine1, addressLine2, city, region, postalCode, country, instructions (optional).

### 2.5 Customer account
| Method | Endpoint | Purpose / screen |
|---|---|---|
| GET | `/users/me` | Customer settings, account view |
| PATCH | `/users/me` | "Personal profile" save |
| POST | `/users/me/photo` | "Upload / change photo" |
| DELETE | `/users/me/photo` | Remove photo |
| POST | `/users/me/password` | "Update password" |
| GET / PUT | `/users/me/preferences` | "Preference switch" |
| GET / PUT | `/users/me/notification-destinations` | "Notification destinations" |
| GET / POST | `/users/me/addresses` | "Saved addresses", "Add address" |
| PUT / DELETE | `/users/me/addresses/:id` | Address actions (edit / remove) |
| PATCH | `/users/me/addresses/:id/default` | Default address |

**User profile**
| Field | Type | Required | Notes |
|---|---|---|---|
| firstName | string (max ~50) | yes | "First name" |
| lastName | string (max ~50) | yes | "Last name" |
| email | string (email) | yes | "Email address", has verification status |
| mobile | string (E.164) | no | "Mobile number", has verification status |
| avatarUrl | string | no | "Profile photo" |
| membership | string | no | "Status badge" |
| emailVerified / phoneVerified | boolean | — | "Email status", "Phone status" |

**Change password**: `currentPassword`, `newPassword`, `confirmPassword` (must match). Requirements text is shown in the UI, so align the server rules with it.

**Photo upload**: JPG or PNG, 1:1 aspect ratio (validate on server).

**Address**
| Field | Type | Required |
|---|---|---|
| id | string | yes |
| recipient | string | yes |
| addressLine1 | string | yes |
| addressLine2 | string | no |
| city / region | string | yes |
| postalCode | string | yes |
| country | string (ISO 3166) | yes |
| instructions | string (max ~250) | no |
| isDefault | boolean | yes |

**Sessions**: `{ id, device, browser, lastActiveAt, location, isCurrent }` ("Device details", "Activity").

### 2.6 Seller console
| Method | Endpoint | Purpose / screen |
|---|---|---|
| GET | `/seller/products` | Seller product list |
| POST | `/seller/products` | "Seller / Add product" → Save product |
| PUT | `/seller/products/:id` | Edit product |
| POST | `/seller/products/:id/discount` | "Apply discount" |
| DELETE | `/seller/products/:id/discount` | Remove discount |
| GET / PUT | `/seller/company` | Company profile |
| POST | `/seller/company/logo` | "Company logo" upload (SVG or PNG, transparent bg) |
| GET / PUT | `/seller/shipping-zones` | "Shipping zones & rates" |
| GET / PUT | `/seller/notifications` | Seller notification settings |
| PUT | `/seller/password` | "Account security" |
| GET | `/seller/dashboard/summary` | Sidebar / Seller home |

**Seller product**
| Field | Type | Required | Notes |
|---|---|---|---|
| name | string | yes | "Name" |
| price | number (>0) | yes | "Price" |
| stock | integer (≥0) | yes | |
| images[] | file | yes | |
| category | string | yes | |
| description | string | no | |
| discount | object | no | see below |
| priceTiers[] | { minQty, price } | no | "Price tiers" (Tier / After discount) |

**Discount**
| Field | Type | Notes |
|---|---|---|
| type | enum (percent, fixed) | |
| value | number | presets 10 / 20 / 30 percent, or custom ("Discount input") |
| startsAt / endsAt | datetime | optional |

Response includes the computed `priceAfterDiscount` and `savings` ("Savings" label in the UI).

**Shipping zone**: `{ zone, deliveryTime, rate, isActive }` ("Zone", "Delivery time", "Rate", "Toggle").

**Company profile**: `name`, `legalName`, `taxId`, `address`, `contactEmail`, `phone`, `logoUrl`.

---

## 3. Global rules to implement

- **Currency**: show a single currency symbol per store; store amounts as integer minor units.
- **Auth**: protect all `/users/me`, `/seller/*`, `/orders*`, `/checkout*` routes; return 401 for expired tokens.
- **Pagination**: all list endpoints return `{ items[], page, pageSize, total }`.
- **Errors**: `{ code, message, fields?: { [field]: message } }` so forms can show inline errors.
- **Payment data**: card data never touches your API. Use the provider's token.
- **Images**: store as URLs from a CDN/object storage, with `alt` text.
- **Localization**: UI copy is English in the design; add i18n keys for Arabic (RTL) if needed.

---

## 4. Open questions for the team

1. Is this one shared backend for all verticals (shopping, grocery, food delivery), or separate services?
2. Are sellers and customers the same user model with roles, or separate?
3. Which payment providers and methods (card, COD, wallet) are in scope?
4. Do price tiers and discounts apply at the product level or the cart level?
5. Are reviews moderated before they appear?
