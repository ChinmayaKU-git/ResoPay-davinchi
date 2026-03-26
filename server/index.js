const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initializeDatabase } = require('./database');
const { seedDatabase } = require('./db/seed');

// Initialize DB and seed
initializeDatabase();
seedDatabase();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/wallet', require('./routes/wallet'));
app.use('/api/bank', require('./routes/bank'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/rewards', require('./routes/rewards'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ResoPay API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 ResoPay server running on http://localhost:${PORT}`);
});
