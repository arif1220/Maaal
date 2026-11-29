# Mall of Qadirabad by Riwaj — E-Commerce & Mall Management Platform

**Business:** Mall of Qadirabad by Riwaj (Ch. Moazzam Shahzad)  
**Location:** Main Lari Adda, Qadirabad, Pakistan  
**Contact:** `0310-6123531` · `qadirabadmall@gmail.com`  
**Tagline:** *Fashion Beyond Trends*  

## Project Structure

- `src/` — React 19 + TypeScript + Tailwind CSS v4 frontend (`dist/` production bundle).
- `server.ts` & `server/` — Local Node.js + Express + `node:sqlite` server for development & preview.
- `php-api/` — PHP 8.2+ REST API with PDO prepared statements for **Hostinger VIP Shared Hosting** (no Node.js, Docker, or Redis required).
- `database/schema.sql` — MySQL 8.0 / MariaDB schema and initial seed records.
- `php-api/htaccess.apache` — Apache rewrite rules (copy to `public_html/.htaccess` if using PHP shared hosting instead of Node.js).
- `docs/API.md` — Complete REST API specification.

## Local Development

```bash
npm install
npm run dev
```

Run pure business-logic unit tests:

```bash
npx --yes tsx --test src/utils/commerce.test.ts
```

## GitHub Setup

1. Ensure `.env` and `php-api/config/secrets.php` are never committed (already listed in `.gitignore`).
2. Initialize and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial Mall of Qadirabad platform"
   git branch -M main
   git remote add origin https://github.com/<your-org>/mall-of-qadirabad.git
   git push -u origin main
   ```

## Hostinger VIP Shared Hosting Deployment (PHP 8.2+ & MySQL)

1. **Build the Frontend Locally (or in GitHub Actions):**
   ```bash
   npm install
   npm run build
   ```
   This creates the static production bundle in `dist/` (including `dist/index.html`, `dist/.htaccess`, and compiled assets).

2. **Create MySQL Database in Hostinger hPanel:**
   - Open **Databases → Management**, create a MySQL database (e.g., `u123456_mall_qadirabad`) and database user.
   - Open **phpMyAdmin** and import `database/schema.sql`.

3. **Upload Files to `public_html`:**
   - Upload all contents of `dist/` directly into `public_html/` (and copy `php-api/htaccess.apache` to `public_html/.htaccess` for Apache PHP routing).
   - Upload `php-api/` into `public_html/api/`.

4. **Configure Environment Secrets:**
   - Place `.env` one directory above `public_html` (or configure environment variables in Hostinger) using `.env.example` as template:
     - `DB_HOST=localhost`
     - `DB_NAME=<your_hostinger_db>`
     - `DB_USER=<your_hostinger_user>`
     - `DB_PASS=<your_hostinger_password>`
     - `SESSION_SECRET=<random-64-char-string>`
     - `APP_URL=https://mallofqadirabad.com`
     - Optional SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) for email alerts.

5. **Enable SSL & Custom Domain:**
   - In Hostinger hPanel → **Security → SSL**, install Let's Encrypt SSL for `mallofqadirabad.com`.
   - Open `https://mallofqadirabad.com`, navigate to **Admin Portal** from the menu/footer, and complete the one-time **Initial Admin Account Setup** form (or configure `ADMIN_PASSCODE` in `.env`).
