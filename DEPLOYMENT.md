# Printage Studio — Local, Docker & cPanel Deployment Guide

## 1. Run Locally (Quick Start)
```bash
npm install
npx prisma generate
npm run dev
```
Open `http://localhost:3000`.
*(Note: If MySQL is not running yet, the public portfolio automatically displays curated showcase data so you can preview animations immediately. Connect MySQL to enable Admin CMS writes and live inquiry storage.)*

---

## 2. Run with Docker (Next.js + MySQL + phpMyAdmin)
Make sure Docker Desktop is installed and running, then:
```bash
docker compose up -d --build
```
Push the Prisma schema and seed sample data:
```bash
npx prisma db push
npm run db:seed
```
- Website: `http://localhost:3000`
- Admin Dashboard: `http://localhost:3000/admin` (`admin@printage.studio` / `Printage@2026`)
- phpMyAdmin: `http://localhost:8080`

---

## 3. Deploy to Shared cPanel Hosting (Node.js App + cPanel MySQL)
1. **Create MySQL Database in cPanel:**
   - Open **MySQL Databases**, create a database (e.g., `cpaneluser_printage`) and user, and grant **All Privileges**.
2. **Upload Project Files:**
   - Upload the project (excluding `node_modules` and `.next`) to a folder like `/home/cpaneluser/printage`.
3. **Configure Environment Variables (`.env`):**
   ```env
   DATABASE_URL="mysql://cpaneluser_dbuser:YOUR_PASSWORD@localhost:3306/cpaneluser_printage"
   JWT_SECRET="generate-a-long-random-secret-key"
   NEXT_PUBLIC_SITE_URL="https://yourdomain.com"
   NODE_ENV="production"
   ```
4. **Setup Node.js App in cPanel:**
   - Node.js version: **20.x** (or 18.x+)
   - Application mode: **Production**
   - Application root: `printage`
   - Application URL: `yourdomain.com`
   - Application startup file: `server.js`
5. **Install, Migrate & Build via cPanel Terminal (or SSH):**
   ```bash
   source /home/cpaneluser/nodevenv/printage/20/bin/activate
   cd /home/cpaneluser/printage
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run build
   ```
6. Click **Restart** in cPanel **Setup Node.js App** — your site is live!

