import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true,
      immutable: true,
    },
    contact: {
      phoneDisplay: { type: String, trim: true, maxlength: 40, default: '' },
      phoneE164: { type: String, trim: true, maxlength: 20, default: '' },
      whatsappNumber: { type: String, trim: true, maxlength: 20, default: '' },
      email: { type: String, trim: true, lowercase: true, maxlength: 120, default: '' },
      addressLines: { type: [String], default: [] },
      city: { type: String, trim: true, maxlength: 80, default: '' },
      state: { type: String, trim: true, maxlength: 80, default: '' },
      postalCode: { type: String, trim: true, maxlength: 20, default: '' },
      country: { type: String, trim: true, maxlength: 80, default: '' },
    },
    social: {
      facebook: { type: String, trim: true, maxlength: 300, default: '' },
      instagram: { type: String, trim: true, maxlength: 300, default: '' },
      whatsappChannel: { type: String, trim: true, maxlength: 300, default: '' },
      youtube: { type: String, trim: true, maxlength: 300, default: '' },
      googleReviewsUrl: { type: String, trim: true, maxlength: 300, default: '' },
    },
    seo: {
      siteUrl: { type: String, trim: true, maxlength: 200, default: '' },
      tagline: { type: String, trim: true, maxlength: 140, default: '' },
      description: { type: String, trim: true, maxlength: 320, default: '' },
    },
    brand: {
      name: { type: String, trim: true, maxlength: 80, default: '' },
      subtitle: { type: String, trim: true, maxlength: 100, default: '' },
      location: { type: String, trim: true, maxlength: 80, default: '' },
    },
    logoUrl: { type: String, trim: true, maxlength: 500, default: '' },
    logoPublicId: { type: String, trim: true, maxlength: 200, default: '' },
    heroVideoUrl: { type: String, trim: true, maxlength: 500, default: '' },
    heroVideoPublicId: { type: String, trim: true, maxlength: 200, default: '' },
    heroPosterUrl: { type: String, trim: true, maxlength: 500, default: '' },
    heroPosterPublicId: { type: String, trim: true, maxlength: 200, default: '' },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.SiteSettings ||
  mongoose.model('SiteSettings', siteSettingsSchema);
