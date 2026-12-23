import { useCallback, useEffect, useState } from 'react';
import { Loader2, RotateCcw, Save, Upload } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';
import { invalidateSiteSettingsCache } from '../../services/siteSettingsService.js';

const EMPTY_SETTINGS = {
  contact: {
    phoneDisplay: '',
    phoneE164: '',
    whatsappNumber: '',
    email: '',
    addressLinesText: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
  },
  social: {
    facebook: '',
    instagram: '',
    whatsappChannel: '',
    youtube: '',
    googleReviewsUrl: '',
  },
  seo: {
    siteUrl: '',
    tagline: '',
    description: '',
  },
  brand: {
    name: '',
    subtitle: '',
    location: '',
  },
};

function fromApi(settings) {
  const c = settings?.contact || {};
  const s = settings?.social || {};
  const seo = settings?.seo || {};
  const b = settings?.brand || {};
  return {
    contact: {
      phoneDisplay: c.phoneDisplay || '',
      phoneE164: c.phoneE164 || '',
      whatsappNumber: c.whatsappNumber || '',
      email: c.email || '',
      addressLinesText: Array.isArray(c.addressLines) ? c.addressLines.join('\n') : '',
      city: c.city || '',
      state: c.state || '',
      postalCode: c.postalCode || '',
      country: c.country || '',
    },
    social: {
      facebook: s.facebook || '',
      instagram: s.instagram || '',
      whatsappChannel: s.whatsappChannel || '',
      youtube: s.youtube || '',
      googleReviewsUrl: s.googleReviewsUrl || '',
    },
    seo: {
      siteUrl: seo.siteUrl || '',
      tagline: seo.tagline || '',
      description: seo.description || '',
    },
    brand: {
      name: b.name || '',
      subtitle: b.subtitle || '',
      location: b.location || '',
    },
  };
}

