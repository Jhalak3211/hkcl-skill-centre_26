import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import Review from '../models/Review.js';
import { isDbConnected } from '../config/db.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const MAX_FEATURED_REVIEWS = 3;

const reviewSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: Number(process.env.REVIEW_RATE_LIMIT_MAX) || 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many feedback submissions. Please try again later.',
  },
});

function validateReviewFields(body = {}, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || Object.prototype.hasOwnProperty.call(body, 'studentName')) {
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim() : '';
    if (!studentName) {
      errors.push('Student name is required.');
    } else if (studentName.length > 80) {
      errors.push('Student name cannot exceed 80 characters.');
    } else {
      data.studentName = studentName;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'course')) {
    const course = typeof body.course === 'string' ? body.course.trim() : '';
    if (course.length > 80) {
      errors.push('Course name cannot exceed 80 characters.');
    } else {
      data.course = course;
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(body, 'rating')) {
    const rating = Number(body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      errors.push('Rating must be an integer between 1 and 5.');
    } else {
      data.rating = rating;
    }
  }

  if (!partial || Object.prototype.hasOwnProperty.call(body, 'message')) {
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      errors.push('Feedback message is required.');
    } else if (message.length > 500) {
      errors.push('Feedback message cannot exceed 500 characters.');
    } else {
      data.message = message;
    }
  }

  return { data, errors };
}

async function getReviewCounts() {
  const [total, pending, approved, featured] = await Promise.all([
    Review.countDocuments({}),
    Review.countDocuments({ isApproved: false }),
    Review.countDocuments({ isApproved: true }),
    Review.countDocuments({ isApproved: true, isFeatured: true }),
  ]);
  return { total, pending, approved, featured };
}

// ── Public Routes (/api/reviews) ─────────────────────────────────────────────

export const reviewRoutes = Router();

// GET /api/reviews/featured — max 3 approved & featured reviews for homepage
reviewRoutes.get('/featured', async (req, res) => {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Reviews database is temporarily unavailable.',
      });
    }

    const reviews = await Review.find({ isApproved: true, isFeatured: true })
      .sort({ displayOrder: 1, updatedAt: -1 })
      .limit(MAX_FEATURED_REVIEWS)
      .select('studentName course rating message displayOrder createdAt')
      .lean();

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (err) {
    console.error('[Reviews] Featured fetch error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load student reviews.',
    });
  }
});

// POST /api/reviews — public student feedback submission (moderated)
reviewRoutes.post('/', reviewSubmitLimiter, async (req, res) => {
  try {
    // Honeypot check: silently accept spam without saving
    const honeypot = typeof req.body?.website === 'string' ? req.body.website.trim() : '';
    if (honeypot) {
      return res.status(201).json({
        success: true,
        message: 'Thank you for your feedback! It will appear after admin review.',
      });
    }

    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Feedback service is temporarily unavailable. Please try again later.',
      });
    }

    const { data, errors } = validateReviewFields(req.body, { partial: false });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    // Force moderation flags server-side
    const created = await Review.create({
      ...data,
      isApproved: false,
      isFeatured: false,
      displayOrder: 0,
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for your feedback! It will appear after admin review.',
      review: {
        _id: created._id,
        studentName: created.studentName,
        course: created.course,
        rating: created.rating,
        message: created.message,
      },
    });
  } catch (err) {
    console.error('[Reviews] Submit error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to submit feedback right now.',
    });
  }
});

// ── Admin Routes (/api/admin/reviews) ────────────────────────────────────────

export const adminReviewRoutes = Router();

adminReviewRoutes.use(requireAdminAuth);

// GET /api/admin/reviews?filter=all|pending|approved
adminReviewRoutes.get('/', async (req, res) => {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Reviews database is temporarily unavailable.',
      });
    }

    const filterParam = String(req.query?.filter || 'all').toLowerCase();
    const query = {};
    if (filterParam === 'pending') query.isApproved = false;
    else if (filterParam === 'approved') query.isApproved = true;

    const [reviews, counts] = await Promise.all([
      Review.find(query)
        .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
        .lean(),
      getReviewCounts(),
    ]);

    return res.status(200).json({
      success: true,
      reviews,
      counts,
    });
  } catch (err) {
    console.error('[AdminReviews] List error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load reviews.',
    });
  }
});

