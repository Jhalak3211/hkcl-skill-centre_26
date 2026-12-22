import Announcement from '../models/Announcement.js';
import { isDbConnected } from '../config/db.js';

/**
 * GET /api/announcements
 * Public endpoint returning ONLY active, non-expired announcements.
 * Returns HTTP 503 when MongoDB is disconnected.
 */
export async function listPublicAnnouncements(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Announcements service is temporarily unavailable.',
      });
    }

    const now = new Date();
    const announcements = await Announcement.find({
      isActive: true,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    })
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: announcements.length,
      announcements,
    });
  } catch (err) {
    console.error('[AnnouncementController] List error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load announcements.',
    });
  }
}
