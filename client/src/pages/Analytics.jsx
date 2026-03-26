import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { categoryMap, formatCurrency, CHART_COLORS } from '../utils/helpers';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, LineChart, Line,
} from 'recharts';
import toast from 'react-hot-toast';

const savingsTips = [
  { category: 'Food', threshold: 0.3, tip: (amt) => `You've spent ${formatCurrency(amt)} on food this month — try cooking at home twice a week to save up to ₹500!` },
  { category: 'Entertainment', threshold: 0.2, tip: (amt) => `Your entertainment spend is ${formatCurrency(amt)} — check if you can bundle subscriptions.` },
  { category: 'Shopping', threshold: 0.25, tip: (amt) => `You spent ${formatCurrency(amt)} on shopping — consider a 24-hour rule before impulse buys.` },
  { category: 'Travel', threshold: 0.2, tip: (amt) => `Travel expenses at ${formatCurrency(amt)} — try carpooling or public transit to save more.` },
  { category: 'Bills', threshold: 0.3, tip: (amt) => `Bills total ${formatCurrency(amt)} — review if any subscriptions can be downgraded.` },
];

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTransactionSummary()
      .then(setSummary)
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <div className="skeleton" style={{ height: 100, borderRadius: 16, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 300, borderRadius: 16 }} />
      </div>
    );
  }

  const totalSpent = summary?.totalSpent || 0;
  const categories = (summary?.categorySummary || []).map(c => ({
    ...c,
    percentage: totalSpent > 0 ? ((c.total / totalSpent) * 100).toFixed(1) : 0,
    color: categoryMap[c.category]?.color || '#6B7280',
    emoji: categoryMap[c.category]?.emoji || '💼',
  }));

  const top3 = categories.slice(0, 3);

  const sourceSplit = (summary?.sourceSplit || []).map(s => ({
    name: s.source === 'wallet' ? 'Wallet' : 'Bank',
    value: s.total,
    color: s.source === 'wallet' ? '#6366F1' : '#0EA5E9',
  }));

  const dailyData = (summary?.dailySpending || [])
    .reduce((acc, d) => {
      const existing = acc.find(a => a.date === d.date);
      if (existing) existing.amount += d.total;
      else acc.push({ date: d.date, amount: d.total });
      return acc;
    }, [])
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(d => ({ ...d, label: new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }));

  // Generate tips
  const generatedTips = savingsTips
    .filter(tip => {
      const cat = categories.find(c => c.category === tip.category);
      return cat && (cat.total / totalSpent) >= tip.threshold;
    })
    .map(tip => {
      const cat = categories.find(c => c.category === tip.category);
      return tip.tip(cat.total);
    });

  if (generatedTips.length === 0) {
    generatedTips.push('Track your spending weekly to stay on top of your budget and grow your savings! 🌱');
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📊 Analytics</h1>
        <p className="page-subtitle">Smart insights into your spending</p>
      </div>

      {/* Total spent */}
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 28, textAlign: 'center', padding: 32 }}
      >
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Total Spent This Month</p>
        <p style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'Syne', color: 'var(--primary)' }}>
          {formatCurrency(totalSpent)}
        </p>
      </motion.div>

      {/* Top 3 + Category Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: 20, marginBottom: 28 }}>
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3 className="section-title">🏆 Top 3 Categories</h3>
          {top3.map((c, i) => (
            <div key={c.category} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: categoryMap[c.category]?.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                {c.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{c.category}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.percentage}% of total</div>
              </div>
              <div style={{ fontWeight: 700 }}>{formatCurrency(c.total)}</div>
            </div>
          ))}
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h3 className="section-title">📊 Category Breakdown</h3>
          {categories.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categories} layout="vertical">
                <XAxis type="number" tickFormatter={(v) => `₹${v}`} style={{ fontSize: '0.7rem' }} />
                <YAxis type="category" dataKey="category" width={110} style={{ fontSize: '0.75rem' }} />
                <Tooltip
                  formatter={(v) => formatCurrency(v)}
                  contentStyle={{ background: 'var(--bg-dark)', border: 'none', borderRadius: 12, color: 'white', fontSize: '0.8rem' }}
                />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {categories.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No spending data yet</div>
          )}
        </motion.div>
      </div>

      {/* Wallet vs Bank + Daily Trend */}
      <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: 20, marginBottom: 28 }}>
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3 className="section-title">💳 Wallet vs Bank Split</h3>
          {sourceSplit.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={sourceSplit} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                    {sourceSplit.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatCurrency(v)}
                    contentStyle={{ background: 'var(--bg-dark)', border: 'none', borderRadius: 12, color: 'white', fontSize: '0.8rem' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 8 }}>
                {sourceSplit.map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color }} />
                    {s.name}: {formatCurrency(s.value)}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No data yet</div>
          )}
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3 className="section-title">📈 Daily Spending Trend</h3>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={dailyData}>
                <XAxis dataKey="label" style={{ fontSize: '0.7rem' }} />
                <YAxis tickFormatter={(v) => `₹${v}`} style={{ fontSize: '0.7rem' }} />
                <Tooltip
                  formatter={(v) => formatCurrency(v)}
                  contentStyle={{ background: 'var(--bg-dark)', border: 'none', borderRadius: 12, color: 'white', fontSize: '0.8rem' }}
                />
                <Line type="monotone" dataKey="amount" stroke="var(--primary)" strokeWidth={2.5} dot={{ fill: 'var(--primary)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No daily data yet</div>
          )}
        </motion.div>
      </div>

      {/* Savings Tips */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <h3 className="section-title">💡 Savings Tips</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {generatedTips.map((tip, i) => (
            <div key={i} className="tip-card">
              <div className="tip-icon">💡</div>
              <p style={{ fontSize: '0.85rem', color: '#78350F', lineHeight: 1.5 }}>{tip}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
