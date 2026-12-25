# ⚡ BijliBox

**Discover Technology. Experience More.**

A full-stack electronics e-commerce website with a customer store, an admin dashboard and a built-in shopping assistant.

**Author:** Muhammad Shahid

![Home page](docs/home.png)

| Shopping assistant | Admin dashboard |
| --- | --- |
| ![Chatbot](docs/chatbot.png) | ![Admin](docs/admin.png) |

## Tech stack

- **Next.js 16** (App Router, route handlers, server components) and **React 19**
- **Tailwind CSS 4**, custom CSS and **Motion** (Framer Motion) animations
- **JSON file database** (no database server to install)
- **Authentication**: scrypt password hashing and signed, HTTP-only session cookies
- **Chatbot**: built-in rule-based assistant, with an optional Google Gemini free-tier fallback

## Features

**Store:** home page, product listing with search, filters and sorting, categories, product details, reviews, comparison, wishlist, cart, coupons.

**Account:** register, login, "remember me", password reset, profile, saved addresses, order history, order details, cancellation of pending orders.

**Checkout:** delivery details, standard or express delivery, payment selection, order confirmation, order tracking.

**Admin:** dashboard, products (with image upload), categories, inventory and low-stock alerts, orders, customers, payments, coupons, reviews, banners, chatbot knowledge, reports with CSV export.

**Assistant:** recommendations, budget finder ("earbuds under 5000"), comparison, delivery / return / warranty answers, and order status after phone or email verification.

**Information pages:** About, Contact, FAQ, Shipping, Returns, Warranty, Privacy, Terms.

## Getting started

Requires [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Sample data is created automatically on the first visit.

Production build:

```bash
npm run build
npm start
```

## Demo admin login

| Email | Password |
| --- | --- |
| admin@bijlibox.online | Admin@12345 |

Sign in, then open `/admin`. **Change this password before putting the site online** (My Account → Account settings).

Coupons to try: `BIJLI10` (10% off above Rs. 3,000) and `WELCOME300` (Rs. 300 off above Rs. 2,000).

## Environment variables (all optional)

Copy `.env.example` to `.env.local`.

| Variable | Purpose |
| --- | --- |
| `SESSION_SECRET` | Cookie signing secret (generated automatically if empty) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created on first run |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Enables AI answers for questions the built-in assistant can't handle |
| `DEMO_MODE` | `true` shows password-reset codes on screen in production |
| `COOKIE_SECURE` | Set `true` when the site is served over HTTPS |

## The chatbot

It works with **no API key**. It reads live product data and the answers you edit in **Admin → AI Chatbot**. Unanswered questions are listed there so you can add them.

For broader questions, get a free key from [Google AI Studio](https://aistudio.google.com/apikey) and set `GEMINI_API_KEY` in `.env.local`. Free-tier limits are set by Google. Order data is never sent to Gemini.

## Testing

With the server running, in a second terminal:

```bash
npm test
```

This runs 88 end-to-end checks on pages, accounts, cart pricing, orders, tracking, chatbot and admin actions. It adds test records, so run `npm run reset-data` afterwards.

## Project structure

```
app/          Pages and API routes (app/api)
components/   UI components (components/admin for the dashboard)
lib/          Database, auth, pricing, chatbot, seed data, config
public/       Logo and hero image
scripts/      Smoke test and data reset
data/         Created at runtime (not committed to Git)
```

Edit the business name, phone, email and delivery charges in `lib/config.js`. The written policy pages and FAQ answers are in `app/*-policy/page.js` and `lib/seed.js`.

## Demo limitations

- Products, brands, prices, contact details and policies are **sample data**.
- **Payments are not connected to a real gateway.** Card payment is simulated. JazzCash, Easypaisa and bank transfer record a transaction ID for the admin to verify by hand.
- **No email or SMS service.** Password-reset codes appear on screen in development, or in the server console in production.
- The JSON database suits local use and a single server with a persistent disk. It will **not** keep data on serverless hosts such as Vercel; move to PostgreSQL or MongoDB first.
- Rate limiting is in memory and basic.

## Publishing to GitHub

```bash
git init
git add .
git commit -m "BijliBox e-commerce website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/bijlibox.git
git push -u origin main
```
