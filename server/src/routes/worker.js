const express = require('express');
const { getWorkerConfig, safeEqual, createWorkerToken, validateWorkerToken } = require('../services/workerAuth');
const { sendTelegramAlertSafe } = require('../services/telegramService');
const readingsRouter = require('./readings');
const roomsRouter = require('./rooms');

const authRouter = express.Router();
const workerRouter = express.Router();

authRouter.post('/login', (req, res) => {
  const { username = '', password = '' } = req.body || {};
  const config = getWorkerConfig();

  if (!safeEqual(username, config.username) || !safeEqual(password, config.password)) {
    return res.status(401).json({
      success: false,
      detail: 'Invalid worker ID or password.',
      message: 'Invalid worker ID or password.'
    });
  }

  return res.status(200).json({
    token: createWorkerToken(username),
    username,
    role: 'worker'
  });
});

function requireWorker(req, res, next) {
  try {
    req.workerUsername = validateWorkerToken(req.headers.authorization);
    next();
  } catch (error) {
    res.status(error.statusCode || 401).json({
      success: false,
      detail: error.message,
      message: error.message
    });
  }
}

workerRouter.post('/readings', requireWorker, async (req, res) => {
  try {
    const payload = {
      ...(req.body || {}),
      recordedBy: req.body?.recordedBy || `Worker Station (${req.workerUsername})`
    };
    const result = readingsRouter.recordEnergyReading(payload);

    if (result.wasteAnomalyDetected && result.generatedAlert) {
      result.telegramNotification = await sendTelegramAlertSafe(result.generatedAlert, req);
    }

    res.status(201).json(result);
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        detail: error.message,
        message: error.message,
        errors: error.errors || []
      });
    }
    res.status(500).json({
      success: false,
      detail: 'Server error while saving worker reading.',
      message: 'Server error while saving worker reading.',
      error: error.message
    });
  }
});

workerRouter.post('/rooms', requireWorker, (req, res) => {
  try {
    const result = roomsRouter.createRoom({
      ...(req.body || {}),
      createdBy: req.workerUsername
    });
    res.status(201).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      detail: error.message,
      message: error.message
    });
  }
});

workerRouter.delete('/rooms/:roomId', requireWorker, (req, res) => {
  try {
    const result = roomsRouter.deleteRoomById(req.params.roomId);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      detail: error.message,
      message: error.message
    });
  }
});

module.exports = { authRouter, workerRouter };
