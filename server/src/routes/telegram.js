const express = require('express');
const router = express.Router();
const { getTelegramConfig, sendTelegramNotification } = require('../services/telegramService');

router.get('/status', (req, res) => {
  res.status(200).json(getTelegramConfig(req));
});

router.post('/notify', async (req, res) => {
  try {
    const alert = req.body || {};
    const requiredFields = ['title', 'location', 'department', 'severity', 'time', 'estimatedCost', 'rootCause', 'suggestedAction'];
    const missing = requiredFields.filter((field) => alert[field] === undefined || alert[field] === null);
    if (missing.length > 0 || alert.wastedKwh === undefined || isNaN(Number(alert.wastedKwh))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Telegram alert payload.',
        missing
      });
    }

    const result = await sendTelegramNotification(alert, req);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Telegram notification failed.'
    });
  }
});

module.exports = router;
