const express = require('express');
const { getDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/bank
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const bank = db.prepare('SELECT * FROM bank_accounts WHERE user_id = ?').get(req.userId);
    if (!bank) {
      return res.status(404).json({ error: 'Bank account not found' });
    }
    res.json({ bank });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/bank/pay
router.post('/pay', authMiddleware, (req, res) => {
  try {
    const { merchant_name, amount, category } = req.body;
    if (!merchant_name || !amount || amount <= 0) {
      return res.status(400).json({ error: 'Merchant and amount are required' });
    }

    const db = getDb();
    const bank = db.prepare('SELECT * FROM bank_accounts WHERE user_id = ?').get(req.userId);

    if (bank.balance < amount) {
      return res.status(400).json({ error: 'Insufficient bank balance' });
    }

    // Deduct from bank
    db.prepare('UPDATE bank_accounts SET balance = balance - ? WHERE user_id = ?').run(amount, req.userId);

    // Create transaction
    db.prepare(
      'INSERT INTO transactions (user_id, source, amount, type, category, merchant_name, description) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(req.userId, 'bank', amount, 'debit', category || 'Other', merchant_name, `Payment to ${merchant_name}`);

    // Award ResoPoints (1 per ₹10)
    const pointsEarned = Math.floor(amount / 10);
    if (pointsEarned > 0) {
      db.prepare('UPDATE reso_points SET points = points + ? WHERE user_id = ?').run(pointsEarned, req.userId);
    }

    const updatedBank = db.prepare('SELECT * FROM bank_accounts WHERE user_id = ?').get(req.userId);
    res.json({
      message: `Paid ₹${amount} to ${merchant_name}`,
      bank: updatedBank,
      pointsEarned
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/bank/transfer-to-wallet
router.post('/transfer-to-wallet', authMiddleware, (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const db = getDb();
    const bank = db.prepare('SELECT * FROM bank_accounts WHERE user_id = ?').get(req.userId);

    if (bank.balance < amount) {
      return res.status(400).json({ error: 'Insufficient bank balance' });
    }

    // Transfer: deduct from bank, add to wallet
    db.prepare('UPDATE bank_accounts SET balance = balance - ? WHERE user_id = ?').run(amount, req.userId);
    db.prepare('UPDATE wallets SET balance = balance + ? WHERE user_id = ?').run(amount, req.userId);

    const updatedBank = db.prepare('SELECT * FROM bank_accounts WHERE user_id = ?').get(req.userId);
    const updatedWallet = db.prepare('SELECT * FROM wallets WHERE user_id = ?').get(req.userId);

    res.json({
      message: `₹${amount} transferred to wallet`,
      bank: updatedBank,
      wallet: updatedWallet
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
