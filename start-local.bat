@echo off
set "ROOT=%~dp0"
echo Starting PowerShare local services...
start "PowerShare Express API" /D "%ROOT%" cmd /k "node server\src\index.js"
set "FASTAPI_ENV_FILE="
if exist "%ROOT%fastapi\.env" set "FASTAPI_ENV_FILE=--env-file .env"
start "PowerShare FastAPI" /D "%ROOT%fastapi" cmd /k "set PYTHONPATH=%ROOT%fastapi\vendor&& .venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 %FASTAPI_ENV_FILE%"
start "PowerShare Frontend" /D "%ROOT%" cmd /k "node serve_dist.mjs dist 5173"
timeout /t 5 /nobreak >nul
start "" http://localhost:5173/
echo Main website: http://localhost:5173/
echo Worker station: http://localhost:5173/worker
echo FastAPI: http://localhost:8000/health
echo Express API: http://localhost:5000/api/health
echo Keep the three service windows open.
pause
