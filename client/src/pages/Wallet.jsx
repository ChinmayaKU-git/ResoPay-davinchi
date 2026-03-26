import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { categoryMap, formatCurrency, formatDate } from '../utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Plus, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const walletMerchants = [
  { emoji: '☕', name: 'Café Coffee Day', amount: 120, category: 'Food' },
  { emoji: '🍕', name: "Domino's", amount: 349, category: 'Food' },
  { emoji: '🚌', name: 'Bus Pass Recharge', amount: 200, category: 'Travel' },
  { emoji: '📚', name: 'Udemy Course', amount: 499, category: 'Education' },
  { emoji: '🎬', name: 'MovieMax Ticket', amount: 250, category: 'Entertainment' },
  { emoji: '🛒', name: 'BigBasket Grocery', amount: 680, category: 'Shopping' },
  { emoji: '🧃', name: 'Juice Bar', amount: 80, category: 'Daily Essentials' },
  { emoji: '🎮', name: 'Mobile Game Top-up', amount: 99, category: 'Entertainment' },
  { emoji: '🏋️', name: 'Gym Day Pass', amount: 150, category: 'Health' },
  { emoji: '🎧', name: 'Spotify Premium', amount: 119, category: 'Entertainment' },
];

export default function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topupAmount, setTopupAmount] = useState('');
  const [showTopup, setShowTopup] = useState(false);
  const [paying, setPaying] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [walletRes, txRes] = await Promise.all([
        api.getWallet(),
        api.getTransactions({ source: 'wallet' }),
      ]);
      setWallet(walletRes.wallet);
      setTransactions(txRes.transactions);
    } catch (err) {
      toast.error('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const handleTopup = async () => {
    const amount = parseFloat(topupAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    try {
      const res = await api.topupWallet(amount);
      setWallet(res.wallet);
      setTopupAmount('');
      setShowTopup(false);
      toast.success(`₹${amount} added to wallet`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePay = async (merchant) => {
    setPaying(merchant.name);
    try {
      const res = await api.payWallet({
        merchant_name: merchant.name,
        amount: merchant.amount,
        category: merchant.category,
      });
      setWallet(res.wallet);
      toast.success(`${res.message} (+${res.pointsEarned} points)`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPaying(null);
    }
  };

  // Category breakdown bar chart data
  const categoryBreakdown = transactions
    .filter(t => t.type === 'debit')
    .reduce((acc, tx) => {
      const existing = acc.find(a => a.category === tx.category);
      if (existing) existing.total += tx.amount;
      else acc.push({ category: tx.category, total: tx.amount });
      return acc;
    }, [])
    .sort((a, b) => b.total - a.total);

  if (loading) {
    return (
      <div>
        <div className="skeleton" style={{ height: 140, borderRadius: 20, marginBottom: 24 }} />
        <div className="merchant-grid">
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: 80, borderRadius: 14 }} />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">💳 Digital Wallet</h1>
        <p className="page-subtitle">Your everyday spending companion</p>
      </div>

      {/* Balance & Top-up */}
      <motion.div
        className="balance-card card-gradient"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: 4 }}>Current Balance</p>
          <p style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'Syne' }}>
            {formatCurrency(wallet?.balance || 0)}
          </p>
        </div>
        <button
          className="btn"
          style={{ background: 'rgba(255,255,255,0.2)', color: 'white', backdropFilter: 'blur(8px)', position: 'relative', zIndex: 1 }}
          onClick={() => setShowTopup(!showTopup)}
        >
          <Plus size={18} /> Top Up
        </button>
      </motion.div>

      {/* Top-up modal */}
      <AnimatePresence>
        {showTopup && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTopup(false)}
          >
            <motion.div
              className="modal-content"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 style={{ fontFamily: 'Syne', marginBottom: 16 }}>Add Money to Wallet</h3>
              <div className="form-group">
                <label className="form-label">Amount (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Enter amount"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                {[500, 1000, 2000, 5000].map(amt => (
                  <button key={amt} className="btn btn-sm btn-secondary" onClick={() => setTopupAmount(String(amt))}>
                    ₹{amt}
                  </button>
                ))}
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleTopup}>
                Add ₹{topupAmount || '0'} to Wallet
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Merchants */}
      <h3 className="section-title">🛍️ Pay / Spend from Wallet</h3>
      <div className="merchant-grid" style={{ marginBottom: 28 }}>
        {walletMerchants.map((m) => (
          <motion.div
            key={m.name}
            className="merchant-card"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="merchant-emoji">{m.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{m.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{m.category}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{formatCurrency(m.amount)}</div>
              <button
                className="btn btn-sm btn-primary"
                onClick={() => handlePay(m)}
                disabled={paying === m.name}
              >
                <CreditCard size={14} />
                {paying === m.name ? '...' : 'Pay'}
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Transaction History + Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20 }}>
        <div className="card">
          <h3 className="section-title">📋 Transaction History</h3>
          {transactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '2rem', marginBottom: 8 }}>📭</p>
              <p>No wallet transactions yet</p>
            </div>
          ) : (
            transactions.slice(0, 15).map((tx) => {
              const cat = categoryMap[tx.category] || categoryMap['Other'];
              return (
                <div key={tx.id} className="tx-item">
                  <div className="tx-icon" style={{ background: cat.bg }}>{cat.emoji}</div>
                  <div className="tx-details">
                    <div className="tx-merchant">{tx.merchant_name}</div>
                    <div className="tx-category">{tx.category} · {formatDate(tx.timestamp)}</div>
                  </div>
                  <div className={`tx-amount ${tx.type}`}>
                    {tx.type === 'debit' ? '-' : '+'}{formatCurrency(tx.amount)}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="card">
          <h3 className="section-title">📊 Category Breakdown</h3>
          {categoryBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryBreakdown} layout="vertical">
                <XAxis type="number" tickFormatter={(v) => `₹${v}`} style={{ fontSize: '0.7rem' }} />
                <YAxis type="category" dataKey="category" width={100} style={{ fontSize: '0.75rem' }} />
                <Tooltip
                  formatter={(v) => formatCurrency(v)}
                  contentStyle={{ background: 'var(--bg-dark)', border: 'none', borderRadius: 12, color: 'white', fontSize: '0.8rem' }}
                />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {categoryBreakdown.map((entry, i) => (
                    <Cell key={i} fill={categoryMap[entry.category]?.color || '#6B7280'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              No data yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
