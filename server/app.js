import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import matchesRouter from './routes/matches.js';
import newsRouter from './routes/news.js';
import contestsRouter from './routes/contests.js';
import leaderboardRouter from './routes/leaderboard.js';
import authRouter from './routes/auth.js';
import { attachUser } from './services/authService.js';
import { seedDatabase } from './seed/seedData.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(attachUser);

let dbReadyPromise = null;
let isSeeded = false;

export async function ensureDbConnected() {
  if (mongoose.connection.readyState === 1 && isSeeded) {
    return;
  }

  if (!dbReadyPromise) {
    dbReadyPromise = (async () => {
      const mongoUri = process.env.MONGODB_URI;

      if (!mongoUri) {
        throw new Error(
          'MONGODB_URI is not set. Add your MongoDB Atlas connection string to server/.env or Vercel Environment Variables'
        );
      }

      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');
      }

      if (!isSeeded) {
        await seedDatabase();
        isSeeded = true;
        console.log('Database seeded with Dream11 prototype data');
      }
    })().catch((err) => {
      dbReadyPromise = null;
      throw err;
    });
  }

  return dbReadyPromise;
}

app.get('/api/health', async (_req, res) => {
  try {
    await ensureDbConnected();
    res.json({
      status: 'ok',
      dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      dbState: 'disconnected',
      error: err.message,
    });
  }
});

app.use('/api', async (_req, res, next) => {
  try {
    await ensureDbConnected();
    next();
  } catch (err) {
    res.status(500).json({ error: err.message || 'Database initialization failed' });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/news', newsRouter);
app.use('/api/contests', contestsRouter);
app.use('/api/leaderboard', leaderboardRouter);

export default app;
