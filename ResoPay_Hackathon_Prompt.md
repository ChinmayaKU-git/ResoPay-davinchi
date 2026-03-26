# ResoPay — Full-Stack Prototype Prompt
## For Google Jules / Replit Agent / Bolt / Any Agentic AI Builder

---

## 🧭 PROJECT OVERVIEW

Build a fully functional, visually stunning full-stack web application called **ResoPay** — a unified personal finance and payments app. This is a **hackathon prototype** (8-hour build), so use mock/simulated data for all financial accounts. There is **no real payment gateway** — all balances, transactions, and accounts are simulated in a database.

The app must be complete with:
- A polished **Login** and **Registration** flow
- A **Dashboard** (home screen after login)
- A **Digital Wallet** (preloaded with mock INR balance)
- A **Bank Account** (fake linked account with more features than the wallet)
- **Smart Spending Tracker** with auto-categorization
- A **ResoPoints Rewards** system
- **Savings Tips** based on spending behavior

---

## 🛠️ TECH STACK

### Frontend
- **Framework**: React (with Vite for fast dev setup)
- **Styling**: Tailwind CSS + custom CSS variables for theming
- **State Management**: Zustand or React Context API
- **Charts/Graphs**: Recharts (for spending breakdowns and category graphs)
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Fonts**: Use Google Fonts — choose something distinctive and modern (e.g., Syne + DM Sans, or Clash Display + Inter). AVOID generic fonts like Arial or plain system fonts.
- **Animations**: Framer Motion for page transitions and micro-interactions

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: SQLite (via better-sqlite3 or Prisma ORM with SQLite adapter) — lightweight and zero-config for hackathon use
- **Authentication**: JWT (JSON Web Tokens) with bcrypt for password hashing. Store tokens in HTTP-only cookies or localStorage.
- **API**: RESTful API with clear endpoint structure

### Dev Tools
- **Package Manager**: npm or pnpm
- **Environment Variables**: dotenv
- **CORS**: cors middleware on Express

---

## 🗄️ DATABASE SCHEMA

Create the following tables:

### `users`
```
id, name, email, password_hash, avatar_initial, created_at
```

### `wallets`
```
id, user_id, balance (REAL), created_at
```
Each user gets one wallet. Seed with ₹2,000.00 on registration.

### `bank_accounts`
```
id, user_id, account_number (TEXT), bank_name (TEXT), account_holder_name (TEXT), ifsc_code (TEXT), balance (REAL), created_at
```
Each user gets one fake linked bank account. Seed with ₹45,000.00 on registration.

### `transactions`
```
id, user_id, source (TEXT: 'wallet' | 'bank'), amount (REAL), type (TEXT: 'debit' | 'credit'), category (TEXT), merchant_name (TEXT), description (TEXT), timestamp (DATETIME)
```

### `reso_points`
```
id, user_id, points (INTEGER), created_at
```
Each user starts with 0 points. Earn 1 point per ₹10 spent.

### `rewards`
```
id, name (TEXT), description (TEXT), points_required (INTEGER), reward_type (TEXT: 'gift_card' | 'discount')
```
Seed with at least 4–5 reward items.

---

## 🔐 AUTHENTICATION PAGES

### `/register` — Registration Page
Fields: Full Name, Email, Password, Confirm Password
- On successful registration:
  - Create user in DB
  - Auto-create a wallet (₹2,000 balance) linked to user
  - Auto-create a bank account (₹45,000 balance) linked to user
  - Start their ResoPoints at 0
  - Redirect to `/login`
- Validation: email format, password min 6 chars, passwords must match
- Show password toggle (eye icon)
- Link to Login page at the bottom

### `/login` — Login Page
Fields: Email, Password
- On success: issue JWT, redirect to `/dashboard`
- Show error for wrong credentials
- Link to Register page
- **Preloaded demo account hint**: Show a small "Demo Login" button or helper text (see Fake Account section below) that auto-fills credentials

---

## 🏠 DASHBOARD — `/dashboard`

The main hub after login. Show:

1. **Greeting banner**: "Good morning, [Name] 👋"
2. **Balance Summary Cards** (side by side):
   - Wallet Balance: ₹X,XXX.XX
   - Bank Balance: ₹XX,XXX.XX
   - Total Money: Combined
3. **Quick Send / Pay buttons**: "Pay from Wallet", "Pay from Bank"
4. **ResoPoints Badge**: Current points with a progress bar to next reward
5. **Recent Transactions** (last 5, from both wallet + bank combined, with category icon + merchant name + amount + source tag)
6. **Spending This Month**: A donut/pie chart showing spending by category
7. **Savings Tip of the Day**: A rotating friendly tip card based on top spending category

---

## 💳 WALLET PAGE — `/wallet`

The Digital Wallet is for small everyday spending. Features:

