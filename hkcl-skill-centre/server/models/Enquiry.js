import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    enquiryId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    course: {
      type: String,
      trim: true,
      default: 'General Enquiry',
    },
    message: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    // Advertising & attribution tracking
    source: {
      type: String,
      trim: true,
      default: 'website',
    },
    landingPage: {
      type: String,
      trim: true,
      default: '',
    },
    utmSource: {
      type: String,
      trim: true,
      default: '',
    },
    utmMedium: {
      type: String,
      trim: true,
      default: '',
    },
    utmCampaign: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'enrolled', 'closed'],
      default: 'new',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Enquiry', enquirySchema);
