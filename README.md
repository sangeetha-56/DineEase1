# DineEase – Restaurant Reservation & Management System

MERN app: React (Vite) + Express + MongoDB (Mongoose) + JWT.

```
DineEase/
├── Server/                     Express API
│   ├── config/                 db.js (MongoDB), constants.js (tax %, time slots)
│   ├── models/                 User, Food, Table, Reservation, Order
│   ├── controllers/            auth, food, reservation, order, admin, profile
│   ├── routes/                 one file per controller
│   ├── middleware/             auth.js (JWT + admin), upload.js (multer), error.js
│   ├── uploads/                uploaded food images
│   ├── server.js  seed.js  createAdmin.js
│   └── .env.example
└── Client/                     React app
    └── src/
        ├── components/         Navbar, Footer, FoodCard, ProtectedRoute, ui.jsx
        ├── pages/              Home, Login, Register, Profile
        ├── customer/           Menu, Cart, Reserve, MyOrders, MyReservations
        ├── admin/              AdminLayout, Overview, Foods, Reservations, Orders, Customers
        ├── context/            AuthContext, CartContext, ToastContext
        ├── services/api.js     axios + helpers
        ├── App.jsx  main.jsx  App.css
```

## 1. Prerequisites (Windows)
- Node.js 18+ (https://nodejs.org)
- MongoDB Community Server running locally (https://www.mongodb.com/try/download/community), **or** a free MongoDB Atlas cluster.

## 2. Connect MongoDB
Open `Server/.env` (copy from `.env.example` if missing):
- Local MongoDB: `MONGO_URI=mongodb://127.0.0.1:27017/dineease`
- Atlas: paste your connection string, e.g. `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/dineease`
- Set `JWT_SECRET` to a long random string (the zip ships with a generated one – replace it for production).

## 3. Install and run
Open two terminals in VS Code.

**Terminal 1 – backend**
```
cd Server
npm install
npm run seed            # sample foods + 8 tables
npm run create-admin    # creates the first admin (see below)
npm run dev             # http://localhost:5000
```
**Terminal 2 – frontend**
```
cd Client
npm install
npm run dev             # http://localhost:5173
```

## 4. Creating the first admin securely
Public registration **always** creates a customer; the role sent by the browser is ignored.
1. Edit `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PHONE`, `ADMIN_PASSWORD` in `Server/.env` (use a strong password).
2. Run `npm run create-admin` in `Server/`. (If that email already registered as a customer, it is promoted.)
3. Log in at http://localhost:5173/login – you land on the Admin Dashboard.
4. Remove the `ADMIN_*` lines from `.env` afterwards.

## 5. How each module works
- **Auth** – `POST /api/auth/register|login`. Passwords hashed with bcryptjs; JWT (7 days) is stored in localStorage and sent as `Authorization: Bearer …` by axios. `protect` middleware verifies the token and loads the user (deactivated users are blocked); `adminOnly` checks the role. On the client `ProtectedRoute` guards pages.
- **Menu** – `GET /api/foods` with `category` and `search` query params (filtered by MongoDB). Admin CRUD uses multipart forms: either an image URL or an uploaded file (saved to `Server/uploads`, served at `/uploads/...`).
- **Cart** – kept in localStorage (temporary). Prices are **never trusted from the browser**: on checkout the server re-reads each food's price, checks `isAvailable` and `stock`, atomically decrements stock, and calculates subtotal + 5% GST. Cancelling an order restores stock.
- **Orders** – statuses Placed → Confirmed → Preparing → Ready → Delivered (or Cancelled). Customers see only their own orders (`/orders/my`), can cancel while "Placed", and the tracker refreshes every 15 s. "Demo Online Payment" is simulated: it just marks the order Paid.
- **Reservations** – 7 fixed time slots, each blocking a table for 90 minutes. The backend finds overlapping Pending/Confirmed bookings (`startMin < otherEnd && endMin > otherStart`) for the table and date, and rejects with 409 if the table is taken; it also checks capacity, past dates and past times. Re-opening a cancelled booking is re-checked too.
- **Admin** – stats are MongoDB aggregations (counts, revenue, 7-day sales, reservations by status). Admins manage food, reservations (confirm/reject/cancel/complete), orders (status + details), customers (search, history, activate/deactivate).
- **Profile** – `/api/profile/me` always uses the user ID from the token, so nobody can edit another user. Change-password requires the current password.

## 6. Quick test plan
1. Register a customer → browse Menu → add items → Cart → Place order (try both payment methods).
2. Book a table, then try booking the same table/time from a second customer – it is refused.
3. Log in as admin → confirm the reservation, move the order to Preparing/Ready/Delivered, add a food item with an uploaded image, deactivate the customer (their next request is blocked).

## Notes
- Currency is ₹ and tax is 5 % – change `TAX_RATE` in `Server/config/constants.js` (and `TAX_RATE` in `Client/src/services/api.js`).
- Time slots live in `Server/config/constants.js` and `Client/src/services/api.js` – keep them identical.
- Vite proxies `/api` and `/uploads` to port 5000, so no CORS setup is needed in development.
- Seed images are Unsplash links; if one is missing the card shows an initial letter. Edit images in Admin → Food items.
