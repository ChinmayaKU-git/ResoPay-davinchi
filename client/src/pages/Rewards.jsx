import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import { motion } from 'framer-motion';
import { Gift, Star, Check, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

const rewardEmojis = {
  'Amazon Gift Card ₹100': '🎁',
  'Café Coffee Day Voucher': '☕',
  'Movie Ticket 20% Off': '🎬',
  'Swiggy ₹150 Off': '📦',
  'Spotify 1-Month Free': '🎧',
};

export default function Rewards() {
  const [rewards, setRewards] = useState([]);
  const [points, setPoints] = useState(0);
  const [redemptions, setRedemptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const data = await api.getRewards();
      setRewards(data.rewards);
      setPoints(data.points);
      setRedemptions(data.redemptions);
    } catch (err) {
      toast.error('Failed to load rewards');
    } finally {
      setLoading(false);
    }
  };

  const handleRedeem = async (rewardId) => {
    setRedeeming(rewardId);
    try {
      const data = await api.redeemReward(rewardId);
      toast.success(data.message);
      setPoints(data.points);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRedeeming(null);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="skeleton" style={{ height: 120, borderRadius: 16, marginBottom: 24 }} />
        <div className="reward-grid">
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 200, borderRadius: 16 }} />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🏅 ResoPoints Rewards</h1>
        <p className="page-subtitle">Earn points with every purchase, redeem for rewards</p>
      </div>

      {/* Points display */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          textAlign: 'center',
          padding: 40,
          marginBottom: 28,
          background: 'linear-gradient(135deg, var(--bg-dark) 0%, #1E293B 100%)',
          color: 'white',
          border: 'none'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
          <Star size={24} fill="#EAB308" color="#EAB308" />
          <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>Your ResoPoints</span>
        </div>
        <motion.p
          style={{ fontSize: '4rem', fontWeight: 800, fontFamily: 'Syne' }}
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          {points}
        </motion.p>
        <p style={{ fontSize: '0.85rem', opacity: 0.7, marginTop: 8 }}>
          Earn 1 ResoPoint for every ₹10 you spend
        </p>
      </motion.div>

      {/* Available rewards */}
      <h3 className="section-title"><Gift size={18} /> Available Rewards</h3>
      <div className="reward-grid" style={{ marginBottom: 28 }}>
        {rewards.map((reward, i) => {
          const canRedeem = points >= reward.points_required;
          const pointsNeeded = reward.points_required - points;
          const emoji = rewardEmojis[reward.name] || '🎁';

          return (
            <motion.div
              key={reward.id}
              className="reward-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.03 }}
            >
              <div className="reward-card-header">
                {emoji}
              </div>
              <div className="reward-card-body">
                <h4 style={{ fontFamily: 'Syne', fontSize: '1rem', marginBottom: 6 }}>{reward.name}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.4 }}>
                  {reward.description}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Star size={14} fill="#EAB308" color="#EAB308" />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{reward.points_required} pts</span>
                  </div>
                  <button
                    className={`btn btn-sm ${canRedeem ? 'btn-primary' : 'btn-secondary'}`}
                    disabled={!canRedeem || redeeming === reward.id}
                    onClick={() => handleRedeem(reward.id)}
                  >
                    {redeeming === reward.id ? '...' : canRedeem ? (
                      <><Check size={14} /> Redeem</>
                    ) : (
                      <><Lock size={14} /> {pointsNeeded} more</>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Redemption History */}
      <div className="card">
        <h3 className="section-title">📋 Redemption History</h3>
        {redemptions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '2rem', marginBottom: 8 }}>🎁</p>
            <p>No redemptions yet. Start earning and redeeming!</p>
          </div>
        ) : (
          redemptions.map((r, i) => (
            <div key={i} className="tx-item">
              <div className="tx-icon" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
                {rewardEmojis[r.name] || '🎁'}
              </div>
              <div className="tx-details">
                <div className="tx-merchant">{r.name}</div>
                <div className="tx-category">Redeemed on {formatDate(r.redeemed_at)}</div>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                -{r.points_required} pts
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
