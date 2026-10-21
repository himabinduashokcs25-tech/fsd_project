# PowerShare Backend API Server ⚡ (Milestone 2)

Node.js and Express backend REST API for **PowerShare — Campus Energy Waste Analyzer**.

> **⚠️ DEMO DATA NOTICE:** All endpoints return simulated college campus IoT telemetry for presentation and academic demonstration. No physical IoT hardware is connected. Potential savings are algorithmic projections, not verified financial audits.

---

## 📁 Architecture & Folder Structure

```
server/
├── package.json          # Node dependencies & scripts
├── .env                  # Port & CORS configuration
├── .env.example          # Template environment file
├── README.md             # Backend documentation
└── src/
    ├── index.js          # Express app entry point & route registration
    ├── data/
    │   └── demoData.js   # In-memory demo data store
    └── routes/
        ├── health.js      # GET /api/health
        ├── dashboard.js   # GET /api/dashboard
        ├── rooms.js       # GET /api/rooms
        ├── readings.js    # GET /api/readings, POST /api/readings
        ├── alerts.js      # GET /api/alerts, PATCH /api/alerts/:id/resolve
        └── departments.js # GET /api/departments
```

---

## 🚀 How to Run the Server

From the project root:

```bash
cd server
npm start
```

Or for development mode with automatic reload on file changes:

```bash
npm run dev
```

The server will start on: **`http://localhost:5000`**

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Check if server is running and healthy |
| `GET` | `/api/dashboard` | Overall campus consumption, cost, potential savings, and active alerts |
| `GET` | `/api/rooms` | Room-wise consumption, occupancy state, baseline, and waste risk |
| `GET` | `/api/readings` | Historical sample telemetry readings log |
| `POST` | `/api/readings` | Submit a new reading with validation & automated anomaly waste detection |
| `GET` | `/api/alerts` | Active and past energy waste alerts with root cause explanations |
| `PATCH` | `/api/alerts/:id/resolve` | Mark an alert as resolved |
| `GET` | `/api/departments` | Department energy-saving leaderboard and efficiency audit scores |
