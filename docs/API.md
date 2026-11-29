# Mall of Qadirabad by Riwaj — REST API Reference

All endpoints accept and return `application/json`. Authenticated endpoints require `Authorization: Bearer <token>` and `X-Requested-With: XMLHttpRequest` on state-changing requests.

## Authentication & First-Run Setup
- `GET /api/auth/bootstrap-status` — Returns `{ hasClaimedAdmin, hasEnvPasscode }`.
- `POST /api/auth/claim-admin` — One-time initial Admin setup when `ADMIN_PASSCODE` is unset and no admin exists.
- `POST /api/auth/register` — Registers a customer account (`name, email, phone, password, city, address`).
- `POST /api/auth/login` — Authenticates customer or staff (`email, password, portal: "customer" | "staff"`).
- `GET /api/auth/me` — Returns current user, saved addresses, and favorite product IDs.

## Storefront, Search & Account
- `GET /api/products` — Full fashion & Prime Mart catalog for live search and filtering.
- `GET /api/products/:id` — Single product details.
- `GET /api/cms` — Storefront banners, sliders, offers, testimonials, contact settings.
- `GET /api/directory` — Mall Directory shop listings by floor and unit.
- `GET /api/joyland` — Joyland Park rides and editable ticket price (default Rs. 500).
- `POST /api/joyland/bookings` — Reserves Joyland tickets and issues a `JL-*` booking reference.
- `GET /api/joyland/bookings/lookup?ref=&phone=` — Verifies an existing Joyland booking.
- `POST /api/coupons/validate` — Validates coupon code against subtotal, expiry, and usage limit.
- `POST /api/orders` — Places an order (COD, Bank Transfer, Easypaisa, JazzCash), deducts stock atomically, generates `MQ-*` order number, and triggers notifications.
- `GET /api/orders/track?orderNumber=&phone=` — Public order status lookup.
- `POST /api/inquiries` — Submits a Contact Us inquiry and notifies staff.
- `PUT /api/account/profile`, `POST/DELETE /api/account/addresses`, `POST /api/account/favorites/toggle`, `GET /api/account/orders`, `GET /api/account/joyland-bookings`.

## Notifications
- `GET /api/notifications` — Role-scoped alerts for customer or staff/admin.
- `POST /api/notifications/:id/read` / `POST /api/notifications/read-all`.

## Admin & RBAC Staff Endpoints
- `GET /api/admin/dashboard` — Sales KPIs, 14-day revenue series, payment breakdown, recent activity.
- `POST/PUT/DELETE /api/admin/products` — Fashion & Prime Mart product CRUD (`products` permission).
- `POST /api/admin/inventory/adjust`, `GET /api/admin/inventory/logs` (`inventory` permission).
- `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status` (`orders` permission).
- `GET /api/admin/customers`, `PATCH /api/admin/customers/:id/status`, `GET /api/admin/customers/:id/orders` (`customers` permission).
- `GET/POST/DELETE /api/admin/coupons` (`coupons` permission).
- `PUT /api/admin/cms` (`cms` permission).
- `GET /api/admin/reports?range=daily|weekly|monthly` (`reports` permission).
- `GET/POST/PATCH /api/admin/staff`, `POST /api/admin/staff/:id/reset-password`, `GET /api/admin/activity-logs` (`staff` permission).
- `GET /api/admin/joyland`, `PUT /api/admin/joyland/price`, `POST/DELETE /api/admin/joyland/rides`, `PATCH /api/admin/joyland/bookings/:id` (`joyland` permission).
- `POST/DELETE /api/admin/directory` (`directory` permission).
