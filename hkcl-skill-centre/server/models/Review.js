import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, 'Student name is required.'],
      trim: true,
      maxlength: [80, 'Student name cannot exceed 80 characters.'],
    },
    course: {
      type: String,
      trim: true,
      maxlength: [80, 'Course name cannot exceed 80 characters.'],
      default: '',
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required.'],
      min: [1, 'Rating must be between 1 and 5.'],
      max: [5, 'Rating must be between 1 and 5.'],
    },
    message: {
      type: String,
      required: [true, 'Feedback message is required.'],
      trim: true,
      maxlength: [500, 'Feedback message cannot exceed 500 characters.'],
    },
    isApproved: {
      type: Boolean,
      default: false,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ isApproved: 1, isFeatured: 1, displayOrder: 1, updatedAt: -1 });

const Review = mongoose.model('Review', reviewSchema);

export default Review;
