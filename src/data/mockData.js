const emptyWeek = [0, 0, 0, 0, 0, 0, 0];

export const INITIAL_SUMMARY_METRICS = {
  totalKwh: 148,
  kwhTrend: 0,
  costPerKwh: 8.5,
  totalCost: 1258,
  costTrend: 0,
  potentialSavingsKwh: 0,
  potentialSavingsCost: 0,
  savingsPercentage: 0,
  activeAlertsCount: 0,
  criticalAlertsCount: 0,
  warningAlertsCount: 0,
  campusCarbonSavedKg: 0,
  lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
};

export const WEEKLY_CONSUMPTION_DATA = {
  labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  actual: [148, 148, 148, 148, 148, 26, 26],
  baselineTarget: [296, 296, 296, 296, 296, 52, 52],
  offHoursWaste: emptyWeek
};

const cleanRoom = (id, name, department) => {
  const weekdayTargetKwh = name.startsWith('Classroom') ? 14 : 60;
  const dailyKwh = weekdayTargetKwh / 2;
  return {
  id,
  name,
  building: name.startsWith('Classroom') ? 'Academic Block, 2nd Floor' : 'Laboratory Block',
  department,
  weekdayTargetKwh,
  weekendTargetKwh: name.startsWith('Classroom') ? 3 : 10,
  currentLoadKw: Number((dailyKwh / 24).toFixed(2)),
  dailyKwh,
  baselineKwh: weekdayTargetKwh,
  occupancy: 'Occupied',
  wasteRisk: 'Low',
  primaryLoads: [],
  lastReadingTime: 'Initial average value',
  wasteReason: 'Initial value is set to 50% of the weekday target.'
  };
};

export const ROOMS_DATA = [
  cleanRoom('R-205', 'Classroom 205', 'Computer Science'),
  cleanRoom('R-206', 'Classroom 206', 'Information Technology'),
  cleanRoom('R-207', 'Classroom 207', 'Electronics'),
  cleanRoom('R-208', 'Classroom 208', 'Mathematics'),
  cleanRoom('R-LAB1', 'Lab 1', 'Electrical Engineering'),
  cleanRoom('R-LAB2', 'Lab 2', 'Electronics and Communication'),
  cleanRoom('R-LAB3', 'Lab 3', 'Mechanical Engineering'),
  cleanRoom('R-LAB4', 'Lab 4', 'Civil Engineering')
];

export const INITIAL_ALERTS = [];
export const DEPARTMENT_LEADERBOARD = [];
export const INITIAL_READINGS_TABLE = [];
