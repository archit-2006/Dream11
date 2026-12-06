import express from 'express';
import NewsArticle from '../models/NewsArticle.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    const articles = await NewsArticle.find(filter).sort({ featured: -1, createdAt: 1 });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch news articles' });
  }
});

export default router;
