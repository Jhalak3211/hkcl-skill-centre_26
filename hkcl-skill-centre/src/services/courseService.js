import { apiRequest } from './api.js';
import {
  courses as staticCourses,
  getCourseBySlug as getStaticCourseBySlug,
} from '../data/courses.js';

function useStaticCoursesOptIn() {
  return typeof import.meta !== 'undefined' && import.meta.env?.VITE_USE_STATIC_COURSES === 'true';
}

/**
 * Returns the static 35-course baseline (published only).
 * Used only when explicitly opted in via VITE_USE_STATIC_COURSES=true.
 */
export function getStaticPublishedCourses() {
  return staticCourses.filter((c) => c.published !== false);
}

/**
 * Fetches published courses from the backend API.
 * - Never masks 401/403/500/503, network errors, or empty DB results (`[]`) with static data.
 * - Deduplicates by `slug` so duplicate courses cannot appear.
 * - Static 35-course baseline is only used when VITE_USE_STATIC_COURSES=true.
 */
export async function fetchPublishedCourses() {
  if (useStaticCoursesOptIn()) {
    return {
      courses: getStaticPublishedCourses(),
      source: 'static',
      status: 'ok',
      error: null,
      errorCode: null,
    };
  }

  try {
    const res = await apiRequest('/courses', { cache: 'no-store' });
    if (!res?.success || !Array.isArray(res.courses)) {
      return {
        courses: [],
        source: 'api',
        status: 'error',
        error: res?.message || 'Unable to load courses right now.',
        errorCode: null,
      };
    }

    const seen = new Set();
    const unique = [];
    for (const course of res.courses) {
      if (!course?.slug || course.published === false || seen.has(course.slug)) continue;
      seen.add(course.slug);
      unique.push(course);
    }

    return {
      courses: unique,
      source: 'api',
      status: unique.length > 0 ? 'ok' : 'empty',
      error: null,
      errorCode: null,
    };
  } catch (err) {
    const errorCode = err?.status ?? null;
    const message =
      errorCode === 503
        ? 'Course catalog database is temporarily unavailable. Please try again shortly.'
        : errorCode === 401 || errorCode === 403
          ? 'Course catalog access is currently unavailable.'
          : errorCode
            ? err?.message || 'Unable to load courses right now.'
            : 'Unable to reach the course catalog service. Please check your connection and try again.';

    return {
      courses: [],
      source: 'api',
      status: 'error',
      error: message,
      errorCode,
    };
  }
}

/**
 * Fetches a single published course by slug from the backend API.
 * - Never masks 401/403/500/503, network errors, or 404/unpublished responses with static data.
 * - Static lookup is only used when VITE_USE_STATIC_COURSES=true.
 */
export async function fetchPublishedCourseBySlug(slug) {
  if (useStaticCoursesOptIn()) {
    const fallback = getStaticCourseBySlug(slug);
    const valid = fallback && fallback.published !== false ? fallback : null;
    return {
      course: valid,
      source: 'static',
      status: valid ? 'ok' : 'not_found',
      error: null,
      errorCode: null,
    };
  }

  try {
    const res = await apiRequest(`/courses/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (res?.success && res.course && res.course.published !== false) {
      return {
        course: res.course,
        source: 'api',
        status: 'ok',
        error: null,
        errorCode: null,
      };
    }

    if (res?.success && (!res.course || res.course.published === false)) {
      return {
        course: null,
        source: 'api',
        status: 'not_found',
        error: null,
        errorCode: 404,
      };
    }

    return {
      course: null,
      source: 'api',
      status: 'error',
      error: res?.message || 'Unable to load course details right now.',
      errorCode: null,
    };
  } catch (err) {
    const errorCode = err?.status ?? null;
    if (errorCode === 404) {
      return {
        course: null,
        source: 'api',
        status: 'not_found',
        error: null,
        errorCode: 404,
      };
    }

    const message =
      errorCode === 503
        ? 'Course catalog database is temporarily unavailable. Please try again shortly.'
        : errorCode === 401 || errorCode === 403
          ? 'Course details are currently unavailable.'
          : errorCode
            ? err?.message || 'Unable to load course details right now.'
            : 'Unable to reach the course catalog service. Please check your connection and try again.';

    return {
      course: null,
      source: 'api',
      status: 'error',
      error: message,
      errorCode,
    };
  }
}
