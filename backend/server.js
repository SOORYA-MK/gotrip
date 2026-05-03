const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { connectMongo } = require('./config/mongodb');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth');
const travelRoutes = require('./routes/travel');
const bookingRoutes = require('./routes/bookings');
const paymentRoutes = require('./routes/payments');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// ==================== MIDDLEWARE ====================
app.use(
  cors({
    origin: (origin, cb) => {
      // allow non-browser tools (curl/postman) + localhost dev ports
      if (!origin) return cb(null, true);
      if (/^http:\/\/localhost:\d+$/.test(origin)) return cb(null, true);
      if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) return cb(null, true);
      return cb(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logger (dev only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
  });
}

// ==================== ROUTES ====================
app.use('/api/auth', authRoutes);
app.use('/api/travel', travelRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🚀 GoTrip API is running!',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// ==================== ERROR HANDLING ====================
app.use(notFound);
app.use(errorHandler);

// ==================== START SERVER ====================
const startServer = async () => {
  await connectMongo();
  app.listen(PORT, () => {
    console.log('');
    console.log('╔═══════════════════════════════════════╗');
    console.log('║        🌍 GoTrip Backend API          ║');
    console.log('╠═══════════════════════════════════════╣');
    console.log(`║  Server:  http://localhost:${PORT}        ║`);
    console.log(`║  Mode:    ${process.env.NODE_ENV || 'development'}                  ║`);
    console.log('╚═══════════════════════════════════════╝');
    console.log('');
  });
};

startServer();

module.exports = app;
