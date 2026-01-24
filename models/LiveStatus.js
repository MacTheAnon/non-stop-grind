import mongoose from 'mongoose';

const LiveStatusSchema = new mongoose.Schema({
  isLive: { type: Boolean, default: false },
  videoUrl: { type: String, default: '' }, // YouTube Link
  title: { type: String, default: 'Live Podcast' },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.models.LiveStatus || mongoose.model('LiveStatus', LiveStatusSchema);