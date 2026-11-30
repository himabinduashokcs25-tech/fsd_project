const express = require('express');
const router = express.Router();
const { readings, alerts, dashboardMetrics, rooms, dailyMeters } = require('../data/demoData');
const { getTargetProfile, getTargetForDate } = require('../config/energyTargets');
const { persistData } = require('../db/mongo');

function cycleStartFor(date) {
  const start = new Date(date);
  start.setHours(6, 0, 0, 0);
  if (date.getHours() < 6) start.setDate(start.getDate() - 1);
  return start;
}

function refreshDailyMeter(roomName, kwh, now) {
  const start = cycleStartFor(now);
  const key = roomName.trim().toLowerCase();
  const existing = dailyMeters.get(key);
  const state = !existing || existing.cycleStart !== start.getTime()
    ? { cycleStart: start.getTime(), totalKwh: 0 }
    : existing;
  state.totalKwh = Number((state.totalKwh + kwh).toFixed(2));
  dailyMeters.set(key, state);

  const room = rooms.find((item) => item.name.toLowerCase() === key);
  if (room) {
    room.dailyKwh = state.totalKwh;
    room.lastReadingTime = 'Just now';
  }
  return state;
}

function resetExpiredDailyMeters() {
  const now = new Date();
  const currentCycle = cycleStartFor(now).getTime();
  for (const [key, state] of dailyMeters.entries()) {
    if (state.cycleStart !== currentCycle) {
      state.cycleStart = currentCycle;
      state.totalKwh = 0;
      const room = rooms.find((item) => item.name.toLowerCase() === key);
      if (room) room.dailyKwh = 0;
    }
  }
}

const meterResetTimer = setInterval(resetExpiredDailyMeters, 60 * 1000);
meterResetTimer.unref?.();

/**
 * @route   GET /api/readings
 * @desc    Get sample energy readings list
 * @access  Public
 */
router.get('/', (req, res) => {
  try {
    const { room, status } = req.query;

    let filteredReadings = [...readings];

    if (room) {
      filteredReadings = filteredReadings.filter(r =>
        r.room.toLowerCase().includes(room.toLowerCase())
      );
    }

    if (status) {
      filteredReadings = filteredReadings.filter(r =>
        r.status.toLowerCase().includes(status.toLowerCase())
      );
    }

    res.status(200).json({
      success: true,
      message: 'Energy readings retrieved successfully (DEMO DATA)',
      isSimulated: true,
      disclaimer: 'DEMO DATA: Simulated telemetry entries for project demonstration.',
      count: filteredReadings.length,
      data: filteredReadings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving energy readings',
      error: error.message
    });
  }
});

