import Course, { COURSE_CATEGORIES, SLUG_REGEX } from '../models/Course.js';
import { isDbConnected } from '../config/db.js';

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/courses
 * Public endpoint returning ONLY published courses.
 */
export async function listPublicCourses(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Course catalog database is temporarily unavailable.',
      });
    }

    const filter = { published: true };

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    if (category && category !== 'all') {
      if (!COURSE_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid course category.',
        });
      }
      filter.category = category;
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { subtitle: rx }, { summary: rx }, { description: rx }];
    }

    const courses = await Course.find(filter)
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    return res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (err) {
    console.error('[CourseController] List error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load courses.',
    });
  }
}

/**
 * GET /api/courses/:slug
 * Public endpoint returning a single PUBLISHED course by slug.
 */
export async function getPublicCourseBySlug(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Course catalog database is temporarily unavailable.',
      });
    }

    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!SLUG_REGEX.test(slug)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid course slug.',
      });
    }

    const course = await Course.findOne({ slug, published: true }).lean();
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    return res.status(200).json({
      success: true,
      course,
    });
  } catch (err) {
    console.error('[CourseController] Get error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load course details.',
    });
  }
}
