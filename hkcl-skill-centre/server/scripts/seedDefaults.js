/**
 * Idempotent seed script for baseline SiteSettings, PageContent (home/about),
 * and a default Announcement (only if the announcements collection is empty).
 * Uses $setOnInsert so existing Admin Dashboard edits are never overwritten.
 * Never logs database credentials.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import SiteSettings from '../models/SiteSettings.js';
import PageContent from '../models/PageContent.js';
import Announcement from '../models/Announcement.js';
import { siteConfig } from '../../src/data/siteConfig.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config();

const DEFAULT_HOME_CONTENT = {
  eyebrow: 'HKCL Skill Centre · Barnala Road, Sirsa',
  headlineLine1: 'Build Job-Ready Computer &',
  headlineLine2: 'Typing Skills—Not Just Certificates',
  subheadline:
    'Daily lab practice in MS Office, accounting, design, and English/Hindi typing with morning & evening batches.',
  primaryCtaLabel: 'Apply for Admission',
  secondaryCtaLabel: 'Start Free Typing Test',
  trustChips: [
    'Govt.-Recognized HSOCT',
    'English & Hindi Typing Lab',
    'Flexible Batches',
  ],
};

const DEFAULT_ABOUT_CONTENT = {
  heroTitle: 'Practical digital skills for work and study',
  heroIntro:
    'Computer education and career-oriented skill training for students, job seekers, and working professionals in Sirsa.',
  whoTitle: 'What the centre does',
  whoIntro:
    'We focus on practical computer fluency so learners build lasting confidence in an increasingly digital workplace.',
  storyParagraph1:
    'Our training covers computer fundamentals, IT skills, digital literacy, and career-oriented programmes designed to strengthen technical capability and support employability.',
  storyParagraph2:
    'Programmes follow structured curricula, with HS-CIT courses and 120-hour HCOC courses carrying HKCL and HSBTE certificates as listed in each course description.',
  approachPoints: [
    'Practical digital knowledge learners can apply at work and in daily life',
    'Job-oriented content, including MS Office 365 with AI tools in HS-CIT',
    'Online and offline batch options for HS-CIT',
    'Smart classrooms using audio and video instruction',
    'Bilingual teaching and typing practice in English and Hindi',
  ],
};

async function run() {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    console.error('[SeedDefaults] Missing MONGODB_URI environment variable.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });

    // 1. SiteSettings singleton (key: 'global')
    const settingsRes = await SiteSettings.updateOne(
      { key: 'global' },
      {
        $setOnInsert: {
          key: 'global',
          contact: {
            phoneDisplay: siteConfig.contact.phoneDisplay,
            phoneE164: siteConfig.contact.phoneE164,
            whatsappNumber: siteConfig.contact.whatsappNumber,
            email: siteConfig.contact.email,
            addressLines: siteConfig.contact.address.lines,
            city: siteConfig.contact.address.city,
            state: siteConfig.contact.address.state,
            postalCode: siteConfig.contact.address.postalCode,
            country: siteConfig.contact.address.country,
          },
          social: {
            facebook: siteConfig.social.facebook || '',
            instagram: siteConfig.social.instagram || '',
            whatsappChannel: siteConfig.social.whatsappChannel || '',
            youtube: siteConfig.social.youtube || '',
            googleReviewsUrl: siteConfig.googleReviews?.url || '',
          },
          seo: {
            siteUrl: siteConfig.siteUrl || '',
            tagline: siteConfig.tagline || '',
            description: siteConfig.description || '',
          },
        },
      },
      { upsert: true }
    );
    console.log(
      `[SeedDefaults] SiteSettings (global): ${settingsRes.upsertedCount > 0 ? 'inserted' : 'already existed'}`
    );

    // 2. PageContent ('home' and 'about')
    for (const [slug, content] of [
      ['home', DEFAULT_HOME_CONTENT],
      ['about', DEFAULT_ABOUT_CONTENT],
    ]) {
      const pageRes = await PageContent.updateOne(
        { slug },
        { $setOnInsert: { slug, content } },
        { upsert: true }
      );
      console.log(
        `[SeedDefaults] PageContent (${slug}): ${pageRes.upsertedCount > 0 ? 'inserted' : 'already existed'}`
      );
    }

    // 3. Announcement (only if collection is empty)
    const announcementCount = await Announcement.countDocuments({});
    if (announcementCount === 0) {
      await Announcement.create({
        text: 'Admissions Open: New Monthly Batches for HS-CIT, HCOC & Typing',
        textHinglish: 'Admissions Open: HS-CIT, HCOC aur Typing ke naye monthly batches',
        ctaLabel: 'Enquire',
        ctaLink: '',
        isActive: true,
        displayOrder: 0,
        expiresAt: null,
      });
      console.log('[SeedDefaults] Announcement: inserted 1 default announcement');
    } else {
      console.log(
        `[SeedDefaults] Announcement: skipped (${announcementCount} already exist)`
      );
    }
  } catch (err) {
    console.error(`[SeedDefaults] Connection/seed failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
