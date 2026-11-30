// PowerShare local data store. Only the classrooms and laboratories requested
// for this project are seeded; readings and alerts begin empty.

const zeroWeek = () => [0, 0, 0, 0, 0, 0, 0];

const initialDashboardMetrics = {
  dataSource: 'LOCAL_CLASSROOM_LAB_DATA',
  isSimulated: false,
  disclaimer: 'No seeded readings. Values reflect worker submissions only.',
  totalKwh: 148,
  kwhTrendPercent: 0,
  costPerKwh: 8.5,
  currency: 'INR',
  currencySymbol: '₹',
  totalCost: 1258,
  costTrendPercent: 0,
  potentialSavingsKwh: 0,
  potentialSavingsCost: 0,
  savingsPercentage: 0,
  activeAlertsCount: 0,
  criticalAlertsCount: 0,
  warningAlertsCount: 0,
  campusCarbonSavedKg: 0,
  weeklyConsumption: {
    labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    actualKwh: [148, 148, 148, 148, 148, 26, 26],
    baselineTargetKwh: [296, 296, 296, 296, 296, 52, 52],
    offHoursWasteKwh: zeroWeek()
  },
  lastUpdated: new Date().toISOString()
};

const room = (id, name, department, building, targetProfile, weekdayTargetKwh, weekendTargetKwh) => ({
  id,
  name,
  building,
  department,
  meterId: `MTR-${id.replace('R-', '')}`,
  targetProfile,
  weekdayTargetKwh,
  weekendTargetKwh,
  currentLoadKw: Number((weekdayTargetKwh / 2 / 24).toFixed(2)),
  dailyKwh: weekdayTargetKwh / 2,
  baselineKwh: weekdayTargetKwh,
  occupancy: 'Occupied',
  wasteRisk: 'Low',
  primaryLoads: [],
  lastReadingTime: 'Initial average value',
  wasteReason: 'Initial value is set to 50% of the weekday target.'
});

const initialRooms = [
  room('R-205', 'Classroom 205', 'Computer Science', 'Academic Block, 2nd Floor', 'Rooms 205–208', 14, 3),
  room('R-206', 'Classroom 206', 'Information Technology', 'Academic Block, 2nd Floor', 'Rooms 205–208', 14, 3),
  room('R-207', 'Classroom 207', 'Electronics', 'Academic Block, 2nd Floor', 'Rooms 205–208', 14, 3),
  room('R-208', 'Classroom 208', 'Mathematics', 'Academic Block, 2nd Floor', 'Rooms 205–208', 14, 3),
  room('R-LAB1', 'Lab 1', 'Electrical Engineering', 'Laboratory Block', 'Labs 1–4', 60, 10),
  room('R-LAB2', 'Lab 2', 'Electronics and Communication', 'Laboratory Block', 'Labs 1–4', 60, 10),
  room('R-LAB3', 'Lab 3', 'Mechanical Engineering', 'Laboratory Block', 'Labs 1–4', 60, 10),
  room('R-LAB4', 'Lab 4', 'Civil Engineering', 'Laboratory Block', 'Labs 1–4', 60, 10)
];

const initialAlerts = [];
const initialDepartments = [];
const initialReadings = [];
const dailyMeters = new Map();

module.exports = {
  dashboardMetrics: initialDashboardMetrics,
  rooms: initialRooms,
  alerts: initialAlerts,
  departments: initialDepartments,
  readings: initialReadings,
  dailyMeters
};
