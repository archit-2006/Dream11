import mongoose from 'mongoose';

const newsArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    summary: { type: String, required: true },
    content: { type: String, required: true },
    category: {
      type: String,
      enum: ['Cricket', 'Football', 'Kabaddi', 'Fantasy Tips'],
      required: true,
    },
    author: { type: String, default: 'Dream11 Editorial' },
    publishedAt: { type: String, required: true },
    readTime: { type: String, default: '3 min read' },
    featured: { type: Boolean, default: false },
    accentColor: { type: String, default: '#E1001A' },
    tag: { type: String, default: 'UPDATE' },
  },
  { timestamps: true }
);

export default mongoose.model('NewsArticle', newsArticleSchema);
