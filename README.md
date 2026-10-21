# PowerShare — Campus Energy Waste Analyzer ⚡

An intelligent, modern, responsive frontend dashboard designed for college campus energy waste monitoring, anomaly forensics, and sustainability analytics.

---

## 🚀 Features Included

1. **Collapsible & Responsive Navigation Sidebar**:
   - Navigation links: **Overview**, **Rooms**, **Energy Readings**, **Alerts**, **Departments**, and **Reports**.
   - Active alert counter badge and IoT Gateway connectivity status.
2. **Summary KPI Metrics Cards**:
   - Total Campus Energy Consumption (`14,820 kWh` with week-on-week trend).
   - Estimated Electricity Cost (`₹1,25,970` based on `₹8.50/kWh` tariff).
   - Identified Potential Savings (`2,840 kWh` / `₹24,140`, 19.1% reducible waste).
   - Active Energy Waste Alerts (`5 Active Anomalies`).
3. **Interactive Weekly Electricity Consumption Chart (Chart.js)**:
   - Built with `Chart.js` and `react-chartjs-2`.
   - Visualizes Daily Campus Load (Mon–Sun) comparing **Actual Consumption**, **Target Baseline**, and **Off-Hours Waste**.
   - Toggle between **Line Chart** and **Bar Chart** views with detailed tooltips and cost calculations.
4. **Room-Wise Energy Consumption & Waste Comparison**:
   - Compares rooms across campus (CS Block Lab 302, CAD/CAM Studio, Central Library, etc.).
   - Visual benchmark progress bars showing daily kWh vs baseline target.
   - Correlates energy draw with PIR motion occupancy sensors (Occupied vs Vacant).
   - Expandable root cause diagnostics for high-waste facilities.
5. **Energy-Waste Alerts & Root Cause Explanation Panel**:
   - Flags anomalies like **Overnight AC Vampire Draw**, **Unscheduled Projector Load**, **HVAC Sub-cooling Conflict**, and **Daylight Sensor Overrides**.
   - Shows detailed root causes and recommended corrective actions.
   - Interactive **"Mark Resolved"** and **"Notify Dept"** buttons with real-time feedback.
6. **Department Energy-Saving Leaderboard**:
   - Ranks campus departments by monthly reduction percentage and audit scores.
   - Highlights Eco Champions, Gold Conservers, and departments requiring intervention.
7. **Interactive "Add Energy Reading" Modal**:
   - Form to log new sub-meter readings (Room, Department, kWh, Voltage, Power Factor, Occupancy).
   - Includes automatic anomaly detection: entering high loads on vacant facilities flags a waste alert dynamically.
8. **Demo Data Presentation Mode**:
   - Realistic synthetic telemetry tailored for college presentations with clear demo indicators.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite 5
- **Styling**: Tailwind CSS 3 with custom glassmorphism and animations
- **Charts**: Chart.js 4 + react-chartjs-2
- **Icons**: Lucide React
- **Typography**: Plus Jakarta Sans

---

## 💻 Commands to Run the Application

In your terminal from the project folder:

```bash
# 1. Start the Vite development server
npm run dev

# 2. Or build and preview production release
npm run build
npm run preview
```

Open your browser at: **`http://localhost:5173`**