function recordEnergyReading(payload) {
  const {
    room,
    department,
    kwh,
    voltage,
    powerFactor,
    occupancy = 'Vacant',
    recordedBy = 'Manual Sub-Meter Entry (API)',
    notes = ''
  } = payload || {};

  const validationErrors = [];

  if (!room || typeof room !== 'string' || room.trim().length === 0) {
    validationErrors.push('Field "room" is required and must be a non-empty string.');
  }

  if (!department || typeof department !== 'string' || department.trim().length === 0) {
    validationErrors.push('Field "department" is required and must be a non-empty string.');
  }

  const parsedKwh = parseFloat(kwh);
  if (kwh === undefined || kwh === null || isNaN(parsedKwh) || parsedKwh <= 0) {
    validationErrors.push('Field "kwh" is required and must be a positive number greater than 0.');
  }

  let parsedVoltage = 230.0;
  if (voltage !== undefined && voltage !== null) {
    parsedVoltage = parseFloat(voltage);
    if (isNaN(parsedVoltage) || parsedVoltage < 100 || parsedVoltage > 300) {
      validationErrors.push('Field "voltage" must be a realistic voltage value between 100V and 300V.');
    }
  }

  let parsedPf = 0.95;
  if (powerFactor !== undefined && powerFactor !== null) {
    parsedPf = parseFloat(powerFactor);
    if (isNaN(parsedPf) || parsedPf <= 0 || parsedPf > 1.0) {
      validationErrors.push('Field "powerFactor" must be a decimal between 0.1 and 1.0 (e.g. 0.95).');
    }
  }

  if (validationErrors.length > 0) {
    const err = new Error('Validation failed for new energy reading submission.');
    err.statusCode = 400;
    err.errors = validationErrors;
    throw err;
  }

  resetExpiredDailyMeters();
  const now = new Date();
  const dailyMeter = refreshDailyMeter(room, parsedKwh, now);
  const target = getTargetForDate(getTargetProfile(room), now);

  const isVacant = occupancy.toLowerCase().includes('vacant');
  const vacantLoadAnomaly = isVacant && parsedKwh > 3.5;
  const targetExceeded = Boolean(target && dailyMeter.totalKwh > target.targetKwh);
  const isWasteAnomaly = vacantLoadAnomaly || targetExceeded;
  const isHighLoad = parsedKwh > 7.0;

  let readingStatus = 'Normal';
  if (isWasteAnomaly) {
    readingStatus = 'Anomaly Detected';
  } else if (isHighLoad) {
    readingStatus = 'High Load';
  }

  const formattedTimestamp = now.toISOString().replace('T', ' ').substring(0, 16);
  const newMeterId = `MET-${Math.floor(10500 + Math.random() * 900)}`;

  const newReading = {
    id: newMeterId,
    timestamp: formattedTimestamp,
    room: room.trim(),
    department: department.trim(),
    kwh: parseFloat(parsedKwh.toFixed(2)),
    voltage: parseFloat(parsedVoltage.toFixed(1)),
    powerFactor: parseFloat(parsedPf.toFixed(2)),
    status: readingStatus,
    recordedBy,
    notes
  };

  readings.unshift(newReading);

  dashboardMetrics.totalKwh += Math.round(parsedKwh);
  dashboardMetrics.totalCost += Math.round(parsedKwh * dashboardMetrics.costPerKwh);
  dashboardMetrics.lastUpdated = now.toISOString();
  const graphDayIndex = now.getDay() === 0 ? 6 : now.getDay() - 1;
  dashboardMetrics.weeklyConsumption.actualKwh[graphDayIndex] = Number(
    (dashboardMetrics.weeklyConsumption.actualKwh[graphDayIndex] + parsedKwh).toFixed(2)
  );

  let generatedAlert = null;
  if (isWasteAnomaly) {
    const addedCost = (parsedKwh * dashboardMetrics.costPerKwh).toFixed(2);
    generatedAlert = {
      id: `ALT-${Math.floor(820 + Math.random() * 80)}`,
      title: targetExceeded
        ? `Daily Energy Target Exceeded in ${room}`
        : `Off-Hours Vacant Load Anomaly in ${room}`,
      location: `${room} (${department})`,
      department,
      severity: 'Critical',
      time: 'Just now',
      wastedKwh: parseFloat((targetExceeded
        ? dailyMeter.totalKwh - target.targetKwh
        : parsedKwh).toFixed(1)),
      estimatedCost: `₹${addedCost}`,
      rootCause: targetExceeded
        ? `${target.label} target is ${target.targetKwh} kWh for this ${target.dayType}; the 06:00–06:00 meter has reached ${dailyMeter.totalKwh} kWh.`
        : `Sub-meter recorded ${parsedKwh} kWh continuous draw while facility occupancy sensor was reported Vacant.`,
      suggestedAction: targetExceeded
        ? 'Ask the technician to inspect the room load and reduce consumption before the daily cycle ends.'
        : 'Send automated power cut-off pulse via smart relay and alert lab technician.',
      status: 'Active'
    };
    alerts.unshift(generatedAlert);
    dashboardMetrics.activeAlertsCount += 1;
    dashboardMetrics.criticalAlertsCount += 1;
  }

  persistData().catch((error) => console.error('MongoDB reading save failed:', error.message));

  return {
    success: true,
    message: isWasteAnomaly
      ? 'Reading logged successfully. Waste anomaly detected and added to active alerts!'
      : 'Energy reading logged successfully (DEMO DATA).',
    isSimulated: true,
    data: newReading,
    wasteAnomalyDetected: isWasteAnomaly,
    generatedAlert,
    dailyMeter: {
      cycleStart: new Date(dailyMeter.cycleStart).toISOString(),
      resetAt: new Date(dailyMeter.cycleStart + 24 * 60 * 60 * 1000).toISOString(),
      totalKwh: dailyMeter.totalKwh,
      targetKwh: target?.targetKwh || null,
      targetProfile: target?.label || null,
      targetExceeded
    }
  };
}

/**
 * @route   POST /api/readings
 * @desc    Accept a new energy reading, validate required fields, and detect potential energy waste
 * @access  Public
 */
router.post('/', (req, res) => {
  try {
    const result = recordEnergyReading(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({
        success: false,
        message: error.message,
        errors: error.errors || []
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while saving energy reading.',
      error: error.message
    });
  }
});

router.recordEnergyReading = recordEnergyReading;
module.exports = router;
