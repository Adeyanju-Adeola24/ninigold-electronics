# Nini Gold Electronics — Full Stack Store

A full-stack electronics store for **Nini Gold** (phones, laptops, TVs, audio, gaming, tablets, accessories).

## Tech Stack
- **Backend:** Node.js + Express (REST API)
- **Database:** SQLite (via Node's built-in `node:sqlite` — no native compile needed)
- **Frontend:** Vanilla HTML / CSS / JS (no build step)

## Features
- Product catalog with categories + search
- Shopping cart (persisted in localStorage) with quantity controls
- Checkout that creates an order, calculates total, and decrements stock
- Inquiry / contact form
- Responsive dark "gold" design with floating call button

1. **Static frontend (hosted) — LIVE on GitHub Pages:**
   `https://adeyanju-adeola24.github.io/ninigold-electronics/`
   (repo: `Adeyanju-Adeola24/ninigold-electronics`). The frontend loads products from `public/products.json` and order/inquiry forms hand off to WhatsApp — no backend needed. Push to `main` auto-redeploys via `.github/workflows/pages.yml`.
2. **Full-stack (local):** `npm install && npm start` → http://localhost:4000 (uses the SQLite backend with real order storage).

## API endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | List products (`?category=` & `?q=` filters) |
| GET | `/api/products/:id` | One product |
| GET | `/api/categories` | Distinct categories |
| POST | `/api/orders` | Place an order `{customer, phone, email, address, city, items:[{id,qty}]}` |
| POST | `/api/inquiries` | Save an inquiry |
| GET | `/api/health` | Health check |

## Data
Products are seeded automatically on first run. The database file is `ninigold.db`.

**To customise Nini Gold's details before launch:**
- `public/index.html` — phone number (`+2348000000000`), WhatsApp link, email, address, reviews
- `db.js` — product list, prices, stock

> ⚠️ Replace the placeholder phone number, email, and address with Nini Gold's real ones. Product photos are illustrative Unsplash placeholders.
