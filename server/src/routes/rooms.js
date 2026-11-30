const express = require('express');
const router = express.Router();
const { rooms } = require('../data/demoData');
const { persistData } = require('../db/mongo');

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

function createRoom(payload) {
  const { name, department, building = 'New campus location', meterId = '' } = payload || {};
  if (!name || !department) {
    const err = new Error('Room name and department are required.');
    err.statusCode = 400;
    throw err;
  }
  if (rooms.some(room => room.name.toLowerCase() === name.trim().toLowerCase())) {
    const err = new Error('A room with this name already exists.');
    err.statusCode = 409;
    throw err;
  }
  const nextId = `R-${101 + rooms.length}`;
  const newRoom = {
    id: nextId,
    name: name.trim(),
    building: building.trim(),
    department: department.trim(),
    meterId: meterId.trim(),
    currentLoadKw: 0,
    dailyKwh: 0,
    baselineKwh: 0,
    occupancy: 'Vacant',
    wasteRisk: 'Low',
    primaryLoads: [],
    lastReadingTime: 'Not recorded',
    wasteReason: 'No readings have been recorded for this room yet.'
  };
  rooms.push(newRoom);
  persistData().catch((error) => console.error('MongoDB room save failed:', error.message));
  return { success: true, message: `Room "${newRoom.name}" added successfully (DEMO DATA).`, data: newRoom };
}

function deleteRoomById(roomId) {
  const roomIndex = rooms.findIndex(room => room.id.toLowerCase() === String(roomId).toLowerCase());
  if (roomIndex === -1) {
    const err = new Error(`Room with ID "${roomId}" not found.`);
    err.statusCode = 404;
    throw err;
  }
  const [deletedRoom] = rooms.splice(roomIndex, 1);
  persistData().catch((error) => console.error('MongoDB room delete failed:', error.message));
  return {
    success: true,
    message: `Room "${deletedRoom.name}" deleted successfully (DEMO DATA).`,
    data: deletedRoom
  };
}

router.post('/', (req, res) => {
  try {
    const result = createRoom(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : 'Error adding room',
      ...(error.statusCode ? {} : { error: error.message })
    });
  }
});

/**
 * @route   DELETE /api/rooms/:id
 * @desc    Delete a room from the in-memory demo store
 * @access  Worker station through FastAPI
 */
router.delete('/:id', (req, res) => {
  try {
    const result = deleteRoomById(req.params.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : 'Error deleting room',
      ...(error.statusCode ? {} : { error: error.message })
    });
  }
});

router.createRoom = createRoom;
router.deleteRoomById = deleteRoomById;
module.exports = router;
