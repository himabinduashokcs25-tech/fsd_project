const express = require('express');
const router = express.Router();
const { departments } = require('../data/demoData');

/**
 * @route   GET /api/departments
 * @desc    Get department energy-saving leaderboard and efficiency audit scores
 * @access  Public
 */
router.get('/', (req, res) => {
  try {
    const { tier } = req.query;

    let filteredDepartments = [...departments];

    if (tier) {
      filteredDepartments = filteredDepartments.filter(
        d => d.tier.toLowerCase().includes(tier.toLowerCase())
      );
    }

    res.status(200).json({
      success: true,
      message: 'Department leaderboard retrieved successfully (DEMO DATA)',
      isSimulated: true,
      disclaimer: 'DEMO DATA: Synthetic department efficiency scores and energy curtailment metrics.',
      count: filteredDepartments.length,
      data: filteredDepartments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving department leaderboard',
      error: error.message
    });
  }
});

module.exports = router;
