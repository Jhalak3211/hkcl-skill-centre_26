import mongoose from 'mongoose';
import Course, { COURSE_CATEGORIES, SLUG_REGEX } from '../models/Course.js';

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeNullableString(val) {
  if (val === null || val === undefined) return null;
  const trimmed = String(val).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeStringArray(val) {
  if (!Array.isArray(val)) return [];
  return val.map((item) => String(item).trim()).filter(Boolean);
}

function pickCoursePayload(body = {}, { isCreate = false } = {}) {
  const errors = [];
  const data = {};

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'name')) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2) errors.push('Course name must be at least 2 characters.');
    else data.name = name.slice(0, 140);
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'slug')) {
    const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
    if (!SLUG_REGEX.test(slug)) {
      errors.push('Slug must use lowercase letters, numbers, and hyphens only.');
    } else {
      data.slug = slug;
    }
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'category')) {
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    if (!COURSE_CATEGORIES.includes(category)) {
      errors.push(`Category must be one of: ${COURSE_CATEGORIES.join(', ')}.`);
    } else {
      data.category = category;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'subtitle')) {
    data.subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim() : '';
  }
  if (Object.prototype.hasOwnProperty.call(body, 'displayGroup')) {
    data.displayGroup = typeof body.displayGroup === 'string' && body.displayGroup.trim()
      ? body.displayGroup.trim()
      : 'other';
  }
  if (Object.prototype.hasOwnProperty.call(body, 'displayOrder')) {
    const order = Number(body.displayOrder);
    if (!Number.isFinite(order) || order < 0) errors.push('Display order must be a non-negative number.');
    else data.displayOrder = Math.floor(order);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'featured')) {
    data.featured = Boolean(body.featured);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'published')) {
    data.published = Boolean(body.published);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'summary')) {
    data.summary = typeof body.summary === 'string' ? body.summary.trim() : '';
  }
  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    data.description = typeof body.description === 'string' ? body.description.trim() : '';
  }
  if (Object.prototype.hasOwnProperty.call(body, 'duration')) {
    data.duration = normalizeNullableString(body.duration);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'durationHint')) {
    data.durationHint = normalizeNullableString(body.durationHint);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'durationMonths')) {
    if (body.durationMonths === null || body.durationMonths === '' || body.durationMonths === undefined) {
      data.durationMonths = null;
    } else {
      const dm = Number(body.durationMonths);
      if (!Number.isFinite(dm) || dm < 0) errors.push('Duration months must be a non-negative number.');
      else data.durationMonths = dm;
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'fee')) {
    if (body.fee === null || body.fee === '' || body.fee === undefined) {
      data.fee = null;
    } else {
      const fee = Number(body.fee);
      if (!Number.isFinite(fee) || fee < 0) errors.push('Fee must be a non-negative number.');
      else data.fee = fee;
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'feeUnit')) {
    data.feeUnit = normalizeNullableString(body.feeUnit);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'eligibility')) {
    data.eligibility = normalizeNullableString(body.eligibility);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'audience')) {
    data.audience = normalizeNullableString(body.audience);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'language')) {
    data.language = normalizeNullableString(body.language);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'mode')) {
    data.mode = normalizeNullableString(body.mode);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'certificate')) {
    data.certificate = normalizeNullableString(body.certificate);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'highlights')) {
    data.highlights = normalizeStringArray(body.highlights);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'imageUrl')) {
    const rawUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim().slice(0, 500) : '';
    if (rawUrl && !/^https?:\/\//i.test(rawUrl) && !rawUrl.startsWith('/')) {
      errors.push('Course image URL must start with http://, https://, or /.');
    } else {
      data.imageUrl = rawUrl;
    }
  }
  if (Object.prototype.hasOwnProperty.call(body, 'ctaLabel')) {
    data.ctaLabel = typeof body.ctaLabel === 'string' ? body.ctaLabel.trim().slice(0, 60) : '';
  }
  if (Object.prototype.hasOwnProperty.call(body, 'learningObjectives')) {
    data.learningObjectives = normalizeStringArray(body.learningObjectives);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'syllabus')) {
    data.syllabus = normalizeStringArray(body.syllabus);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'outcomes')) {
    data.outcomes = normalizeStringArray(body.outcomes);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'notes')) {
    data.notes = normalizeNullableString(body.notes);
  }
  if (Object.prototype.hasOwnProperty.call(body, 'confirm')) {
    data.confirm = normalizeStringArray(body.confirm);
  }

  return { data, errors };
}

