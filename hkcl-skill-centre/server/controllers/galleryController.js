import mongoose from 'mongoose';
import GalleryItem, { GALLERY_CATEGORIES } from '../models/GalleryItem.js';
import { isDbConnected } from '../config/db.js';
import {
  deleteImageFromCloudinary,
  isCloudinaryConfigured,
  uploadImageToCloudinary,
} from '../services/cloudinaryService.js';

function isSafeImageUrl(raw) {
  if (!raw || typeof raw !== 'string') return false;
  if (raw.startsWith('/')) return !raw.startsWith('//');
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function pickGalleryPayload(body = {}, { isCreate = false } = {}) {
  const errors = [];
  const data = {};

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'title')) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 2) errors.push('Title must be at least 2 characters.');
    else data.title = title.slice(0, 120);
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'imageUrl')) {
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    if (!isSafeImageUrl(imageUrl)) {
      errors.push('Image URL must be a valid relative path (/) or http(s) URL.');
    } else {
      data.imageUrl = imageUrl.slice(0, 500);
    }
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'category')) {
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    if (!GALLERY_CATEGORIES.includes(category)) {
      errors.push(`Category must be one of: ${GALLERY_CATEGORIES.join(', ')}.`);
    } else {
      data.category = category;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'caption')) {
    data.caption = typeof body.caption === 'string' ? body.caption.trim().slice(0, 300) : '';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'alt')) {
    data.alt = typeof body.alt === 'string' ? body.alt.trim().slice(0, 200) : '';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'cloudinaryPublicId')) {
    data.cloudinaryPublicId =
      typeof body.cloudinaryPublicId === 'string'
        ? body.cloudinaryPublicId.trim().slice(0, 200)
        : '';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'displayOrder')) {
    const order = Number(body.displayOrder);
    if (!Number.isFinite(order) || order < 0) {
      errors.push('Display order must be a non-negative number.');
    } else {
      data.displayOrder = Math.floor(order);
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'published')) {
    data.published = Boolean(body.published);
  }

  return { data, errors };
}

export async function listPublicGallery(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Gallery database is temporarily unavailable.',
      });
    }

    const filter = { published: true };
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    if (category && category !== 'All') {
      if (!GALLERY_CATEGORIES.includes(category)) {
        return res.status(400).json({ success: false, message: 'Invalid gallery category.' });
      }
      filter.category = category;
    }

    const items = await GalleryItem.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (err) {
    console.error('[Gallery] Public list error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load gallery items.' });
  }
}

export async function listAdminGallery(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Gallery database is temporarily unavailable.',
      });
    }

    const filter = {};
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    if (category && category !== 'All') {
      if (!GALLERY_CATEGORIES.includes(category)) {
        return res.status(400).json({ success: false, message: 'Invalid gallery category.' });
      }
      filter.category = category;
    }

    const items = await GalleryItem.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: items.length,
      cloudinaryConfigured: isCloudinaryConfigured(),
      items,
    });
  } catch (err) {
    console.error('[AdminGallery] List error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load gallery items.' });
  }
}

export async function uploadAdminGalleryImage(req, res) {
  try {
    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          'Cloudinary upload is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the server.',
      });
    }

    const result = await uploadImageToCloudinary(req.body?.imageData);
    if (!result.ok) {
      return res.status(result.status || 502).json({
        success: false,
        message: result.message || 'Image upload failed.',
      });
    }

    return res.status(200).json({
      success: true,
      url: result.url,
      publicId: result.publicId,
    });
  } catch (err) {
    console.error('[AdminGallery] Upload error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to upload image.' });
  }
}

export async function createAdminGalleryItem(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Gallery database is temporarily unavailable.',
      });
    }

    const { data, errors } = pickGalleryPayload(req.body, { isCreate: true });
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    if (!data.alt) data.alt = data.title;
    const created = await GalleryItem.create(data);

    return res.status(201).json({
      success: true,
      message: 'Gallery photo added successfully.',
      item: created.toObject ? created.toObject() : created,
    });
  } catch (err) {
    console.error('[AdminGallery] Create error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to create gallery item.' });
  }
}

export async function updateAdminGalleryItem(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Gallery database is temporarily unavailable.',
      });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid gallery item ID.' });
    }

    const { data, errors } = pickGalleryPayload(req.body, { isCreate: false });
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided to update.' });
    }

    const existing = await GalleryItem.findById(id).select('cloudinaryPublicId').lean();
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Gallery item not found.' });
    }

    const updated = await GalleryItem.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).lean();

    // Non-blocking cleanup when an image asset is replaced
    const replacedOldAsset =
      existing.cloudinaryPublicId &&
      Object.prototype.hasOwnProperty.call(data, 'cloudinaryPublicId') &&
      data.cloudinaryPublicId !== existing.cloudinaryPublicId;

    if (replacedOldAsset) {
      deleteImageFromCloudinary(existing.cloudinaryPublicId).then((resCleanup) => {
        if (!resCleanup?.ok && !resCleanup?.skipped) {
          console.warn('[AdminGallery] Non-blocking Cloudinary cleanup failed for replaced asset.');
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Gallery photo updated successfully.',
      item: updated,
    });
  } catch (err) {
    console.error('[AdminGallery] Update error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to update gallery item.' });
  }
}

export async function deleteAdminGalleryItem(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Gallery database is temporarily unavailable.',
      });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid gallery item ID.' });
    }

    const deleted = await GalleryItem.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Gallery item not found.' });
    }

    if (deleted.cloudinaryPublicId) {
      deleteImageFromCloudinary(deleted.cloudinaryPublicId).then((resCleanup) => {
        if (!resCleanup?.ok && !resCleanup?.skipped) {
          console.warn('[AdminGallery] Non-blocking Cloudinary cleanup failed on delete.');
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Gallery photo deleted successfully.',
    });
  } catch (err) {
    console.error('[AdminGallery] Delete error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to delete gallery item.' });
  }
}
