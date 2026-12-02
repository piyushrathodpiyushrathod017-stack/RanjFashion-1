# RANJFASHION

Premium clothing storefront and admin panel for RanjFashion (Palitana, Gujarat).
Customers order on WhatsApp — there is no cart, checkout or online payment.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- PostgreSQL + Prisma
- NextAuth (Credentials, single administrator)
- next-intl (English / Gujarati / Hindi)
- Cloudinary for product images
- React Hook Form + Zod

## Getting started

```bash
npm install
cp .env.example .env          # fill in AUTH_SECRET and the admin credentials
npm run db:push               # create the schema
npm run db:seed               # categories, 20 products, settings, admin user
npm run dev                   # starts embedded PostgreSQL + Next.js
```

`npm run dev` runs two processes: an embedded PostgreSQL (PGlite) server on port
54329 and the Next.js dev server on port 3000. No external database is needed for
local development.

### Production

Set `DATABASE_URL` to a pooled PostgreSQL URL (Neon/Supabase) and run:

```bash
npm run db:migrate
npm run db:seed               # first deploy only
npm run build
npm start
```

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` so
the admin image uploader can store images in Cloudinary. Without them you can
still paste image URLs manually.

## URLs

Public (locale-prefixed): `/en`, `/en/products`, `/en/category/[slug]`,
`/en/product/[slug]`, `/en/about`, `/en/contact` — also available under `/gu` and
`/hi`.

Admin: `/pvr` (login), `/pvr/dashboard`, `/pvr/products`, `/pvr/products/add`,
`/pvr/products/[id]/edit`, `/pvr/products/[id]/delete`, `/pvr/import`,
`/pvr/settings`, `/pvr/logout`.

The seed creates one administrator from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Embedded PostgreSQL + Next.js dev server |
| `npm run build` | Prisma generate + production build |
| `npm start` | Production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run db:push` | Push Prisma schema |
| `npm run db:seed` | Seed catalogue, settings and admin |
| `npm run db:studio` | Prisma Studio |

## Project layout

```
src/app/(site)/[locale]/   public pages (en/gu/hi)
src/app/(admin)/pvr/       admin panel and login
src/app/api/               auth, admin product/import/export/settings/upload APIs
src/components/            shared UI, product, i18n and admin components
src/lib/                   data access, auth, validation, i18n helpers
prisma/                    schema and seed
```

Product images are generated SVG placeholders in `public/images`; real images
can be uploaded to Cloudinary from the product form.
