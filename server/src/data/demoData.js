/**
 * PowerShare — Campus Energy Waste Analyzer
 * In-Memory Demo Data Store (Milestone 2)
 *
 * NOTE: All data below is SIMULATED DEMO DATA created for college academic
 * presentation and demonstration purposes. These are synthetic values, not
 * certified physical utility meter measurements. Estimated potential savings
 * represent algorithmic projections, not guaranteed or verified fiscal savings.
 */

// Summary metrics displayed on the dashboard
const initialDashboardMetrics = {
  dataSource: 'DEMO_DATA (Simulated Campus Grid Telemetry)',
  isSimulated: true,
  disclaimer: 'All metrics are simulated demo figures for academic demonstration. Not verified utility readings.',
  totalKwh: 14820,
  kwhTrendPercent: -4.2,
  costPerKwh: 8.50, // Tariff in INR (₹) per unit
  currency: 'INR',
  currencySymbol: '₹',
  totalCost: 125970, // 14,820 * 8.50
  costTrendPercent: -3.8,
  potentialSavingsKwh: 2840, // 19.1% reducible waste projection
  potentialSavingsCost: 24140,
  savingsPercentage: 19.1,
  activeAlertsCount: 5,
  criticalAlertsCount: 2,
  warningAlertsCount: 3,
  campusCarbonSavedKg: 1185,
  weeklyConsumption: {
    labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    actualKwh: [2450, 2680, 2810, 2590, 2420, 1120, 750],
    baselineTargetKwh: [2100, 2150, 2150, 2100, 2050, 950, 600],
    offHoursWasteKwh: [480, 560, 620, 440, 490, 310, 220]
  },
  lastUpdated: new Date().toISOString()
};

// Room-wise energy consumption and occupancy status
const initialRooms = [
  {
    id: 'R-101',
    name: 'Advanced Computing Lab 302',
    building: 'CS Block, 3rd Floor',
    department: 'Computer Science',
    currentLoadKw: 6.8,
    dailyKwh: 84.5,
    baselineKwh: 52.0,
    occupancy: 'Vacant',
    wasteRisk: 'High',
    primaryLoads: ['45 Desktop PCs', '2x 2-Ton Inverter ACs', 'Overhead Fluorescent Lighting'],
    lastReadingTime: '10 mins ago',
    wasteReason: 'AC and 18 workstations left running during zero-occupancy overnight interval.'
  },
  {
    id: 'R-102',
    name: 'Central Library - Reading Hall East',
    building: 'Knowledge Hub, 2nd Floor',
    department: 'Central Facilities',
    currentLoadKw: 5.2,
    dailyKwh: 76.2,
    baselineKwh: 68.0,
    occupancy: 'Occupied (42 students)',
    wasteRisk: 'Medium',
    primaryLoads: ['Central Chiller Ducts', 'Ambient LED fixtures', 'Charging Hubs'],
    lastReadingTime: '5 mins ago',
    wasteReason: 'Perimeter daylight sensors overridden; blinds closed with full lighting active.'
  },
  {
    id: 'R-103',
    name: 'Mechanical CAD/CAM Studio',
    building: 'Engineering Workshop 1',
    department: 'Mechanical Engg',
    currentLoadKw: 4.1,
    dailyKwh: 58.0,
    baselineKwh: 45.0,
    occupancy: 'Vacant',
    wasteRisk: 'High',
    primaryLoads: ['3D Printers idle stand-by', 'Exhaust Blowers', 'Workstations'],
    lastReadingTime: '15 mins ago',
    wasteReason: 'Industrial exhaust ventilation left active 4 hours after lab session ended.'
  },
  {
    id: 'R-104',
    name: 'Auditorium Magna',
    building: 'Convention Block, Ground Floor',
    department: 'Administration',
    currentLoadKw: 1.2,
    dailyKwh: 22.0,
    baselineKwh: 18.0,
    occupancy: 'Vacant',
    wasteRisk: 'Low',
    primaryLoads: ['Stage Audio Rig Standby', 'Emergency Egress Lights'],
    lastReadingTime: '25 mins ago',
    wasteReason: 'Nominal standby baseline within acceptable college thresholds.'
  },
  {
    id: 'R-105',
    name: 'Biotechnology Wet Lab & Incubator Hub',
    building: 'Bio Sciences Wing, 1st Floor',
    department: 'Biotechnology',
    currentLoadKw: 7.9,
    dailyKwh: 98.4,
    baselineKwh: 92.0,
    occupancy: 'Occupied (6 researchers)',
    wasteRisk: 'Low',
    primaryLoads: ['Centrifuges', 'Ultra-low Temperature Freezers', 'Cleanroom HVAC'],
    lastReadingTime: '2 mins ago',
    wasteReason: 'High continuous load justified by active thermal sample preservation.'
  },
  {
    id: 'R-106',
    name: 'Faculty Lounge & Conference Room B',
    building: 'Admin Block, 2nd Floor',
    department: 'Administration',
    currentLoadKw: 3.4,
    dailyKwh: 41.5,
    baselineKwh: 24.0,
    occupancy: 'Vacant',
    wasteRisk: 'High',
    primaryLoads: ['Split AC (18°C setpoint)', 'Smart TV in Standby', 'Coffee Machine Heater'],
    lastReadingTime: '12 mins ago',
    wasteReason: 'Split AC running at lowest thermostat setting in unreserved room.'
  }
];

