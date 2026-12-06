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
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(attachUser);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth', authRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/news', newsRouter);
app.use('/api/contests', contestsRouter);
app.use('/api/leaderboard', leaderboardRouter);

async function startServer() {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not set. Add your MongoDB Atlas connection string to server/.env');
    }

    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    await seedDatabase();
    console.log('Database seeded with Dream11 prototype data');

    app.listen(PORT, () => {
      console.log(`Dream11 server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
