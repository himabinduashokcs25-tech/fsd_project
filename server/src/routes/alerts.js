const express = require('express');
const router = express.Router();
const { alerts, dashboardMetrics } = require('../data/demoData');
const { persistData } = require('../db/mongo');

/**
 * @route   GET /api/alerts
 * @desc    Get possible energy-waste alerts with understandable explanations & root causes
 * @access  Public
 */
router.get('/', (req, res) => {
  try {
    const { severity, status } = req.query;

    let filteredAlerts = [...alerts];

    if (severity) {
      filteredAlerts = filteredAlerts.filter(
        a => a.severity.toLowerCase() === severity.toLowerCase()
      );
    }

    if (status) {
      filteredAlerts = filteredAlerts.filter(
        a => a.status.toLowerCase() === status.toLowerCase()
      );
    }

    res.status(200).json({
      success: true,
      message: 'Energy waste alerts retrieved successfully (DEMO DATA)',
      isSimulated: true,
      disclaimer: 'DEMO DATA: Simulated energy waste incidents and rule-based diagnostic explanations.',
      totalCount: alerts.length,
      filteredCount: filteredAlerts.length,
      activeCount: alerts.filter(a => a.status !== 'Resolved').length,
      data: filteredAlerts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving energy waste alerts',
      error: error.message
    });
  }
});

/**
 * @route   PATCH /api/alerts/:id/resolve
 * @desc    Mark a specific alert as resolved in the demo store
 * @access  Public
 */
router.patch('/:id/resolve', (req, res) => {
  try {
    const alertId = req.params.id;
    const alert = alerts.find(a => a.id.toLowerCase() === alertId.toLowerCase());

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: `Alert with ID "${alertId}" not found.`
      });
    }

    alert.status = 'Resolved';
    dashboardMetrics.activeAlertsCount = Math.max(0, dashboardMetrics.activeAlertsCount - 1);
    persistData().catch((error) => console.error('MongoDB alert update failed:', error.message));

    res.status(200).json({
      success: true,
      message: `Alert "${alertId}" has been marked as Resolved (DEMO DATA).`,
      data: alert
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating alert status',
      error: error.message
    });
  }
});

module.exports = router;