// Active Energy-Waste Alerts with understandable explanations
const initialAlerts = [
  {
    id: 'ALT-801',
    title: 'Severe Overnight AC Vampire Draw',
    location: 'Advanced Computing Lab 302 (CS Block)',
    department: 'Computer Science',
    severity: 'Critical',
    time: 'Today, 02:45 AM',
    wastedKwh: 28.5,
    estimatedCost: '₹242.25',
    rootCause: 'HVAC scheduler failed to auto-trigger shutdown. Two 2-ton cassette AC units ran continuously for 7.5 hours while PIR motion sensors detected zero occupancy.',
    suggestedAction: 'Send automated power cut-off pulse via smart relay and alert lab technician.',
    status: 'Active'
  },
  {
    id: 'ALT-802',
    title: 'Off-Hours High Idle Standby Load',
    location: 'Mechanical CAD/CAM Studio',
    department: 'Mechanical Engg',
    severity: 'High',
    time: 'Today, 04:15 AM',
    wastedKwh: 16.4,
    estimatedCost: '₹139.40',
    rootCause: 'Heavy industrial fume exhaust fan (3.5 kW) and pneumatic compressor left energized overnight following late evening design fabrication project.',
    suggestedAction: 'Notify workshop superintendent to trip secondary power bus.',
    status: 'Active'
  },
  {
    id: 'ALT-803',
    title: 'Thermostat Setpoint Sub-Cooling Conflict',
    location: 'Faculty Lounge & Conference Room B',
    department: 'Administration',
    severity: 'Medium',
    time: 'Today, 11:30 AM',
    wastedKwh: 12.0,
    estimatedCost: '₹102.00',
    rootCause: 'AC thermostat dialed down to 18°C while adjacent balcony windows are ajar. Thermal exchange creates an estimated 42% continuous energy dissipation.',
    suggestedAction: 'Issue push alert to departmental coordinator to enforce 24°C eco-standard.',
    status: 'Active'
  },
  {
    id: 'ALT-804',
    title: 'Daylight Harvesting Sensor Overridden',
    location: 'Central Library - East Wing',
    department: 'Central Facilities',
    severity: 'Low',
    time: 'Today, 01:10 PM',
    wastedKwh: 9.8,
    estimatedCost: '₹83.30',
    rootCause: 'Natural lux levels exceed 650 lx at solar noon, but all 6 circuits of 48W LED fixtures are manually switched on.',
    suggestedAction: 'Switch lighting bus to autonomous photodiode threshold mode.',
    status: 'Investigating'
  },
  {
    id: 'ALT-805',
    title: 'Unattended Audiovisual Equipment Load',
    location: 'Seminar Hall 1 (Science Block)',
    department: 'Electrical & Electronics',
    severity: 'Medium',
    time: 'Yesterday, 07:20 PM',
    wastedKwh: 14.2,
    estimatedCost: '₹120.70',
    rootCause: 'Laser projector (450W) and central stage spotlights left operating for 6 hours following student society rehearsal.',
    suggestedAction: 'Implement auto-standby 15-minute HDMI idle timer on AV switcher.',
    status: 'Resolved'
  }
];

