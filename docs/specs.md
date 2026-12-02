# RanjFashion — Technical Specifications

**Business:** RanjFashion (home-based clothing retail, Palitana, Gujarat)  
**Ordering:** WhatsApp only (+91 6353243596) — no cart, no online payment  
**Admin Login:** Email + Password at `/pvr` — single administrator  
**Languages:** English (default), Gujarati, Hindi  
**Currency:** Indian Rupees (₹ / INR)  
**Products:** 1,000+, one price per product, stock tracked per size+color variant  
**SKUs:** Auto-generated (MW-, WW-, KW-, IW-), editable  
**Out of Stock:** Visible, marked "Out of Stock"  
**Domain:** Cloudflare free subdomain first, custom domain later  

---

## Part 1 — Admin Panel Specs (`/pvr/*`)

### 1.1 Authentication
- **Login URL:** `/pvr`
- **Method:** Email + Password (bcrypt hashed)
- **Session:** JWT in secure HttpOnly cookie
- **Protected Routes:** All `/pvr/*` routes require valid session
- **Logout:** Clears session, redirects to `/pvr`
- **Admin Count:** 1 administrator only
- **Permissions:** Full access (add, edit, delete products, settings, CSV import/export)

### 1.2 Routes

| Route | Purpose | Access |
|-------|---------|--------|
| `/pvr` | Login page | Public |
| `/pvr/dashboard` | Overview: product count, low stock alerts, recent activity | Protected |
| `/pvr/products` | Product list with search, pagination, category filter | Protected |
| `/pvr/products/add` | Add new product form | Protected |
| `/pvr/products/[id]/edit` | Edit existing product | Protected |
| `/pvr/products/[id]/delete` | Delete product (confirmation) | Protected |
| `/pvr/import` | CSV import/export interface | Protected |
| `/pvr/settings` | Store info, WhatsApp number, language settings | Protected |
| `/pvr/logout` | Logout action | Protected |

### 1.3 Product Management — Admin Form Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Product Name (EN/GU/HI) | Text (3 locales) | Yes | Multilingual |
| SKU | Text | Auto | Auto-generated (e.g., MW-0001), editable |
| Category | Select | Yes | Men's Wear, Women's Wear, Kids Wear, Inner Wear |
| Selling Price | Number (₹) | Yes | |
| Original Price | Number (₹) | Optional | Crossed out on frontend if provided |
| Description (EN/GU/HI) | Textarea (3 locales) | Yes | Multilingual |
| Images | File (multiple) | Yes | Min 1, max 10 per product |
| Sizes | Text array | Yes | e.g., S, M, L, XL |
| Colors | Text array | Yes | e.g., Black, Red, Beige |
| Stock per Variant | Number matrix | Yes | Rows = sizes × colors, value = quantity |
| Is Active | Toggle | Yes | Controls visibility on public site |

### 1.4 Inventory Management
- Stock tracked per **size + color combination** (variant-level)
- Admin sees matrix: each size × color cell has an input for quantity
- If quantity = 0, frontend marks that variant "Out of Stock"
- Product remains visible even if all variants are out of stock (marked "Out of Stock")

### 1.5 CSV Import/Export
- **Export:** Download all products as CSV with columns: SKU, Name_EN, Name_GU, Name_HI, Category, Selling_Price, Original_Price, Description_EN, Description_GU, Description_HI, Sizes, Colors, Stock_JSON, Is_Active
- **Import:** Drag & drop CSV, validates rows, skips invalid, reports success/error count
- Stock column format: JSON string mapping `Size-Color` to quantity (e.g., `{"M-Black":5,"L-Black":3}`)

### 1.6 Settings (Admin)
- WhatsApp ordering number (default: +91 6353243596, editable)
- Store name (default: RanjFashion)
- Store address
- Store hours
- Store description
- Default language

### 1.7 Admin UI Components
- Sidebar navigation (Dashboard, Products, Import, Settings, Logout)
- Product data table (image thumbnail, name, SKU, category, price, stock status, action buttons)
- Product form (tabbed: Basic Info, Images, Variants/Stock, SEO/Slug)
- CSV upload zone (drag & drop, sample CSV download link)
- Settings form (text inputs, toggles)

