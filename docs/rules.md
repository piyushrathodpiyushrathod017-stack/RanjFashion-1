# RanjFashion — Project Rules & Constraints

This document defines hard rules and non-negotiable constraints for the RanjFashion website. Both **Admin Panel** and **Marketing / Public Site** must follow these rules.

---

## Section A — Business Rules

### A1. Ordering Model
- WhatsApp ordering only — no shopping cart, no online payment, no checkout flow
- Single product per order (customer selects one product, size, color, quantity)
- WhatsApp message must include: Store Name, Product Name, Price, Size, Color, Quantity, Product Page URL, Order confirmation request
- WhatsApp phone number: +91 6353243596 (configurable in Admin Settings — never hardcoded in frontend)

### A2. Languages
- Supported: English (default), Gujarati, Hindi
- Language switcher must be present in navbar on all public pages
- All customer-facing content: navigation, categories, buttons, product info, contact sections — must support all 3 languages

### A3. Currency
- Indian Rupees (₹ / INR) only
- All prices displayed with ₹ symbol

### A4. Products
- Minimum 1 product image required per product (max 10)
- One selling price per product (no price variation by size/color)
- Optional original price (crossed out on frontend if provided)
- Stock tracked per size + color combination (variant-level)
- Out-of-stock products remain visible, marked "Out of Stock"
- SKU auto-generated (category prefix + number), editable by admin
- Categories: Men's Wear, Women's Wear, Kids Wear, Inner Wear

### A5. Admin
- Only ONE administrator
- Login URL: `/pvr`
- Authentication: Email + Password only (no OTP, no SMS)
- Admin can: add, edit, delete products, upload multiple images, manage sizes/colors/stock, assign categories, CSV import/export, update settings
- Settings editable: WhatsApp number, store name, address, hours, description, default language

---

## Section B — Technical Rules

### B1. Tech Stack (Locked)
| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14+ (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Database | PostgreSQL (Supabase or Neon) |
| ORM | Prisma |
| Auth | NextAuth.js (Credentials) |
| Image Storage | Cloudinary |
| i18n | next-intl |
| Deployment | Vercel |
| Forms | React Hook Form + Zod |

### B2. URL Structure
- Public: `/`, `/products`, `/category/[slug]`, `/product/[slug]`, `/about`, `/contact`
- Admin: `/pvr`, `/pvr/dashboard`, `/pvr/products`, `/pvr/products/add`, `/pvr/products/[id]/edit`, `/pvr/import`, `/pvr/settings`, `/pvr/logout`
- All product/category URLs must be SEO-friendly slugs

### B3. Database Rules
- PostgreSQL only
- No hardcoded product data in code — all products stored in database
- Stock quantity stored per variant (size + color)
- Settings stored in key-value table (WhatsApp number, store info, etc.)
- Admin user: single record with hashed password

### B4. Image Rules
- Multiple images per product (max 10)
- Primary image designated for gallery cover
- Images stored in Cloudinary
- Alt text required for accessibility/SEO
- Optimized delivery (WebP, lazy loading)

### B5. Security Rules
- Admin routes (`/pvr/*`) protected by session middleware
- Passwords hashed with bcrypt
- JWT in secure HttpOnly cookie
- All API inputs validated with Zod
- File upload validation (type, size limits)
- SQL injection prevention via parameterized queries (Prisma)
- No sensitive data in frontend code (API keys, etc.)

### B6. Performance Rules
- Mobile-first responsive design
- Page load under 3 seconds on 4G
- Images lazy-loaded and optimized
- Skeleton loaders during data fetch
- Pagination on product listing (12 per page)

### B7. SEO Rules
- Dynamic meta tags per product (3 languages)
- Open Graph images for social sharing
- Auto-generated sitemap.xml
- robots.txt configured
- Schema.org Product structured data
- hreflang tags (en/gu/hi)
- Canonical URLs on all pages

---

## Section C — Design Rules

### C1. Brand Identity
- **Name:** RANJFASHION (typography-only logo, all caps)
- **Tagline:** Style That Defines You.
- **Colors:** Black `#000000`, White `#FFFFFF`, Beige `#F5F1EA`
- **Typography:** Serif for headings (Playfair Display), Sans-serif for body (Inter)
- **Aesthetic:** Minimal, modern, premium, elegant

### C2. Layout Rules
- Mobile-first approach
- Breakpoints: `< 640px` mobile, `640px–1024px` tablet, `> 1024px` desktop
- Generous whitespace, 8px grid
- Subtle shadows, hover lift on cards
- Smooth transitions (no aggressive animations)

### C3. Component Rules
- Product cards: image, name, price, original price (if any), stock badge, WhatsApp order button
- Navbar: Logo, category dropdown, search, language switcher, admin link
- Footer: navigation links, social placeholders, copyright
- WhatsApp button: prominent black button on product pages

---

## Section D — Deployment & Operations

### D1. Hosting
- Vercel (free tier initially)
- Cloudflare free subdomain first
- Custom domain later (user will purchase)

### D2. Domain
- No custom domain yet
- Do not invent or hardcode a domain
- WhatsApp number and URLs must be configurable

### D3. Recurring Costs
- Hosting: ₹0 (Vercel free tier)
- Database: ₹0 (Supabase/Neon free tier)
- Image storage: ₹0 (Cloudinary free tier)
- Domain: ₹0 initially (Cloudflare subdomain)
- SMS/Email: ₹0 (Email + Password auth, no OTP)

---

## Section E — What Is NOT Allowed

- No shopping cart or multi-product checkout
- No online payment integration (Razorpay, Stripe, PayPal, etc.)
- No OTP-based admin login
- No hardcoded product data in production
- No invented WhatsApp phone number
- No more than one administrator account
- No changing tech stack without user approval

---

## File Locations
- `specs.md` — Technical specifications
- `agent.md` — Agent persona and behavior rules
- `rules.md` — This file: project rules and constraints