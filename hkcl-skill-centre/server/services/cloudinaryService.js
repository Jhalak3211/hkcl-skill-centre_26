import crypto from 'node:crypto';

const DATA_URI_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp|gif|svg\+xml);base64,/i;
const DATA_URI_VIDEO_REGEX = /^data:video\/(mp4|webm);base64,/i;

function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured() {
  return Boolean(getCloudinaryConfig());
}

function signParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${sorted}${apiSecret}`).digest('hex');
}

/**
 * Server-side signed Cloudinary media upload (image or video) using built-in crypto + fetch.
 * Cleanly returns { ok: false, status: 503 } when Cloudinary env vars are missing.
 */
export async function uploadMediaToCloudinary(
  dataUri,
  { resourceType = 'image', folder = 'hkcl-skill-centre/brand' } = {}
) {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    return {
      ok: false,
      status: 503,
      message:
        'Cloudinary upload is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the server.',
    };
  }

  const isVideo = resourceType === 'video';
  const validator = isVideo ? DATA_URI_VIDEO_REGEX : DATA_URI_IMAGE_REGEX;
  if (typeof dataUri !== 'string' || !validator.test(dataUri)) {
    return {
      ok: false,
      status: 400,
      message: isVideo
        ? 'Please provide a valid MP4 or WebM video file.'
        : 'Please provide a valid JPEG, PNG, WebP, GIF, or SVG image.',
    };
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signParams({ folder, timestamp }, cfg.apiSecret);

  const form = new URLSearchParams({
    file: dataUri,
    folder,
    timestamp: String(timestamp),
    api_key: cfg.apiKey,
    signature,
  });

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/${isVideo ? 'video' : 'image'}/upload`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      }
    );

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.secure_url) {
      return {
        ok: false,
        status: 502,
        message: payload?.error?.message || 'Cloudinary upload failed.',
      };
    }

    return {
      ok: true,
      url: payload.secure_url,
      publicId: payload.public_id || '',
    };
  } catch (err) {
    console.error('[Cloudinary] Upload exception:', err.message);
    return {
      ok: false,
      status: 502,
      message: 'Unable to reach Cloudinary right now.',
    };
  }
}

export async function uploadImageToCloudinary(dataUri, folder = 'hkcl-skill-centre/gallery') {
  return uploadMediaToCloudinary(dataUri, { resourceType: 'image', folder });
}

/**
 * Best-effort delete of an image or video asset in Cloudinary.
 */
export async function deleteImageFromCloudinary(publicId, resourceType = 'image') {
  const cfg = getCloudinaryConfig();
  if (!cfg || !publicId) return { ok: false, skipped: true };

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signParams({ public_id: publicId, timestamp }, cfg.apiSecret);

  const form = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: cfg.apiKey,
    signature,
  });

  try {
    const endpoint = resourceType === 'video' ? 'video' : 'image';
    await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/${endpoint}/destroy`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
      }
    );
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
