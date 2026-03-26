const express = require('express');
const { getDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/transactions
router.get('/', authMiddleware, (req, res) => {
  try {
    const { source, limit } = req.query;
    const db = getDb();
    
    let query = 'SELECT * FROM transactions WHERE user_id = ?';
    const params = [req.userId];

    if (source && (source === 'wallet' || source === 'bank')) {
      query += ' AND source = ?';
      params.push(source);
    }

    query += ' ORDER BY timestamp DESC';

    if (limit) {
      query += ' LIMIT ?';
      params.push(parseInt(limit));
    }

    const transactions = db.prepare(query).all(...params);
    res.json({ transactions });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/transactions/summary
router.get('/summary', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    
    // Monthly totals by category
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    
    const categorySummary = db.prepare(`
      SELECT category, SUM(amount) as total, COUNT(*) as count
      FROM transactions
      WHERE user_id = ? AND type = 'debit' AND timestamp >= ?
      GROUP BY category
      ORDER BY total DESC
    `).all(req.userId, firstDay);

    // Daily spending for current month
    const dailySpending = db.prepare(`
      SELECT DATE(timestamp) as date, SUM(amount) as total, source
      FROM transactions
      WHERE user_id = ? AND type = 'debit' AND timestamp >= ?
      GROUP BY DATE(timestamp), source
      ORDER BY date ASC
    `).all(req.userId, firstDay);

    // Total spent this month
    const totalSpent = db.prepare(`
      SELECT SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND type = 'debit' AND timestamp >= ?
    `).get(req.userId, firstDay);

    // Wallet vs bank split
    const sourceSplit = db.prepare(`
      SELECT source, SUM(amount) as total
      FROM transactions
      WHERE user_id = ? AND type = 'debit' AND timestamp >= ?
      GROUP BY source
    `).all(req.userId, firstDay);

    res.json({
      categorySummary,
      dailySpending,
      totalSpent: totalSpent?.total || 0,
      sourceSplit,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
