const express = require('express');
const { getDb } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/rewards
router.get('/', authMiddleware, (req, res) => {
  try {
    const db = getDb();
    const rewards = db.prepare('SELECT * FROM rewards').all();
    const userPoints = db.prepare('SELECT points FROM reso_points WHERE user_id = ?').get(req.userId);
    const redemptions = db.prepare(`
      SELECT r.*, rd.redeemed_at
      FROM redemptions rd
      JOIN rewards r ON rd.reward_id = r.id
      WHERE rd.user_id = ?
      ORDER BY rd.redeemed_at DESC
    `).all(req.userId);

    res.json({
      rewards,
      points: userPoints?.points || 0,
      redemptions
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/rewards/redeem
router.post('/redeem', authMiddleware, (req, res) => {
  try {
    const { reward_id } = req.body;
    if (!reward_id) {
      return res.status(400).json({ error: 'Reward ID is required' });
    }

    const db = getDb();
    const reward = db.prepare('SELECT * FROM rewards WHERE id = ?').get(reward_id);
    if (!reward) {
      return res.status(404).json({ error: 'Reward not found' });
    }

    const userPoints = db.prepare('SELECT points FROM reso_points WHERE user_id = ?').get(req.userId);
    if (userPoints.points < reward.points_required) {
      return res.status(400).json({ 
        error: `Not enough points. Need ${reward.points_required - userPoints.points} more points.`
      });
    }

    // Deduct points
    db.prepare('UPDATE reso_points SET points = points - ? WHERE user_id = ?').run(reward.points_required, req.userId);
    
    // Record redemption
    db.prepare('INSERT INTO redemptions (user_id, reward_id) VALUES (?, ?)').run(req.userId, reward_id);

    const updatedPoints = db.prepare('SELECT points FROM reso_points WHERE user_id = ?').get(req.userId);
    
    res.json({
      message: `Redeemed: ${reward.name}`,
      points: updatedPoints.points
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
