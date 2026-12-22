import mongoose from 'mongoose';
import TypingPassage, { TYPING_DIFFICULTIES, TYPING_LANGUAGES } from '../models/TypingPassage.js';
import TypingFont, { FONT_LANGUAGES } from '../models/TypingFont.js';
import { isDbConnected } from '../config/db.js';
import { validatePassHeaders } from './typingPassController.js';

function isSafeUrl(raw) {
  if (!raw) return true;
  if (raw.startsWith('/')) return !raw.startsWith('//');
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function countWords(text = '') {
  const trimmed = String(text).trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function pickPassagePayload(body = {}, { isCreate = false } = {}) {
  const errors = [];
  const data = {};

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'title')) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 2) errors.push('Passage title must be at least 2 characters.');
    else data.title = title.slice(0, 140);
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'language')) {
    const language = typeof body.language === 'string' ? body.language.trim() : '';
    if (!TYPING_LANGUAGES.includes(language)) errors.push('Language must be "en" or "hi".');
    else data.language = language;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'category')) {
    data.category =
      typeof body.category === 'string' && body.category.trim()
        ? body.category.trim().slice(0, 60)
        : 'General';
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'difficulty')) {
    const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : 'medium';
    if (!TYPING_DIFFICULTIES.includes(difficulty)) {
      errors.push('Difficulty must be easy, medium, or hard.');
    } else {
      data.difficulty = difficulty;
    }
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'content')) {
    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (content.length < 10) errors.push('Passage content must be at least 10 characters.');
    else {
      data.content = content.slice(0, 20000);
      data.wordCount = countWords(data.content);
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'isPublished')) {
    data.isPublished = Boolean(body.isPublished);
  }

  if (Object.prototype.hasOwnProperty.call(body, 'sortOrder')) {
    const order = Number(body.sortOrder);
    if (!Number.isFinite(order) || order < 0) errors.push('Sort order must be non-negative.');
    else data.sortOrder = Math.floor(order);
  }

  return { data, errors };
}

function pickFontPayload(body = {}, { isCreate = false } = {}) {
  const errors = [];
  const data = {};

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'name')) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2) errors.push('Font display name must be at least 2 characters.');
    else data.name = name.slice(0, 100);
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'cssFamily')) {
    const cssFamily = typeof body.cssFamily === 'string' ? body.cssFamily.trim() : '';
    if (!cssFamily) errors.push('CSS font-family is required.');
    else data.cssFamily = cssFamily.slice(0, 200);
  }

  if (isCreate || Object.prototype.hasOwnProperty.call(body, 'language')) {
    const language = typeof body.language === 'string' ? body.language.trim() : '';
    if (!FONT_LANGUAGES.includes(language)) {
      errors.push('Language must be "en", "hi", or "both".');
    } else {
      data.language = language;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'sourceUrl')) {
    const url = typeof body.sourceUrl === 'string' ? body.sourceUrl.trim().slice(0, 500) : '';
    if (url && !isSafeUrl(url)) {
      errors.push('Font source URL must be a relative path (/) or http(s) URL.');
    } else {
      data.sourceUrl = url;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'isDefault')) {
    data.isDefault = Boolean(body.isDefault);
  }

  if (Object.prototype.hasOwnProperty.call(body, 'isActive')) {
    data.isActive = Boolean(body.isActive);
  }

  return { data, errors };
}

// ── Public Endpoints ─────────────────────────────────────────────────────────

export async function listPublicPassages(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const filter = { isPublished: true };
    const lang = typeof req.query.language === 'string' ? req.query.language.trim() : '';
    if (lang && TYPING_LANGUAGES.includes(lang)) filter.language = lang;

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    if (category && category !== 'All') filter.category = category;

    const allPublished = await TypingPassage.find(filter)
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    const hasValidPass = await validatePassHeaders(req);
    if (hasValidPass) {
      return res.status(200).json({
        success: true,
        demoOnly: false,
        requiresPass: false,
        count: allPublished.length,
        passages: allPublished,
      });
    }

    // Free demo mode: return first 2 published passages per language
    const perLangCount = {};
    const demoPassages = [];
    for (const p of allPublished) {
      const k = p.language || 'en';
      perLangCount[k] = perLangCount[k] || 0;
      if (perLangCount[k] < 2) {
        demoPassages.push(p);
        perLangCount[k] += 1;
      }
    }

    return res.status(200).json({
      success: true,
      demoOnly: true,
      requiresPass: true,
      count: demoPassages.length,
      passages: demoPassages,
    });
  } catch (err) {
    console.error('[Typing] Public passages error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load typing passages.' });
  }
}

