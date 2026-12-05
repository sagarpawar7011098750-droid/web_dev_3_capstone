# VoltKart — Full-Stack E-Commerce Platform (Capstone Project)

A complete, locally deployable and cloud-ready full-stack E-Commerce web application built with **React (Vite), Tailwind CSS, Node.js, Express.js, and MongoDB (Mongoose)**.

---

## Key Features

### Customer Experience
- **Authentication & Profile:** Register, Login, Logout (JWT + bcrypt), manage profile & saved delivery addresses.
- **Product Discovery:** Responsive catalogue with search, category filter, price range filter, sorting, and pagination.
- **Product Details:** Image view, variant selection (color/size), live stock badge, wishlist toggle, and customer ratings & reviews.
- **Persistent Cart & Wishlist:** Database-backed cart with quantity controls, subtotal/tax/shipping calculation, and wishlist management.
- **Checkout & Mock Payment:** Address selection or inline new address form, backend stock validation & deduction, clearly labelled **Mock Payment Flow** (Mock UPI, Mock Card, Cash on Delivery).
- **Order Tracking:** Order history, detailed order breakdown, status tracker (`Placed -> Confirmed -> Shipped -> Delivered / Cancelled`), and order cancellation for newly placed orders.

### Admin Dashboard (Role-Protected)
- **Analytics Overview:** Total revenue, total orders, active products, registered customers, and low-stock alerts.
- **Product Management:** Full CRUD (Create, Edit, Delete with confirmation modal), stock updates, and status toggling.
- **Category Management:** Create and delete product categories.
- **Order Fulfilment:** View all customer orders and update order status in real time.

---

## Tech Stack
- **Frontend:** React 18, Vite, React Router v6, Tailwind CSS, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv
- **Database:** MongoDB (Local MongoDB or MongoDB Atlas)

---

## Project Structure
```text
ecommerce-capstone/
├── client/                  # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/      # Navbar, Footer, ProductCard, ProtectedRoute, ConfirmModal, Toast
│   │   ├── context/         # AuthContext, CartContext, ToastContext
│   │   ├── pages/           # Home, Products, ProductDetail, Cart, Wishlist, Checkout, Orders, Profile, Admin
│   │   ├── services/        # api.js (Axios + JWT interceptor)
│   │   └── utils/           # formatters.js
│   ├── .env.example
│   └── vercel.json          # SPA routing config for future Vercel deployment
└── server/                  # Node + Express + MongoDB backend
    ├── config/              # db.js
    ├── controllers/         # auth, product, category, cart, wishlist, order, admin
    ├── middleware/          # authMiddleware.js, errorMiddleware.js
    ├── models/              # User, Category, Product, Cart, Wishlist, Order, Review
    ├── routes/              # Modular REST route files
    ├── utils/               # seed.js
    ├── .env.example
    └── server.js
```

---

## Local Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local MongoDB Community Server OR a free MongoDB Atlas connection string)

### 1. Backend Setup
```bash
cd server
npm install
```
Create `server/.env` from `server/.env.example` and set your `MONGO_URI`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce_capstone
JWT_SECRET=change_this_to_a_long_random_secret_key
CLIENT_URL=http://localhost:5173
```
*(If using MongoDB Atlas, replace `MONGO_URI` with your Atlas SRV URI.)*

Seed the database with demo users, categories, and products:
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```
Backend runs at `http://localhost:5000`. Verify health at `http://localhost:5000/api/health`.

### 2. Frontend Setup
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## Demo Credentials (Created by `npm run seed`)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@store.com` | `Admin@123` |
| **Customer** | `customer@store.com` | `Customer@123` |

---

## Database Schema Overview
- **User:** `name`, `email` (unique), `passwordHash`, `role` (`customer` | `admin`), `addresses[]`
- **Category:** `name`, `slug` (unique), `description`
- **Product:** `name`, `slug` (unique), `description`, `price`, `images[]`, `categoryId` (ref Category), `stock`, `variants[]`, `status`, `ratingAvg`, `reviewCount`
- **Cart:** `userId` (ref User), `items[{ productId, variant, quantity }]`
- **Wishlist:** `userId` (ref User), `productIds[ref Product]`
- **Order:** `userId`, `addressSnapshot`, `itemsSnapshot[]`, `subtotal`, `shipping`, `tax`, `total`, `paymentMethod`, `paymentStatus`, `orderStatus`
- **Review:** `userId`, `productId`, `rating` (1-5), `comment` (unique per user+product)

---

## REST API Endpoints

### Auth & Profile (`/api/auth`)
- `POST /api/auth/register` — Register new customer
- `POST /api/auth/login` — Login and receive JWT
- `GET /api/auth/me` — Get logged-in user profile (Protected)
- `PUT /api/auth/profile` — Update name / password (Protected)
- `POST /api/auth/addresses` — Add saved delivery address (Protected)
- `DELETE /api/auth/addresses/:addressId` — Delete saved address (Protected)

### Categories & Products (`/api/categories`, `/api/products`)
- `GET /api/categories` — List all categories
- `POST /api/categories` — Create category (Admin)
- `DELETE /api/categories/:id` — Delete category (Admin)
- `GET /api/products` — List products (`?search=&category=&minPrice=&maxPrice=&sort=&page=&limit=`)
- `GET /api/products/:id` — Product detail + populated reviews
- `POST /api/products` — Create product (Admin)
- `PUT /api/products/:id` — Update product (Admin)
- `DELETE /api/products/:id` — Delete product (Admin)
- `POST /api/products/:id/reviews` — Submit/update review (Protected)

### Cart & Wishlist (`/api/cart`, `/api/wishlist`)
- `GET /api/cart` — Get current user's cart (Protected)
- `POST /api/cart/items` — Add item to cart (Protected)
- `PATCH /api/cart/items/:itemId` — Update item quantity (Protected)
- `DELETE /api/cart/items/:itemId` — Remove item from cart (Protected)
- `DELETE /api/cart` — Clear cart (Protected)
- `GET /api/wishlist` — Get wishlist (Protected)
- `POST /api/wishlist/toggle/:productId` — Add/remove product in wishlist (Protected)

### Orders & Admin (`/api/orders`, `/api/admin`)
- `POST /api/orders` — Validate stock, deduct inventory, process mock payment, create order (Protected)
- `GET /api/orders/my` — Get logged-in customer's orders (Protected)
- `GET /api/orders/:id` — Get order details (Owner or Admin)
- `PATCH /api/orders/:id/cancel` — Cancel a `Placed` order and restore stock (Owner or Admin)
- `GET /api/admin/stats` — Revenue, order count, customer count, low-stock items (Admin)
- `GET /api/admin/orders` — List all orders (Admin)
- `PATCH /api/admin/orders/:id/status` — Update order status (Admin)
