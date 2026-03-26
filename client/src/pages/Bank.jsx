import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { categoryMap, formatCurrency, formatDate } from '../utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { CreditCard, ArrowRightLeft, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

const allMerchants = [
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
  // Big-ticket items
  { emoji: '🏠', name: 'Rent Payment', amount: 8500, category: 'Housing' },
  { emoji: '💡', name: 'Electricity Bill', amount: 1200, category: 'Bills' },
  { emoji: '📱', name: 'Mobile Postpaid Bill', amount: 799, category: 'Bills' },
  { emoji: '🛫', name: 'Flight Booking', amount: 4500, category: 'Travel' },
  { emoji: '🏥', name: 'Doctor Consultation', amount: 600, category: 'Health' },
  { emoji: '🎓', name: 'College Fee Installment', amount: 12000, category: 'Education' },
  { emoji: '🛍️', name: 'Amazon Order', amount: 1849, category: 'Shopping' },
  { emoji: '🍔', name: 'Swiggy Order', amount: 420, category: 'Food' },
  { emoji: '⛽', name: 'Petrol', amount: 1000, category: 'Travel' },
  { emoji: '🧴', name: 'Pharmacy', amount: 350, category: 'Health' },
];

export default function BankPage() {
  const [bank, setBank] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferAmount, setTransferAmount] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [bankRes, txRes] = await Promise.all([
        api.getBank(),
        api.getTransactions({ source: 'bank' }),
      ]);
      setBank(bankRes.bank);
      setTransactions(txRes.transactions);
    } catch (err) {
      toast.error('Failed to load bank data');
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (merchant) => {
    setPaying(merchant.name);
    try {
      const res = await api.payBank({
        merchant_name: merchant.name,
        amount: merchant.amount,
        category: merchant.category,
      });
      setBank(res.bank);
      toast.success(`${res.message} (+${res.pointsEarned} points)`);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPaying(null);
    }
  };

  const handleTransfer = async () => {
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Enter a valid amount');
      return;
    }
    try {
      const res = await api.transferToWallet(amount);
      setBank(res.bank);
      toast.success(res.message);
      setTransferAmount('');
      setShowTransfer(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const maskAccount = (num) => {
    if (!num) return '';
    const parts = num.split(' ');
    return parts.map((p, i) => i < parts.length - 1 ? 'XXXX' : p).join(' ');
  };

  // Daily spending line chart
  const dailyData = transactions
    .filter(t => t.type === 'debit')
    .reduce((acc, tx) => {
      const date = tx.timestamp.split('T')[0];
      const existing = acc.find(a => a.date === date);
      if (existing) existing.amount += tx.amount;
      else acc.push({ date, amount: tx.amount });
      return acc;
    }, [])
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(d => ({ ...d, label: new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }));

  const filteredTx = filterCategory
    ? transactions.filter(t => t.category === filterCategory)
    : transactions;

  const uniqueCategories = [...new Set(transactions.map(t => t.category))];

  if (loading) {
    return (
      <div>
        <div className="skeleton" style={{ height: 180, borderRadius: 20, marginBottom: 24 }} />
        <div className="skeleton" style={{ height: 300, borderRadius: 16 }} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🏦 Bank Account</h1>
        <p className="page-subtitle">Your full-featured banking hub</p>
      </div>

      {/* Bank details card */}
      <motion.div
        className="balance-card card-dark"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 28 }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Building2 size={20} />
              <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>{bank?.bank_name}</span>
            </div>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'Syne', marginBottom: 16 }}>
              {formatCurrency(bank?.balance || 0)}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: '0.8rem', opacity: 0.8 }}>
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: 2 }}>Account Holder</div>
                <div style={{ fontWeight: 600 }}>{bank?.account_holder_name}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: 2 }}>Account Number</div>
                <div style={{ fontWeight: 600 }}>{maskAccount(bank?.account_number)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.6, marginBottom: 2 }}>IFSC Code</div>
                <div style={{ fontWeight: 600 }}>{bank?.ifsc_code}</div>
              </div>
            </div>
          </div>
          <button
            className="btn"
            style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}
            onClick={() => setShowTransfer(true)}
          >
            <ArrowRightLeft size={16} /> Transfer to Wallet
          </button>
        </div>
      </motion.div>

      {/* Transfer modal */}
      <AnimatePresence>
        {showTransfer && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowTransfer(false)}>
            <motion.div className="modal-content" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ fontFamily: 'Syne', marginBottom: 16 }}>Transfer to Wallet</h3>
              <div className="form-group">
                <label className="form-label">Amount (₹)</label>
                <input type="number" className="form-input" placeholder="Enter amount" value={transferAmount} onChange={(e) => setTransferAmount(e.target.value)} autoFocus />
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                Available: {formatCurrency(bank?.balance || 0)}
              </p>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleTransfer}>
                Transfer ₹{transferAmount || '0'} to Wallet
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Merchants */}
      <h3 className="section-title">🛍️ Pay / Spend from Bank</h3>
      <div className="merchant-grid" style={{ marginBottom: 28 }}>
        {allMerchants.map((m) => (
          <motion.div key={m.name} className="merchant-card" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <div className="merchant-emoji">{m.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{m.name}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{m.category}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{formatCurrency(m.amount)}</div>
              <button className="btn btn-sm btn-accent" onClick={() => handlePay(m)} disabled={paying === m.name}>
                <CreditCard size={14} /> {paying === m.name ? '...' : 'Pay'}
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Transaction History + Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 className="section-title" style={{ margin: 0 }}>📋 Transaction History</h3>
            <select
              className="form-input"
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem' }}
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {uniqueCategories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {filteredTx.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '2rem', marginBottom: 8 }}>📭</p>
              <p>No transactions found</p>
            </div>
          ) : (
            filteredTx.slice(0, 15).map((tx) => {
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
          <h3 className="section-title">📈 Daily Spending Trend</h3>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyData}>
                <XAxis dataKey="label" style={{ fontSize: '0.7rem' }} />
                <YAxis tickFormatter={(v) => `₹${v}`} style={{ fontSize: '0.7rem' }} />
                <Tooltip
                  formatter={(v) => formatCurrency(v)}
                  contentStyle={{ background: 'var(--bg-dark)', border: 'none', borderRadius: 12, color: 'white', fontSize: '0.8rem' }}
                />
                <Line type="monotone" dataKey="amount" stroke="var(--accent)" strokeWidth={2.5} dot={{ fill: 'var(--accent)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No data yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
