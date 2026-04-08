const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { ensureDefaultAdmin } = require('./config/seedAdmin');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');
const donorRoutes = require('./routes/donorRoutes');
const requestRoutes = require('./routes/requestRoutes');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

const configuredOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : [];

const defaultDevOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

const allowedOrigins = isProduction
  ? configuredOrigins
  : [...new Set([...defaultDevOrigins, ...configuredOrigins])];

const isAllowedOrigin = (origin) => {
  if (!origin) {
    return true;
  }

  if (allowedOrigins.includes(origin)) {
    return true;
  }

  if (!isProduction) {
    // Allow Vite dev servers on localhost/127.0.0.1 even if the port shifts.
    return /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
  }

  return false;
};

app.use(cors({
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Blood Donor Registry API Running!' });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    ok: true,
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/donor', donorRoutes);
app.use('/api/request', requestRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  return res.status(500).json({
    message: err.message || 'Internal server error.'
  });
});

const PORT = process.env.PORT || 5000;
ensureDefaultAdmin()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize server:', error.message);
    process.exit(1);
  });
