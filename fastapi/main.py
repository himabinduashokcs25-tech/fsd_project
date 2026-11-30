import base64
import hashlib
import hmac
import html
import json
import os
from typing import Any

import httpx
from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

EXPRESS_API_URL = os.getenv('EXPRESS_API_URL', 'http://localhost:5000').rstrip('/')
WORKER_USERNAME = os.getenv('WORKER_USERNAME', 'worker1234')
WORKER_PASSWORD = os.getenv('WORKER_PASSWORD', 'redstar1#')
TOKEN_SECRET = os.getenv('WORKER_TOKEN_SECRET', 'change-this-local-secret')
TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN', '').strip()
# Accept both formats in local configuration: TOKEN and botTOKEN.
# The Telegram URL builder below adds the required `bot` prefix exactly once.
if TELEGRAM_BOT_TOKEN.lower().startswith('bot'):
    TELEGRAM_BOT_TOKEN = TELEGRAM_BOT_TOKEN[3:]
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID', '').strip()
LOCAL_HOST_URL = os.getenv('LOCAL_HOST_URL', 'http://localhost:5173')

app = FastAPI(title='PowerShare FastAPI Gateway', version='1.0.0')
app.add_middleware(CORSMiddleware, allow_origins=[os.getenv('FRONTEND_URL', 'http://localhost:5173'), 'http://127.0.0.1:5173'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])


class LoginRequest(BaseModel):
    username: str
    password: str


class TelegramAlertRequest(BaseModel):
    id: str | None = None
    title: str
    location: str
    department: str
    severity: str
    time: str
    wastedKwh: float
    estimatedCost: str
    rootCause: str
    suggestedAction: str


