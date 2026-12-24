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
    return {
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

    const content = pickPageContent(slug, req.body?.content || req.body || {});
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
