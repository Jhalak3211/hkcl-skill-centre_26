/**
 * Enquiry Service
 * ---------------------------------------------------------------------------
 * Validates and submits student enquiries to the backend `/api/enquiries`
 * endpoint (persisted in MongoDB when connected, or server in-memory store),
 * captures UTM & landing-page attribution, and prepares a WhatsApp link.
 */

import { apiRequest } from './api.js';
import { siteConfig } from '../data/siteConfig.js';

const ATTRIBUTION_KEY = 'hkcl_utm_attribution';

function normalizePhone(raw = '') {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

/**
 * Captures UTM parameters and first-touch landing page in sessionStorage
 * so advertising attribution persists across internal route navigation.
 */
export function captureAttribution() {
  if (typeof window === 'undefined') {
    return { landingPage: '', utmSource: '', utmMedium: '', utmCampaign: '' };
  }

  try {
    const existingRaw = sessionStorage.getItem(ATTRIBUTION_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : null;
    const params = new URLSearchParams(window.location.search);

    const hasUtmInUrl =
      params.has('utm_source') || params.has('utm_medium') || params.has('utm_campaign');

    const next = {
      landingPage: existing?.landingPage || `${window.location.pathname}${window.location.search}`,
      utmSource: hasUtmInUrl ? params.get('utm_source') || '' : existing?.utmSource || '',
      utmMedium: hasUtmInUrl ? params.get('utm_medium') || '' : existing?.utmMedium || '',
      utmCampaign: hasUtmInUrl ? params.get('utm_campaign') || '' : existing?.utmCampaign || '',
    };

    sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next));
    return next;
  } catch {
    return {
      landingPage: window.location.pathname,
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
    };
  }
}

/**
 * Submits an enquiry form to the backend API.
 * Throws an Error if validation fails or the backend rejects/fails the request.
 */
export async function submitEnquiry(data) {
  const cleanName = (data.name || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }

  const cleanPhone = normalizePhone(data.phone || '');
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    throw new Error('Please enter a valid 10-digit Indian mobile number.');
  }

  const cleanEmail = (data.email || '').trim();
  if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const attribution = captureAttribution();

  const enquiryPayload = {
    name: cleanName,
    phone: cleanPhone,
    email: cleanEmail,
    course: data.course?.trim() || 'General Enquiry',
    message: data.message?.trim() || '',
    source: data.source?.trim() || 'website',
    landingPage: attribution.landingPage,
    utmSource: attribution.utmSource,
    utmMedium: attribution.utmMedium,
    utmCampaign: attribution.utmCampaign,
    submittedAt: new Date().toISOString(),
  };

  // Send to backend API (throws on 4xx/5xx or network failure)
  const response = await apiRequest('/enquiries', {
    method: 'POST',
    body: JSON.stringify(enquiryPayload),
  });

  if (!response?.success) {
    throw new Error(response?.message || 'Unable to submit enquiry. Please try again.');
  }

  const savedEnquiry = response.enquiry || enquiryPayload;

  // Save a local backup only after verified backend success
  try {
    const existing = JSON.parse(localStorage.getItem('hkcl_enquiries') || '[]');
    existing.unshift({ id: savedEnquiry.enquiryId || Date.now().toString(), ...savedEnquiry });
    localStorage.setItem('hkcl_enquiries', JSON.stringify(existing.slice(0, 50)));
    sessionStorage.setItem('hkcl_promo_seen', '1');
  } catch {
    // Ignore storage exceptions
  }

  const whatsappLines = [
    `*Admission Enquiry*`,
    `*Name:* ${savedEnquiry.name}`,
    `*Phone:* ${savedEnquiry.phone}`,
    savedEnquiry.email ? `*Email:* ${savedEnquiry.email}` : null,
    `*Course Interest:* ${savedEnquiry.course}`,
    savedEnquiry.message ? `*Message:* ${savedEnquiry.message}` : null,
  ].filter(Boolean);

  const whatsappMessage = encodeURIComponent(whatsappLines.join('\n'));
  const whatsappNumber = siteConfig.contact.whatsappNumber || '917988919393';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return {
    success: true,
    message: response.message || 'Enquiry submitted successfully.',
    whatsappUrl,
    enquiry: savedEnquiry,
  };
}