def create_token(username: str) -> str:
    payload = base64.urlsafe_b64encode(json.dumps({'sub': username}).encode()).decode().rstrip('=')
    signature = hmac.new(TOKEN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f'{payload}.{signature}'


def validate_token(authorization: str | None) -> str:
    if not authorization or not authorization.startswith('Bearer '):
        raise HTTPException(status_code=401, detail='Worker login required.')
    try:
        payload, signature = authorization.removeprefix('Bearer ').split('.', 1)
        expected = hmac.new(TOKEN_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature, expected):
            raise ValueError
        decoded = json.loads(base64.urlsafe_b64decode(payload + '=' * (-len(payload) % 4)))
        return decoded['sub']
    except (ValueError, KeyError, json.JSONDecodeError):
        raise HTTPException(status_code=401, detail='Invalid worker session.')


@app.get('/health')
async def health():
    return {'status': 'ok', 'service': 'PowerShare FastAPI Gateway'}


@app.get('/api/telegram/status')
async def telegram_status():
    return {
        'configured': bool(TELEGRAM_BOT_TOKEN.strip() and TELEGRAM_CHAT_ID.strip()),
        'hasBotToken': bool(TELEGRAM_BOT_TOKEN.strip()),
        'hasChatId': bool(TELEGRAM_CHAT_ID.strip()),
        'localHostUrl': LOCAL_HOST_URL,
        'message': 'Telegram configuration loaded.' if TELEGRAM_BOT_TOKEN.strip() and TELEGRAM_CHAT_ID.strip() else 'Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in fastapi/.env, then restart FastAPI.'
    }


@app.post('/auth/login')
async def login(credentials: LoginRequest):
    if not hmac.compare_digest(credentials.username, WORKER_USERNAME) or not hmac.compare_digest(credentials.password, WORKER_PASSWORD):
        raise HTTPException(status_code=401, detail='Invalid worker ID or password.')
    return {'token': create_token(credentials.username), 'username': credentials.username, 'role': 'worker'}


@app.post('/api/worker/readings')
async def worker_reading(request: Request, authorization: str | None = Header(default=None)):
    worker = validate_token(authorization)
    payload = await request.json()
    payload['recordedBy'] = payload.get('recordedBy') or f'Worker Station ({worker})'
    result = await forward('/api/readings', 'POST', payload)
    if result.get('wasteAnomalyDetected') and result.get('generatedAlert'):
        result['telegramNotification'] = await send_telegram_alert(result['generatedAlert'])
    return result


@app.delete('/api/worker/rooms/{room_id}')
async def worker_delete_room(room_id: str, authorization: str | None = Header(default=None)):
    validate_token(authorization)
    return await forward(f'/api/rooms/{room_id}', 'DELETE')


@app.post('/api/worker/rooms')
async def worker_add_room(request: Request, authorization: str | None = Header(default=None)):
    worker = validate_token(authorization)
    payload = await request.json()
    payload['createdBy'] = worker
    return await forward('/api/rooms', 'POST', payload)


async def send_telegram_alert(alert_data: dict[str, Any]):
    """Send an automatic alert without making a missing Telegram config break readings."""
    try:
        result = await notify_telegram(TelegramAlertRequest(**alert_data))
        return {'sent': True, **result}
    except HTTPException as error:
        return {'sent': False, 'reason': error.detail}
    except httpx.HTTPError as error:
        return {'sent': False, 'reason': f'Telegram network error: {error.__class__.__name__}'}
    except Exception:
        return {'sent': False, 'reason': 'Telegram notification failed unexpectedly.'}


@app.post('/api/telegram/notify')
async def notify_telegram(alert: TelegramAlertRequest):
    if not TELEGRAM_BOT_TOKEN.strip() or not TELEGRAM_CHAT_ID.strip():
        raise HTTPException(status_code=503, detail='Telegram bot is not configured. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.')

    alert_link = f'{LOCAL_HOST_URL.rstrip("/")}/?alert={alert.id or "latest"}'
    message = (
        f'<b>⚡ PowerShare Energy Alert</b>\n\n'
        f'<b>{html.escape(alert.severity)} SEVERITY</b> — {html.escape(alert.title)}\n'
        f'<b>Location:</b> {html.escape(alert.location)}\n'
        f'<b>Department:</b> {html.escape(alert.department)}\n'
        f'<b>Time:</b> {html.escape(alert.time)}\n\n'
        f'<b>Wasted energy:</b> {alert.wastedKwh:g} kWh\n'
        f'<b>Avoidable loss:</b> {html.escape(alert.estimatedCost)}\n\n'
        f'<b>Root cause:</b> {html.escape(alert.rootCause)}\n\n'
        f'<b>Recommended action:</b> {html.escape(alert.suggestedAction)}'
    )
    payload = {
        'chat_id': TELEGRAM_CHAT_ID,
        'text': message,
        'parse_mode': 'HTML',
        'disable_web_page_preview': False,
    }
    # Telegram rejects HTTP localhost URLs in inline keyboard buttons.
    # Keep the button for public HTTPS deployments, but send local alerts without it.
    if LOCAL_HOST_URL.lower().startswith('https://'):
        payload['reply_markup'] = {
            'inline_keyboard': [[{'text': 'Open PowerShare alert', 'url': alert_link}]]
        }
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.post(f'https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN.strip()}/sendMessage', json=payload)
    result = response.json()
    if response.status_code >= 400 or not result.get('ok'):
        raise HTTPException(status_code=502, detail=result.get('description', 'Telegram notification failed.'))
    return {'success': True, 'message': 'Telegram alert sent successfully.', 'telegramMessageId': result['result']['message_id']}


@app.api_route('/api/{path:path}', methods=['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
async def proxy_api(path: str, request: Request):
    body = await request.json() if request.method in {'POST', 'PUT', 'PATCH'} else None
    return await forward(f'/api/{path}', request.method, body, request.query_params)


async def forward(path: str, method: str, body: Any = None, query: Any = None):
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.request(method, f'{EXPRESS_API_URL}{path}', params=query, json=body)
    try:
        data = response.json()
    except ValueError:
        data = {'message': response.text}
    if response.status_code >= 400:
        raise HTTPException(status_code=response.status_code, detail=data.get('message', 'Upstream API request failed'))
    return data
