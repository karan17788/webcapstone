import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import authRoutes from './routes/auth.js';
import workspaceRoutes from './routes/workspace.js';
import workspaceManagementRoutes from './routes/workspaces.js';
import insightsRoutes from './routes/insights.js';
import goalsRoutes from './routes/goals.js';
import { errorHandler, notFound } from './middleware/errors.js';

const app = express();
const port = Number(process.env.PORT || 5000);
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean)
]);

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters');
}

app.disable('x-powered-by');
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
const healthCheck = (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  return res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'error',
    message: connected ? 'SprintFlow API is running' : 'Database connection is unavailable'
  });
};
app.get('/health', healthCheck);
app.get('/api/health', healthCheck);
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth', authRoutes);
app.use('/api', workspaceManagementRoutes);
app.use('/api', workspaceRoutes);
app.use('/api', insightsRoutes);
app.use('/api', goalsRoutes);
app.use(notFound);
app.use(errorHandler);

connectDatabase()
  .then(() => app.listen(port, '0.0.0.0', () => console.log(`SprintFlow API listening on port ${port}`)))
  .catch((error) => {
    console.error('Failed to start SprintFlow API', error instanceof Error ? error.message : 'Unknown startup error');
    process.exitCode = 1;
  });
