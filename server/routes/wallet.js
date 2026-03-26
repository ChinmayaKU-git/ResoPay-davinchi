const express = require('express');
const { getDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/wallet
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.userId);
    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    res.json({ wallet });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/wallet/topup
router.post('/topup', authMiddleware, (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const db = getDb();
    db.prepare('UPDATE wallets SET balance = balance + ? WHERE user_id = ?').run(amount, req.userId);
    
    // Create credit transaction
    db.prepare(
      'INSERT INTO transactions (user_id, source, amount, type, category, merchant_name, description) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(req.userId, 'wallet', amount, 'credit', 'Other', 'Wallet Top-up', 'Added money to wallet');

    const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.userId);
    res.json({ message: 'Wallet topped up successfully', wallet });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/wallet/pay
router.post('/pay', authMiddleware, (req, res) => {
  try {
    const { merchant_name, amount, category } = req.body;
    if (!merchant_name || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Merchant and amount are required' });
    }

    const db = getDb();
    const wallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.userId);
    
    if (wallet.balance < amount) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }

    // Deduct from wallet
    db.prepare('UPDATE wallets SET balance = balance - ? WHERE user_id = ?').run(amount, req.userId);

    // Create transaction
    db.prepare(
      'INSERT INTO transactions (user_id, source, amount, type, category, merchant_name, description) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(req.userId, 'wallet', amount, 'debit', category || 'Other', merchant_name, `Payment to ${merchant_name}`);

    // Award ResoPoints (1 per ₹10)
    const pointsEarned = Math.floor(amount / 10);
    if (pointsEarned > 0) {
      db.prepare('UPDATE reso_points SET points = points + ? WHERE user_id = ?').run(pointsEarned, req.userId);
    }

    const updatedWallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.userId);
    res.json({ 
      message: `Paid ₹${amount} to ${merchant_name}`,
      wallet: updatedWallet,
      pointsEarned
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
