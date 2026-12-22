import mongoose from 'mongoose';
import Announcement from '../models/Announcement.js';
import { isDbConnected } from '../config/db.js';

function isSafeCtaLink(raw) {
  if (!raw) return true;
  if (raw.startsWith('/')) return !raw.startsWith('//');
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function pickAnnouncementPayload(body = {}, { isCreate = false } = {}) {
  const errors = [];
  const data = {};

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'text')) {
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    if (text.length < 2) errors.push('Announcement text must be at least 2 characters.');
    else data.text = text.slice(0, 240);
  }

  if (Object.prototype.hasOwnProperty.call(body, 'textHinglish')) {
    data.textHinglish = typeof body.textHinglish === 'string' ? body.textHinglish.trim().slice(0, 240) : '';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'ctaLabel')) {
    data.ctaLabel = typeof body.ctaLabel === 'string' ? body.ctaLabel.trim().slice(0, 60) : '';
  }

  if (Object.prototype.hasOwnProperty.call(body, 'ctaLink')) {
    const link = typeof body.ctaLink === 'string' ? body.ctaLink.trim().slice(0, 300) : '';
    if (link && !isSafeCtaLink(link)) {
      errors.push('CTA link must be a relative path (/) or http(s) URL.');
    } else {
      data.ctaLink = link;
    }
  }

  for (const field of ['bgColor', 'textColor']) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      const hex = typeof body[field] === 'string' ? body[field].trim() : '';
      if (hex && !/^#[0-9a-fA-F]{6}$/.test(hex)) {
        errors.push(`${field} must be a valid 6-digit hex color (e.g. #236B79).`);
      } else if (hex) {
        data[field] = hex.toUpperCase();
      }
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'isActive')) {
    data.isActive = Boolean(body.isActive);
  }

  if (Object.prototype.hasOwnProperty.call(body, 'displayOrder')) {
    const order = Number(body.displayOrder);
    if (!Number.isFinite(order) || order < 0) {
      errors.push('Display order must be a non-negative number.');
    } else {
      data.displayOrder = Math.floor(order);
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'expiresAt')) {
    if (body.expiresAt === null || body.expiresAt === '' || body.expiresAt === undefined) {
      data.expiresAt = null;
    } else {
      const parsed = new Date(body.expiresAt);
      if (Number.isNaN(parsed.getTime())) {
        errors.push('Expiry date must be a valid date.');
      } else {
        data.expiresAt = parsed;
      }
    }
  }

  return { data, errors };
}

export async function listAdminAnnouncements(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const announcements = await Announcement.find({})
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return res.status(200).json({
      success: true,
      count: announcements.length,
      announcements,
    });
  } catch (err) {
    console.error('[AdminAnnouncements] List error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load announcements.' });
  }
}

export async function createAdminAnnouncement(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const { data, errors } = pickAnnouncementPayload(req.body, { isCreate: true });
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const created = await Announcement.create(data);
    return res.status(201).json({
      success: true,
      message: 'Announcement created successfully.',
      announcement: created.toObject ? created.toObject() : created,
    });
  } catch (err) {
    console.error('[AdminAnnouncements] Create error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to create announcement.' });
  }
}

export async function updateAdminAnnouncement(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID.' });
    }

    const { data, errors } = pickAnnouncementPayload(req.body, { isCreate: false });
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided to update.' });
    }

    const updated = await Announcement.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Announcement updated successfully.',
      announcement: updated,
    });
  } catch (err) {
    console.error('[AdminAnnouncements] Update error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to update announcement.' });
  }
}

export async function deleteAdminAnnouncement(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Database is temporarily unavailable.' });
    }
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid announcement ID.' });
    }

    const deleted = await Announcement.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Announcement not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully.',
    });
  } catch (err) {
    console.error('[AdminAnnouncements] Delete error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to delete announcement.' });
  }
}
