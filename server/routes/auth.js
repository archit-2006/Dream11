import express from 'express';
import User from '../models/User.js';
import LeaderboardProfile from '../models/LeaderboardProfile.js';
import Season from '../models/Season.js';
import FantasyTeam from '../models/FantasyTeam.js';
import { hashPassword, verifyPassword, signToken } from '../services/authService.js';
import { computeTierFromRP, getNextTierNudge } from '../services/rankingService.js';

const router = express.Router();

const AVATAR_PALETTE = ['#E1001A', '#7C3AED', '#0284C7', '#059669', '#D97706', '#2563EB'];
const SPORTS = ['Cricket', 'Football', 'Kabaddi'];

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).lean();
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const safeUser = {
      userId: user.userId,
      email: user.email,
      displayName: user.displayName,
      avatarColor: user.avatarColor,
    };
    const token = signToken(safeUser);

    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: 'Failed to sign in.' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const displayName = String(req.body?.displayName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!displayName || displayName.length < 2) {
      return res.status(400).json({ error: 'Display name must be at least 2 characters.' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const userId = `u_reg_${Date.now()}`;
    const avatarColor = AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)];
    const user = await User.create({
      userId,
      email,
      passwordHash: hashPassword(password),
      displayName,
      avatarColor,
    });

    const activeSeason = await Season.findOne({ isActive: true }).lean();
    await LeaderboardProfile.insertMany(
      SPORTS.map((sport) => ({
        userId,
        displayName,
        avatarColor,
        sport,
        seasonId: activeSeason?._id,
        rankPoints: 0,
        tier: 'Bronze',
        division: 'III',
        placementCount: 0,
        shieldRemaining: 0,
        weeklyPoints: 0,
        top25Rate: 0,
        careerXp: 0,
        currentStreak: 1,
        badges: [],
        cosmeticTitle: 'Rookie XI',
        friendLeagueCodes: ['DREAM26'],
      }))
    );

    const safeUser = {
      userId: user.userId,
      email: user.email,
      displayName: user.displayName,
      avatarColor: user.avatarColor,
    };
    const token = signToken(safeUser);

    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create account.' });
  }
});

