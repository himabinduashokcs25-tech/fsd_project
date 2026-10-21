const express = require('express');
const router = express.Router();

/**
 * @route   GET /api/health
 * @desc    Check whether the backend server is running and healthy
 * @access  Public
 */
router.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'PowerShare Campus Energy Waste Analyzer Backend API',
    milestone: 'Milestone 2 (Express Backend with In-Memory Demo Store)',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    demoMode: true,
    notice: 'DEMO DATA MODE: Simulated API endpoints for college project presentation. No physical IoT hardware required.'
  });
});

module.exports = router;
