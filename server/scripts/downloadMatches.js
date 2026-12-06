import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Match from '../models/Match.js';
import {
  isEntitysportConfigured,
  fetchEntitysportMatches,
  fetchEntitysportMatchDetail,
} from '../services/entitysportService.js';
import {
  isSportmonksConfigured,
  fetchSportmonksMatches,
  fetchSportmonksMatchDetail,
} from '../services/sportmonksService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function downloadAll() {
  const downloaded = [];

  if (isEntitysportConfigured()) {
    console.log('Fetching matches from EntitySport...');
    try {
      const list = await fetchEntitysportMatches();
      for (const m of list || []) {
        const rawId = m._id.replace(/^es_/, '');
        try {
          const detail = await fetchEntitysportMatchDetail(rawId);
          downloaded.push({ source: 'entitysport', ...(detail || m) });
        } catch (err) {
          console.warn(`EntitySport detail failed for ${m._id}:`, err.message);
          downloaded.push({ source: 'entitysport', ...m });
        }
      }
      console.log(`Downloaded ${downloaded.length} matches from EntitySport.`);
    } catch (err) {
      console.warn('EntitySport list failed:', err.message);
    }
  }

  if (isSportmonksConfigured()) {
    console.log('Fetching matches from Sportmonks...');
    let smCount = 0;
    try {
      const list = await fetchSportmonksMatches();
      for (const m of list || []) {
        const rawId = m._id.replace(/^sm_/, '');
        try {
          const detail = await fetchSportmonksMatchDetail(rawId);
          downloaded.push({ source: 'sportmonks', ...(detail || m) });
        } catch (err) {
          console.warn(`Sportmonks detail failed for ${m._id}:`, err.message);
          downloaded.push({ source: 'sportmonks', ...m });
        }
        smCount++;
      }
      console.log(`Downloaded ${smCount} matches from Sportmonks.`);
    } catch (err) {
      console.warn('Sportmonks list failed:', err.message);
    }
  }

  if (downloaded.length === 0) {
    console.log('No external API data was downloaded (check API tokens in server/.env).');
    return;
  }

  // 1. Save permanent JSON snapshot on disk
  const dataDir = path.resolve(__dirname, '../data');
  await fs.mkdir(dataDir, { recursive: true });
  const snapshotPath = path.join(dataDir, 'matches_snapshot.json');
  await fs.writeFile(
    snapshotPath,
    JSON.stringify({ savedAt: new Date().toISOString(), count: downloaded.length, matches: downloaded }, null, 2),
    'utf-8'
  );
  console.log(`Saved JSON snapshot to ${snapshotPath}`);

  // 2. Persist into MongoDB Atlas if MONGODB_URI is set
  if (process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);
    let upserted = 0;
    for (const item of downloaded) {
      const { _id, source, ...doc } = item;
      await Match.updateOne(
        {
          sport: doc.sport,
          'teamA.shortName': doc.teamA?.shortName,
          'teamB.shortName': doc.teamB?.shortName,
          venue: doc.venue,
        },
        { $set: doc },
        { upsert: true }
      );
      upserted++;
    }
    console.log(`Upserted ${upserted} matches (with scoreboards & commentary) into MongoDB.`);
    await mongoose.disconnect();
  }
}

downloadAll().catch((err) => {
  console.error('Download failed:', err);
  process.exit(1);
});
