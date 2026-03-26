import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { api } from '../utils/api';
import { categoryMap, formatCurrency, formatDate, getGreeting, CHART_COLORS } from '../utils/helpers';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Wallet, Building2, TrendingUp, Star, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const savingsTips = [
  { condition: 'Food', tip: (amount) => `You've spent ${formatCurrency(amount)} on food this month — try cooking at home twice a week to save up to ₹500!` },
  { condition: 'Entertainment', tip: (amount) => `Your entertainment spend is ${formatCurrency(amount)} — check if you can bundle subscriptions to save more.` },
  { condition: 'Shopping', tip: (amount) => `You spent ${formatCurrency(amount)} on shopping — consider waiting 24 hours before impulse purchases.` },
  { condition: 'default', tip: () => `Track your spending weekly to stay on top of your budget and grow your savings! 🌱` },
];

function CountUp({ end, duration = 1000 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);
  return <span>{formatCurrency(count)}</span>;
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState(null);
  const [bank, setBank] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [walletRes, bankRes, txRes, summaryRes, rewardsRes] = await Promise.all([
        api.getWallet(),
        api.getBank(),
        api.getTransactions({ limit: 5 }),
        api.getTransactionSummary(),
        api.getRewards(),
      ]);
      setWallet(walletRes.wallet);
      setBank(bankRes.bank);
      setTransactions(txRes.transactions);
      setSummary(summaryRes);
      setPoints(rewardsRes.points);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getTip = () => {
    if (!summary?.categorySummary?.length) return savingsTips.find(t => t.condition === 'default').tip();
    const top = summary.categorySummary[0];
    const hint = savingsTips.find(t => t.condition === top.category);
    return hint ? hint.tip(top.total) : savingsTips.find(t => t.condition === 'default').tip();
  };

  const chartData = summary?.categorySummary?.map(c => ({
    name: c.category,
    value: c.total,
    color: categoryMap[c.category]?.color || '#6B7280',
  })) || [];

  // Find next reward threshold
  const nextRewardAt = [50, 60, 80, 100, 120].find(p => p > points) || 150;
  const pointsProgress = Math.min((points / nextRewardAt) * 100, 100);

  if (loading) {
    return (
      <div>
        <div className="skeleton" style={{ width: '60%', height: 32, marginBottom: 12 }} />
        <div className="balance-grid" style={{ marginBottom: 24 }}>
          {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 140, borderRadius: 20 }} />)}
        </div>
        <div className="skeleton" style={{ height: 300, borderRadius: 16 }} />
      </div>
    );
  }

  const totalBalance = (wallet?.balance || 0) + (bank?.balance || 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="page-subtitle">Here's your financial overview</p>
      </div>

      {/* Balance Cards */}
      <div className="balance-grid" style={{ marginBottom: 28 }}>
        <motion.div
          className="balance-card card-gradient"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/wallet')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, position: 'relative', zIndex: 1 }}>
            <Wallet size={20} />
            <span style={{ fontSize: '0.85rem', opacity: 0.9 }}>Wallet Balance</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Syne', position: 'relative', zIndex: 1 }}>
            <CountUp end={wallet?.balance || 0} />
          </div>
        </motion.div>

        <motion.div
          className="balance-card card-dark"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/bank')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, position: 'relative', zIndex: 1 }}>
            <Building2 size={20} />
            <span style={{ fontSize: '0.85rem', opacity: 0.9 }}>Bank Balance</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Syne', position: 'relative', zIndex: 1 }}>
            <CountUp end={bank?.balance || 0} />
          </div>
        </motion.div>

        <motion.div
          className="balance-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{ background: 'linear-gradient(135deg, #22C55E, #16A34A)', color: 'white' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, position: 'relative', zIndex: 1 }}>
            <TrendingUp size={20} />
            <span style={{ fontSize: '0.85rem', opacity: 0.9 }}>Total Money</span>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Syne', position: 'relative', zIndex: 1 }}>
            <CountUp end={totalBalance} />
          </div>
        </motion.div>
      </div>

      {/* Quick Pay + ResoPoints */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <h3 className="section-title">⚡ Quick Pay</h3>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-primary" onClick={() => navigate('/wallet')} style={{ flex: 1 }}>
              <Wallet size={16} /> Pay from Wallet
            </button>
            <button className="btn btn-accent" onClick={() => navigate('/bank')} style={{ flex: 1 }}>
              <Building2 size={16} /> Pay from Bank
            </button>
          </div>
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 className="section-title" style={{ margin: 0 }}>🏅 ResoPoints</h3>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'Syne', color: 'var(--primary)' }}>{points}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${pointsProgress}%` }} />
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
            {nextRewardAt - points} more points to next reward
          </p>
        </motion.div>
      </div>

      {/* Transactions + Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20, marginBottom: 28 }}>
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 className="section-title" style={{ margin: 0 }}>Recent Transactions</h3>
            <button className="btn btn-sm btn-secondary" onClick={() => navigate('/analytics')}>
              View All <ArrowRight size={14} />
            </button>
          </div>
          {transactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '2rem', marginBottom: 8 }}>📭</p>
              <p>No transactions yet. Start spending!</p>
            </div>
          ) : (
            transactions.map((tx) => {
              const cat = categoryMap[tx.category] || categoryMap['Other'];
              return (
                <div key={tx.id} className="tx-item">
                  <div className="tx-icon" style={{ background: cat.bg }}>
                    {cat.emoji}
                  </div>
                  <div className="tx-details">
                    <div className="tx-merchant">{tx.merchant_name}</div>
                    <div className="tx-category">
                      {tx.category} · {formatDate(tx.timestamp)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className={`tx-amount ${tx.type}`}>
                      {tx.type === 'debit' ? '-' : '+'}{formatCurrency(tx.amount)}
                    </div>
                    <span className={`tx-source ${tx.source}`}>{tx.source}</span>
                  </div>
                </div>
              );
            })
          )}
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h3 className="section-title">📊 Spending This Month</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{
                    background: 'var(--bg-dark)',
                    border: 'none',
                    borderRadius: 12,
                    color: 'white',
                    fontSize: '0.8rem',
                    fontFamily: 'DM Sans'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              No spending data yet
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {chartData.slice(0, 5).map((c, i) => (
              <span key={i} style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: c.color, display: 'inline-block' }} />
                {c.name}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Savings Tip */}
      <motion.div className="tip-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
        <div className="tip-icon">💡</div>
        <div>
          <h4 style={{ fontFamily: 'Syne', marginBottom: 4, color: '#92400E' }}>Savings Tip of the Day</h4>
          <p style={{ fontSize: '0.85rem', color: '#78350F', lineHeight: 1.5 }}>{getTip()}</p>
        </div>
      </motion.div>
    </div>
  );
}
