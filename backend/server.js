require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/authRoutes');
const guardianRoutes = require('./src/routes/guardianRoutes');
const alertRoutes = require('./src/routes/alertRoutes');
const placesRoutes = require('./src/routes/placesRoutes');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();

// Trust proxy headers when deployed behind Render
app.set('trust proxy', 1);

// Security headers and strict CORS
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON request bodies
app.use(express.json({ limit: '10kb' }));

// Sanitize request body and params against NoSQL injection (safe for Express 5)
app.use((req, res, next) => {
  if (req.body) mongoSanitize.sanitize(req.body);
  if (req.params) mongoSanitize.sanitize(req.params);
  next();
});

// General rate limiter for API routes (100 requests per 15 minutes)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests. Please slow down.' },
});
app.use('/api', apiLimiter);

// Health-check route
app.get('/', (req, res) => {
  res.json({ message: 'SafeHer India API is running' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/guardians', guardianRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/news', require('./src/routes/newsRoutes'));

// Global error handler
app.use(errorHandler);

// Connects to MongoDB and starts the Express server
const startServer = async () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET must be set and at least 32 characters long.');
    process.exit(1);
  }
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

startServer();