1. **Current Wallet Balance** (large, prominent display in INR)
2. **Add Money to Wallet** (mock — just increase balance by entered amount, no real payment, label it "Top Up")
3. **Pay / Spend from Wallet**:
   - Show a list of at least **10 predefined merchant/item options** the user can "purchase" from wallet. Examples:
     - ☕ Coffee at Café Coffee Day — ₹120
     - 🍕 Pizza at Domino's — ₹349
     - 🚌 Bus Pass Recharge — ₹200
     - 📚 Udemy Course — ₹499
     - 🎬 MovieMax Ticket — ₹250
     - 🛒 Grocery at BigBasket — ₹680
     - 🧃 Juice Bar — ₹80
     - 🎮 Mobile Game Top-up — ₹99
     - 🏋️ Gym Day Pass — ₹150
     - 🎧 Spotify Premium — ₹119
   - Clicking "Pay" deducts from wallet balance, creates a transaction record, awards ResoPoints
   - Show insufficient balance error if not enough funds
4. **Transaction History** (wallet-only, with category, amount, timestamp, merchant)
5. **Category Breakdown** (small bar chart of wallet spending by category this month)

---

## 🏦 BANK ACCOUNT PAGE — `/bank`

The Bank Account has all wallet features PLUS extra banking features.

1. **Bank Account Details Card** (display only):
   - Account Holder Name
   - Bank Name (e.g., "ResoPay National Bank")
   - Account Number (masked: XXXX XXXX 1234)
   - IFSC Code
   - Current Balance (large display in INR)

2. **Pay / Spend from Bank**:
   - Same 10+ predefined merchants as wallet, but also include bigger-ticket items:
     - 🏠 Rent Payment — ₹8,500
     - 💡 Electricity Bill — ₹1,200
     - 📱 Mobile Postpaid Bill — ₹799
     - 🛫 Flight Booking — ₹4,500
     - 🏥 Doctor Consultation — ₹600
     - 🎓 College Fee Installment — ₹12,000
     - 🛍️ Amazon Order — ₹1,849
     - 🍔 Swiggy Order — ₹420
     - ⛽ Petrol — ₹1,000
     - 🧴 Pharmacy — ₹350
   - All wallet merchants available here too
   - Deducts from bank balance, creates transaction, awards ResoPoints

3. **Transfer to Wallet**: Allow moving money FROM bank TO wallet (enter amount, max = bank balance)

4. **Transaction History** (bank-only, filterable by category)

5. **Monthly Spending Chart** (line graph of daily spending this month from bank)

---

## 📊 ANALYTICS PAGE — `/analytics`

Show smart spending insights:

1. **Total Spent This Month** (wallet + bank combined)
2. **Category Breakdown** — horizontal bar chart of all categories with percentage share
3. **Top 3 Spending Categories** with icon + total + percentage
4. **Wallet vs Bank Split** — pie chart showing how much came from each source
5. **Daily Spending Trend** — line chart for current month
6. **Savings Tips Section**:
   - Auto-generated tips based on data. Examples:
     - If Food > 40% of spending: "You've spent ₹X on food this month — try cooking at home twice a week to save up to ₹500!"
     - If Entertainment > 20%: "Your entertainment spend is high — check if you can bundle subscriptions."
     - Generic fallback tip if no data yet

---

## 🏅 REWARDS PAGE — `/rewards`

1. **Current ResoPoints** (large animated counter)
2. **How Points Work**: "Earn 1 ResoPoint for every ₹10 you spend"
3. **Available Rewards** (card grid, at least 5 items):
   - 🎁 Amazon Gift Card ₹100 — 100 points
   - ☕ Café Coffee Day Voucher — 50 points
   - 🎬 Movie Ticket Discount 20% — 80 points
   - 📦 Swiggy ₹150 Off — 120 points
   - 🎧 Spotify 1-Month Free — 60 points
4. **Redeem Button** on each card (disabled if not enough points, shows "X more points needed")
5. **Redemption History** (mock list of past redemptions)

---

## 🎨 UI / UX DESIGN REQUIREMENTS

**Aesthetic Direction**: Modern Fintech — clean, trustworthy, but with personality. Think "friendly bank app meets startup."

