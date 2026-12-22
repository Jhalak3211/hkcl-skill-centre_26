/**
 * Idempotent seed script for baseline GalleryItem records from src/data/gallery.js.
 * Uses $setOnInsert keyed by imageUrl so re-running never creates duplicates
 * or overwrites administrator edits. Never logs database credentials.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import GalleryItem from '../models/GalleryItem.js';
import { galleryImages } from '../../src/data/gallery.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config();

const STATIC_CATEGORY_MAP = {
  'lab-1': 'Computer Lab',
  'student-lab': 'Computer Lab',
  'reception-1': 'Classroom Sessions',
  'reception-2': 'Classroom Sessions',
  'campus-technology': 'Classroom Sessions',
  'staff-students': 'Student Milestones',
};

async function run() {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    console.error('[SeedGallery] Missing MONGODB_URI environment variable.');
    process.exit(1);
  }

  let inserted = 0;
  let existing = 0;
  let failed = 0;

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });

    for (let i = 0; i < galleryImages.length; i += 1) {
      const img = galleryImages[i];
      const doc = {
        title: img.title,
        caption: img.caption || '',
        alt: img.alt || img.title,
        category: img.category || STATIC_CATEGORY_MAP[img.id] || 'Computer Lab',
        imageUrl: img.src,
        cloudinaryPublicId: '',
        displayOrder: i,
        published: true,
      };

      try {
        const res = await GalleryItem.updateOne(
          { imageUrl: doc.imageUrl },
          { $setOnInsert: doc },
          { upsert: true }
        );
        if (res.upsertedCount > 0) inserted += 1;
        else existing += 1;
      } catch (err) {
        failed += 1;
        console.error(`[SeedGallery] Failed for ${img.id}: ${err.message}`);
      }
    }

    console.log(
      `[SeedGallery] Done — inserted: ${inserted}, already existed: ${existing}, failed: ${failed}`
    );
  } catch (err) {
    console.error(`[SeedGallery] Connection/seed failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
