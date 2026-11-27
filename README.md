# SeaWay Logistics

Private, internal-staff dashboard for logistics operations — Vehicles, Tonnage, Diesel, Payments, and Records tracking, with a dashboard homepage for quick stats and charts.

## Stack

Next.js (App Router, TypeScript, Tailwind v4) · MongoDB/Mongoose · JWT cookie auth · Recharts

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the env example and fill in your values:

   ```bash
   cp .env.local.example .env.local
   ```

   - `MONGODB_URI` — your MongoDB connection string.
   - `JWT_SECRET` — a long random secret used to sign session cookies.
   - `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` — used once by the seed script below.

3. Create the first Admin account (there is no public sign-up — accounts are admin-created only):

   ```bash
   npm run seed:admin
   ```

   This is a no-op if an Admin already exists, so it's safe to leave in the repo.

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) and log in with the Admin account you just seeded.

## Structure

- `app/` — routes and API handlers (`app/api/v1/<domain>/route.tsx`)
- `shared/` — all reusable code: Mongoose models & interfaces, the Mongo singleton, auth helpers, React context, layout/UI components
- `middleware.ts` — gates every page behind a valid session cookie (and Admin-only routes behind the `Admin` role), redirecting to `/login` otherwise
- `scripts/seedAdmin.ts` — bootstraps the first Admin account

## Roles

- **Admin** — full access everywhere, including creating/editing Payments and managing staff accounts (`/admin/users`).
- **Staff** — full access to Vehicles, Tonnage, Diesel, and Records; read-only access to Payments.

## Adding a new module

Vehicles (`shared/interfaces/mongodb/vehicles`, `shared/models/mongodb/vehicles`, `app/api/v1/vehicles`, `app/vehicles/*`) is the reference implementation. Tonnage, Diesel, Payments, and Records already have their interface, model, and list/create API routes scaffolded — copy the Vehicles UI pattern (list page + `_components/<Module>Form.tsx` + `[id]` edit page) to flesh out each one.
