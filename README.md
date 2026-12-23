# Clothify

Clothify is a full-stack fashion storefront for discovering curated wardrobe essentials, placing orders, and managing store operations. It is built with Next.js and Prisma, uses Supabase-hosted PostgreSQL for application data, and integrates Midtrans Sandbox for checkout payments.

## Features

### Customer

- Browse, search, filter, and sort products by category and price.
- View product details and featured collections.
- Register, sign in, and manage a customer profile.
- Add products to a cart and check out with shipping details.
- Pay through Midtrans Sandbox and view order status and order history.

### Admin

- View store overview and manage products and categories.
- Manage customers, orders, and inventory.
- Track stock movements and update order statuses and shipping details.
- Access admin features through role-protected routes.

## Screenshots

Screenshots are not currently included in this repository.

## Technology

- [Next.js](https://nextjs.org/) 16 with the App Router
- [React](https://react.dev/) 19 and [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Prisma ORM](https://www.prisma.io/) 6
- [Supabase](https://supabase.com/) PostgreSQL
- [Midtrans Snap](https://docs.midtrans.com/) Sandbox
- ESLint 9

## Requirements

- Node.js 20.9 or later and npm
- A Supabase project with PostgreSQL access
- Midtrans Sandbox server and client keys

## Run locally

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/Inimita/clothify.git
   cd clothify
   npm install
   ```

2. Create a root-level `.env` file and configure the variables listed below.

3. Generate the Prisma client, apply the existing migrations, and start Next.js:

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

The production build also runs `prisma generate` before `next build`.

## Environment variables

Keep `.env` out of version control. Never commit or share its values.

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Supabase PostgreSQL connection string used by Prisma for queries and migrations. |
| `MIDTRANS_SERVER_KEY` | Yes | Midtrans **Sandbox** server key; server-side only. |
| `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` | Yes | Midtrans **Sandbox** client key used by the checkout flow. |
| `AUTH_SECRET` | Yes in production | A unique, randomly generated secret used to sign login sessions. |
| `NEXT_PUBLIC_APP_URL` | Recommended in production | Public base URL of the deployed app, used when constructing payment return URLs. |
| `VERCEL_URL` | Set by Vercel | Deployment hostname fallback; do not set it manually. |
| `ADMIN_PASSWORD` | Required only for admin seeding | Strong password for the initial admin account. |
| `ADMIN_EMAIL`, `ADMIN_NAME` | Optional, for admin seeding only | Override the email or display name used by `script/seedAdmin.ts`. |

Generate a strong `AUTH_SECRET` locally, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

The project connects to Supabase through Prisma's `DATABASE_URL`; it does not require Supabase client/anon keys. Configure the database URL with a Supabase PostgreSQL connection method that supports both the app's Prisma queries and schema migrations. Do not use a transaction-mode pooler for migrations unless a separate direct migration URL is configured in the project.

## Database and Prisma

1. Create a Supabase project and obtain its PostgreSQL connection string.
2. Put that connection string in `DATABASE_URL` in the root `.env` file. Keep credentials private.
3. Generate the client and apply the committed migrations:

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

   For local schema development, use `npx prisma migrate dev` only against a development database.
4. To create an initial admin, set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME`, then run:

   ```bash
   npx tsx script/seedAdmin.ts
   ```

   The seed script creates or promotes the configured account. Run it only with an admin password you control and store it securely.

## Midtrans Sandbox

Create Sandbox credentials in the Midtrans dashboard and configure `MIDTRANS_SERVER_KEY` and `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`. The application is currently configured to use Midtrans Sandbox endpoints; use Sandbox credentials for this deployment. Configure the deployed app's notification/callback URL in Midtrans to point to:

```text
https://<your-deployment-domain>/api/payments/notification
```

Set `NEXT_PUBLIC_APP_URL` to the canonical HTTPS deployment URL so payment return URLs use the correct host. Do not use live payment credentials with the current Sandbox configuration.

## Deployment on Vercel

1. Import `Inimita/clothify` into Vercel and select **Next.js** as the framework (Vercel normally detects it automatically).
2. Add the required variables above to the Vercel **Production**, **Preview**, and **Development** environments as appropriate. Use Supabase PostgreSQL and Midtrans Sandbox values; add a separate strong `AUTH_SECRET` and set `NEXT_PUBLIC_APP_URL` to the production URL.
3. Apply the committed Prisma migrations to the intended Supabase database with `npx prisma migrate deploy` before serving production traffic. Confirm the target database and pending migrations before applying them.
4. Deploy. The build command generates the Prisma client and builds the Next.js app.
5. Set the Midtrans notification URL to the deployed `/api/payments/notification` endpoint and verify a Sandbox payment end to end.

Vercel provides a deployment URL and sets `VERCEL_URL` automatically. If importing the repository requires GitHub or Vercel authorization, complete that in the respective account UI. Never add `.env` files, API keys, passwords, or other secrets to GitHub.

## Useful commands

```bash
npm run dev       # Start the local development server
npm run lint      # Run ESLint
npm run build     # Generate the Prisma client and create a production build
npm run start     # Serve the production build locally
```