---

## Part 2 — Marketing / Public Site Specs

### 2.1 Pages

| Path | Purpose |
|------|---------|
| `/` | Homepage |
| `/products` | Product listing with search & filters |
| `/category/[slug]` | Category filtered listing |
| `/product/[slug]` | Product detail page |
| `/about` | Store description, address, hours, contact |
| `/contact` | Contact info, WhatsApp number, Google Maps embed |
| `/[lang]` | Language switcher sets locale cookie (en / gu / hi) |

### 2.2 Homepage Sections (`/`)

1. **Navbar**
   - Logo: Typography-only "RANJFASHION" (CSS text, replaceable with image later)
   - Category dropdown (Men's, Women's, Kids, Inner)
   - Search icon
   - Language switcher (EN / GU / HI)
   - Admin link (`/pvr`) — visible only if logged in, or small text link

2. **Hero Banner**
   - Full-width premium fashion image
   - Headline: "Style That Defines You."
   - Subheadline (promotional, developer-written)
   - CTA: "Shop Now" → `/products`

3. **Shop by Category**
   - 4 cards: Men's Wear, Women's Wear, Kids Wear, Inner Wear
   - Each: category image, name, product count, link to `/category/[slug]`

4. **New Arrivals**
   - Horizontal scroll / grid of latest 8 products (sorted by created_at desc)

5. **Featured Products**
   - Grid of featured products (is_active + manually selected flag or latest)
   - Product cards with quick WhatsApp order button

6. **About the Store**
   - Short description: "We sell from home — all types of clothing available: Men's Wear, Women's Wear, Kids Wear, and Inner Wear."
   - Store image placeholder

7. **Contact Information**
   - Address: Ravi Darshan Society, Jivapur, Palitana, Gujarat 364270
   - Phone/WhatsApp: +91 6353243596
   - Email: ranjfashion1111@gmail.com
   - Hours: 8:00 AM to 10:00 PM, Monday to Sunday
   - Google Maps embed link

8. **Footer**
   - Navigation links (Home, Products, About, Contact)
   - Social media placeholder icons (Instagram, Facebook — to be added later)
   - Copyright: RanjFashion © 2026

### 2.3 Product Listing (`/products`)

- **Search:** Input field, search by product name (all 3 languages)
- **Filter Pills:** Category, Price Range, Size, Color, Availability (In Stock / Out of Stock)
- **Multiple filters:** Work together (AND logic)
- **Sort:** Default (newest), Price low-to-high, Price high-to-low
- **Product Grid:** Responsive (1 col mobile, 2 col tablet, 4 col desktop)
- **Each Card:** Image, name, price (₹), original price (if available), stock badge, quick "Order on WhatsApp" button
- **Pagination:** Server-side, 12 products per page

### 2.4 Product Detail (`/product/[slug]`)

- **URL Pattern:** `/product/[slug]` (e.g., `/product/mens-premium-shirt`)
- **Image Gallery:**
  - Main image (large)
  - Thumbnail strip below (click to switch)
  - Swipeable on mobile
- **Product Info:**
  - Name (multilingual)
  - Selling price (₹) prominent
  - Original price (crossed out, if available)
  - Description (multilingual)
- **Variant Selectors:**
  - Size pills (e.g., S, M, L, XL)
  - Color swatches (e.g., Black, Red, Beige)
- **Stock Status:** Badge "In Stock" / "Out of Stock" based on selected variant
- **Quantity Selector:** Number input (min 1, max = available stock)
- **WhatsApp Order Button:** Prominent black button, opens WhatsApp with pre-filled message

### 2.5 WhatsApp Ordering (Public)

**Trigger:** Customer clicks "Order on WhatsApp" on product page  
**Action:** Opens `https://wa.me/916353243596?text=<urlencoded message>`

**Message Template:**
```
Hello RanjFashion!

I want to order the following product:

Product: {Product Name}
Price: ₹{Selling Price}
Size: {Selected Size}
Color: {Selected Color}
Quantity: {Quantity}

Product Link: {Full Product Page URL}

Please confirm availability and my order.
```

