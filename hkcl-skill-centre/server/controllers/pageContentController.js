import PageContent, { PAGE_SLUGS } from '../models/PageContent.js';
import { isDbConnected } from '../config/db.js';

function cleanStr(val, max = 300) {
  return typeof val === 'string' ? val.trim().slice(0, max) : '';
}

function cleanStrArray(val, maxItems = 8, maxLen = 200) {
  if (!Array.isArray(val)) return [];
  return val.map((item) => cleanStr(item, maxLen)).filter(Boolean).slice(0, maxItems);
}

const TRACK_VARIANTS = ['hs-cit', 'hcoc', 'typing'];
const BANNER_CARD_TYPES = ['number', 'static'];
const BANNER_ICONS = [
  'Award',
  'UsersRound',
  'ShieldCheck',
  'GraduationCap',
  'Star',
  'MonitorPlay',
  'CalendarCheck',
  'BriefcaseBusiness',
  'Keyboard',
  'PhoneCall',
];

function cleanBannerNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 100000000) return null;
  return num;
}

function cleanExperienceBanner(val) {
  if (!val || typeof val !== 'object') return null;
  const defaultIcons = ['Award', 'UsersRound', 'ShieldCheck'];
  const rawCards = Array.isArray(val.cards) ? val.cards : [];
  const cards = rawCards.slice(0, 3).map((item, idx) => {
    const obj = item && typeof item === 'object' ? item : {};
    const rawType = cleanStr(obj.type, 20).toLowerCase();
    const type = BANNER_CARD_TYPES.includes(rawType) ? rawType : 'static';
    const rawIcon = cleanStr(obj.icon, 40);
    const icon = BANNER_ICONS.includes(rawIcon) ? rawIcon : defaultIcons[idx] || 'Award';
    const value = type === 'number' ? cleanBannerNumber(obj.value) : null;
    return {
      type,
      value,
      prefix: cleanStr(obj.prefix, 10),
      suffix: cleanStr(obj.suffix, 10),
      heading: cleanStr(obj.heading, 80),
      description: cleanStr(obj.description, 200),
      icon,
      visible: typeof obj.visible === 'boolean' ? obj.visible : true,
    };
  });

  return {
    heading: cleanStr(val.heading, 120),
    subheading: cleanStr(val.subheading, 240),
    cards,
  };
}

function cleanSafeLink(val, max = 200) {
  const s = cleanStr(val, max);
  if (!s) return '';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  if (/^https?:\/\//i.test(s)) return s;
  return '';
}

function cleanFeaturedTracks(val) {
  if (!Array.isArray(val)) return [];
  return val.slice(0, 3).map((item, idx) => {
    const obj = item && typeof item === 'object' ? item : {};
    const rawVariant = cleanStr(obj.variant, 20).toLowerCase();
    const variant = TRACK_VARIANTS.includes(rawVariant) ? rawVariant : TRACK_VARIANTS[idx] || 'hs-cit';
    return {
      variant,
      title: cleanStr(obj.title, 80),
      text: cleanStr(obj.text, 240),
      cta: cleanStr(obj.cta, 40),
      to: cleanSafeLink(obj.to, 200),
      points: cleanStrArray(obj.points, 6, 160),
    };
  });
}

export function pickPageContent(slug, body = {}) {
  if (slug === 'home') {
    const result = {
      eyebrow: cleanStr(body.eyebrow, 120),
      headlineLine1: cleanStr(body.headlineLine1, 120),
      headlineLine2: cleanStr(body.headlineLine2, 120),
      highlightPhrase: cleanStr(body.highlightPhrase, 80),
      subheadline: cleanStr(body.subheadline, 320),
      primaryCtaLabel: cleanStr(body.primaryCtaLabel, 60),
      secondaryCtaLabel: cleanStr(body.secondaryCtaLabel, 60),
      trustChips: cleanStrArray(body.trustChips, 5, 60),
      featuredTracks: cleanFeaturedTracks(body.featuredTracks),
    };
    const cleanedBanner = cleanExperienceBanner(body.experienceBanner);
    if (cleanedBanner) {
      result.experienceBanner = cleanedBanner;
    }
    return result;
  }

  if (slug === 'about') {
    return {
      heroTitle: cleanStr(body.heroTitle, 140),
      heroIntro: cleanStr(body.heroIntro, 320),
      whoTitle: cleanStr(body.whoTitle, 120),
      whoIntro: cleanStr(body.whoIntro, 320),
      storyParagraph1: cleanStr(body.storyParagraph1, 600),
      storyParagraph2: cleanStr(body.storyParagraph2, 600),
      approachPoints: cleanStrArray(body.approachPoints, 8, 220),
    };
  }

  return null;
}

export async function getPublicPage(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Page content database is temporarily unavailable.',
      });
    }

    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!PAGE_SLUGS.includes(slug)) {
      return res.status(400).json({ success: false, message: 'Invalid page slug.' });
    }

    const doc = await PageContent.findOne({ slug }).lean();
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    return res.status(200).json({
      success: true,
      slug,
      content: doc?.content || null,
      updatedAt: doc?.updatedAt || null,
    });
  } catch (err) {
    console.error('[PageContent] Public get error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load page content.' });
  }
}

export async function getAdminPage(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Page content database is temporarily unavailable.',
      });
    }

    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!PAGE_SLUGS.includes(slug)) {
      return res.status(400).json({ success: false, message: 'Invalid page slug.' });
    }

    const doc = await PageContent.findOne({ slug }).lean();
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    return res.status(200).json({
      success: true,
      slug,
      content: doc?.content || null,
      updatedAt: doc?.updatedAt || null,
    });
  } catch (err) {
    console.error('[PageContent] Admin get error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load page content.' });
  }
}

export async function upsertAdminPage(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Page content database is temporarily unavailable.',
      });
    }

    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!PAGE_SLUGS.includes(slug)) {
      return res.status(400).json({ success: false, message: 'Invalid page slug.' });
    }

    const incomingContent = pickPageContent(slug, req.body?.content || req.body || {});
    let content = incomingContent;
    if (slug === 'home' && !('experienceBanner' in incomingContent)) {
      const existing = await PageContent.findOne({ slug }).lean();
      if (existing?.content?.experienceBanner) {
        content = {
          ...incomingContent,
          experienceBanner: existing.content.experienceBanner,
        };
      }
    }
    const updated = await PageContent.findOneAndUpdate(
      { slug },
      { $set: { content }, $setOnInsert: { slug } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.status(200).json({
      success: true,
      message: 'Page content saved successfully.',
      slug: updated.slug,
      content: updated.content,
      updatedAt: updated.updatedAt,
    });
  } catch (err) {
    console.error('[PageContent] Save error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to save page content.' });
  }
}

export async function resetAdminPage(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Page content database is temporarily unavailable.',
      });
    }

    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!PAGE_SLUGS.includes(slug)) {
      return res.status(400).json({ success: false, message: 'Invalid page slug.' });
    }

    await PageContent.findOneAndDelete({ slug });
    return res.status(200).json({
      success: true,
      message: 'Page content reset to default static copy.',
    });
  } catch (err) {
    console.error('[PageContent] Reset error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to reset page content.' });
  }
}
