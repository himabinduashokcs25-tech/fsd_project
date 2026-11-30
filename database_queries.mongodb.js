// PowerShare MongoDB queries
// Run this file in mongosh or the VS Code MongoDB Playground extension.

use('powershare_db');

// Create collections
db.createCollection('workers');
db.createCollection('departments');
db.createCollection('rooms');
db.createCollection('readings');
db.createCollection('alerts');
db.createCollection('telegram_notifications');

// Insert department
db.departments.insertOne({
  name: 'Computer Science',
  code: 'CSE',
  description: 'Computer Science department',
  createdAt: new Date()
});

// Insert worker
db.workers.insertOne({
  workerId: 'worker1234',
  username: 'worker1234',
  passwordHash: 'replace-with-bcrypt-hash',
  role: 'technician',
  createdAt: new Date()
});

// Insert monitored room
db.rooms.insertOne({
  roomNumber: 'LAB-302',
  roomName: 'Advanced Computing Lab 302',
  department: 'Computer Science',
  occupancyStatus: 'Vacant',
  meterId: 'MTR-CS-302',
  active: true
});

// Create an energy reading
db.readings.insertOne({
  roomNumber: 'LAB-302',
  department: 'Computer Science',
  energyKwh: 56,
  voltage: 230,
  powerFactor: 0.95,
  occupancy: 'Vacant',
  source: 'Worker Station',
  recordedBy: 'worker1234',
  readingTime: new Date()
});

// Read recent readings
db.readings.find({ roomNumber: 'LAB-302' }).sort({ readingTime: -1 });

// Find high-consumption vacant rooms
db.readings.find({
  occupancy: 'Vacant',
  energyKwh: { $gt: 3.5 }
});

// Create an alert
db.alerts.insertOne({
  roomNumber: 'LAB-302',
  department: 'Computer Science',
  title: 'Off-Hours Vacant Load Anomaly',
  severity: 'Critical',
  wastedKwh: 56,
  estimatedCost: 476,
  rootCause: 'Continuous draw while the room was vacant',
  suggestedAction: 'Inspect HVAC and power-consuming equipment',
  status: 'Active',
  createdAt: new Date(),
  resolvedAt: null,
  resolvedBy: null
});

// Read active critical alerts
db.alerts.find({ status: 'Active', severity: 'Critical' });

// Resolve an alert
db.alerts.updateOne(
  { roomNumber: 'LAB-302', status: 'Active' },
  { $set: { status: 'Resolved', resolvedBy: 'worker1234', resolvedAt: new Date() } }
);

// Store Telegram delivery history
db.telegram_notifications.insertOne({
  alertRoom: 'LAB-302',
  chatId: 'TECHNICIAN_CHAT_ID',
  deliveryStatus: 'Delivered',
  sentAt: new Date()
});

// Total energy consumption by room
db.readings.aggregate([
  { $group: {
      _id: '$roomNumber',
      totalEnergyKwh: { $sum: '$energyKwh' },
      readingCount: { $sum: 1 }
  }},
  { $sort: { totalEnergyKwh: -1 } }
]);

// Recommended indexes
db.workers.createIndex({ username: 1 }, { unique: true });
db.rooms.createIndex({ roomNumber: 1 }, { unique: true });
db.readings.createIndex({ roomNumber: 1, readingTime: -1 });
db.alerts.createIndex({ status: 1, severity: 1 });
db.alerts.createIndex({ createdAt: -1 });