// POST /api/admin/reviews — manual entry (offline / WhatsApp reviews)
adminReviewRoutes.post('/', async (req, res) => {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Reviews database is temporarily unavailable.',
      });
    }

    const { data, errors } = validateReviewFields(req.body, { partial: false });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const isApproved = Boolean(req.body?.isApproved);
    let isFeatured = Boolean(req.body?.isFeatured) && isApproved;
    const displayOrder = Number.isFinite(Number(req.body?.displayOrder))
      ? Math.max(0, Math.floor(Number(req.body.displayOrder)))
      : 0;

    if (isFeatured) {
      const featuredCount = await Review.countDocuments({
        isApproved: true,
        isFeatured: true,
      });
      if (featuredCount >= MAX_FEATURED_REVIEWS) {
        return res.status(400).json({
          success: false,
          message: 'Only 3 reviews can be featured on the homepage. Unpin one first.',
        });
      }
    }

    const created = await Review.create({
      ...data,
      isApproved,
      isFeatured,
      displayOrder,
    });

    const counts = await getReviewCounts();
    return res.status(201).json({
      success: true,
      message: 'Review added successfully.',
      review: created,
      counts,
    });
  } catch (err) {
    console.error('[AdminReviews] Create error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to add review.',
    });
  }
});

// PATCH /api/admin/reviews/:id
adminReviewRoutes.patch('/:id', async (req, res) => {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Reviews database is temporarily unavailable.',
      });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid review ID.' });
    }

    const existing = await Review.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    const body = req.body || {};
    const { data, errors } = validateReviewFields(body, { partial: true });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    if (Object.prototype.hasOwnProperty.call(data, 'studentName')) existing.studentName = data.studentName;
    if (Object.prototype.hasOwnProperty.call(data, 'course')) existing.course = data.course;
    if (Object.prototype.hasOwnProperty.call(data, 'rating')) existing.rating = data.rating;
    if (Object.prototype.hasOwnProperty.call(data, 'message')) existing.message = data.message;

    if (Object.prototype.hasOwnProperty.call(body, 'displayOrder')) {
      const orderVal = Number(body.displayOrder);
      if (Number.isFinite(orderVal) && orderVal >= 0) {
        existing.displayOrder = Math.floor(orderVal);
      }
    }

    let nextApproved = Object.prototype.hasOwnProperty.call(body, 'isApproved')
      ? Boolean(body.isApproved)
      : existing.isApproved;

    let nextFeatured = Object.prototype.hasOwnProperty.call(body, 'isFeatured')
      ? Boolean(body.isFeatured)
      : existing.isFeatured;

    // Safeguard: unapproving automatically unpins from homepage
    if (!nextApproved) {
      nextFeatured = false;
    }

    // Safeguard: max 3 featured reviews on homepage
    if (nextFeatured && !(existing.isFeatured && existing.isApproved)) {
      const otherFeaturedCount = await Review.countDocuments({
        _id: { $ne: existing._id },
        isApproved: true,
        isFeatured: true,
      });
      if (otherFeaturedCount >= MAX_FEATURED_REVIEWS) {
        return res.status(400).json({
          success: false,
          message: 'Only 3 reviews can be featured on the homepage. Unpin one first.',
        });
      }
    }

    existing.isApproved = nextApproved;
    existing.isFeatured = nextFeatured;
    await existing.save();

    const counts = await getReviewCounts();
    return res.status(200).json({
      success: true,
      message: 'Review updated successfully.',
      review: existing,
      counts,
    });
  } catch (err) {
    console.error('[AdminReviews] Update error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to update review.',
    });
  }
});

// DELETE /api/admin/reviews/:id
adminReviewRoutes.delete('/:id', async (req, res) => {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Reviews database is temporarily unavailable.',
      });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid review ID.' });
    }

    const deleted = await Review.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    const counts = await getReviewCounts();
    return res.status(200).json({
      success: true,
      message: 'Review deleted.',
      counts,
    });
  } catch (err) {
    console.error('[AdminReviews] Delete error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to delete review.',
    });
  }
});

export default reviewRoutes;
