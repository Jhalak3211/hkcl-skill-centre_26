/**
 * Idempotent seed script for baseline TypingPassage & TypingFont records.
 * Uses $setOnInsert so re-running never creates duplicates or overwrites admin edits.
 * Never logs database credentials.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import TypingPassage from '../models/TypingPassage.js';
import TypingFont from '../models/TypingFont.js';
import { getPassagesForConfig } from '../../src/utils/typingUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config();

const DEFAULT_FONTS = [
  {
    name: 'Inter (Default)',
    cssFamily: "'Inter Variable', 'Inter', system-ui, sans-serif",
    language: 'en',
    sourceUrl: '',
    isDefault: true,
    isActive: true,
  },
  {
    name: 'JetBrains Mono',
    cssFamily: "'JetBrains Mono', ui-monospace, monospace",
    language: 'en',
    sourceUrl: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap',
    isDefault: false,
    isActive: true,
  },
  {
    name: 'Noto Sans Devanagari (Mangal)',
    cssFamily: "'Noto Sans Devanagari', 'Mangal', sans-serif",
    language: 'hi',
    sourceUrl: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600&display=swap',
    isDefault: true,
    isActive: true,
  },
  {
    name: 'Kruti Dev 010',
    cssFamily: "'Kruti Dev 010', 'KrutiDev010', 'Noto Sans Devanagari', sans-serif",
    language: 'hi',
    sourceUrl: '',
    isDefault: false,
    isActive: true,
  },
];

const DIFF_MAP = { basic: 'easy', standard: 'medium', advanced: 'hard' };

function countWords(text = '') {
  const trimmed = String(text).trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

async function run() {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    console.error('[SeedTyping] Missing MONGODB_URI environment variable.');
    process.exit(1);
  }

  let passagesInserted = 0;
  let passagesExisting = 0;
  let fontsInserted = 0;
  let fontsExisting = 0;

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });

    let order = 0;
    for (const lang of ['english', 'hindi']) {
      const dbLang = lang === 'hindi' ? 'hi' : 'en';
      for (const diff of ['basic', 'standard', 'advanced']) {
        const list = getPassagesForConfig({ language: lang, difficulty: diff }) || [];
        for (const p of list) {
          const content = String(p.text || '').trim();
          if (content.length < 10) continue;
          const res = await TypingPassage.updateOne(
            { title: p.title, language: dbLang },
            {
              $setOnInsert: {
                title: p.title,
                language: dbLang,
                category: 'General',
                difficulty: DIFF_MAP[diff] || 'medium',
                content,
                wordCount: countWords(content),
                isPublished: true,
                sortOrder: order,
              },
            },
            { upsert: true }
          );
          if (res.upsertedCount > 0) passagesInserted += 1;
          else passagesExisting += 1;
          order += 1;
        }
      }
    }

    for (const f of DEFAULT_FONTS) {
      const existingDefault = f.isDefault
        ? await TypingFont.exists({ language: f.language, isDefault: true })
        : false;
      const doc = {
        ...f,
        isDefault: f.isDefault && !existingDefault,
      };
      const res = await TypingFont.updateOne(
        { name: doc.name },
        { $setOnInsert: doc },
        { upsert: true }
      );
      if (res.upsertedCount > 0) fontsInserted += 1;
      else fontsExisting += 1;
    }

    console.log(
      `[SeedTyping] Passages — inserted: ${passagesInserted}, existing: ${passagesExisting} | Fonts — inserted: ${fontsInserted}, existing: ${fontsExisting}`
    );
  } catch (err) {
    console.error(`[SeedTyping] Failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
