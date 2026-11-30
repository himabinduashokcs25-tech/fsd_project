import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { app, ensureMongoInitialized } = require('../server/src/index.js');

export default async function handler(req, res) {
  try {
    await ensureMongoInitialized();
  } catch (error) {
    console.error('MongoDB initialization failed:', error.message);
    if (process.env.MONGO_REQUIRED === 'true') {
      return res.status(500).json({ success: false, message: 'Database connection failed.' });
    }
  }
  return app(req, res);
}
