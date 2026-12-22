import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 240,
    },
    textHinglish: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    ctaLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    ctaLink: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    bgColor: {
      type: String,
      trim: true,
      default: '#236B79',
    },
    textColor: {
      type: String,
      trim: true,
      default: '#FAF7F3',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

announcementSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });

export default mongoose.models.Announcement ||
  mongoose.model('Announcement', announcementSchema);
