/**
 * PowerShare — Campus Energy Waste Analyzer
 * Backend API Server (Node.js & Express)
 * Milestone 2: Express Server with In-Memory Demo Data Store
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { initializeMongo, mongoStatus } = require('./db/mongo');

// 1. Load environment variables from .env file
dotenv.config();

// 2. Initialize Express application
const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// 3. Configure CORS middleware (allows the React frontend to communicate with this API)
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const allowed = [FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'];
    if (allowed.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 4. Body parser middleware to handle incoming JSON requests
app.use(express.json());

// 5. Friendly Root Welcome Route
app.get('/', (req, res) => {
  res.status(200).json({
    project: 'PowerShare — Campus Energy Waste Analyzer API',
    milestone: 'Milestone 2 (Backend Server with Demo Data)',
    status: 'Running',
    documentation: {
      health: 'GET /api/health',
      dashboard: 'GET /api/dashboard',
      rooms: 'GET /api/rooms',
      readings: 'GET /api/readings, POST /api/readings',
      alerts: 'GET /api/alerts, PATCH /api/alerts/:id/resolve',
      departments: 'GET /api/departments'
    },
    storage: mongoStatus(),
    disclaimer: 'Only classroom and laboratory records are loaded. MongoDB persistence is optional.'
  });
});

// 6. Mount API Routes
const healthRoutes = require('./routes/health');
const dashboardRoutes = require('./routes/dashboard');
const roomsRoutes = require('./routes/rooms');
const readingsRoutes = require('./routes/readings');
const alertsRoutes = require('./routes/alerts');
const departmentsRoutes = require('./routes/departments');
const telegramRoutes = require('./routes/telegram');
const { authRouter, workerRouter } = require('./routes/worker');

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'PowerShare API Gateway' });
});

app.use('/auth', authRouter);
app.use('/api/health', healthRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/readings', readingsRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/departments', departmentsRoutes);
app.use('/api/telegram', telegramRoutes);
app.use('/api/worker', workerRouter);

// 7. Handle 404 (Not Found) for unrecognized routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} not found on PowerShare API server.`
  });
});

// 8. Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'An unexpected internal server error occurred.',
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message
  });
});

// 9. Start the HTTP Server after attempting MongoDB initialization
const startServer = () => app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`⚡ PowerShare Backend API Server Running on Port ${PORT}`);
  console.log(`🌐 Base URL:      http://localhost:${PORT}`);
  console.log(`🩺 Health Check:  http://localhost:${PORT}/api/health`);
  console.log(`📊 Dashboard API: http://localhost:${PORT}/api/dashboard`);
  console.log(`🏫 Rooms API:     http://localhost:${PORT}/api/rooms`);
  console.log(`⚡ Readings API:  http://localhost:${PORT}/api/readings`);
  console.log(`🚨 Alerts API:    http://localhost:${PORT}/api/alerts`);
  console.log(`🏆 Depts API:     http://localhost:${PORT}/api/departments`);
  console.log(`🔒 Allowed CORS:  ${FRONTEND_URL}`);
  console.log(`🗄️ Storage:        ${mongoStatus().connected ? `MongoDB (${mongoStatus().database})` : 'In-memory local store'}`);
  console.log(`======================================================\n`);
});

let mongoInitPromise = null;

function ensureMongoInitialized() {
  if (!mongoInitPromise) {
    mongoInitPromise = initializeMongo().catch((error) => {
      mongoInitPromise = null;
      throw error;
    });
  }
  return mongoInitPromise;
}

if (require.main === module) {
  ensureMongoInitialized()
    .then(startServer)
    .catch((error) => {
      console.error('MongoDB initialization failed:', error.message);
      if (process.env.MONGO_REQUIRED === 'true') process.exit(1);
      startServer();
    });
}

module.exports = app;
module.exports.app = app;
module.exports.ensureMongoInitialized = ensureMongoInitialized;