- **Color Palette**: Use a deep navy/dark blue (#0F172A or similar) as the primary background for the sidebar/nav. Use a vibrant accent like electric indigo (#6366F1) or teal (#0EA5E9) for CTAs and highlights. White cards on a light gray page background (#F8FAFC) for content areas.
- **Typography**: Use **Syne** (display/headings) + **DM Sans** (body text) from Google Fonts. Or pick a similarly distinctive pairing — just avoid Inter/Roboto/Arial.
- **Layout**: Sidebar navigation on desktop (collapsible). Bottom tab bar on mobile. Fully responsive.
- **Cards**: Soft shadows, rounded corners (radius ~12–16px), subtle gradients on balance cards.
- **Animations**:
  - Page transitions using Framer Motion (fade + slide)
  - Balance numbers count up on load (CountUp animation)
  - Toast notifications for transactions (success/error)
  - Micro-interactions on buttons (scale on hover/click)
- **Icons**: Lucide React for all UI icons. Use category-specific emoji icons in transaction lists.
- **Charts**: Use Recharts. Make them look clean with custom tooltips and the app's color palette.
- **Empty States**: Show friendly illustrated empty states when there are no transactions yet.
- **Loading States**: Skeleton loaders for data-heavy sections.

**Category → Color + Icon Mapping** (use consistently throughout):
- 🍔 Food — Orange (#F97316)
- 🚌 Travel — Blue (#3B82F6)
- 🎬 Entertainment — Purple (#A855F7)
- 🛒 Shopping — Pink (#EC4899)
- 🏠 Housing — Green (#22C55E)
- 💡 Bills — Yellow (#EAB308)
- 📚 Education — Teal (#14B8A6)
- 🏥 Health — Red (#EF4444)
- ☕ Daily Essentials — Amber (#F59E0B)
- 💼 Other — Gray (#6B7280)

---

## 🧪 FAKE / DEMO ACCOUNT

**Auto-seed the database on first run** with the following demo account for testing and presentation:

```
Name:           Aarav Sharma
Email:          aarav@resopay.in
Password:       ResoPay@2025
Wallet Balance: ₹2,000.00
Bank Balance:   ₹45,000.00
Account Number: 9823 0041 7761
Bank Name:      ResoPay National Bank
IFSC Code:      RESO0001234
Account Holder: Aarav Sharma
ResoPoints:     120 (pre-seeded so rewards page isn't empty)
```

Also seed **10–15 past transactions** across both wallet and bank for this user so the dashboard, analytics, and charts are populated on first login and look realistic for a demo/presentation.

---

## 📁 PROJECT STRUCTURE

```
resopay/
├── client/                   # React frontend (Vite)
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route-level page components
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Wallet.jsx
│   │   │   ├── Bank.jsx
│   │   │   ├── Analytics.jsx
│   │   │   └── Rewards.jsx
│   │   ├── context/          # Auth context / Zustand store
│   │   ├── hooks/            # Custom hooks (useAuth, useTransactions)
│   │   ├── utils/            # Helpers (formatCurrency, categoryMap)
│   │   └── App.jsx
│   └── index.html
├── server/                   # Express backend
│   ├── routes/
│   │   ├── auth.js           # /api/auth/register, /api/auth/login
│   │   ├── wallet.js         # /api/wallet/...
│   │   ├── bank.js           # /api/bank/...
│   │   ├── transactions.js   # /api/transactions/...
│   │   └── rewards.js        # /api/rewards/...
│   ├── middleware/
│   │   └── auth.js           # JWT verification middleware
│   ├── db/
│   │   ├── schema.sql        # DB schema
│   │   └── seed.js           # Seed demo account + transactions
│   ├── database.js           # SQLite connection
│   └── index.js              # Express app entry
├── README.md
└── package.json (root, with scripts to run both)
```

---

## 🔌 API ENDPOINTS

### Auth
- `POST /api/auth/register` — create account, auto-create wallet + bank account
- `POST /api/auth/login` — login, return JWT
- `GET /api/auth/me` — get current user (protected)

### Wallet
- `GET /api/wallet` — get wallet balance
- `POST /api/wallet/topup` — add money to wallet (body: { amount })
- `POST /api/wallet/pay` — pay from wallet (body: { merchant_name, amount, category })

### Bank
- `GET /api/bank` — get bank account details + balance
- `POST /api/bank/pay` — pay from bank (body: { merchant_name, amount, category })
- `POST /api/bank/transfer-to-wallet` — move money bank → wallet (body: { amount })

### Transactions
- `GET /api/transactions` — all transactions for user (query: ?source=wallet|bank&limit=N)
- `GET /api/transactions/summary` — monthly totals by category

### Rewards
- `GET /api/rewards` — list all rewards + user's current points
- `POST /api/rewards/redeem` — redeem a reward (body: { reward_id })

---

## 📋 README REQUIREMENTS

At the end of the project, generate a `README.md` that includes:

1. **Project Name & Description**
2. **Tech Stack**
3. **Setup Instructions** (npm install, run backend, run frontend)
4. **Environment Variables** needed
5. **Demo Account for Testing**:
   ```
   Email:    aarav@resopay.in
   Password: ResoPay@2025
   ```
6. **Feature List**
7. **API Documentation** (brief)
8. **Screenshots placeholder** section

---

## ✅ FINAL CHECKLIST FOR THE AGENT

Before considering the build complete, verify:
- [ ] Login and Register pages are fully functional and linked to each other
- [ ] JWT auth protects all dashboard routes (redirect to /login if not authenticated)
- [ ] Wallet page shows balance, spend items, top-up, transaction history
- [ ] Bank page shows account details, spend items, transfer to wallet, transaction history
- [ ] Dashboard shows combined balance, recent transactions, donut chart
- [ ] Analytics page has category breakdown, trend chart, savings tips
- [ ] Rewards page shows points, redeemable rewards, redemption works
- [ ] ResoPoints are awarded on every spend (1 point per ₹10)
- [ ] Demo account is seeded with transactions so app looks populated on first load
- [ ] App is fully responsive (mobile + desktop)
- [ ] All pages use consistent design system (colors, fonts, components)
- [ ] README includes demo account credentials
