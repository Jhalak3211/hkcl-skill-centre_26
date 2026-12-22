import mongoose from 'mongoose';

export const GALLERY_CATEGORIES = [
  'Computer Lab',
  'Classroom Sessions',
  'Student Milestones',
];

const galleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    alt: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    category: {
      type: String,
      enum: GALLERY_CATEGORIES,
      default: 'Computer Lab',
      required: true,
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    cloudinaryPublicId: {
      type: String,
      trim: true,
      default: '',
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    published: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

galleryItemSchema.index({ published: 1, displayOrder: 1, createdAt: -1 });

export default mongoose.models.GalleryItem ||
  mongoose.model('GalleryItem', galleryItemSchema);
