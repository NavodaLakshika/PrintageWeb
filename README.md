# Printage DIGITAL — Creative Graphic Design & Print Studio Platform

A full-stack, high-craft studio website and Admin CMS built for **Printage DIGITAL** using **Next.js 15 (App Router, TypeScript)**, **Tailwind CSS 3.4**, **Framer Motion 12**, **Lenis Smooth Scroll**, **Prisma ORM 6**, and **MySQL**. Ready for local development, **Docker**, and **cPanel Node.js** hosting.

---

## Key Features

### Public Website & Multi-Page Experience
- **Homepage (`/`)**:
  - Auto-hiding full-width **Printage Green** navigation bar with centered active-page capsule, real brand-colored social links, and a slide-over studio drawer.
  - **Hero Section** with swinging live **Open / Closed** studio signboard, rotating dashed-frame headline, HD cutout studio portrait, and live search bar.
  - **Client Brand Marquee** showcasing studio partners.
  - **Signature Design Gallery** scalable to **10,000+ designs** with overlapping 3-card showcase, category filters, live search, frameless full-viewport lightbox, one-click download, MySQL-backed **Reactions** (`Like`, `Love`, `Fire`, `Top Design`), and **Client Feedback**.
  - **Studio Packages** scalable to **1,000+ packages** with compact `5px`-radius cards, Printage Navy header tabs, scalloped Printage Green price seals, live search, and number-only pagination.
  - **Full-Width Editorial Video Slider** scalable to **1,000+ videos** (4 videos per page) with vertical numbered stepper, Up/Down pagination arrows, centered Play icons, full-viewport video lightbox with complete details, MySQL reactions, and feedback.
  - **4-Stage Studio Process** and **Client Reviews** cards with top-center reviewer photos/monograms and gold 5-star pills.
  - **Floating AI Studio Assistant Chat Widget**, **Cookie Consent Bar**, and **Admin-Controlled Promo Banner** (auto-hides after 15s, reappears after 1m, closes on scroll).
- **Dedicated Pages**:
  - **About Us (`/about`)** — Studio story, metrics, core pillars, creative leadership, and process workflow.
  - **All Designs (`/designs`)** — Complete searchable, category-filterable, paginated portfolio grid with download and frameless full-view lightbox.
  - **Packages (`/packages`)** — Full searchable & paginated studio packages catalog.
  - **All Videos (`/videos`)** — Complete searchable & paginated video archive with full-view player, reactions, and feedback.
  - **Write a Review (`/reviews`)** — Public review submission form with 1–5 star rating and **profile photo upload** (moderated in the Admin Panel), plus all published reviews.
  - **Locations (`/locations`)** — Interactive 4-branch selector (*Colombo HQ, Kandy, Galle, Negombo*) with live Google Maps embed, branch capabilities, and directions.
  - **Contact Us (`/contact`)** — Direct channels + live MySQL project inquiry form.

