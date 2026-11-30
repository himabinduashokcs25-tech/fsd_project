const express = require('express');
const router = express.Router();
const { mongoStatus } = require('../db/mongo');

/**
 * @route   GET /api/health
 * @desc    Check whether the backend server is running and healthy
 * @access  Public
 */
router.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'PowerShare Campus Energy Waste Analyzer Backend API',
    milestone: 'MongoDB-ready Express Backend',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    demoMode: false,
    storage: mongoStatus(),
    notice: 'Classroom and laboratory data is persisted to MongoDB when MONGO_URI is configured.'
  });
});

module.exports = router;