export async function listPublicFonts(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const filter = { isActive: true };
    const lang = typeof req.query.language === 'string' ? req.query.language.trim() : '';
    if (lang && TYPING_LANGUAGES.includes(lang)) {
      filter.language = { $in: [lang, 'both'] };
    }

    const fonts = await TypingFont.find(filter)
      .sort({ isDefault: -1, name: 1 })
      .lean();

    return res.status(200).json({ success: true, count: fonts.length, fonts });
  } catch (err) {
    console.error('[Typing] Public fonts error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load typing fonts.' });
  }
}

// ── Admin Passages ───────────────────────────────────────────────────────────

export async function listAdminPassages(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const passages = await TypingPassage.find({}).sort({ sortOrder: 1, createdAt: -1 }).lean();
    return res.status(200).json({ success: true, count: passages.length, passages });
  } catch (err) {
    console.error('[AdminTyping] List passages error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load typing passages.' });
  }
}

export async function createAdminPassage(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const { data, errors } = pickPassagePayload(req.body, { isCreate: true });
    if (errors.length > 0) return res.status(400).json({ success: false, message: errors[0], errors });

    const created = await TypingPassage.create(data);
    return res.status(201).json({
      success: true,
      message: 'Typing passage created.',
      passage: created.toObject ? created.toObject() : created,
    });
  } catch (err) {
    console.error('[AdminTyping] Create passage error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to create typing passage.' });
  }
}

export async function updateAdminPassage(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid passage ID.' });

    const { data, errors } = pickPassagePayload(req.body, { isCreate: false });
    if (errors.length > 0) return res.status(400).json({ success: false, message: errors[0], errors });
    if (Object.keys(data).length === 0) return res.status(400).json({ success: false, message: 'No valid fields provided.' });

    const updated = await TypingPassage.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).lean();
    if (!updated) return res.status(404).json({ success: false, message: 'Typing passage not found.' });

    return res.status(200).json({ success: true, message: 'Typing passage updated.', passage: updated });
  } catch (err) {
    console.error('[AdminTyping] Update passage error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to update typing passage.' });
  }
}

export async function deleteAdminPassage(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid passage ID.' });

    const deleted = await TypingPassage.findByIdAndDelete(id).lean();
    if (!deleted) return res.status(404).json({ success: false, message: 'Typing passage not found.' });

    return res.status(200).json({ success: true, message: 'Typing passage deleted.' });
  } catch (err) {
    console.error('[AdminTyping] Delete passage error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to delete typing passage.' });
  }
}

// ── Admin Fonts ──────────────────────────────────────────────────────────────

export async function listAdminFonts(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const fonts = await TypingFont.find({}).sort({ language: 1, isDefault: -1, name: 1 }).lean();
    return res.status(200).json({ success: true, count: fonts.length, fonts });
  } catch (err) {
    console.error('[AdminTyping] List fonts error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load typing fonts.' });
  }
}

export async function createAdminFont(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const { data, errors } = pickFontPayload(req.body, { isCreate: true });
    if (errors.length > 0) return res.status(400).json({ success: false, message: errors[0], errors });

    if (data.isDefault) {
      await TypingFont.updateMany({ language: data.language }, { $set: { isDefault: false } });
    }

    const created = await TypingFont.create(data);
    return res.status(201).json({
      success: true,
      message: 'Typing font created.',
      font: created.toObject ? created.toObject() : created,
    });
  } catch (err) {
    console.error('[AdminTyping] Create font error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to create typing font.' });
  }
}

export async function updateAdminFont(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid font ID.' });

    const { data, errors } = pickFontPayload(req.body, { isCreate: false });
    if (errors.length > 0) return res.status(400).json({ success: false, message: errors[0], errors });
    if (Object.keys(data).length === 0) return res.status(400).json({ success: false, message: 'No valid fields provided.' });

    const existing = await TypingFont.findById(id).lean();
    if (!existing) return res.status(404).json({ success: false, message: 'Typing font not found.' });

    const effectiveLang = data.language || existing.language;
    if (data.isDefault === true) {
      await TypingFont.updateMany(
        { _id: { $ne: id }, language: effectiveLang },
        { $set: { isDefault: false } }
      );
    }

    const updated = await TypingFont.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).lean();

    return res.status(200).json({ success: true, message: 'Typing font updated.', font: updated });
  } catch (err) {
    console.error('[AdminTyping] Update font error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to update typing font.' });
  }
}

export async function deleteAdminFont(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({ success: false, message: 'Typing database is temporarily unavailable.' });
    }
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid font ID.' });

    const deleted = await TypingFont.findByIdAndDelete(id).lean();
    if (!deleted) return res.status(404).json({ success: false, message: 'Typing font not found.' });

    return res.status(200).json({ success: true, message: 'Typing font deleted.' });
  } catch (err) {
    console.error('[AdminTyping] Delete font error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to delete typing font.' });
  }
}