### Admin CMS & Authentication (`/login` & `/admin`)
- **MySQL-Backed Authentication** (`bcryptjs` password hashing + `jose` HTTP-only JWT cookies) supporting both **Sign In** and **Create Account** directly against MySQL `AdminUser`.
- **6 Management Tabs in `/admin`**:
  1. **Client Inquiries** — View incoming project briefs, update status (`NEW`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED`), or delete.
  2. **Design Gallery** — Upload images (`/api/upload`), add, edit, delete, search, and paginate across 10,000+ designs.
  3. **Studio Services** — Add, edit, delete, search, and paginate across 1,000+ packages.
  4. **Video Reels** — Upload poster thumbnails, add, edit, delete, search, and paginate across 1,000+ videos.
  5. **Client Reviews** — Moderate public submissions (**Approve & Publish** / **Hide**), upload reviewer photos, add, edit, or delete reviews.
  6. **Ads & Discounts** — Create, activate/pause, or delete homepage promotional offer banners.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 15 (App Router, React 19, TypeScript) |
| Styling | Tailwind CSS 3.4, `clsx`, `tailwind-merge` |
| Motion & UX | Framer Motion 12, Lenis Smooth Scroll, Lucide Icons |
| Database & ORM | MySQL 8+ / Prisma ORM 6 |
| Auth & Validation | `jose` (JWT), `bcryptjs`, `zod` |
| Deployment | Docker (`Dockerfile`, `docker-compose.yml`), cPanel (`server.js`) |

---

## Project Structure

```text
Printage/
├── prisma/
│   ├── schema.prisma          # MySQL models (Projects, Services, Videos, Reviews, etc.)
│   └── seed.ts                # Initial seed data for categories, projects, services & videos
├── public/
│   ├── hero-creative.png      # Transparent HD hero studio portrait
│   └── uploads/               # Uploaded design images, video posters & reviewer avatars
├── src/
│   ├── app/
│   │   ├── page.tsx           # Homepage
│   │   ├── about/page.tsx     # About Us page
│   │   ├── designs/page.tsx   # All Designs archive page
│   │   ├── packages/page.tsx  # Studio Packages page
│   │   ├── videos/page.tsx    # All Videos archive page
│   │   ├── reviews/page.tsx   # Write a Review & Published Reviews page
│   │   ├── locations/page.tsx # Studio Locations & interactive map page
│   │   ├── contact/page.tsx   # Contact Us page
│   │   ├── login/page.tsx     # Admin Sign In / Create Account page
│   │   ├── admin/page.tsx     # Admin CMS dashboard
│   │   └── api/               # REST API route handlers (CRUD, Auth, Uploads, Reactions)
│   ├── components/
│   │   ├── admin/             # AdminClient CMS
│   │   ├── animations/        # Reveal, MagneticButton, SmoothScrollProvider
│   │   ├── auth/              # AuthScreen (Sign In & Register)
│   │   ├── sections/          # Navbar, Hero, Portfolio, Services, Videos, Process, Reviews, etc.
│   │   └── ui/                # BrandLogo, HangingStatusSign, ChatWidget, PromoModal, CookieBanner
│   └── lib/                   # prisma.ts, auth.ts, data.ts, utils.ts
├── Dockerfile
├── docker-compose.yml
├── server.js                  # cPanel Node.js custom entry server
├── DEPLOYMENT.md              # Detailed VPS / Docker / cPanel deployment guide
└── .env.example               # Environment variable template
```

---

## Database Schema (Prisma + MySQL)

Defined in `prisma/schema.prisma`:
- `AdminUser` — Authenticated studio admin accounts
- `Category` & `Project` — Design gallery items with JSON deliverables
- `ProjectReaction` & `ProjectFeedback` — Real visitor reactions & comments per design
- `Service` — Studio pricing packages with JSON feature lists
- `VideoReel`, `VideoReaction`, & `VideoFeedback` — Video reels with real reactions & feedback
- `Testimonial` — Client reviews with star ratings, reviewer avatar URL, and publish moderation flag
- `Inquiry` — Project briefs submitted via `/contact`
- `Promotion` — Homepage promotional offer banners

---

## REST API Endpoints

| Endpoint | Methods | Description |
| :--- | :--- | :--- |
| `/api/auth/login`, `/api/auth/register`, `/api/auth/logout`, `/api/auth/me` | `POST`, `GET` | Admin authentication & session |
| `/api/projects` & `/api/projects/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Paginated (`?page=&limit=&category=&search=`) & CRUD |
| `/api/projects/[id]/reactions` & `/feedback` | `GET`, `POST` | Real MySQL design reactions & feedback |
| `/api/services` & `/api/services/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Paginated (`?page=&limit=&search=`) & CRUD |
| `/api/videos` & `/api/videos/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Paginated (`?page=&limit=&search=`) & CRUD |
| `/api/videos/[id]/reactions` & `/feedback` | `GET`, `POST` | Real MySQL video reactions & feedback |
| `/api/testimonials` & `/api/testimonials/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Public review submission & Admin approval/CRUD |
| `/api/testimonials/upload` | `POST` | Public reviewer avatar upload (JPG/PNG/WebP, max 3MB) |
| `/api/inquiries` & `/api/inquiries/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Client project briefs & status management |
| `/api/promotions` & `/api/promotions/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Homepage promo offers management |
| `/api/upload` | `POST` | Admin-only image upload (JPG/PNG/WebP/GIF, max 8MB) |

---

## Local Development Setup

### 1. Prerequisites
- **Node.js** `v20+` (tested on Node `v24`)
- **MySQL** `8.0+`

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and update your MySQL credentials and JWT secret:
```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/printage_db"
JWT_SECRET="replace-with-a-long-random-secret-key"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```
> **Note:** If your MySQL password contains special characters like `+` or `@`, URL-encode them (for example, `+` becomes `%2B`).

### 4. Push Schema & Seed Database
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.  
Create your first Admin account or sign in at [http://localhost:3000/login](http://localhost:3000/login).

---

## Deployment

### Docker (Recommended for VPS / Cloud)
```bash
docker compose up -d --build
```

### cPanel Node.js Hosting
1. Upload the project files (excluding `node_modules` and `.next`) and configure `.env` with your cPanel MySQL database credentials.
2. In cPanel **Setup Node.js App**, set the Application Startup File to `server.js`.
3. Run:
```bash
npm install
npm run build
npx prisma db push
```
See `DEPLOYMENT.md` for full step-by-step instructions.

---

## Pushing to GitHub

`.gitignore` is pre-configured to exclude `.env`, `node_modules/`, `.next/`, and local `public/uploads/*` so secrets and local files are never committed.

```bash
git init
git add .
git commit -m "Initial commit: Printage DIGITAL full-stack studio website & CMS"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## License

Private / Proprietary — © Printage DIGITAL. All rights reserved.
