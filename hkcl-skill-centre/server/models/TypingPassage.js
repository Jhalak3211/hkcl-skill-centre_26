import mongoose from 'mongoose';

export const TYPING_LANGUAGES = ['en', 'hi'];
export const TYPING_DIFFICULTIES = ['easy', 'medium', 'hard'];

const typingPassageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 140,
    },
    language: {
      type: String,
      enum: TYPING_LANGUAGES,
      required: true,
      index: true,
    },
    category: {
      type: String,
      trim: true,
      maxlength: 60,
      default: 'General',
    },
    difficulty: {
      type: String,
      enum: TYPING_DIFFICULTIES,
      default: 'medium',
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 20000,
    },
    wordCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

typingPassageSchema.pre('save', function calcWordCount() {
  const trimmed = (this.content || '').trim();
  this.wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
});

typingPassageSchema.index({ language: 1, isPublished: 1, sortOrder: 1 });

export default mongoose.models.TypingPassage ||
  mongoose.model('TypingPassage', typingPassageSchema);
