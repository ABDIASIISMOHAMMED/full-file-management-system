
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDB = require('./config/db');
const { protect } = require('./middleware/authMiddleware');

const {
  generalLimiter,
  authLimiter,
} = require('./middleware/rateLimitMiddleware');

const app = express();

// Trust Railway reverse proxy
app.set('trust proxy', 1);

// Security
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',
  'https://zesty-manifestation-production-ffb71f80.up.railway.app',
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error('CORS blocked origin:', origin);
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(generalLimiter);

// Routes
app.use('/api/auth', authLimiter, require('./routes/authRoutes'));
app.use('/api/offices', require('./routes/officeRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/clients', require('./routes/clientRoutes'));
app.use('/api/cases', require('./routes/caseRoutes'));
app.use('/api/documents', require('./routes/documentRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/access-grants', require('./routes/accessGrantRoutes'));

app.use(
  '/logos',
  express.static(path.join(__dirname, 'uploads', 'logos'))
);

app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/audit-logs', require('./routes/auditRoutes'));

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'API is running' });
});

// Protected test
app.get('/api/protected-test', protect, (req, res) => {
  res.json({
    message: 'You are authenticated!',
    user: req.user,
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
