import SiteSettings from '../models/SiteSettings.js';
import { isDbConnected } from '../config/db.js';
import {
  deleteImageFromCloudinary,
  isCloudinaryConfigured,
  uploadMediaToCloudinary,
} from '../services/cloudinaryService.js';

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MEDIA_FIELDS = {
  logo: { urlField: 'logoUrl', publicIdField: 'logoPublicId', resourceType: 'image', maxBytes: 5 * 1024 * 1024 },
  heroVideo: { urlField: 'heroVideoUrl', publicIdField: 'heroVideoPublicId', resourceType: 'video', maxBytes: 15 * 1024 * 1024 },
  heroPoster: { urlField: 'heroPosterUrl', publicIdField: 'heroPosterPublicId', resourceType: 'image', maxBytes: 5 * 1024 * 1024 },
};

function sanitizePublicSettings(doc) {
  if (!doc) return null;
  return {
    contact: doc.contact || {},
    social: doc.social || {},
    seo: doc.seo || {},
    brand: doc.brand || {},
    logoUrl: doc.logoUrl || '',
    heroVideoUrl: doc.heroVideoUrl || '',
    heroPosterUrl: doc.heroPosterUrl || '',
    updatedAt: doc.updatedAt || null,
  };
}

function isSafeHttpUrl(raw) {
  if (!raw) return true;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function pickSiteSettingsPayload(body = {}) {
  const errors = [];
  const data = {};

  if (body.contact && typeof body.contact === 'object') {
    const c = body.contact;
    const email = typeof c.email === 'string' ? c.email.trim().toLowerCase() : '';
    if (email && !SIMPLE_EMAIL_REGEX.test(email)) {
      errors.push('Contact email must be a valid email address.');
    }

    const addressLines = Array.isArray(c.addressLines)
      ? c.addressLines.map((line) => String(line).trim()).filter(Boolean).slice(0, 6)
      : [];

    data.contact = {
      phoneDisplay: typeof c.phoneDisplay === 'string' ? c.phoneDisplay.trim().slice(0, 40) : '',
      phoneE164: typeof c.phoneE164 === 'string' ? c.phoneE164.trim().slice(0, 20) : '',
      whatsappNumber: typeof c.whatsappNumber === 'string' ? c.whatsappNumber.replace(/\D/g, '').slice(0, 20) : '',
      email,
      addressLines,
      city: typeof c.city === 'string' ? c.city.trim().slice(0, 80) : '',
      state: typeof c.state === 'string' ? c.state.trim().slice(0, 80) : '',
      postalCode: typeof c.postalCode === 'string' ? c.postalCode.trim().slice(0, 20) : '',
      country: typeof c.country === 'string' ? c.country.trim().slice(0, 80) : '',
    };
  }

  if (body.social && typeof body.social === 'object') {
    const s = body.social;
    const social = {};
    for (const field of ['facebook', 'instagram', 'whatsappChannel', 'youtube', 'googleReviewsUrl']) {
      const val = typeof s[field] === 'string' ? s[field].trim().slice(0, 300) : '';
      if (val && !isSafeHttpUrl(val)) {
        errors.push(`Social URL "${field}" must start with http:// or https://.`);
      } else {
        social[field] = val;
      }
    }
    data.social = social;
  }

  if (body.seo && typeof body.seo === 'object') {
    const seo = body.seo;
    const rawSiteUrl = typeof seo.siteUrl === 'string' ? seo.siteUrl.trim().replace(/\/$/, '').slice(0, 200) : '';
    if (rawSiteUrl && (!isSafeHttpUrl(rawSiteUrl) || rawSiteUrl.toLowerCase().includes('example.com'))) {
      errors.push('SEO Site URL must be a valid http(s) domain and cannot use example.com.');
    }

    data.seo = {
      siteUrl: rawSiteUrl,
      tagline: typeof seo.tagline === 'string' ? seo.tagline.trim().slice(0, 140) : '',
      description: typeof seo.description === 'string' ? seo.description.trim().slice(0, 320) : '',
    };
  }

  if (body.brand && typeof body.brand === 'object') {
    const b = body.brand;
    data.brand = {
      name: typeof b.name === 'string' ? b.name.trim().slice(0, 80) : '',
      subtitle: typeof b.subtitle === 'string' ? b.subtitle.trim().slice(0, 100) : '',
      location: typeof b.location === 'string' ? b.location.trim().slice(0, 80) : '',
    };
  }

  return { data, errors };
}

export async function getPublicSettings(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Site settings database is temporarily unavailable.',
      });
    }

    const doc = await SiteSettings.findOne({ key: 'global' }).lean();
    return res.status(200).json({
      success: true,
      settings: sanitizePublicSettings(doc),
    });
  } catch (err) {
    console.error('[SiteSettings] Public get error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load site settings.' });
  }
}