// Department leaderboard data
const initialDepartments = [
  {
    rank: 1,
    department: 'Electrical & Electronics Engineering',
    head: 'Dr. S. Ramanathan',
    roomsCount: 14,
    monthlyConsumptionKwh: 3420,
    energySavedPercent: 24.5,
    efficiencyScore: '96/100',
    tier: 'Eco Champion',
    badgeColor: 'emerald',
    trend: 'up',
    keyAction: 'Adopted automated IoT relay cutoffs at 6:00 PM for all senior research benches.'
  },
  {
    rank: 2,
    department: 'Biotechnology & Bio-Engineering',
    head: 'Dr. Priya Varma',
    roomsCount: 11,
    monthlyConsumptionKwh: 4890,
    energySavedPercent: 18.2,
    efficiencyScore: '89/100',
    tier: 'Gold Conserver',
    badgeColor: 'teal',
    trend: 'up',
    keyAction: 'Consolidated ultra-low freezers into a shared chilled cold room.'
  },
  {
    rank: 3,
    department: 'Civil & Environmental Engineering',
    head: 'Prof. K. Anand',
    roomsCount: 9,
    monthlyConsumptionKwh: 2150,
    energySavedPercent: 14.8,
    efficiencyScore: '84/100',
    tier: 'Silver Saver',
    badgeColor: 'blue',
    trend: 'same',
    keyAction: 'Maximised natural courtyard ventilation, reducing fan runtime by 30%.'
  },
  {
    rank: 4,
    department: 'Computer Science & Engineering',
    head: 'Dr. Rajeshwari M.',
    roomsCount: 22,
    monthlyConsumptionKwh: 7650,
    energySavedPercent: 9.4,
    efficiencyScore: '76/100',
    tier: 'Needs Optimization',
    badgeColor: 'amber',
    trend: 'down',
    keyAction: 'Lab 302 and AI cluster idle overnight power requires immediate policy enforcement.'
  },
  {
    rank: 5,
    department: 'Mechanical Engineering',
    head: 'Prof. V. Deshmukh',
    roomsCount: 16,
    monthlyConsumptionKwh: 6980,
    energySavedPercent: 5.1,
    efficiencyScore: '68/100',
    tier: 'Action Required',
    badgeColor: 'rose',
    trend: 'down',
    keyAction: 'Pneumatics & workshop machines frequently left in ready state past working shifts.'
  }
];

// Sample readings table
const initialReadings = [
  {
    id: 'MET-10492',
    timestamp: '2026-10-21 15:15',
    room: 'Advanced Computing Lab 302',
    department: 'Computer Science',
    kwh: 6.84,
    voltage: 231.2,
    powerFactor: 0.94,
    status: 'Anomaly Detected',
    recordedBy: 'Smart Meter IoT-03'
  },
  {
    id: 'MET-10491',
    timestamp: '2026-10-21 15:00',
    room: 'Central Library - East Wing',
    department: 'Central Facilities',
    kwh: 5.18,
    voltage: 229.8,
    powerFactor: 0.98,
    status: 'Normal',
    recordedBy: 'Smart Meter IoT-11'
  },
  {
    id: 'MET-10490',
    timestamp: '2026-10-21 14:45',
    room: 'Biotechnology Wet Lab',
    department: 'Biotechnology',
    kwh: 7.92,
    voltage: 230.5,
    powerFactor: 0.96,
    status: 'Normal',
    recordedBy: 'Smart Meter IoT-07'
  },
  {
    id: 'MET-10489',
    timestamp: '2026-10-21 14:30',
    room: 'Mechanical CAD/CAM Studio',
    department: 'Mechanical Engg',
    kwh: 4.12,
    voltage: 228.4,
    powerFactor: 0.88,
    status: 'High Waste Risk',
    recordedBy: 'Smart Meter IoT-09'
  },
  {
    id: 'MET-10488',
    timestamp: '2026-10-21 14:15',
    room: 'Auditorium Magna',
    department: 'Administration',
    kwh: 1.20,
    voltage: 230.1,
    powerFactor: 0.95,
    status: 'Optimal',
    recordedBy: 'Manual Log (Staff)'
  },
  {
    id: 'MET-10487',
    timestamp: '2026-10-21 14:00',
    room: 'Faculty Lounge & Conf B',
    department: 'Administration',
    kwh: 3.42,
    voltage: 232.0,
    powerFactor: 0.91,
    status: 'Sub-cooling Warning',
    recordedBy: 'Smart Meter IoT-02'
  }
];

// Export in-memory mutable data references for Milestone 2
module.exports = {
  dashboardMetrics: initialDashboardMetrics,
  rooms: initialRooms,
  alerts: initialAlerts,
  departments: initialDepartments,
  readings: initialReadings
};
