import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';

const VALID_STATUSES = ['new', 'contacted', 'enrolled', 'closed'];
const MIN_LIMIT = 10;
const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 25;
const MAX_EXPORT_ROWS = 2000;

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseValidDate(raw, endOfDay = false) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const date = new Date(endOfDay ? `${trimmed}T23:59:59.999Z` : `${trimmed}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * GET /api/admin/stats
 * Returns enquiry statistics and the 5 most recent enquiries.
 */
export async function getAdminStats(req, res) {
  try {
    const now = Date.now();
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const [
      total,
      newCount,
      contacted,
      enrolled,
      closed,
      last7Days,
      last30Days,
      recent,
    ] = await Promise.all([
      Enquiry.countDocuments({}),
      Enquiry.countDocuments({ status: 'new' }),
      Enquiry.countDocuments({ status: 'contacted' }),
      Enquiry.countDocuments({ status: 'enrolled' }),
      Enquiry.countDocuments({ status: 'closed' }),
      Enquiry.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      Enquiry.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Enquiry.find({}).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        total,
        new: newCount,
        contacted,
        enrolled,
        closed,
        last7Days,
        last30Days,
      },
      recentEnquiries: recent,
    });
  } catch (err) {
    console.error('[AdminStats] Error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load dashboard statistics.',
    });
  }
}

/**
 * GET /api/admin/enquiries
 * Paginated, searchable, filterable enquiry listing (newest first).
 */
export async function listAdminEnquiries(req, res) {
  try {
    const isExport = req.query.export === 'true';
    const rawPage = Number.parseInt(String(req.query.page ?? '1'), 10);
    const rawLimit = Number.parseInt(String(req.query.limit ?? String(DEFAULT_LIMIT)), 10);
    const page = isExport ? 1 : Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
    const limit = isExport
      ? MAX_EXPORT_ROWS
      : Number.isFinite(rawLimit)
        ? Math.min(MAX_LIMIT, Math.max(MIN_LIMIT, rawLimit))
        : DEFAULT_LIMIT;

    const filter = {};

    // Status filter (strict allowlist)
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    if (status && status !== 'all') {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status filter.',
        });
      }
      filter.status = status;
    }

    // Course filter (exact match)
    const course = typeof req.query.course === 'string' ? req.query.course.trim() : '';
    if (course && course !== 'all') {
      filter.course = course;
    }

    // Search by name, phone, email, course, or enquiryId (escaped against ReDoS / injection)
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { phone: rx }, { email: rx }, { course: rx }, { enquiryId: rx }];
    }

    // Date range filter
    const fromDate = parseValidDate(req.query.from, false);
    const toDate = parseValidDate(req.query.to, true);
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = fromDate;
      if (toDate) filter.createdAt.$lte = toDate;
    }

    const skip = (page - 1) * limit;

    const [enquiries, total, courses] = await Promise.all([
      Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Enquiry.countDocuments(filter),
      Enquiry.distinct('course'),
    ]);

    return res.status(200).json({
      success: true,
      enquiries,
      data: enquiries,
      courses: Array.isArray(courses) ? courses.filter(Boolean).sort() : [],
      pagination: {
        page,
        limit: isExport ? total : limit,
        total,
        totalPages: isExport ? 1 : Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error('[AdminEnquiries] List error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load enquiries.',
    });
  }
}

/**
 * GET /api/admin/enquiries/:id
 * Fetch complete details of a single enquiry.
 */
export async function getAdminEnquiryById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry ID.',
      });
    }

    const enquiry = await Enquiry.findById(id).lean();
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      });
    }

    return res.status(200).json({
      success: true,
      enquiry,
    });
  } catch (err) {
    console.error('[AdminEnquiries] Get error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load enquiry details.',
    });
  }
}

/**
 * PATCH /api/admin/enquiries/:id
 * Update status and/or internal follow-up notes.
 */
export async function updateAdminEnquiry(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry ID.',
      });
    }

    const updates = {};

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'status')) {
      const status = typeof req.body.status === 'string' ? req.body.status.trim() : '';
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Allowed values: ${VALID_STATUSES.join(', ')}.`,
        });
      }
      updates.status = status;
    }

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'notes')) {
      if (typeof req.body.notes !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Notes must be a text string.',
        });
      }
      updates.notes = req.body.notes.trim().slice(0, 2000);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one valid field to update (status or notes).',
      });
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Enquiry updated successfully.',
      enquiry,
    });
  } catch (err) {
    console.error('[AdminEnquiries] Update error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update enquiry.',
    });
  }
}

/**
 * DELETE /api/admin/enquiries/:id
 * Deletes an enquiry (super_admin only).
 */
export async function deleteAdminEnquiry(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry ID.',
      });
    }

    const deleted = await Enquiry.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Enquiry deleted successfully.',
    });
  } catch (err) {
    console.error('[AdminEnquiries] Delete error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to delete enquiry.',
    });
  }
}
