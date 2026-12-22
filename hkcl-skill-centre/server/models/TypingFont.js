import mongoose from 'mongoose';

export const FONT_LANGUAGES = ['en', 'hi', 'both'];

const typingFontSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    cssFamily: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    language: {
      type: String,
      enum: FONT_LANGUAGES,
      required: true,
      index: true,
    },
    sourceUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

typingFontSchema.index({ language: 1, isActive: 1, isDefault: -1, name: 1 });

export default mongoose.models.TypingFont ||
  mongoose.model('TypingFont', typingFontSchema);
