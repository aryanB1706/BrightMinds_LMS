const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');

const initDb = require('./config/initDb');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', apiRoutes);

// Basic Health Check Route
app.get('/api/health', async (req, res) => {
  try {
    // Simple query to verify db connection
    const result = await db.query('SELECT NOW()');
    res.status(200).json({
      status: 'UP',
      message: 'BrightMinds LMS Backend is healthy and running.',
      database: 'Connected',
      timestamp: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      status: 'DEGRADED',
      message: 'Backend is running, but database connection failed.',
      error: error.message,
    });
  }
});

// Root Route
app.get('/', (req, res) => {
  res.send('BrightMinds LMS API is active.');
});

// Initialize database schema and start server
const startServer = async () => {
  try {
    await initDb();
  } catch (error) {
    console.warn('Database initialization failed. Server starting anyway:', error.message);
  }

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Press Ctrl+C to stop.`);
  });
};

startServer();
