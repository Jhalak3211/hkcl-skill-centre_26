import mongoose from 'mongoose';

const typingDemoUsageSchema = new mongoose.Schema({
  visitorKey: {
    type: String,
    required: true,
    index: true,
  },
  date: {
    type: String,
    required: true, // YYYY-MM-DD in Asia/Kolkata
  },
  count: {
    type: Number,
    default: 0,
    min: 0,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
    expires: 172800, // Auto-expire after 2 days (TTL index)
  },
});

typingDemoUsageSchema.index({ visitorKey: 1, date: 1 }, { unique: true });

export default mongoose.models.TypingDemoUsage ||
  mongoose.model('TypingDemoUsage', typingDemoUsageSchema);
