const express = require('express');
const router = express.Router();
const { dashboardMetrics, alerts } = require('../data/demoData');

/**
 * @route   GET /api/dashboard
 * @desc    Get campus-wide energy summary metrics, estimated cost, potential savings, and active alerts
 * @access  Public
 */
router.get('/', (req, res) => {
  try {
    // Dynamic recalculation of active alerts count from current store
    const activeAlerts = alerts.filter(a => a.status !== 'Resolved');
    const criticalAlerts = activeAlerts.filter(a => a.severity === 'Critical');
    const warningAlerts = activeAlerts.filter(a => a.severity === 'High' || a.severity === 'Medium');

    const responseData = {
      ...dashboardMetrics,
      activeAlertsCount: activeAlerts.length,
      criticalAlertsCount: criticalAlerts.length,
      warningAlertsCount: warningAlerts.length,
      lastUpdated: new Date().toISOString()
    };

    res.status(200).json({
      success: true,
      message: 'Dashboard metrics retrieved successfully (DEMO DATA)',
      data: responseData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving dashboard metrics',
      error: error.message
    });
  }
});

module.exports = router;