/**
 * GET /api/admin/courses
 */
export async function listAdminCourses(req, res) {
  try {
    const filter = {};

    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: rx }, { slug: rx }, { subtitle: rx }];
    }

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    if (category && category !== 'all') {
      if (!COURSE_CATEGORIES.includes(category)) {
        return res.status(400).json({ success: false, message: 'Invalid category filter.' });
      }
      filter.category = category;
    }

    if (req.query.published === 'true') filter.published = true;
    else if (req.query.published === 'false') filter.published = false;

    if (req.query.featured === 'true') filter.featured = true;
    else if (req.query.featured === 'false') filter.featured = false;

    const courses = await Course.find(filter)
      .sort({ displayOrder: 1, name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  } catch (err) {
    console.error('[AdminCourses] List error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load courses.' });
  }
}

/**
 * GET /api/admin/courses/:id
 */
export async function getAdminCourseById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID.' });
    }
    const course = await Course.findById(id).lean();
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    return res.status(200).json({ success: true, course });
  } catch (err) {
    console.error('[AdminCourses] Get error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load course.' });
  }
}

/**
 * POST /api/admin/courses
 */
export async function createAdminCourse(req, res) {
  try {
    const { data, errors } = pickCoursePayload(req.body, { isCreate: true });
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const existing = await Course.findOne({ slug: data.slug }).select('_id');
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A course with this slug already exists.',
      });
    }

    const created = await Course.create(data);
    return res.status(201).json({
      success: true,
      message: 'Course created successfully.',
      course: created.toObject ? created.toObject() : created,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A course with this slug already exists.',
      });
    }
    console.error('[AdminCourses] Create error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to create course.' });
  }
}

/**
 * PUT /api/admin/courses/:id
 */
export async function updateAdminCourse(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID.' });
    }

    const { data, errors } = pickCoursePayload(req.body, { isCreate: false });
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided to update.' });
    }

    if (data.slug) {
      const conflict = await Course.findOne({ slug: data.slug, _id: { $ne: id } }).select('_id');
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: 'Another course already uses this slug.',
        });
      }
    }

    const updated = await Course.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Course updated successfully.',
      course: updated,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Another course already uses this slug.',
      });
    }
    console.error('[AdminCourses] Update error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to update course.' });
  }
}

/**
 * PATCH /api/admin/courses/:id/status
 * Quick updates for published, featured, and/or displayOrder.
 */
export async function updateAdminCourseStatus(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID.' });
    }

    const updates = {};
    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'published')) {
      if (typeof req.body.published !== 'boolean') {
        return res.status(400).json({ success: false, message: 'published must be a boolean.' });
      }
      updates.published = req.body.published;
    }
    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'featured')) {
      if (typeof req.body.featured !== 'boolean') {
        return res.status(400).json({ success: false, message: 'featured must be a boolean.' });
      }
      updates.featured = req.body.featured;
    }
    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'displayOrder')) {
      const order = Number(req.body.displayOrder);
      if (!Number.isFinite(order) || order < 0) {
        return res.status(400).json({ success: false, message: 'displayOrder must be a non-negative number.' });
      }
      updates.displayOrder = Math.floor(order);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide published, featured, or displayOrder to update.',
      });
    }

    const updated = await Course.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Course status updated.',
      course: updated,
    });
  } catch (err) {
    console.error('[AdminCourses] Status error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to update course status.' });
  }
}

/**
 * DELETE /api/admin/courses/:id
 * Restricted to super_admin via route middleware.
 */
export async function deleteAdminCourse(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID.' });
    }

    const deleted = await Course.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Course deleted successfully.',
    });
  } catch (err) {
    console.error('[AdminCourses] Delete error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to delete course.' });
  }
}
