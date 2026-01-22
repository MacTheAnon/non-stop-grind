import mongoose from 'mongoose';

const TrendingSchema = new mongoose.Schema({
  artist: { type: String, required: true },
  songTitle: { type: String, required: true },
  coverImage: String,
  link: String, // Link to Spotify/SoundCloud
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Trending || mongoose.model('Trending', TrendingSchema);