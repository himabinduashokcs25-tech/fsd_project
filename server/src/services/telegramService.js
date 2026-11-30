/**
 * PowerShare — Telegram Bot Notification Service
 * Sends formatted HTML alerts to the configured Telegram technician chat.
 */

function normalizeBotToken(rawToken = process.env.TELEGRAM_BOT_TOKEN || '') {
  let token = String(rawToken).trim();
  if (token.toLowerCase().startsWith('bot')) {
    token = token.slice(3);
  }
  return token;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolvePublicUrl(req) {
  const explicit =
    process.env.PUBLIC_URL ||
    process.env.LOCAL_HOST_URL ||
    process.env.FRONTEND_URL ||
    '';

  if (explicit && !explicit.includes('localhost') && !explicit.includes('127.0.0.1')) {
    return explicit.replace(/\/+$/, '');
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`.replace(/\/+$/, '');
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/+$/, '');
  }

  const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host;
  if (host && !String(host).includes('localhost') && !String(host).includes('127.0.0.1')) {
    const proto = req?.headers?.['x-forwarded-proto'] || 'https';
    return `${proto}://${host}`.replace(/\/+$/, '');
  }

  return (explicit || 'http://localhost:5173').replace(/\/+$/, '');
}

function getTelegramConfig(req) {
  const botToken = normalizeBotToken();
  const chatId = String(process.env.TELEGRAM_CHAT_ID || '').trim();
  const publicUrl = resolvePublicUrl(req);
  const configured = Boolean(botToken && chatId);

  return {
    configured,
    hasBotToken: Boolean(botToken),
    hasChatId: Boolean(chatId),
    publicUrl,
    localHostUrl: publicUrl,
    message: configured
      ? 'Telegram configuration loaded.'
      : 'Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID environment variables.'
  };
}

async function sendTelegramNotification(alert, req) {
  const botToken = normalizeBotToken();
  const chatId = String(process.env.TELEGRAM_CHAT_ID || '').trim();

  if (!botToken || !chatId) {
    const err = new Error('Telegram bot is not configured. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.');
    err.statusCode = 503;
    throw err;
  }

  const publicUrl = resolvePublicUrl(req);
  const alertLink = `${publicUrl}/?alert=${encodeURIComponent(alert.id || 'latest')}`;
  const wastedKwh = Number(alert.wastedKwh);
  const formattedWasted = Number.isFinite(wastedKwh) ? String(wastedKwh) : escapeHtml(alert.wastedKwh);

  const message =
    `<b>⚡ PowerShare Energy Alert</b>\n\n` +
    `<b>${escapeHtml(alert.severity)} SEVERITY</b> — ${escapeHtml(alert.title)}\n` +
    `<b>Location:</b> ${escapeHtml(alert.location)}\n` +
    `<b>Department:</b> ${escapeHtml(alert.department)}\n` +
    `<b>Time:</b> ${escapeHtml(alert.time)}\n\n` +
    `<b>Wasted energy:</b> ${formattedWasted} kWh\n` +
    `<b>Avoidable loss:</b> ${escapeHtml(alert.estimatedCost)}\n\n` +
    `<b>Root cause:</b> ${escapeHtml(alert.rootCause)}\n\n` +
    `<b>Recommended action:</b> ${escapeHtml(alert.suggestedAction)}`;

  const payload = {
    chat_id: chatId,
    text: message,
    parse_mode: 'HTML',
    disable_web_page_preview: false
  };

  if (publicUrl.toLowerCase().startsWith('https://')) {
    payload.reply_markup = {
      inline_keyboard: [[{ text: 'Open PowerShare alert', url: alertLink }]]
    };
  }

  const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000)
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    const err = new Error(result.description || 'Telegram notification failed.');
    err.statusCode = 502;
    throw err;
  }

  return {
    success: true,
    message: 'Telegram alert sent successfully.',
    telegramMessageId: result.result?.message_id
  };
}

async function sendTelegramAlertSafe(alertData, req) {
  try {
    const result = await sendTelegramNotification(alertData, req);
    return { sent: true, ...result };
  } catch (error) {
    return {
      sent: false,
      reason: error.message || 'Telegram notification failed.'
    };
  }
}

module.exports = {
  getTelegramConfig,
  sendTelegramNotification,
  sendTelegramAlertSafe
};
