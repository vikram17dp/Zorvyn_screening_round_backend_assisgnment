require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database/connection');

const userRoutes = require('./routes/users');
const recordRoutes = require('./routes/records');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Root endpoint with API documentation
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Finance Backend API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      users: {
        list: 'GET /api/users',
        profile: 'GET /api/users/profile/me',
        get: 'GET /api/users/:id',
        create: 'POST /api/users',
        update: 'PUT /api/users/:id',
        delete: 'DELETE /api/users/:id'
      },
      records: {
        list: 'GET /api/records?type=income&category=salary&startDate=2024-01-01&endDate=2024-01-31&limit=50&offset=0',
        get: 'GET /api/records/:id',
        create: 'POST /api/records',
        update: 'PUT /api/records/:id',
        delete: 'DELETE /api/records/:id'
      },
      dashboard: {
        summary: 'GET /api/dashboard/summary',
        categoryBreakdown: 'GET /api/dashboard/breakdown/category?type=income',
        monthlyTrends: 'GET /api/dashboard/trends/monthly',
        overview: 'GET /api/dashboard/overview'
      }
    },
    authentication: {
      method: 'Headers',
      required: ['x-user-id', 'x-user-role'],
      roles: ['viewer', 'analyst', 'admin'],
      example: {
        'x-user-id': '1',
        'x-user-role': 'admin'
      }
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    code: 'NOT_FOUND'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API Documentation: http://localhost:${PORT}/`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down gracefully...');
  db.close((err) => {
    if (err) console.error('Error closing database:', err);
    else console.log('Database connection closed');
    process.exit(0);
  });
});
