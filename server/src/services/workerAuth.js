/**
 * PowerShare — Worker Authentication Helper
 * Compatible with FastAPI HMAC-SHA256 bearer tokens.
 */

const crypto = require('crypto');

function getWorkerConfig() {
  return {
    username: process.env.WORKER_USERNAME || 'worker1234',
    password: process.env.WORKER_PASSWORD || 'redstar1#',
    secret: process.env.WORKER_TOKEN_SECRET || 'change-this-local-secret'
  };
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function createWorkerToken(username) {
  const { secret } = getWorkerConfig();
  const payload = Buffer.from(JSON.stringify({ sub: username })).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return `${payload}.${signature}`;
}

function validateWorkerToken(authorizationHeader) {
  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    const err = new Error('Worker login required.');
    err.statusCode = 401;
    throw err;
  }

  try {
    const { secret } = getWorkerConfig();
    const token = authorizationHeader.slice('Bearer '.length);
    const dotIndex = token.indexOf('.');
    if (dotIndex === -1) throw new Error('Malformed token');

    const payload = token.slice(0, dotIndex);
    const signature = token.slice(dotIndex + 1);
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    if (!safeEqual(signature, expected)) {
      throw new Error('Signature mismatch');
    }

    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.sub) throw new Error('Missing subject');
    return decoded.sub;
  } catch {
    const err = new Error('Invalid worker session.');
    err.statusCode = 401;
    throw err;
  }
}

module.exports = {
  getWorkerConfig,
  safeEqual,
  createWorkerToken,
  validateWorkerToken
};
