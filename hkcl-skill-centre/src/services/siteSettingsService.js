import { apiRequest } from './api.js';
import { siteConfig } from '../data/siteConfig.js';

let cachedSettings = null;
let inflightPromise = null;

function mergeWithFallback(dbSettings) {
  const c = dbSettings?.contact || {};
  const s = dbSettings?.social || {};
  const seo = dbSettings?.seo || {};
  const b = dbSettings?.brand || {};

  return {
    contact: {
      phoneDisplay: c.phoneDisplay || siteConfig.contact.phoneDisplay,
      phoneE164: c.phoneE164 || siteConfig.contact.phoneE164,
      whatsappNumber: c.whatsappNumber || siteConfig.contact.whatsappNumber,
      email: c.email || siteConfig.contact.email,
      addressLines:
        Array.isArray(c.addressLines) && c.addressLines.length > 0
          ? c.addressLines
          : siteConfig.contact.address.lines,
      city: c.city || siteConfig.contact.address.city,
      state: c.state || siteConfig.contact.address.state,
      postalCode: c.postalCode || siteConfig.contact.address.postalCode,
      country: c.country || siteConfig.contact.address.country,
    },
    social: {
      facebook: s.facebook || siteConfig.social.facebook,
      instagram: s.instagram || siteConfig.social.instagram,
      whatsappChannel: s.whatsappChannel || siteConfig.social.whatsappChannel,
      youtube: s.youtube ?? siteConfig.social.youtube,
      googleReviewsUrl: s.googleReviewsUrl || siteConfig.googleReviews.url,
    },
    seo: {
      siteUrl: seo.siteUrl || siteConfig.siteUrl,
      tagline: seo.tagline || siteConfig.tagline,
      description: seo.description || siteConfig.description,
    },
    brand: {
      name: b.name || siteConfig.name,
      subtitle: b.subtitle || 'HKCL Authorized Learning Center',
      location: b.location || siteConfig.locationName,
    },
    logoUrl: dbSettings?.logoUrl || '',
    heroVideoUrl: dbSettings?.heroVideoUrl || '',
    heroPosterUrl: dbSettings?.heroPosterUrl || '',
  };
}

export function getFallbackSiteSettings() {
  return mergeWithFallback(null);
}

/**
 * Fetches singleton public settings from GET /api/settings (cached per session load).
 * Falls back cleanly to siteConfig.js values when unavailable or unconfigured.
 */
export async function fetchPublicSiteSettings({ force = false } = {}) {
  if (!force && cachedSettings) return cachedSettings;
  if (!force && inflightPromise) return inflightPromise;

  inflightPromise = apiRequest('/settings')
    .then((res) => {
      const merged = mergeWithFallback(res?.success ? res.settings : null);
      cachedSettings = merged;
      return merged;
    })
    .catch(() => {
      const fallback = mergeWithFallback(null);
      return fallback;
    })
    .finally(() => {
      inflightPromise = null;
    });

  return inflightPromise;
}

export function invalidateSiteSettingsCache() {
  cachedSettings = null;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('hkcl:settings-updated'));
  }
}
