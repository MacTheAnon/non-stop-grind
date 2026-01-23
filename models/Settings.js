// models/Settings.js
import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema({
  // We use a fixed ID so we always update the SAME document
  _id: { type: String, default: 'site_settings' }, 
  youtubeAudioUrl: { 
    type: String, 
    default: "https://www.youtube.com/watch?v=oiY_iKSpWLM&list=RDEMA5nBqF3RGKXwOrX63kM8YA&start_radio=1" 
  },
}, { timestamps: true });

// Prevent recompilation error in Next.js
export default mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);