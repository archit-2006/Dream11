import express from 'express';
import Match from '../models/Match.js';
import {
  fetchSportmonksMatches,
  fetchSportmonksMatchDetail,
  isSportmonksConfigured,
} from '../services/sportmonksService.js';
import {
  fetchEntitysportMatches,
  fetchEntitysportMatchDetail,
  isEntitysportConfigured,
} from '../services/entitysportService.js';
import { generateCricketAnimationSpec } from '../services/animationAiService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    let matches = await Match.find().sort({ createdAt: 1 }).lean();

    let externalCricket = null;
    if (isEntitysportConfigured()) {
      try {
        externalCricket = await fetchEntitysportMatches();
      } catch (err) {
        console.warn('EntitySport fetch failed, checking fallback:', err.message);
      }
    }

    if (!externalCricket && isSportmonksConfigured()) {
      try {
        externalCricket = await fetchSportmonksMatches();
      } catch (err) {
        console.warn('Sportmonks fetch failed, falling back to MongoDB:', err.message);
      }
    }

    if (externalCricket && externalCricket.length > 0) {
      const nonCricket = matches.filter((m) => m.sport !== 'Cricket');
      const hasExternalLive = externalCricket.some((m) => m.status === 'live');
      const hasExternalUpcoming = externalCricket.some((m) => m.status === 'upcoming');
      const fallbackLiveCricket = hasExternalLive
        ? []
        : matches.filter((m) => m.sport === 'Cricket' && m.status === 'live');
      const fallbackUpcomingCricket = hasExternalUpcoming
        ? []
        : matches.filter((m) => m.sport === 'Cricket' && m.status === 'upcoming');
      matches = [
        ...fallbackLiveCricket,
        ...fallbackUpcomingCricket,
        ...externalCricket,
        ...nonCricket,
      ];
    }

    if (req.query.status) {
      matches = matches.filter((m) => m.status === req.query.status);
    }
    if (req.query.sport) {
      matches = matches.filter((m) => m.sport === req.query.sport);
    }
    if (req.query.popular === 'true') {
      matches = matches.filter((m) => m.isPopular);
    }

    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch matches' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (id.startsWith('es_')) {
      const matchId = id.slice(3);
      const esMatch = await fetchEntitysportMatchDetail(matchId);
      if (!esMatch) {
        return res.status(404).json({ error: 'Match not found on EntitySport' });
      }
      return res.json(esMatch);
    }

    if (id.startsWith('sm_')) {
      const fixtureId = id.slice(3);
      const smMatch = await fetchSportmonksMatchDetail(fixtureId);
      if (!smMatch) {
        return res.status(404).json({ error: 'Live match not found on Sportmonks' });
      }
      return res.json(smMatch);
    }

    const match = await Match.findById(id);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch match details' });
  }
});

router.post('/:id/commentary/animate', async (req, res) => {
  try {
    const { id } = req.params;
    const { overOrTime = '', text = '', highlight = '' } = req.body || {};

    if (!text) {
      return res.status(400).json({ error: 'Commentary text is required' });
    }

    const result = await generateCricketAnimationSpec({
      matchId: id,
      overOrTime,
      text,
      highlight,
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate event animation' });
  }
});

export default router;