router.get('/me', async (req, res) => {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    const user = await User.findOne({ userId: req.user.userId }).lean();
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }
    res.json({
      user: {
        userId: user.userId,
        email: user.email,
        displayName: user.displayName,
        avatarColor: user.avatarColor,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

router.get('/profile', async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const [user, season, userTeams, userProfiles, topOverall, topWeeklyAgg] = await Promise.all([
      User.findOne({ userId }).lean(),
      Season.findOne({ isActive: true }).lean(),
      FantasyTeam.find({ userId }).lean(),
      LeaderboardProfile.find({ userId }).lean(),
      LeaderboardProfile.findOne().sort({ careerXp: -1 }).select('userId').lean(),
      LeaderboardProfile.aggregate([
        { $group: { _id: '$userId', totalWeekly: { $sum: '$weeklyPoints' } } },
        { $sort: { totalWeekly: -1 } },
        { $limit: 1 },
      ]),
    ]);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isFantasyGod = topOverall?.userId === userId;
    const isWeeklyFantasyGod = topWeeklyAgg[0]?._id === userId;

    const sportProfiles = [];
    const specialTitles = [];
    if (isFantasyGod) specialTitles.push('Fantasy God');
    if (isWeeklyFantasyGod) specialTitles.push('Weekly Fantasy God');

    for (const sport of SPORTS) {
      const allInSport = await LeaderboardProfile.find({ sport })
        .sort({ rankPoints: -1 })
        .select('userId rankPoints')
        .lean();

      const totalPlayers = allInSport.length;
      const globalIdx = allInSport.findIndex((p) => p.userId === userId);
      const raw = userProfiles.find((p) => p.sport === sport);

      if (!raw) continue;

      const tierInfo = computeTierFromRP(raw.rankPoints, globalIdx >= 0 ? globalIdx : null, 5);
      const isGodOfSport = globalIdx === 0;
      if (isGodOfSport) specialTitles.push(`God of ${sport}`);

      sportProfiles.push({
        sport,
        rankPoints: raw.rankPoints,
        rank: globalIdx >= 0 ? globalIdx + 1 : totalPlayers,
        totalPlayers,
        tier: tierInfo.tier,
        division: tierInfo.division,
        tierLabel: tierInfo.label,
        isProvisional: (raw.placementCount || 0) < 5,
        placementCount: raw.placementCount || 0,
        shieldRemaining: raw.shieldRemaining || 0,
        weeklyPoints: raw.weeklyPoints || 0,
        top25Rate: raw.top25Rate || 0,
        currentStreak: raw.currentStreak || 0,
        cosmeticTitle: raw.cosmeticTitle || 'Contender',
        nudge: getNextTierNudge(raw.rankPoints),
        isGodOfSport,
      });
    }

    const peakProfile =
      [...sportProfiles].sort((a, b) => b.rankPoints - a.rankPoints)[0] || null;

    const uniqueContestIds = new Set();
    for (const t of userTeams) {
      for (const cid of t.contestIds || []) uniqueContestIds.add(cid);
    }

    const badges = [...new Set(userProfiles.flatMap((p) => p.badges || []))];
    const friendLeagueCodes = [...new Set(userProfiles.flatMap((p) => p.friendLeagueCodes || []))];
    const maxStreak = userProfiles.reduce((m, p) => Math.max(m, p.currentStreak || 0), 0);
    const avgTop25Rate = userProfiles.length
      ? Math.round(userProfiles.reduce((s, p) => s + (p.top25Rate || 0), 0) / userProfiles.length)
      : 0;
    const careerXp = userProfiles.reduce((m, p) => Math.max(m, p.careerXp || 0), 0);
    const careerLevel = Math.max(1, Math.floor(careerXp / 500) + 1);

    const availableTitles = [
      'Rookie XI',
      'Contender',
      'Rising Star',
      'Sharp Scout',
      'Clutch Tactician',
      'Mastermind',
      'Captain Cool',
      ...specialTitles,
    ].filter((v, i, arr) => arr.indexOf(v) === i);

    res.json({
      user: {
        userId: user.userId,
        email: user.email,
        displayName: user.displayName,
        avatarColor: user.avatarColor,
        cosmeticTitle: peakProfile?.cosmeticTitle || userProfiles[0]?.cosmeticTitle || 'Contender',
      },
      season,
      peakProfile,
      sportProfiles,
      stats: {
        teamsCount: userTeams.length,
        contestsJoined: uniqueContestIds.size,
        careerXp,
        careerLevel,
        xpToNextLevel: 500 - (careerXp % 500),
        maxStreak,
        avgTop25Rate,
      },
      badges,
      friendLeagueCodes,
      specialTitles,
      availableTitles,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load user profile' });
  }
});

router.put('/profile', async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const displayName = String(req.body?.displayName || '').trim();
    const avatarColor = String(req.body?.avatarColor || '').trim();
    const cosmeticTitle = String(req.body?.cosmeticTitle || '').trim();

    if (displayName && displayName.length < 2) {
      return res.status(400).json({ error: 'Display name must be at least 2 characters.' });
    }

    const user = await User.findOne({ userId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (displayName) user.displayName = displayName;
    if (avatarColor) user.avatarColor = avatarColor;
    await user.save();

    const lbUpdate = {};
    if (displayName) lbUpdate.displayName = displayName;
    if (avatarColor) lbUpdate.avatarColor = avatarColor;
    if (cosmeticTitle) lbUpdate.cosmeticTitle = cosmeticTitle;

    if (Object.keys(lbUpdate).length > 0) {
      await LeaderboardProfile.updateMany({ userId }, { $set: lbUpdate });
    }

    res.json({
      user: {
        userId: user.userId,
        email: user.email,
        displayName: user.displayName,
        avatarColor: user.avatarColor,
        cosmeticTitle: cosmeticTitle || undefined,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
