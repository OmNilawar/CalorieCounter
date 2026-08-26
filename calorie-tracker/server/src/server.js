import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import cors from 'cors';
import apiLimiter from './middleware/rateLimiter.js';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
// Telegram router is imported dynamically after dotenv loads to ensure
// `process.env.TELEGRAM_BOT_TOKEN` is available before the module initializes.
import authRouter from './routes/auth.js';
import errorHandler from './utils/errorHandler.js';

// Load the server/.env file relative to this source file to avoid cwd issues
let envPath = new URL('../.env', import.meta.url).pathname;
// On Windows the pathname may start with a leading slash like '/C:/path',
// strip it when present so fs.existsSync works correctly.
if (process.platform === 'win32' && envPath.startsWith('/') && /^[A-Za-z]:/.test(envPath.slice(1,3))) {
  envPath = envPath.slice(1);
}
console.log('Resolved server .env path:', envPath, 'exists=', fs.existsSync(envPath));
dotenv.config({ path: envPath });

const app = express();
app.use(cors());
// Allow larger JSON bodies for image uploads (base64 payloads)
app.use(express.json({ limit: '10mb' }));
app.use(apiLimiter);
// Routes
// Import telegram router after dotenv runs to allow telegramService to read env.
const telegramRouter = (await import('./routes/telegram.js')).default;
app.use('/api/telegram', telegramRouter);
app.use('/api/auth', authRouter);
app.use('/api/meals', (await import('./routes/meals.js')).default);
app.use('/api/users', (await import('./routes/users.js')).default);
app.use('/api/dashboard', (await import('./routes/dashboard.js')).default);
app.use('/api/debug', (await import('./routes/debug.js')).default);

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch(err => {
  console.error('Failed to start', err);
  process.exit(1);
});
