const express = require('express');
const router = express.Router();
const { rooms } = require('../data/demoData');

/**
 * @route   GET /api/rooms
 * @desc    Get room-wise energy consumption, occupancy status, and waste risks
 * @access  Public
 */
router.get('/', (req, res) => {
  try {
    const { risk, department } = req.query;

    let filteredRooms = [...rooms];

    if (risk) {
      filteredRooms = filteredRooms.filter(
        r => r.wasteRisk.toLowerCase() === risk.toLowerCase()
      );
    }

    if (department) {
      filteredRooms = filteredRooms.filter(
        r => r.department.toLowerCase().includes(department.toLowerCase())
      );
    }

    res.status(200).json({
      success: true,
      message: 'Room-wise energy readings retrieved successfully (DEMO DATA)',
      isSimulated: true,
      disclaimer: 'DEMO DATA: Simulated sub-meter readings and synthetic occupancy correlations.',
      count: filteredRooms.length,
      data: filteredRooms
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving room energy data',
      error: error.message
    });
  }
});

module.exports = router;
