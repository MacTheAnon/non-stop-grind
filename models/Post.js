import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, unique: true }, // e.g., "top-5-rappers-2026"
  content: { type: String, required: true },
  coverImage: String,
  category: String, // "Reviews", "News", "Editorial"
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Post || mongoose.model('Post', PostSchema);