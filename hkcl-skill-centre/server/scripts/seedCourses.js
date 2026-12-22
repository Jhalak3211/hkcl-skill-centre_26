/**
 * Idempotent Course Migration / Seed Script
 * ---------------------------------------------------------------------------
 * Imports all 35 original courses from `src/data/courses.js` into MongoDB.
 * - Uses `slug` as the unique migration key.
 * - Uses `$setOnInsert` so administrator edits to existing records are NEVER overwritten.
 * - Never deletes existing courses.
 * - Never prints database credentials or URIs.
 *
 * Run manually when approved:
 *   cd server && npm run seed:courses
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import { courses as staticCourses, displayGroups } from '../../src/data/courses.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function buildSlugToGroupMap() {
  const map = new Map();
  for (const group of displayGroups) {
    for (const slug of group.courseSlugs || []) {
      if (!map.has(slug)) {
        map.set(slug, group.id);
      }
    }
  }
  return map;
}

export function buildMigrationDocs() {
  const slugToGroup = buildSlugToGroupMap();
  return staticCourses.map((c, index) => ({
    slug: c.slug,
    name: c.name,
    subtitle: c.subtitle || '',
    category: c.category,
    displayGroup: slugToGroup.get(c.slug) || 'other',
    displayOrder: index,
    featured: Boolean(c.featured),
    published: c.published !== false,
    summary: c.summary || '',
    description: c.description || '',
    duration: c.duration ?? null,
    durationHint: c.durationHint ?? null,
    durationMonths: c.durationMonths ?? null,
    fee: c.fee ?? null,
    feeUnit: c.feeUnit ?? null,
    eligibility: c.eligibility ?? null,
    audience: c.audience ?? null,
    language: c.language ?? null,
    mode: c.mode ?? null,
    certificate: c.certificate ?? null,
    highlights: Array.isArray(c.highlights) ? [...c.highlights] : [],
    notes: c.notes ?? null,
    confirm: Array.isArray(c.confirm) ? [...c.confirm] : [],
  }));
}

/**
 * Performs idempotent migration using `$setOnInsert` keyed by `slug`.
 * Accepts optional CourseModel for isolated unit testing.
 */
export async function migrateCourses(CourseModel = Course, docs = buildMigrationDocs()) {
  let inserted = 0;
  let existing = 0;
  let failed = 0;
  const errors = [];

  for (const doc of docs) {
    try {
      const result = await CourseModel.updateOne(
        { slug: doc.slug },
        { $setOnInsert: doc },
        { upsert: true }
      );
      if (result?.upsertedCount > 0 || result?.upsertedId) {
        inserted += 1;
      } else {
        existing += 1;
      }
    } catch (err) {
      failed += 1;
      errors.push({ slug: doc.slug, error: err.message });
    }
  }

  return { total: docs.length, inserted, existing, failed, errors };
}

async function runCli() {
  dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
  dotenv.config();

  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    console.error('[SeedCourses] Missing MONGODB_URI environment variable.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    const summary = await migrateCourses(Course);
    console.log(
      `[SeedCourses] Complete — total: ${summary.total}, inserted: ${summary.inserted}, already existing: ${summary.existing}, failed: ${summary.failed}`
    );
    if (summary.failed > 0) {
      console.error('[SeedCourses] Failed slugs:', summary.errors);
      process.exitCode = 1;
    }
  } catch (err) {
    console.error(`[SeedCourses] Migration error: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

const isMainModule =
  process.argv[1] &&
  process.argv[1].replace(/\\/g, '/').endsWith('/scripts/seedCourses.js');

if (isMainModule) {
  runCli();
}
