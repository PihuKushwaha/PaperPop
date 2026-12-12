# PaperPop — custom print studio (customer site + Studio HQ dashboard)

React (Vite) · Tailwind · Firebase (Auth, Firestore, Storage) · Vercel

## 1. Run it (demo mode, no Firebase needed)
```bash
npm install
npm run dev
```
Open http://localhost:5173 → **Login → "Owner"** opens the dashboard; **"Customer"** lets you place test orders.
Demo data lives in your browser's localStorage only.

## 2. Change the brand
Edit `src/config/brand.js` → name, tagline, WhatsApp, Instagram, UPI ID, delivery fee, pickup address.
Also update `<title>` in `index.html`.

## 3. Go live with Firebase
1. Create a Firebase project → add a **Web app** → copy the config.
2. `cp .env.example .env` and paste the values.
3. **Authentication** → enable *Google* and *Email/Password*. Add your Vercel domain under *Authorized domains*.
4. **Firestore** → create database → Rules tab → paste `firestore.rules`.
5. **Storage** → get started → Rules tab → paste `storage.rules`.
6. **Make yourself owner:** Firestore → start collection `team` → Document ID = **your login email in lowercase** →
   fields: `role` (string) = `owner`, `name` (string) = your name.
7. Log in on the site → open `/admin` → Products → **Load starter catalog**.
8. Add your teammates from **Team** (they log in with that same email).

## 4. Deploy on Vercel
Push to GitHub → import in Vercel → add the same `VITE_FIREBASE_*` env variables → Deploy. (`vercel.json` handles SPA routes.)

## Order flow
Placed → Confirmed → Designing → **Proof sent** (customer approves / asks for changes on their order page) → Printing → Ready → Out for delivery → Delivered.

## Folder map
```
src/config/brand.js        brand, categories, statuses, roles
src/data/seedProducts.js   16 starter products (prices, paper, custom fields)
src/lib/api.js             picks Firebase or demo storage automatically
src/pages/*                customer side
src/admin/*                Studio HQ dashboard
```

## Next ideas
Razorpay (needs a small backend + KYC), coupon codes, WhatsApp auto-updates, real customer reviews, privacy & refund policy page.
