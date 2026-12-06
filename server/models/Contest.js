import mongoose from 'mongoose';

const contestSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Match',
      required: true,
    },
    title: { type: String, required: true },
    contestType: {
      type: String,
      enum: ['ranked', 'unranked'],
      default: 'ranked',
    },
    category: { type: String, default: 'Ranked Arena' },
    badge: { type: String, default: 'RANKED' },
    rewardLabel: { type: String, default: '+RP & Tier Progress' },
    maxTeams: { type: Number, default: 3 },
    totalSpots: { type: Number, required: true },
    spotsLeft: { type: Number, required: true },
    isFree: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Contest', contestSchema);
