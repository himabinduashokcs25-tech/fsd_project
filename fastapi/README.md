# PowerShare FastAPI gateway

This service authenticates the worker station and proxies the shared dashboard API to the existing Express data service.

```powershell
cd "C:\Users\HP\Documents\Power share\fastapi"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Worker station: `http://localhost:5173/worker`

Default development login: `worker1234` / `redstar1#`. Set `WORKER_USERNAME` and `WORKER_PASSWORD` in the environment before production use.

For technician Telegram alerts, create a bot with BotFather, start a chat with it, and set `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, and `LOCAL_HOST_URL` in the FastAPI environment. Worker readings now send an automatic Telegram notification whenever a configured target is exceeded; the dashboard `Notify Dept` button remains available for manual alerts.

Configured daily targets (meter cycle: 06:00 to 06:00, server local time):

- Rooms 205, 206, 207, and 208: 14 kWh Monday–Friday; 3 kWh Saturday–Sunday.
- Labs 1, 2, 3, and 4: 60 kWh Monday–Friday; 10 kWh Saturday–Sunday.

The daily total is kept in the local in-memory demo store and resets automatically at 06:00. Configure Telegram in `fastapi/.env` (copy from `fastapi/.env.example`) before restarting the FastAPI service.
