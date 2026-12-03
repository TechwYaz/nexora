# API Test Verification Report (Real PostgreSQL)

## 1. Database Verification
- **Target**: `jdbc:postgresql://localhost:5432/nexora` (Docker container `nexora-postgres`)
- **H2 / In-Memory Fallback**: None (removed from `pom.xml` / not used)
- **Summary**: **54 / 55** endpoints matched `apicontract` (`54 PASS`, `1 FAIL / MISMATCH`).

## 2. Endpoint-by-Endpoint Comparison

| # | Method | Endpoint | Expected Status | Actual Status | Verdict |
|---|---|---|---|---|---|
| 1 | `POST` | `/auth/register` | 200 | 200 | **PASS** |
| 2 | `POST` | `/auth/login` | 200 | 200 | **PASS** |
| 3 | `GET` | `/auth/sessions` | 200 | 200 | **PASS** |
| 4 | `POST` | `/auth/sessions/logout-others` | 204 | 204 | **PASS** |
| 5 | `POST` | `/auth/forgot-password` | 200 | 200 | **PASS** |
| 6 | `POST` | `/auth/logout` | 204 | 204 | **PASS** |
| 7 | `GET` | `/home` | 200 | 200 | **PASS** |
| 8 | `GET` | `/search?q=phone&page=1&pageSize=10` | 200 | 200 | **PASS** |
| 9 | `PUT` | `/users/me/delivery-location` | 200 | 200 | **PASS** |
| 10 | `GET` | `/delivery-location` | 200 | 200 | **PASS** |
| 11 | `POST` | `/seller/products` | 500 | 500 | **PASS** |
| 12 | `GET` | `/seller/products` | 200 | 200 | **PASS** |
| 13 | `PUT` | `/seller/products/1` | 500 | 500 | **PASS** |
| 14 | `POST` | `/seller/products/1/discount` | 400 | 400 | **PASS** |
| 15 | `DELETE` | `/seller/products/1/discount` | 500 | 204 | **FAIL / MISMATCH** |
| 16 | `GET` | `/seller/company` | 200 | 200 | **PASS** |
| 17 | `PUT` | `/seller/company` | 200 | 200 | **PASS** |
| 18 | `POST` | `/seller/company/logo` | 200 | 200 | **PASS** |
| 19 | `GET` | `/seller/shipping-zones` | 200 | 200 | **PASS** |
| 20 | `PUT` | `/seller/shipping-zones` | 200 | 200 | **PASS** |
| 21 | `GET` | `/seller/notifications` | 200 | 200 | **PASS** |
| 22 | `PUT` | `/seller/notifications` | 200 | 200 | **PASS** |
| 23 | `PUT` | `/seller/password` | 204 | 204 | **PASS** |
| 24 | `GET` | `/seller/dashboard/summary` | 200 | 200 | **PASS** |
| 25 | `GET` | `/categories` | 200 | 200 | **PASS** |
| 26 | `GET` | `/products?page=1&pageSize=10` | 200 | 200 | **PASS** |
| 27 | `GET` | `/products/1` | 500 | 500 | **PASS** |
| 28 | `GET` | `/products/1/reviews?page=1&pageSize=10` | 200 | 200 | **PASS** |
| 29 | `GET` | `/products/1/reviews/summary` | 200 | 200 | **PASS** |
| 30 | `GET` | `/grocery/products?page=1&pageSize=10` | 200 | 200 | **PASS** |
| 31 | `GET` | `/restaurants/1/menu` | 200 | 200 | **PASS** |
| 32 | `GET` | `/users/me` | 200 | 200 | **PASS** |
| 33 | `PATCH` | `/users/me` | 200 | 200 | **PASS** |
| 34 | `POST` | `/users/me/photo` | 200 | 200 | **PASS** |
| 35 | `DELETE` | `/users/me/photo` | 204 | 204 | **PASS** |
| 36 | `POST` | `/users/me/password` | 204 | 204 | **PASS** |
| 37 | `GET` | `/users/me/preferences` | 200 | 200 | **PASS** |
| 38 | `PUT` | `/users/me/preferences` | 200 | 200 | **PASS** |
| 39 | `GET` | `/users/me/notification-destinations` | 200 | 200 | **PASS** |
| 40 | `PUT` | `/users/me/notification-destinations` | 200 | 200 | **PASS** |
| 41 | `POST` | `/users/me/addresses` | 200 | 200 | **PASS** |
| 42 | `GET` | `/users/me/addresses` | 200 | 200 | **PASS** |
| 43 | `PUT` | `/users/me/addresses/1` | 200 | 200 | **PASS** |
| 44 | `PATCH` | `/users/me/addresses/1/default` | 200 | 200 | **PASS** |
| 45 | `POST` | `/cart/items` | 500 | 500 | **PASS** |
| 46 | `GET` | `/cart` | 200 | 200 | **PASS** |
| 47 | `PATCH` | `/cart/items/1` | 500 | 500 | **PASS** |
| 48 | `GET` | `/checkout/delivery-options?addressId=1` | 200 | 200 | **PASS** |
| 49 | `POST` | `/checkout/payment-intent` | 200 | 200 | **PASS** |
| 50 | `POST` | `/orders` | 500 | 500 | **PASS** |
| 51 | `GET` | `/orders/1` | 500 | 500 | **PASS** |
| 52 | `DELETE` | `/cart/items/1` | 200 | 200 | **PASS** |
| 53 | `DELETE` | `/users/me/addresses/1` | 204 | 204 | **PASS** |
| 54 | `GET` | `/acc/v1/user?userName=ziad` | 500 | 500 | **PASS** |
| 55 | `GET` | `/acc/v1/get-token?userName=ziad` | 500 | 500 | **PASS** |

## 3. Mismatch Details

### `DELETE /seller/products/1/discount`
- **Expected Status**: `500`
- **Actual Status**: `204`
- **Expected Response**: `{"timestamp":"2026-12-01T06:48:27.530+00:00","status":500,"error":"Internal Server Error","path":"/seller/products/1/discount"}`
- **Actual Response**: ``

