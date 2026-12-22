import mongoose from 'mongoose';

export const PAGE_SLUGS = ['home', 'about'];

const pageContentSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      enum: PAGE_SLUGS,
      required: true,
      unique: true,
      lowercase: true,
      immutable: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.PageContent ||
  mongoose.model('PageContent', pageContentSchema);