**Configurable:** WhatsApp number stored in database `settings` table, editable in Admin Settings  
**Product Page URL:** Mandatory, uses current page canonical URL

### 2.6 Internationalization (i18n)

- **Locales:** en (default), gu, hi
- **Switcher:** Navbar dropdown, persists choice in cookie/localStorage
- **Translatable Content:** Navigation, category names, product names, descriptions, buttons, footer, contact info, About section
- **RTL:** Not required (Gujarati/Hindi use LTR script in this context)

### 2.7 Responsive Design (Mobile-First)

| Breakpoint | Layout |
|------------|--------|
| `< 640px` | Single column, hamburger menu, sticky bottom WhatsApp button on product pages |
| `640px – 1024px` | 2-column product grid, sidebar filters on listing |
| `> 1024px` | 4-column product grid, horizontal filters |

### 2.8 SEO

- **URLs:** SEO-friendly slugs (`/product/mens-premium-shirt`, `/category/mens-wear`)
- **Meta Tags:** Dynamic title + description per product (3 languages)
- **Open Graph:** Product images for social sharing
- **Sitemap:** Auto-generated `sitemap.xml`
- **Robots.txt:** Configured
- **Structured Data:** Schema.org Product (price, availability, brand)
- **Hreflang:** en/gu/hi tags
- **Images:** Next.js Image optimization, lazy loading, WebP

---

## Part 3 — Shared Database Schema (PostgreSQL)

### `categories`
- id (uuid, pk)
- name_en, name_gu, name_hi (text)
- slug (text, unique)
- created_at (timestamp)

### `products`
- id (uuid, pk)
- sku (text, unique) — e.g., MW-0001
- name_en, name_gu, name_hi (text)
- description_en, description_gu, description_hi (text)
- selling_price (decimal)
- original_price (decimal, nullable)
- category_id (uuid, fk → categories.id)
- is_active (boolean, default true)
- created_at, updated_at (timestamp)

### `product_images`
- id (uuid, pk)
- product_id (uuid, fk → products.id)
- url (text)
- alt_text (text)
- sort_order (integer)
- is_primary (boolean)

### `product_variants`
- id (uuid, pk)
- product_id (uuid, fk → products.id)
- size (text)
- color (text)
- stock_quantity (integer, default 0)
- sku_suffix (text) — e.g., MW-0001-M-Black

### `admin_users`
- id (uuid, pk)
- email (text, unique)
- password_hash (text)
- name (text)
- created_at (timestamp)

### `settings`
- id (uuid, pk)
- key (text, unique) — e.g., whatsapp_number, store_name, store_address
- value (text)

---

## Part 4 — API Endpoints

### Public API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List products with filters, search, pagination |
| GET | `/api/products/[id]` | Single product detail with variants & images |
| GET | `/api/categories` | Category list |
| GET | `/api/settings/public` | Public-facing settings (store name, WhatsApp number) |

### Admin API (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin email + password login |
| POST | `/api/auth/logout` | Admin logout |
| GET | `/api/admin/products` | Product list (admin view) |
| POST | `/api/admin/products` | Create product |
| PUT | `/api/admin/products/[id]` | Update product |
| DELETE | `/api/admin/products/[id]` | Delete product |
| POST | `/api/admin/import` | CSV import |
| GET | `/api/admin/export` | CSV export |
| GET | `/api/admin/settings` | Get settings |
| PUT | `/api/admin/settings` | Update settings |

---

## Part 5 — Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14+ (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Database | PostgreSQL (Supabase or Neon) |
| ORM | Prisma |
| Image Storage | Cloudinary |
| Auth | NextAuth.js (Credentials) |
| Forms | React Hook Form + Zod |
| i18n | next-intl |
| State | Zustand |
| Deployment | Vercel |
| Domain | Cloudflare free subdomain → custom domain later |

---

**End of Specifications.**  
This document covers both Admin Panel and Marketing/Public site spaces. Confirm approval before development begins.