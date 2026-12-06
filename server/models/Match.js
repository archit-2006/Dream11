import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    shortName: { type: String, required: true },
    color: { type: String, default: '#E1001A' },
    score: { type: String, default: '' },
    overs: { type: String, default: '' },
  },
  { _id: false }
);

const battingStatSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    runs: { type: String, default: '0' },
    balls: { type: String, default: '0' },
    fours: { type: String, default: '0' },
    sixes: { type: String, default: '0' },
    sr: { type: String, default: '0.0' },
    dismissal: { type: String, default: 'not out' },
  },
  { _id: false }
);

const bowlingStatSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    overs: { type: String, default: '0' },
    maidens: { type: String, default: '0' },
    runs: { type: String, default: '0' },
    wickets: { type: String, default: '0' },
    econ: { type: String, default: '0.0' },
  },
  { _id: false }
);

const commentaryItemSchema = new mongoose.Schema(
  {
    overOrTime: { type: String, required: true },
    text: { type: String, required: true },
    highlight: { type: String, default: '' },
    animationSpec: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { _id: false }
);

const inningsSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    shortName: { type: String, default: '' },
    score: { type: String, default: '' },
    overs: { type: String, default: '' },
    battingStats: { type: [battingStatSchema], default: [] },
    bowlingStats: { type: [bowlingStatSchema], default: [] },
  },
  { _id: false }
);

const matchSchema = new mongoose.Schema(
  {
    sport: {
      type: String,
      enum: ['Cricket', 'Football', 'Kabaddi'],
      default: 'Cricket',
    },
    league: { type: String, required: true },
    status: {
      type: String,
      enum: ['live', 'upcoming', 'completed'],
      required: true,
    },
    isPopular: { type: Boolean, default: false },
    teamA: { type: teamSchema, required: true },
    teamB: { type: teamSchema, required: true },
    statusText: { type: String, required: true },
    venue: { type: String, default: '' },
    startTime: { type: String, default: '' },
    prizePool: { type: String, default: '₹10 Crores' },
    scoreboard: {
      runRate: { type: String, default: '' },
      statColumns: {
        primaryTitle: { type: String, default: 'Batting' },
        secondaryTitle: { type: String, default: 'Bowling' },
      },
      innings: { type: [inningsSchema], default: [] },
      battingStats: { type: [battingStatSchema], default: [] },
      bowlingStats: { type: [bowlingStatSchema], default: [] },
      commentary: { type: [commentaryItemSchema], default: [] },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Match', matchSchema);
