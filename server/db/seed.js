const bcrypt = require('bcryptjs');
const { getDb } = require('../database');

function seedDatabase() {
  const db = getDb();

  // Check if demo user exists
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('aarav@resopay.in');
  if (existing) {
    console.log('📦 Demo data already exists, skipping seed');
    return;
  }

  console.log('🌱 Seeding demo data...');

  // Create demo user
  const passwordHash = bcrypt.hashSync('ResoPay@2025', 10);
  const userResult = db.prepare(
    'INSERT INTO users (name, email, password_hash, avatar_initial) VALUES (?, ?, ?, ?)'
  ).run('Aarav Sharma', 'aarav@resopay.in', passwordHash, 'AS');
  const userId = userResult.lastInsertRowid;

  // Create wallet with ₹2,000
  db.prepare('INSERT INTO wallets (user_id, balance) VALUES (?, ?)').run(userId, 2000.00);

  // Create bank account with ₹45,000
  db.prepare(
    'INSERT INTO bank_accounts (user_id, account_number, bank_name, account_holder_name, ifsc_code, balance) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(userId, '9823 0041 7761', 'ResoPay National Bank', 'Aarav Sharma', 'RESO0001234', 45000.00);

  // Create ResoPoints (120 pre-seeded)
  db.prepare('INSERT INTO reso_points (user_id, points) VALUES (?, ?)').run(userId, 120);

  // Seed rewards
  const rewards = [
    ['Amazon Gift Card ₹100', 'Get a ₹100 Amazon gift card', 100, 'gift_card'],
    ['Café Coffee Day Voucher', 'Free coffee at any CCD outlet', 50, 'gift_card'],
    ['Movie Ticket 20% Off', '20% discount on your next movie ticket', 80, 'discount'],
    ['Swiggy ₹150 Off', '₹150 off on your next Swiggy order above ₹300', 120, 'discount'],
    ['Spotify 1-Month Free', 'One month of Spotify Premium free', 60, 'gift_card'],
  ];

  const insertReward = db.prepare(
    'INSERT INTO rewards (name, description, points_required, reward_type) VALUES (?, ?, ?, ?)'
  );
  for (const r of rewards) {
    insertReward.run(...r);
  }

  // Seed 15 past transactions
  const transactions = [
    // Wallet transactions
    { source: 'wallet', amount: 120, type: 'debit', category: 'Food', merchant_name: 'Café Coffee Day', description: 'Coffee', daysAgo: 1 },
    { source: 'wallet', amount: 349, type: 'debit', category: 'Food', merchant_name: "Domino's", description: 'Pizza order', daysAgo: 2 },
    { source: 'wallet', amount: 200, type: 'debit', category: 'Travel', merchant_name: 'Bus Pass', description: 'Bus pass recharge', daysAgo: 3 },
    { source: 'wallet', amount: 80, type: 'debit', category: 'Daily Essentials', merchant_name: 'Juice Bar', description: 'Fresh juice', daysAgo: 5 },
    { source: 'wallet', amount: 119, type: 'debit', category: 'Entertainment', merchant_name: 'Spotify', description: 'Spotify Premium', daysAgo: 7 },
    { source: 'wallet', amount: 99, type: 'debit', category: 'Entertainment', merchant_name: 'Mobile Game', description: 'Game top-up', daysAgo: 10 },
    { source: 'wallet', amount: 250, type: 'debit', category: 'Entertainment', merchant_name: 'MovieMax', description: 'Movie ticket', daysAgo: 12 },
    // Bank transactions
    { source: 'bank', amount: 8500, type: 'debit', category: 'Housing', merchant_name: 'Rent', description: 'Monthly rent payment', daysAgo: 1 },
    { source: 'bank', amount: 1200, type: 'debit', category: 'Bills', merchant_name: 'Electricity', description: 'Electricity bill', daysAgo: 4 },
    { source: 'bank', amount: 799, type: 'debit', category: 'Bills', merchant_name: 'Jio Postpaid', description: 'Mobile postpaid bill', daysAgo: 6 },
    { source: 'bank', amount: 1849, type: 'debit', category: 'Shopping', merchant_name: 'Amazon', description: 'Amazon order', daysAgo: 8 },
    { source: 'bank', amount: 420, type: 'debit', category: 'Food', merchant_name: 'Swiggy', description: 'Swiggy order', daysAgo: 9 },
    { source: 'bank', amount: 1000, type: 'debit', category: 'Travel', merchant_name: 'Petrol', description: 'Petrol fill-up', daysAgo: 11 },
    { source: 'bank', amount: 600, type: 'debit', category: 'Health', merchant_name: 'Doctor', description: 'Doctor consultation', daysAgo: 14 },
    { source: 'bank', amount: 680, type: 'debit', category: 'Shopping', merchant_name: 'BigBasket', description: 'Grocery shopping', daysAgo: 15 },
  ];

  const insertTx = db.prepare(
    'INSERT INTO transactions (user_id, source, amount, type, category, merchant_name, description, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );

  for (const tx of transactions) {
    const date = new Date();
    date.setDate(date.getDate() - tx.daysAgo);
    insertTx.run(userId, tx.source, tx.amount, tx.type, tx.category, tx.merchant_name, tx.description, date.toISOString());
  }

  console.log('✅ Demo data seeded successfully');
}

module.exports = { seedDatabase };
