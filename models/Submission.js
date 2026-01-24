import mongoose from 'mongoose';

const SubmissionSchema = new mongoose.Schema({
  artistName: { type: String, required: true },
  email: { type: String, required: true },
  songTitle: { type: String, required: true },
  link: { type: String, required: true },
  description: { type: String },
  status: { type: String, default: 'pending' }, // pending, approved, rejected
  // NEW FIELDS FOR PAYMENTS
  paymentStatus: { type: String, default: 'unpaid' }, // unpaid, paid
  stripeSessionId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema);