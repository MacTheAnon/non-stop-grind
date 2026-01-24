import mongoose from 'mongoose';

const MusicTrackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
});

export default mongoose.models.MusicTrack || mongoose.model('MusicTrack', MusicTrackSchema); 

