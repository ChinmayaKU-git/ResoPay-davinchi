const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('resopay_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const api = {
  // Auth
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),

  // Wallet
  getWallet: () => request('/wallet'),
  topupWallet: (amount) => request('/wallet/topup', { method: 'POST', body: JSON.stringify({ amount }) }),
  payWallet: (body) => request('/wallet/pay', { method: 'POST', body: JSON.stringify(body) }),

  // Bank
  getBank: () => request('/bank'),
  payBank: (body) => request('/bank/pay', { method: 'POST', body: JSON.stringify(body) }),
  transferToWallet: (amount) => request('/bank/transfer-to-wallet', { method: 'POST', body: JSON.stringify({ amount }) }),

  // Transactions
  getTransactions: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/transactions${qs ? '?' + qs : ''}`);
  },
  getTransactionSummary: () => request('/transactions/summary'),

  // Rewards
  getRewards: () => request('/rewards'),
  redeemReward: (reward_id) => request('/rewards/redeem', { method: 'POST', body: JSON.stringify({ reward_id }) }),
};
