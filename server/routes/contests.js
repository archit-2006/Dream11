import express from 'express';
import mongoose from 'mongoose';
import Contest from '../models/Contest.js';
import FantasyTeam from '../models/FantasyTeam.js';
import LeaderboardProfile from '../models/LeaderboardProfile.js';
import Match from '../models/Match.js';
import { applyRankedContestResult } from '../services/rankingService.js';
import { getSquadForMatch, validateFantasyTeam } from '../services/squadService.js';
import { fetchEntitysportMatchDetail } from '../services/entitysportService.js';
import { fetchSportmonksMatchDetail } from '../services/sportmonksService.js';

const router = express.Router();

async function resolveMatch(matchId) {
  if (!matchId) return null;
  const id = String(matchId);

  if (id.startsWith('es_')) {
    return fetchEntitysportMatchDetail(id.slice(3)).catch(() => null);
  }
  if (id.startsWith('sm_')) {
    return fetchSportmonksMatchDetail(id.slice(3)).catch(() => null);
  }
  if (mongoose.Types.ObjectId.isValid(id)) {
    return Match.findById(id).lean();
  }
  return null;
}

function buildDefaultFreeContests(matchId) {
  return [
    {
      _id: `dyn_ranked_${matchId}`,
      matchId,
      title: 'Global Ranked Arena',
      contestType: 'ranked',
      category: 'Ranked Ladder',
      badge: 'RANKED',
      rewardLabel: '+40 RP • Tier Progress',
      maxTeams: 3,
      totalSpots: 50000,
      spotsLeft: 12450,
      isFree: true,
    },
    {
      _id: `dyn_h2h_${matchId}`,
      matchId,
      title: 'Pro Ranked Duel (1v1)',
      contestType: 'ranked',
      category: 'Ranked H2H',
      badge: 'RANKED H2H',
      rewardLabel: '+25 RP • Rival Boost',
      maxTeams: 1,
      totalSpots: 2,
      spotsLeft: 1,
      isFree: true,
    },
    {
      _id: `dyn_unranked_${matchId}`,
      matchId,
      title: 'Practice Squad Lab',
      contestType: 'unranked',
      category: 'Unranked Casual',
      badge: 'UNRANKED',
      rewardLabel: 'Practice • 0 RP Risk',
      maxTeams: 5,
      totalSpots: 10000,
      spotsLeft: 4320,
      isFree: true,
    },
    {
      _id: `dyn_friends_${matchId}`,
      matchId,
      title: 'Friends Chill League',
      contestType: 'unranked',
      category: 'Unranked Friends',
      badge: 'CASUAL',
      rewardLabel: 'Streak XP • No RP Loss',
      maxTeams: 2,
      totalSpots: 20,
      spotsLeft: 7,
      isFree: true,
    },
  ];
}

