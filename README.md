# VoltKart v2.0 — Full-Stack MERN E-Commerce Platform

## Quick Local Setup
1. Start MongoDB (`mongodb://127.0.0.1:27017`) or set `MONGO_URI` in `server/.env`.
2. Backend:
   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run seed
   npm run dev
   ```
3. Frontend (in a second terminal):
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173`.

## Demo Credentials
- Customer (VoltPlus): `sagar@voltkart.in` / `User@123`
- Admin Console: `admin@voltkart.in` / `Admin@123`
