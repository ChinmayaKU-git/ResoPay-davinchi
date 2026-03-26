# ResoPay — Unified Payments & Finance App

A fully functional full-stack fintech web application built as a hackathon prototype. ResoPay combines digital wallet management, bank account features, spending analytics, and a rewards system in a polished, modern UI.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 + Vite, Tailwind CSS, Recharts, Framer Motion, Zustand, Lucide React |
| **Backend** | Node.js, Express.js, better-sqlite3 |
| **Auth** | JWT (jsonwebtoken) + bcryptjs |
| **Fonts** | Syne (headings) + DM Sans (body) via Google Fonts |

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- npm

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Variables

Create a `.env` file in `/server/` (optional):
```
PORT=5000
JWT_SECRET=your-secret-key
```

### 3. Run the Application

**Terminal 1 — Backend:**
```bash
cd server
node index.js
```
Server starts at `http://localhost:5000`. Database auto-creates and seeds on first run.

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```
Frontend starts at `http://localhost:5173`.

## 🔑 Demo Account

```
Email:    aarav@resopay.in
Password: ResoPay@2025
```

The demo account comes pre-loaded with:
- ₹2,000 wallet balance
- ₹45,000 bank balance
- 120 ResoPoints
- 15 past transactions across categories

## ✨ Features

- **Login & Registration** — JWT auth with demo account auto-fill
- **Dashboard** — Balance cards, quick pay, ResoPoints progress, recent transactions, donut chart
- **Digital Wallet** — Top-up, pay from 10 merchants, transaction history, category bar chart
- **Bank Account** — Account details (masked), pay from 20 merchants, transfer to wallet, daily spending line chart
- **Analytics** — Category breakdown, wallet vs bank split, daily trend chart, AI savings tips
- **Rewards** — Earn 1 point per ₹10 spent, redeem for gift cards & discounts

## 🔌 API Documentation

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/wallet` | Get wallet balance |
| POST | `/api/wallet/topup` | Add money to wallet |
| POST | `/api/wallet/pay` | Pay from wallet |
| GET | `/api/bank` | Get bank account details |
| POST | `/api/bank/pay` | Pay from bank |
| POST | `/api/bank/transfer-to-wallet` | Move money to wallet |
| GET | `/api/transactions` | List transactions |
| GET | `/api/transactions/summary` | Monthly category summary |
| GET | `/api/rewards` | List rewards + points |
| POST | `/api/rewards/redeem` | Redeem a reward |

## 📸 Screenshots

See the application in action by running it locally with the demo account.