export async function getAdminSettings(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Site settings database is temporarily unavailable.',
      });
    }

    const doc = await SiteSettings.findOne({ key: 'global' }).lean();
    return res.status(200).json({
      success: true,
      cloudinaryConfigured: isCloudinaryConfigured(),
      settings: doc || null,
    });
  } catch (err) {
    console.error('[SiteSettings] Admin get error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to load site settings.' });
  }
}

export async function uploadAdminSettingsMedia(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Site settings database is temporarily unavailable.',
      });
    }

    const type = typeof req.body?.type === 'string' ? req.body.type.trim() : '';
    const spec = MEDIA_FIELDS[type];
    if (!spec) {
      return res.status(400).json({
        success: false,
        message: 'Invalid media type. Expected logo, heroVideo, or heroPoster.',
      });
    }

    const mediaData = req.body?.mediaData;
    if (typeof mediaData !== 'string' || !mediaData) {
      return res.status(400).json({ success: false, message: 'Media file data is required.' });
    }

    // Approximate decoded byte length check (base64 expands ~4/3x)
    const approxBytes = Math.ceil((mediaData.length * 3) / 4);
    if (approxBytes > spec.maxBytes) {
      const maxMb = Math.round(spec.maxBytes / (1024 * 1024));
      return res.status(413).json({
        success: false,
        message: `File is too large. Maximum allowed size for ${type} is ${maxMb} MB.`,
      });
    }

    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          'Cloudinary upload is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the server.',
      });
    }

    const existing = await SiteSettings.findOne({ key: 'global' }).lean();
    const prevPublicId = existing?.[spec.publicIdField] || '';

    const upload = await uploadMediaToCloudinary(mediaData, {
      resourceType: spec.resourceType,
      folder: 'hkcl-skill-centre/brand',
    });

    if (!upload.ok) {
      return res.status(upload.status || 502).json({
        success: false,
        message: upload.message || 'Cloudinary upload failed.',
      });
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      {
        $set: {
          [spec.urlField]: upload.url,
          [spec.publicIdField]: upload.publicId,
        },
        $setOnInsert: { key: 'global' },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    // Non-blocking cleanup of previous Cloudinary asset
    if (prevPublicId && prevPublicId !== upload.publicId) {
      deleteImageFromCloudinary(prevPublicId, spec.resourceType).then((resCleanup) => {
        if (!resCleanup?.ok && !resCleanup?.skipped) {
          console.warn(`[SiteSettings] Non-blocking Cloudinary cleanup failed for previous ${type}.`);
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: `${type} updated successfully.`,
      settings: updated,
    });
  } catch (err) {
    console.error('[SiteSettings] Media upload error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to upload media.' });
  }
}

export async function resetAdminSettingsMedia(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Site settings database is temporarily unavailable.',
      });
    }

    const type = typeof req.params?.type === 'string' ? req.params.type.trim() : '';
    const spec = MEDIA_FIELDS[type];
    if (!spec) {
      return res.status(400).json({
        success: false,
        message: 'Invalid media type. Expected logo, heroVideo, or heroPoster.',
      });
    }

    const existing = await SiteSettings.findOne({ key: 'global' }).lean();
    const prevPublicId = existing?.[spec.publicIdField] || '';

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      {
        $set: {
          [spec.urlField]: '',
          [spec.publicIdField]: '',
        },
        $setOnInsert: { key: 'global' },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    if (prevPublicId) {
      deleteImageFromCloudinary(prevPublicId, spec.resourceType).then((resCleanup) => {
        if (!resCleanup?.ok && !resCleanup?.skipped) {
          console.warn(`[SiteSettings] Non-blocking Cloudinary cleanup failed on reset for ${type}.`);
        }
      });
    }

    return res.status(200).json({
      success: true,
      message: `${type} reset to default.`,
      settings: updated,
    });
  } catch (err) {
    console.error('[SiteSettings] Media reset error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to reset media.' });
  }
}

export async function updateAdminSettings(req, res) {
  try {
    if (!isDbConnected) {
      return res.status(503).json({
        success: false,
        message: 'Site settings database is temporarily unavailable.',
      });
    }

    const { data, errors } = pickSiteSettingsPayload(req.body || {});
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }
    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: 'No settings sections provided.' });
    }

    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'global' },
      { $set: data, $setOnInsert: { key: 'global' } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    return res.status(200).json({
      success: true,
      message: 'Site settings saved successfully.',
      settings: updated,
    });
  } catch (err) {
    console.error('[SiteSettings] Update error:', err.message);
    return res.status(500).json({ success: false, message: 'Unable to save site settings.' });
  }
}
