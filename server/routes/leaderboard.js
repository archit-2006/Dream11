import express from 'express';
import LeaderboardProfile from '../models/LeaderboardProfile.js';
import Season from '../models/Season.js';
import { computeTierFromRP, getNextTierNudge } from '../services/rankingService.js';

const router = express.Router();

function assignCompetitionRanks(list, scoreKey) {
  let prevScore = null;
  let currentRank = 0;
  return list.map((item, idx) => {
    const val = item[scoreKey];
    if (val !== prevScore) {
      currentRank = idx + 1;
      prevScore = val;
    }
    return { ...item, rank: currentRank };
  });
}

router.get('/', async (req, res) => {
  try {
    const sport = req.query.sport || 'Cricket';
    const tab = req.query.tab || 'ranked';
    const friendCode = (req.query.code || 'DREAM26').trim().toUpperCase();
    const tierFilter = req.query.tier || 'All';
    const search = (req.query.search || '').trim().toLowerCase();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 25));

    const season = await Season.findOne({ isActive: true }).lean();

    // 1. Global overall #1 ("Fantasy God" by careerXp; "Weekly Fantasy God" by total weeklyPoints across all sports)
    let fantasyGodUserId = null;
    let weeklyFantasyGodUserId = null;

    if (tab === 'weekly') {
      const topWeeklyAgg = await LeaderboardProfile.aggregate([
        { $group: { _id: '$userId', totalWeekly: { $sum: '$weeklyPoints' } } },
        { $sort: { totalWeekly: -1 } },
        { $limit: 1 },
      ]);
      weeklyFantasyGodUserId = topWeeklyAgg[0]?._id || null;
    } else {
      const topOverall = await LeaderboardProfile.findOne()
        .sort({ careerXp: -1 })
        .select('userId')
        .lean();
      fantasyGodUserId = topOverall?.userId || null;
    }

    // 2. Always fetch ALL profiles in this sport so global Legend / God of Sport / tierCounts stay accurate
    const allSportProfiles = await LeaderboardProfile.find({ sport }).lean();

    const globalSortedByRp = [...allSportProfiles].sort((a, b) => b.rankPoints - a.rankPoints);
    const godOfSportUserId = globalSortedByRp[0]?.userId || null;

    const globalSortedByWeekly = [...allSportProfiles].sort((a, b) => b.weeklyPoints - a.weeklyPoints);
    const weeklyGodOfSportUserId = globalSortedByWeekly[0]?.userId || null;

    const globalMetaByUserId = new Map();
    const tierCounts = {
      All: allSportProfiles.length,
      Legend: 0,
      Master: 0,
      Diamond: 0,
      Topaz: 0,
      Gold: 0,
      Silver: 0,
      Bronze: 0,
    };

    globalSortedByRp.forEach((p, globalIdx) => {
      const tierInfo = computeTierFromRP(p.rankPoints, globalIdx, 5);
      tierCounts[tierInfo.tier] = (tierCounts[tierInfo.tier] || 0) + 1;

      let specialTitle = null;
      let isFantasyGod = false;
      let isGodOfSport = false;

      if (tab === 'weekly') {
        isFantasyGod = p.userId === weeklyFantasyGodUserId;
        isGodOfSport = p.userId === weeklyGodOfSportUserId;
        specialTitle = isFantasyGod
          ? 'Weekly Fantasy God'
          : isGodOfSport
            ? `Weekly God of ${sport}`
            : null;
      } else {
        isFantasyGod = p.userId === fantasyGodUserId;
        isGodOfSport = p.userId === godOfSportUserId;
        specialTitle = isFantasyGod
          ? 'Fantasy God'
          : isGodOfSport
            ? `God of ${sport}`
            : null;
      }

      globalMetaByUserId.set(p.userId, {
        tier: tierInfo.tier,
        division: tierInfo.division,
        tierLabel: tierInfo.label,
        isProvisional: (p.placementCount || 0) < 5,
        isFantasyGod,
        isGodOfSport,
        specialTitle,
      });
    });

    // 3. Apply tab scope (friends filter) and sort by tab metric
    let scoped = allSportProfiles;
    if (tab === 'friends') {
      scoped = scoped.filter((p) => (p.friendLeagueCodes || []).includes(friendCode));
    }

    const sortField = tab === 'weekly' ? 'weeklyPoints' : 'rankPoints';
    const sortedTabList = [...scoped].sort((a, b) => (b[sortField] || 0) - (a[sortField] || 0));

    const rankedTabList = assignCompetitionRanks(sortedTabList, sortField).map((p) => ({
      ...p,
      ...(globalMetaByUserId.get(p.userId) || {}),
    }));

    // 4. Identify My Profile, Rival, and My Page before search/tier filters
    const currentUserId = req.user?.userId || 'local_user';
    const myIndex = rankedTabList.findIndex((p) => p.userId === currentUserId);
    const myProfile =
      myIndex !== -1
        ? rankedTabList[myIndex]
        : {
            ...allSportProfiles.find((p) => p.userId === currentUserId),
            ...(globalMetaByUserId.get(currentUserId) || {}),
          };

    const rival = myIndex > 0 ? rankedTabList[myIndex - 1] : null;
    const nudge = myProfile ? getNextTierNudge(myProfile.rankPoints) : null;
    const myPage = myIndex !== -1 ? Math.floor(myIndex / limit) + 1 : 1;

    // 5. Apply optional Tier and Search filters, then paginate
    let filtered = rankedTabList;
    if (tierFilter && tierFilter !== 'All') {
      filtered = filtered.filter((p) => p.tier === tierFilter);
    }
    if (search) {
      filtered = filtered.filter((p) => p.displayName.toLowerCase().includes(search));
    }

    const filteredCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(filteredCount / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const standings = filtered.slice(startIdx, startIdx + limit);

    res.json({
      season,
      sport,
      tab,
      friendCode,
      totalCount: rankedTabList.length,
      filteredCount,
      page: safePage,
      limit,
      totalPages,
      myPage,
      tierCounts,
      standings,
      myProfile,
      rival: rival
        ? {
            displayName: rival.displayName,
            rank: rival.rank,
            pointsGap: Math.max(1, (rival[sortField] || 0) - (myProfile?.[sortField] || 0)),
          }
        : null,
      nudge,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load leaderboard' });
  }
});

router.post('/friends/join', async (req, res) => {
  try {
    const currentUserId = req.user?.userId || 'local_user';
    const sport = req.body?.sport || 'Cricket';
    const code = String(req.body?.code || '').trim().toUpperCase();
    if (!code || code.length < 3) {
      return res.status(400).json({ error: 'Invite code must be at least 3 characters' });
    }

    await LeaderboardProfile.updateOne(
      { userId: currentUserId, sport },
      { $addToSet: { friendLeagueCodes: code } }
    );

    res.json({ joined: true, code });
  } catch (err) {
    res.status(500).json({ error: 'Failed to join friends league' });
  }
});

export default router;
