import mongoose from 'mongoose';

const animationCacheSchema = new mongoose.Schema(
  {
    cacheKey: { type: String, required: true, unique: true, index: true },
    matchId: { type: String, required: true, index: true },
    overOrTime: { type: String, default: '' },
    animationSpec: { type: mongoose.Schema.Types.Mixed, required: true },
    source: { type: String, default: 'groq' },
  },
  { timestamps: true }
);

export default mongoose.model('AnimationCache', animationCacheSchema);
