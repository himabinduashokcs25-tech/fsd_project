# PowerShare Backend API Server ⚡

Node.js and Express backend REST API for **PowerShare — Campus Energy Waste Analyzer**.

The backend stores only Classrooms 205–208 and Labs 1–4. MongoDB persistence is optional for local development and required for a permanent deployment.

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
    │   └── demoData.js   # Clean classroom/lab seed data and fallback store
    ├── db/
    │   └── mongo.js      # MongoDB connection, seed loading, and persistence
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
npm install
npm start
```

Or for development mode with automatic reload on file changes:

```bash
npm run dev
```

The server will start on: **`http://localhost:5000`**. Without `MONGO_URI`, it uses the local in-memory store. With `MONGO_URI`, it loads and persists data in MongoDB.

### MongoDB configuration

Copy `server/.env.example` to `server/.env` and set:

```env
MONGO_URI=mongodb://127.0.0.1:27017
MONGO_DB_NAME=powershare
MONGO_REQUIRED=false
```

For MongoDB Atlas, use the connection string provided by Atlas. Keep the URI in `.env`; never commit it to GitHub.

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
