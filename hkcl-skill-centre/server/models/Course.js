import mongoose from 'mongoose';

export const COURSE_CATEGORIES = ['hs-cit', 'hcoc', 'short'];
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const courseSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: SLUG_REGEX,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 140,
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      enum: COURSE_CATEGORIES,
      required: true,
      index: true,
    },
    displayGroup: {
      type: String,
      trim: true,
      default: 'other',
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    published: {
      type: Boolean,
      default: true,
      index: true,
    },
    summary: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    duration: {
      type: String,
      trim: true,
      default: null,
    },
    durationHint: {
      type: String,
      trim: true,
      default: null,
    },
    durationMonths: {
      type: Number,
      default: null,
      min: 0,
    },
    fee: {
      type: Number,
      default: null,
      min: 0,
    },
    feeUnit: {
      type: String,
      trim: true,
      default: null,
    },
    eligibility: {
      type: String,
      trim: true,
      default: null,
    },
    audience: {
      type: String,
      trim: true,
      default: null,
    },
    language: {
      type: String,
      trim: true,
      default: null,
    },
    mode: {
      type: String,
      trim: true,
      default: null,
    },
    certificate: {
      type: String,
      trim: true,
      default: null,
    },
    highlights: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    ctaLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    learningObjectives: {
      type: [String],
      default: [],
    },
    syllabus: {
      type: [String],
      default: [],
    },
    outcomes: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      trim: true,
      default: null,
    },
    confirm: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

courseSchema.index({ published: 1, displayOrder: 1, name: 1 });

export default mongoose.models.Course || mongoose.model('Course', courseSchema);
