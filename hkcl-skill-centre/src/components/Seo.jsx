import { useEffect, useState } from 'react';
import { siteConfig } from '../data/siteConfig.js';
import { fetchPublicSiteSettings } from '../services/siteSettingsService.js';

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function normalizeSiteUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/$/, '');
  if (!trimmed || trimmed.toLowerCase().includes('example.com')) return '';
  return trimmed;
}

function resolveSiteUrl(settingsSiteUrl = '') {
  const envUrl =
    typeof import.meta !== 'undefined' ? normalizeSiteUrl(import.meta.env?.VITE_SITE_URL) : '';
  if (envUrl) return envUrl;

  const cmsUrl = normalizeSiteUrl(settingsSiteUrl);
  if (cmsUrl) return cmsUrl;

  const configUrl = normalizeSiteUrl(siteConfig.siteUrl);
  if (configUrl) return configUrl;

  if (typeof window !== 'undefined') {
    return normalizeSiteUrl(window.location.origin);
  }
  return '';
}

/**
 * Sets the page title, description, canonical URL and Open Graph tags.
 * Reads CMS SEO settings from /api/settings with siteConfig.js as fallback defaults.
 * Updates existing tags from index.html instead of adding duplicates.
 * Renders nothing.
 */
export default function Seo({ title, description, path = '/', noindex = false }) {
  const [cmsSeo, setCmsSeo] = useState(null);

  useEffect(() => {
    if (noindex) return undefined;
    let cancelled = false;
    fetchPublicSiteSettings().then((settings) => {
      if (!cancelled && settings?.seo) {
        setCmsSeo(settings.seo);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [noindex]);

  useEffect(() => {
    const tagline = cmsSeo?.tagline || siteConfig.tagline;
    const defaultDesc = cmsSeo?.description || siteConfig.description;
    const fullTitle = title
      ? `${title} | ${siteConfig.name}`
      : `${siteConfig.name} | ${tagline}`;
    const desc = description ?? defaultDesc;
    const baseUrl = resolveSiteUrl(cmsSeo?.siteUrl);
    const normalizedPath = path === '/' ? '/' : path;
    const url = baseUrl ? `${baseUrl}${normalizedPath}` : '';

    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);

    if (url) {
      setCanonical(url);
      setMeta('property', 'og:url', url);
    }
  }, [title, description, path, noindex, cmsSeo]);

  return null;
}
