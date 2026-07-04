import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { query, closePool } from './database/db';
import { startFollowUpReminderCron } from './services/followUpReminderService';
import {
  startBertDaemon,
  stopBertDaemon,
  isBertDaemonReady,
} from './services/localBullyingAnalysisService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = new Set(
  [
    process.env.FRONTEND_URL,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ].filter(Boolean) as string[]
);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', async (req, res) => {
  try {
    await query('SELECT NOW()');
    res.json({
      status: 'ok',
      message: 'YouMatter API is running',
      database: 'connected',
      bertDaemon: isBertDaemonReady(),
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Database connection failed', database: 'disconnected' });
  }
});

import authRoutes from './routes/authRoutes';
import conversationRoutes from './routes/conversationRoutes';
import caseRoutes from './routes/caseRoutes';
import testRoutes from './routes/testRoutes';
import moodRoutes from './routes/moodRoutes';
import followUpRoutes from './routes/followUpRoutes';
import notificationRoutes from './routes/notificationRoutes';
import badgeRoutes from './routes/badgeRoutes';
import interventionRoutes from './routes/interventionRoutes';

app.use('/api/auth', authRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/followups', followUpRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/interventions', interventionRoutes);

app.get('/api', (req, res) => {
  res.json({
    message: 'YouMatter API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      conversations: '/api/conversations',
      cases: '/api/cases',
      tests: '/api/tests',
      mood: '/api/mood',
      followups: '/api/followups',
      notifications: '/api/notifications',
      badges: '/api/badges',
      interventions: '/api/interventions',
    }
  });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

async function start() {
  try {
    await query('SELECT NOW()');
    console.log('✅ Connected to PostgreSQL database');

    await new Promise<void>((resolve, reject) => {
      const server = app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📚 API docs: http://localhost:${PORT}`);
        startFollowUpReminderCron();
        console.log('⏰ Follow-up reminder cron started (hourly)');
        resolve();
      });

      server.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
          reject(
            new Error(
              `Portul ${PORT} e deja ocupat. Rulează: netstat -ano | findstr :${PORT} apoi taskkill /PID <pid> /F`
            )
          );
        } else {
          reject(err);
        }
      });
    });

    void startBertDaemon();
  } catch (error) {
    stopBertDaemon();
    console.error('❌ Failed to start server:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  stopBertDaemon();
  await closePool();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  stopBertDaemon();
  await closePool();
  process.exit(0);
});

start();
