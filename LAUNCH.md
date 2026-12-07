# Launch checklist

The storefront is now backed by a real database, with accounts, orders, reviews and
feedback. This file covers what is wired up, and the handful of steps that need
credentials before it can take real money.

## What is already implemented

| Area | Implementation |
| --- | --- |
| Database | Prisma with SQLite locally (`prisma/dev.db`). Models: `User`, `Session`, `Order`, `OrderItem`, `Review`, `Feedback`. |
| Accounts | Email + password registration and login, bcrypt (cost 12), opaque session tokens hashed with SHA-256, httpOnly + SameSite=Lax cookie, 30-day expiry, per-account and per-IP login throttling. |
| Roles | `USER` and `ADMIN`. Admin pages and every `/api/admin/*` route check the role on the server. |
| Checkout | Real order creation: prices and stock are resolved on the server from the catalogue, totals recomputed, order number generated, order linked to the account when signed in. |
| Statistics | `/admin` reads live aggregates from the database: revenue, order count, average order, in-progress orders, 12-month chart, top sellers, status split, low stock, top customers. It refreshes every 15 seconds and when the tab becomes visible. |
| Reviews | Signed-in customers review a product once; reviews are held for moderation, verified purchases get a badge, approved reviews appear on the product page with an aggregate score. |
| Feedback | Contact form writes to `Feedback`; the dashboard inbox marks messages handled. |
| Security headers | `nosniff`, `SAMEORIGIN` framing, strict referrer policy, permissions policy, COOP, HSTS in production, `poweredByHeader` off. |
| Input handling | Zod schemas on every write route, same-origin (`Origin`/`Sec-Fetch-Site`) checks on mutations, rate limits on auth/orders/reviews/feedback, generic auth errors and constant-time-ish login path. |

## Local run

```bash
npm install
npx prisma db push        # create/refresh the SQLite schema
npm run db:seed           # admin + demo customers, orders, reviews, messages
npm run dev
```

`npm run db:reset` wipes the database and reseeds it.

### Administrator

Credentials come from `.env`:

```
ADMIN_EMAIL="admin@lara.shop"
ADMIN_PASSWORD="LaraAdmin!1405"
```

Change `ADMIN_PASSWORD` in `.env` and run `npm run db:seed` to apply a new password.
Remove the demo customers/orders before launch with `npm run db:reset` after
emptying the seed lists, or delete the rows in `prisma studio`.

## Before going live

1. **Move to Postgres.** In `prisma/schema.prisma` set `provider = "postgresql"`,
   point `DATABASE_URL` at the server, then `npx prisma migrate dev --name init`
   (or `prisma migrate deploy` on CI). SQLite is fine for development and a single
   small instance, but Postgres gives concurrent writes, backups and point-in-time
   recovery. Nothing in the app code depends on the provider.
2. **Change the admin password** and use a unique email. Never ship the seeded
   demo password.
3. **Serve over HTTPS.** Session cookies are marked `secure` in production; HSTS is
   only added in production. Keep the app behind a TLS-terminating proxy.
4. **Connect a payment gateway.** Orders are recorded with status `PENDING`
   (or `PAID` for cash on delivery); no money moves. Add the gateway (Shapify,
   Zarinpal, IDPay…) as a server route that creates a payment session and a callback
   that verifies the signature and flips the order to `PAID`.
5. **Add transactional email/SMS** for order confirmation and delivery updates
   (Kavenegar/SMS.ir for Iranian numbers). Hooks belong next to order creation.
6. **Backups.** Daily `pg_dump` plus off-site retention; test a restore.
7. **Rate limiting at scale.** Counters live in process memory. On more than one
   instance, move `lib/rate-limit.ts` to Redis or a shared table.
8. **Content security policy.** Add a CSP once the gateway and analytics origins are
   known; start in report-only mode to avoid breaking inline scripts.
9. **Replace demo photos and copy** where needed, and set `metadataBase` in
   `app/[locale]/layout.tsx` to the real domain.
10. **Smoke test with two accounts**: register, order, review, approve in admin,
    confirm the numbers move, then sign out and verify `/admin` is refused.

## Where things live

- `prisma/schema.prisma` — data model.
- `lib/auth.ts` — hashing, sessions, `getCurrentUser`.
- `lib/orders.ts` — server-side pricing and order creation.
- `lib/stats.ts` — dashboard aggregates.
- `lib/rate-limit.ts` — request throttling.
- `app/api/**` — JSON endpoints; admin routes live under `app/api/admin/`.
- `components/admin-dashboard.tsx` — operations UI.