export default function AdminSettings() {
  const { token } = useAdminAuth();
  const [form, setForm] = useState(EMPTY_SETTINGS);
  const [media, setMedia] = useState({ logoUrl: '', heroVideoUrl: '', heroPosterUrl: '' });
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(true);
  const [mediaBusy, setMediaBusy] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const syncMediaFromSettings = (settings) => {
    setMedia({
      logoUrl: settings?.logoUrl || '',
      heroVideoUrl: settings?.heroVideoUrl || '',
      heroPosterUrl: settings?.heroPosterUrl || '',
    });
  };

  const loadSettings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/admin/settings', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to load settings.');
      setForm(fromApi(res.settings));
      syncMediaFromSettings(res.settings);
      if (typeof res.cloudinaryConfigured === 'boolean') {
        setCloudinaryConfigured(res.cloudinaryConfigured);
      }
    } catch (err) {
      setError(err.message || 'Unable to load settings.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  const handleMediaUpload = (type, acceptMaxBytes) => (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > acceptMaxBytes) {
      const maxMb = Math.round(acceptMaxBytes / (1024 * 1024));
      setError(`Selected file exceeds the ${maxMb} MB limit.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      setMediaBusy(type);
      setError('');
      setNotice('');
      try {
        const res = await apiRequest('/admin/settings/media', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ type, mediaData: reader.result }),
        });
        if (!res?.success) throw new Error(res?.message || 'Upload failed.');
        invalidateSiteSettingsCache();
        syncMediaFromSettings(res.settings);
        setNotice('Media updated successfully.');
      } catch (err) {
        setError(err.message || 'Media upload failed.');
      } finally {
        setMediaBusy('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMediaReset = async (type) => {
    setMediaBusy(type);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/settings/media/${type}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Reset failed.');
      invalidateSiteSettingsCache();
      syncMediaFromSettings(res.settings);
      setNotice('Media reset to default static asset.');
    } catch (err) {
      setError(err.message || 'Unable to reset media.');
    } finally {
      setMediaBusy('');
    }
  };

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateSection = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    setNotice('');

    const payload = {
      contact: {
        phoneDisplay: form.contact.phoneDisplay.trim(),
        phoneE164: form.contact.phoneE164.trim(),
        whatsappNumber: form.contact.whatsappNumber.replace(/\D/g, ''),
        email: form.contact.email.trim(),
        addressLines: form.contact.addressLinesText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        city: form.contact.city.trim(),
        state: form.contact.state.trim(),
        postalCode: form.contact.postalCode.trim(),
        country: form.contact.country.trim(),
      },
      social: { ...form.social },
      seo: { ...form.seo },
      brand: {
        name: form.brand.name.trim(),
        subtitle: form.brand.subtitle.trim(),
        location: form.brand.location.trim(),
      },
    };

    try {
      const res = await apiRequest('/admin/settings', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to save settings.');
      invalidateSiteSettingsCache();
      setForm(fromApi(res.settings));
      setNotice('Site settings saved successfully.');
    } catch (err) {
      setError(err.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Seo title="Site Settings | Admin" path="/admin/settings" noindex />
      <AdminLayout title="Site Settings">
        {notice && (
          <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </div>
        )}
        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-[#252E30]/12 bg-white p-10 text-center text-sm text-[#526063]">
            Loading site settings…
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            {/* Header & Footer Brand Text */}
            <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-[#252E30]">
                Header &amp; Footer Brand Text
              </h2>
              <p className="mt-1 text-xs text-[#526063]">
                Customize the 3 lines shown next to your logo in the navbar and footer. Leave blank to keep default text.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Brand Title (Line 1)</label>
                  <input
                    maxLength={80}
                    value={form.brand.name}
                    onChange={(e) => updateSection('brand', 'name', e.target.value)}
                    placeholder="HKCL Skill Centre"
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Subtitle (Line 2)</label>
                  <input
                    maxLength={100}
                    value={form.brand.subtitle}
                    onChange={(e) => updateSection('brand', 'subtitle', e.target.value)}
                    placeholder="HKCL Authorized Learning Center"
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Location (Line 3)</label>
                  <input
                    maxLength={80}
                    value={form.brand.location}
                    onChange={(e) => updateSection('brand', 'location', e.target.value)}
                    placeholder="Sirsa, Haryana"
                    className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm"
                  />
                </div>
              </div>
            </section>

            {/* Brand & Hero Media Section */}
            <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#252E30]">
                    Brand &amp; Hero Media
                  </h2>
                  <p className="mt-1 text-xs text-[#526063]">
                    Upload your logo, hero background video, and backup poster to Cloudinary. Reset anytime to revert to default static assets.
                  </p>
                </div>
              </div>

              {!cloudinaryConfigured && (
                <div
                  role="status"
                  className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
                >
                  Cloudinary env vars are not configured on the server. Media uploads will return 503 until configured.
                </div>
              )}

              <div className="mt-5 grid gap-5 md:grid-cols-3">
                {/* 1. Site Logo */}
                <div className="flex flex-col rounded-xl border border-[#252E30]/12 bg-[#FAF7F3] p-4">
                  <h3 className="text-sm font-semibold text-[#252E30]">Site Logo</h3>
                  <p className="mt-0.5 text-[11px] text-[#526063]">PNG, JPG, WebP, or SVG (max 5 MB).</p>
                  <div className="mt-3 flex h-28 items-center justify-center overflow-hidden rounded-lg border border-[#252E30]/10 bg-white p-3">
                    <img
                      src={media.logoUrl || '/images/hkcl-brand-logo.png'}
                      alt="Site logo preview"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#236B79] px-3 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]">
                      {mediaBusy === 'logo' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{mediaBusy === 'logo' ? 'Uploading…' : media.logoUrl ? 'Replace' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        onChange={handleMediaUpload('logo', 5 * 1024 * 1024)}
                        disabled={Boolean(mediaBusy)}
                        className="sr-only"
                      />
                    </label>
                    {media.logoUrl && (
                      <button
                        type="button"
                        disabled={Boolean(mediaBusy)}
                        onClick={() => handleMediaReset('logo')}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#252E30]/18 bg-white px-2.5 text-xs font-semibold text-[#252E30] hover:bg-[#F4E9DF] disabled:opacity-50"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 2. Hero Background Video */}
                <div className="flex flex-col rounded-xl border border-[#252E30]/12 bg-[#FAF7F3] p-4">
                  <h3 className="text-sm font-semibold text-[#252E30]">Hero Background Video</h3>
                  <p className="mt-0.5 text-[11px] text-[#526063]">
                    Recommended: ≤ 3 MB, 720p, 10–15s muted loop (max 15 MB, MP4/WebM).
                  </p>
                  <div className="mt-3 flex h-28 items-center justify-center overflow-hidden rounded-lg border border-[#252E30]/10 bg-[#0b4d5a]">
                    {media.heroVideoUrl ? (
                      <video
                        key={media.heroVideoUrl}
                        src={media.heroVideoUrl}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="px-3 text-center text-[11px] text-[#F4E9DF]/80">
                        Using default teal gradient / static video fallback
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#236B79] px-3 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]">
                      {mediaBusy === 'heroVideo' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{mediaBusy === 'heroVideo' ? 'Uploading…' : media.heroVideoUrl ? 'Replace' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        onChange={handleMediaUpload('heroVideo', 15 * 1024 * 1024)}
                        disabled={Boolean(mediaBusy)}
                        className="sr-only"
                      />
                    </label>
                    {media.heroVideoUrl && (
                      <button
                        type="button"
                        disabled={Boolean(mediaBusy)}
                        onClick={() => handleMediaReset('heroVideo')}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#252E30]/18 bg-white px-2.5 text-xs font-semibold text-[#252E30] hover:bg-[#F4E9DF] disabled:opacity-50"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 3. Hero Backup Poster */}
                <div className="flex flex-col rounded-xl border border-[#252E30]/12 bg-[#FAF7F3] p-4">
                  <h3 className="text-sm font-semibold text-[#252E30]">Hero Backup Poster</h3>
                  <p className="mt-0.5 text-[11px] text-[#526063]">16:9 JPG or WebP shown while video loads (max 5 MB).</p>
                  <div className="mt-3 flex aspect-video h-28 w-full items-center justify-center overflow-hidden rounded-lg border border-[#252E30]/10 bg-[#0b4d5a]">
                    {media.heroPosterUrl ? (
                      <img
                        src={media.heroPosterUrl}
                        alt="Hero backup poster preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="px-3 text-center text-[11px] text-[#F4E9DF]/80">
                        No custom poster uploaded
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#236B79] px-3 text-xs font-semibold text-[#FAF7F3] hover:bg-[#252E30]">
                      {mediaBusy === 'heroPoster' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{mediaBusy === 'heroPoster' ? 'Uploading…' : media.heroPosterUrl ? 'Replace' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/webp,image/png"
                        onChange={handleMediaUpload('heroPoster', 5 * 1024 * 1024)}
                        disabled={Boolean(mediaBusy)}
                        className="sr-only"
                      />
                    </label>
                    {media.heroPosterUrl && (
                      <button
                        type="button"
                        disabled={Boolean(mediaBusy)}
                        onClick={() => handleMediaReset('heroPoster')}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#252E30]/18 bg-white px-2.5 text-xs font-semibold text-[#252E30] hover:bg-[#F4E9DF] disabled:opacity-50"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Contact Section */}
            <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-[#252E30]">Contact Details</h2>
              <p className="mt-1 text-xs text-[#526063]">Leave fields blank to use default values from siteConfig.js.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Phone (Display)</label>
                  <input value={form.contact.phoneDisplay} onChange={(e) => updateSection('contact', 'phoneDisplay', e.target.value)} placeholder="+91 79889 19393" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Phone (E.164)</label>
                  <input value={form.contact.phoneE164} onChange={(e) => updateSection('contact', 'phoneE164', e.target.value)} placeholder="+917988919393" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">WhatsApp Number (digits only)</label>
                  <input value={form.contact.whatsappNumber} onChange={(e) => updateSection('contact', 'whatsappNumber', e.target.value)} placeholder="917988919393" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Email Address</label>
                  <input type="email" value={form.contact.email} onChange={(e) => updateSection('contact', 'email', e.target.value)} placeholder="info@example.org" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Address Lines (one per line)</label>
                  <textarea rows={3} value={form.contact.addressLinesText} onChange={(e) => updateSection('contact', 'addressLinesText', e.target.value)} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">City</label>
                  <input value={form.contact.city} onChange={(e) => updateSection('contact', 'city', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">State</label>
                  <input value={form.contact.state} onChange={(e) => updateSection('contact', 'state', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Postal Code</label>
                  <input value={form.contact.postalCode} onChange={(e) => updateSection('contact', 'postalCode', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Country</label>
                  <input value={form.contact.country} onChange={(e) => updateSection('contact', 'country', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
              </div>
            </section>

            {/* Social Section */}
            <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-[#252E30]">Social Links</h2>
              <p className="mt-1 text-xs text-[#526063]">Use full https:// URLs.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Facebook URL</label>
                  <input type="url" value={form.social.facebook} onChange={(e) => updateSection('social', 'facebook', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Instagram URL</label>
                  <input type="url" value={form.social.instagram} onChange={(e) => updateSection('social', 'instagram', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">WhatsApp Channel URL</label>
                  <input type="url" value={form.social.whatsappChannel} onChange={(e) => updateSection('social', 'whatsappChannel', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">YouTube URL</label>
                  <input type="url" value={form.social.youtube} onChange={(e) => updateSection('social', 'youtube', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Google Reviews URL</label>
                  <input type="url" value={form.social.googleReviewsUrl} onChange={(e) => updateSection('social', 'googleReviewsUrl', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
              </div>
            </section>

            {/* SEO Section */}
            <section className="rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-[#252E30]">SEO Settings</h2>
              <p className="mt-1 text-xs text-[#526063]">Canonical domain must be an https:// URL (example.com is blocked).</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Production Site URL</label>
                  <input type="url" value={form.seo.siteUrl} onChange={(e) => updateSection('seo', 'siteUrl', e.target.value)} placeholder="https://your-real-domain.com" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Default Tagline</label>
                  <input value={form.seo.tagline} onChange={(e) => updateSection('seo', 'tagline', e.target.value)} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Default Meta Description</label>
                  <textarea rows={3} value={form.seo.description} onChange={(e) => updateSection('seo', 'description', e.target.value)} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#236B79] px-6 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
                <span>{saving ? 'Saving…' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
        )}
      </AdminLayout>
    </>
  );
}
