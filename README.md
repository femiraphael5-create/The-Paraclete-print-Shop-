# The Paraclete Print Shop — Professional Nigerian Print Media E-Commerce Platform

A production-ready, full-stack multi-page web application built for **The Paraclete Print Shop**, a premier Nigerian print media company providing commercial large-format banners, promotional flyers, luxury business cards, personalized picture frames, church bulletins, and custom corporate stationery.

---

## 🌟 Key Features

1. **Multi-Page Web Architecture**:
   - **Home (`/`)**: High-impact print media showcase, 6 featured products with pricing in Nigerian Naira (₦), value propositions, how it works, and calls to action.
   - **About Us (`/about`)**: Mission, vision, core print capabilities, and craftsmanship gallery.
   - **Products Catalogue / Menu (`/menu`)**: Searchable, filterable catalogue covering 10 distinct categories with price sorting.
   - **Product Detail Pages (`/product/:slug`)**: Dedicated shareable URLs, specifications (sizes, paper stocks, finishing options), and order actions.
   - **Contact & Quotations (`/contact`)**: Form validation, direct phone contact, and WhatsApp pre-filled messaging.
   - **Legal Compliance (`/privacy` & `/terms`)**: Data privacy and Nigerian print production terms & conditions.
   - **Admin Portal (`/admin/login` & `/admin`)**: Protected dashboard for managing products, categories, customer orders, contact messages, and site settings.

2. **Frictionless WhatsApp Commerce**:
   - Order specifications are automatically formatted into a structured WhatsApp message sent to the official business line (`09027772959` / `+2349027772959`).
   - Every order generates a unique human-readable tracking reference (e.g. `PPS-2025-XXXXX`) logged in the database before WhatsApp redirection.

3. **Supabase & Vercel Ready**:
   - Integrated Supabase PostgreSQL database, Storage bucket for images, and Row Level Security (RLS) policies.
   - Seamless local fallback storage mode ensures full offline and demo operability before cloud credentials are plugged in.

---

## 🛠 Tech Stack

- **Framework**: React 19 / Vite / TypeScript (Next.js & Vercel compatible)
- **Styling**: Tailwind CSS v4 with custom brand tokens:
  - Primary Red: `#D71920`
  - Deep Black: `#151515`
  - WhatsApp Green: `#138A43`
  - Pure White: `#FFFFFF`
  - Neutral Light Grey: `#F5F5F5`
- **Typography**: Montserrat (Headings) & Inter (Body)
- **Icons**: Lucide React
- **Backend / Database**: Supabase (PostgreSQL, Auth, Storage)

---

## 🚀 Getting Started

### 1. Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## 🗄️ Supabase Configuration & Migration

### Step 1: Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Navigate to **Project Settings > API** and copy:
   - **Project URL**
   - **anon public API Key**

### Step 2: Run the Database Migration
In your Supabase project's **SQL Editor**, paste and execute the entire content of:
```
supabase/migrations/20250101000000_init_schema.sql
```
This migration script provisions:
- `profiles` table with Role-Based Access Control (RBAC).
- `categories` table with 10 seed categories.
- `products` table with 12 initial demonstration products.
- `orders` table with unique order references and items payload.
- `contact_enquiries` table for customer messages.
- `site_settings` table for business phone, hours, and addresses.
- Row Level Security (RLS) policies protecting customer information.
- Supabase Storage buckets: `product-images` (public) and `order-artwork` (private).

### Step 3: Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-public-key"
```

---

## 🔐 Administrator Setup & Credentials

- **Admin Login Route**: `/admin/login` (accessible via the shield icon in the header and footer)
- **Initial Username / Email**: `admin@theparacleteprintshop.com` (or `admin`)
- **Initial Password**: `Gratitude@1`

### Production Security Instruction:
In production, create an administrator user through Supabase Auth:
```sql
-- After creating the user in Supabase Auth Dashboard:
INSERT INTO public.profiles (id, display_name, role)
VALUES ('<USER_UUID_FROM_AUTH_USERS>', 'The Paraclete Admin', 'admin')
ON CONFLICT (id) DO UPDATE SET role = 'admin';
```
Then prompt the administrator to update their password.

---

## ☁️ Vercel Deployment Checklist

To deploy to Vercel:
1. Push this repository to GitHub or GitLab.
2. In Vercel, click **New Project** and import the repository.
3. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`: `https://your-project.supabase.co`
   - `VITE_SUPABASE_ANON_KEY`: `your-anon-key`
4. Set Build Command to `npm run build` and Output Directory to `dist`.
5. Deploy.

---

## 📋 Business Verification Checklist for Owner Before Launch

Before public promotion, the business owner must verify:
- [ ] Confirm WhatsApp phone line `09027772959` (`+2349027772959`) is active and registered on WhatsApp Business.
- [ ] Review starting prices in the Admin Dashboard for banners, flyers, and frames.
- [ ] Supply official workshop address for self-pickup in the Admin Settings tab.
- [ ] Confirm official operating hours in the Admin Settings tab.
- [ ] Add bank account details or payment options for customers upon WhatsApp enquiry confirmation.
