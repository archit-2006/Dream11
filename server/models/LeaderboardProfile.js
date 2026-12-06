import mongoose from 'mongoose';

const leaderboardProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    displayName: { type: String, required: true },
    avatarColor: { type: String, default: '#E1001A' },
    sport: {
      type: String,
      enum: ['Cricket', 'Football', 'Kabaddi'],
      required: true,
      index: true,
    },
    seasonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Season',
    },
    rankPoints: { type: Number, default: 0 },
    tier: { type: String, default: 'Bronze' },
    division: { type: String, default: 'III' },
    placementCount: { type: Number, default: 0 },
    shieldRemaining: { type: Number, default: 0 },
    weeklyPoints: { type: Number, default: 0 },
    top25Rate: { type: Number, default: 0 },
    careerXp: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    badges: { type: [String], default: [] },
    cosmeticTitle: { type: String, default: 'Contender' },
    friendLeagueCodes: { type: [String], default: [] },
  },
  { timestamps: true }
);

leaderboardProfileSchema.index({ userId: 1, sport: 1 }, { unique: true });

export default mongoose.model('LeaderboardProfile', leaderboardProfileSchema);
