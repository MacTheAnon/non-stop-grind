import mongoose from 'mongoose';

const EpisodeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  audioUrl: { type: String, required: true }, // Link to MP3
  duration: String, // e.g. "45:00"
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Episode || mongoose.model('Episode', EpisodeSchema);