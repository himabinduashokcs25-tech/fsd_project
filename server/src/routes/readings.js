const express = require('express');
const router = express.Router();
const { readings, alerts, dashboardMetrics } = require('../data/demoData');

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

/**
 * @route   POST /api/readings
 * @desc    Accept a new energy reading, validate required fields, and detect potential energy waste
 * @access  Public
 */
router.post('/', (req, res) => {
  try {
    const { 
      room, 
      department, 
      kwh, 
      voltage, 
      powerFactor, 
      occupancy = 'Vacant', 
      recordedBy = 'Manual Sub-Meter Entry (API)',
      notes = '' 
    } = req.body;

    const validationErrors = [];

    // 1. Validate 'room'
    if (!room || typeof room !== 'string' || room.trim().length === 0) {
      validationErrors.push('Field "room" is required and must be a non-empty string.');
    }

    // 2. Validate 'department'
    if (!department || typeof department !== 'string' || department.trim().length === 0) {
      validationErrors.push('Field "department" is required and must be a non-empty string.');
    }

    // 3. Validate 'kwh'
    const parsedKwh = parseFloat(kwh);
    if (kwh === undefined || kwh === null || isNaN(parsedKwh) || parsedKwh <= 0) {
      validationErrors.push('Field "kwh" is required and must be a positive number greater than 0.');
    }

    // 4. Validate 'voltage' if provided
    let parsedVoltage = 230.0;
    if (voltage !== undefined && voltage !== null) {
      parsedVoltage = parseFloat(voltage);
      if (isNaN(parsedVoltage) || parsedVoltage < 100 || parsedVoltage > 300) {
        validationErrors.push('Field "voltage" must be a realistic voltage value between 100V and 300V.');
      }
    }

    // 5. Validate 'powerFactor' if provided
    let parsedPf = 0.95;
    if (powerFactor !== undefined && powerFactor !== null) {
      parsedPf = parseFloat(powerFactor);
      if (isNaN(parsedPf) || parsedPf <= 0 || parsedPf > 1.0) {
        validationErrors.push('Field "powerFactor" must be a decimal between 0.1 and 1.0 (e.g. 0.95).');
      }
    }

    // If validation fails, return 400 Bad Request
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed for new energy reading submission.',
        errors: validationErrors
      });
    }

    // Automatic waste detection logic for demo purposes:
    // If facility is Vacant and reading > 3.5 kWh, flag as Anomaly
    const isVacant = occupancy.toLowerCase().includes('vacant');
    const isWasteAnomaly = isVacant && parsedKwh > 3.5;
    const isHighLoad = parsedKwh > 7.0;

    let readingStatus = 'Normal';
    if (isWasteAnomaly) {
      readingStatus = 'Anomaly Detected';
    } else if (isHighLoad) {
      readingStatus = 'High Load';
    }

    // Create new reading object with unique ID and timestamp
    const now = new Date();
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
      recordedBy: recordedBy,
      notes: notes
    };

    // Prepend reading to in-memory store
    readings.unshift(newReading);

    // Update global dashboard summary metrics
    dashboardMetrics.totalKwh += Math.round(parsedKwh);
    dashboardMetrics.totalCost += Math.round(parsedKwh * dashboardMetrics.costPerKwh);
    dashboardMetrics.lastUpdated = now.toISOString();

    // If waste anomaly detected, generate an active alert in the alert store
    let generatedAlert = null;
    if (isWasteAnomaly) {
      const addedCost = (parsedKwh * dashboardMetrics.costPerKwh).toFixed(2);
      generatedAlert = {
        id: `ALT-${Math.floor(820 + Math.random() * 80)}`,
        title: `Off-Hours Vacant Load Anomaly in ${room}`,
        location: `${room} (${department})`,
        department: department,
        severity: 'Critical',
        time: 'Just now',
        wastedKwh: parseFloat(parsedKwh.toFixed(1)),
        estimatedCost: `₹${addedCost}`,
        rootCause: `Sub-meter recorded ${parsedKwh} kWh continuous draw while facility occupancy sensor was reported Vacant.`,
        suggestedAction: 'Send automated power cut-off pulse via smart relay and alert lab technician.',
        status: 'Active'
      };
      alerts.unshift(generatedAlert);
      dashboardMetrics.activeAlertsCount += 1;
      dashboardMetrics.criticalAlertsCount += 1;
    }

    // Return 201 Created
    res.status(201).json({
      success: true,
      message: isWasteAnomaly 
        ? 'Reading logged successfully. Waste anomaly detected and added to active alerts!'
        : 'Energy reading logged successfully (DEMO DATA).',
      isSimulated: true,
      data: newReading,
      wasteAnomalyDetected: isWasteAnomaly,
      generatedAlert: generatedAlert
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while saving energy reading.',
      error: error.message
    });
  }
});

module.exports = router;