router.get('/squad/:matchId', async (req, res) => {
  try {
    const match = await resolveMatch(req.params.matchId);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    res.json(getSquadForMatch(match));
  } catch (err) {
    res.status(500).json({ error: 'Failed to load match squad' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { matchId, type } = req.query;
    let contests = [];

    if (matchId && mongoose.Types.ObjectId.isValid(matchId)) {
      const filter = { matchId };
      if (type && type !== 'all') filter.contestType = type;
      contests = await Contest.find(filter).sort({ contestType: 1, createdAt: 1 }).lean();
    } else if (!matchId) {
      const filter = {};
      if (type && type !== 'all') filter.contestType = type;
      contests = await Contest.find(filter).sort({ createdAt: 1 }).lean();
    }

    if (matchId && contests.length === 0) {
      contests = buildDefaultFreeContests(matchId);
      if (type && type !== 'all') {
        contests = contests.filter((c) => c.contestType === type);
      }
    }

    res.json(contests);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch contests' });
  }
});

router.get('/teams', async (req, res) => {
  try {
    const currentUserId = req.user?.userId || 'local_user';
    const filter = { userId: currentUserId };
    if (req.query.matchId) filter.matchId = String(req.query.matchId);
    const teams = await FantasyTeam.find(filter).sort({ createdAt: -1 }).lean();
    res.json(teams);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

router.post('/teams', async (req, res) => {
  try {
    const currentUserId = req.user?.userId || 'local_user';
    const { matchId, teamName, players, captain, viceCaptain } = req.body || {};
    const match = await resolveMatch(matchId);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    if (match.status !== 'upcoming') {
      return res.status(400).json({ error: 'Team creation is locked once a match is live or completed.' });
    }

    const validation = validateFantasyTeam(players, captain, viceCaptain, match.sport);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const team = await FantasyTeam.create({
      matchId: String(matchId),
      userId: currentUserId,
      teamName: String(teamName || 'Dream XI').trim() || 'Dream XI',
      players,
      captain,
      viceCaptain,
      contestIds: [],
    });

    res.status(201).json(team);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create fantasy team' });
  }
});

router.put('/teams/:teamId', async (req, res) => {
  try {
    const currentUserId = req.user?.userId || 'local_user';
    const { teamId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({ error: 'Invalid team ID' });
    }

    const existing = await FantasyTeam.findOne({ _id: teamId, userId: currentUserId });
    if (!existing) {
      return res.status(404).json({ error: 'Team not found' });
    }

    const match = await resolveMatch(existing.matchId);
    if (!match || match.status !== 'upcoming') {
      return res.status(400).json({ error: 'Team editing is locked once a match is live or completed.' });
    }

    const { teamName, players, captain, viceCaptain } = req.body || {};
    const validation = validateFantasyTeam(players, captain, viceCaptain, match.sport);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    existing.teamName = String(teamName || existing.teamName).trim() || existing.teamName;
    existing.players = players;
    existing.captain = captain;
    existing.viceCaptain = viceCaptain;
    await existing.save();

    res.json(existing);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update fantasy team' });
  }
});

router.post('/:id/join', async (req, res) => {
  try {
    const currentUserId = req.user?.userId || 'local_user';
    const contestId = req.params.id;
    const { matchId, teamId, teamPayload } = req.body || {};

    const match = await resolveMatch(matchId);
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    if (match.status !== 'upcoming') {
      return res.status(400).json({ error: 'Contests are locked once a match is live or completed.' });
    }

    let maxTeams = 3;
    if (mongoose.Types.ObjectId.isValid(contestId)) {
      const contestDoc = await Contest.findById(contestId).lean();
      if (contestDoc?.maxTeams) maxTeams = contestDoc.maxTeams;
    } else {
      const dyn = buildDefaultFreeContests(matchId).find((c) => c._id === contestId);
      if (dyn?.maxTeams) maxTeams = dyn.maxTeams;
    }

    const existingEntries = await FantasyTeam.find({
      matchId: String(matchId),
      userId: currentUserId,
      contestIds: contestId,
    }).lean();

    if (existingEntries.length >= maxTeams) {
      return res.status(400).json({
        error: `You can enter at most ${maxTeams} team${maxTeams > 1 ? 's' : ''} in this contest.`,
      });
    }

    let savedTeam = null;
    if (teamId && mongoose.Types.ObjectId.isValid(teamId)) {
      const found = await FantasyTeam.findOne({ _id: teamId, userId: currentUserId });
      if (!found) {
        return res.status(404).json({ error: 'Saved team not found' });
      }
      if (found.contestIds.includes(contestId)) {
        return res.status(400).json({ error: 'This team has already joined this contest.' });
      }
      found.contestIds.push(contestId);
      savedTeam = await found.save();
    } else if (teamPayload) {
      const validation = validateFantasyTeam(
        teamPayload.players,
        teamPayload.captain,
        teamPayload.viceCaptain,
        match.sport
      );
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }
      savedTeam = await FantasyTeam.create({
        matchId: String(matchId),
        userId: currentUserId,
        teamName: String(teamPayload.teamName || 'Dream XI').trim() || 'Dream XI',
        players: teamPayload.players,
        captain: teamPayload.captain,
        viceCaptain: teamPayload.viceCaptain,
        contestIds: [contestId],
      });
    } else {
      return res.status(400).json({ error: 'Please select a team or create a valid 11-player team.' });
    }

    if (mongoose.Types.ObjectId.isValid(contestId)) {
      await Contest.updateOne(
        { _id: contestId, spotsLeft: { $gt: 0 } },
        { $inc: { spotsLeft: -1 } }
      ).catch(() => {});
    }

    res.json({
      joined: true,
      contestId,
      team: savedTeam,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to join contest' });
  }
});

router.post('/:id/simulate-settle', async (req, res) => {
  try {
    const { sport = 'Cricket', contestType = 'ranked', percentile } = req.body || {};

    // Realistic percentile finish weighted toward competitive upper-mid finishes if not provided
    const parsedPct = Number(percentile);
    const finalPercentile = !Number.isNaN(parsedPct) && parsedPct >= 0 && parsedPct <= 100
      ? parsedPct
      : Math.round(52 + Math.random() * 47);

    const currentUserId = req.user?.userId || 'local_user';
    const profile = await LeaderboardProfile.findOne({ userId: currentUserId, sport });
    if (!profile) {
      return res.status(404).json({ error: 'Leaderboard profile not found' });
    }

    let rpUpdate = null;
    if (contestType === 'ranked') {
      rpUpdate = applyRankedContestResult(profile, finalPercentile);
      profile.rankPoints = rpUpdate.rankPoints;
      profile.tier = rpUpdate.tier;
      profile.division = rpUpdate.division;
      profile.placementCount = rpUpdate.placementCount;
      profile.shieldRemaining = rpUpdate.shieldRemaining;
      profile.weeklyPoints += rpUpdate.delta > 0 ? rpUpdate.delta + 15 : 10;
      profile.careerXp += 50;
      if (finalPercentile >= 75) {
        profile.top25Rate = Math.min(99, profile.top25Rate + 1);
      }
    } else {
      profile.careerXp += 25;
      profile.weeklyPoints += 10;
    }

    await profile.save();

    res.json({
      settled: true,
      contestId: req.params.id,
      contestType,
      percentile: finalPercentile,
      rpUpdate,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to simulate contest settlement' });
  }
});

export default router;
