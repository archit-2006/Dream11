import mongoose from 'mongoose';

const pickedPlayerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    teamShort: { type: String, required: true },
    role: { type: String, required: true },
    credits: { type: Number, required: true },
  },
  { _id: false }
);

const fantasyTeamSchema = new mongoose.Schema(
  {
    matchId: { type: String, required: true, index: true },
    userId: { type: String, default: 'local_user', index: true },
    teamName: { type: String, required: true },
    players: { type: [pickedPlayerSchema], required: true },
    captain: { type: String, required: true },
    viceCaptain: { type: String, required: true },
    contestIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('FantasyTeam', fantasyTeamSchema);
