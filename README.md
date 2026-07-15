# Threadora BD — Admin Dashboard (Angular 19)

A **separate** Angular project from the customer-facing storefront. Same
backend, same brand identity, different app — deploy and host independently
(e.g. `admin.threadorabd.com` vs `threadorabd.com`).

## Setup

```bash
npm install
npm start
```

Runs at **`http://localhost:4300`** (deliberately different from the storefront's
4200, so you can run both at once on your machine). Make sure the backend is
running on `localhost:8080` first.

## Security

- Login uses the same `/api/auth/login` endpoint as the storefront, but
  `AuthService.login()` explicitly **rejects the login client-side if the
  account's role isn't ADMIN** — a customer account cannot get into this
  dashboard even with correct credentials.
- Every request carries the JWT via `authInterceptor`.
- `adminGuard` protects every route except `/login`.
- A 401 (expired/invalid token) or 403 (backend rejected a non-admin token on
  an admin-only endpoint) both trigger an automatic logout + redirect via
  `authErrorInterceptor`.
- This is real enforcement on both ends: the Angular guard is a UX
  convenience, but the actual security boundary is the Spring Boot backend's
  `ROLE_ADMIN` check on `/api/admin/**` — even if someone bypassed the
  frontend entirely, the backend would still refuse the request.

## What's built

- **Dashboard** (`/dashboard`) — sales summary cards (revenue, orders, items
  sold, avg order value), a daily revenue bar chart, best-selling products,
  and low-stock alerts, all filterable by date range.
- **Products** (`/products`) — searchable/paginated list, create/edit form.
  - Creating a product lets you add its first color/size variants inline in
    the same form (matches the backend's `ProductRequest.variants` support).
  - Editing a product shows a variants table where you can add more variants,
    delete them, and **adjust stock** (with a required reason: RESTOCK /
    ADJUSTMENT / RETURN) — quantity itself is never directly editable, only
    through this audited pathway, matching the backend's design.
  - Image upload accepts an optional variant, so you can attach a photo to a
    specific color instead of the whole product.
- **Categories** (`/categories`) — simple inline create/edit/delete, with a
  parent-category dropdown for one level of nesting.

## Not built yet (next increment)

- **Order management** (view orders, update status: CONFIRMED → SHIPPED →
  DELIVERED, or CANCELLED/RETURNED). The backend's `/api/admin/orders`
  endpoints are ready — this is next.

## Project structure

```
src/app/
├── core/
│   ├── models/       — TS interfaces matching backend DTOs
│   ├── services/     — AuthService, ProductService, CategoryService, ReportService
│   ├── interceptors/ — JWT attach + 401/403 auto-logout
│   └── guards/       — adminGuard
├── layout/shell/     — sidebar + topbar wrapping every admin page
├── features/
│   ├── auth/login/
│   ├── dashboard/
│   ├── products/
│   │   ├── product-list/
│   │   └── product-form/    — create + edit + variants + images + stock
│   └── categories/
├── app.routes.ts
└── app.config.ts
```

## Design system

Same tokens as the storefront (`--ink`, `--paper`, `--accent`, Anton/Space
Grotesk/JetBrains Mono) but laid out for data density — a fixed sidebar,
white panel cards, and compact data tables instead of the storefront's
tag-card product grid. The login screen keeps the tag-card motif for brand
consistency at the one point a non-technical admin actually "arrives" at the
app.
