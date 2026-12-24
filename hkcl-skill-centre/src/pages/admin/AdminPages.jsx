import { useCallback, useEffect, useState } from 'react';
import { Loader2, RotateCcw, Save } from 'lucide-react';
import Seo from '../../components/Seo.jsx';
import AdminLayout from '../../components/admin/AdminLayout.jsx';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { apiRequest } from '../../services/api.js';
import {
  DEFAULT_EXPERIENCE_BANNER,
  EXPERIENCE_BANNER_ICON_OPTIONS,
} from '../../data/experienceBanner.js';

const BANNER_CARD_LABELS = [
  'Card 1 — Experience',
  'Card 2 — Students Trained',
  'Card 3 — Skill Development',
];

const EMPTY_BANNER = {
  heading: DEFAULT_EXPERIENCE_BANNER.heading,
  subheading: DEFAULT_EXPERIENCE_BANNER.subheading,
  cards: DEFAULT_EXPERIENCE_BANNER.cards.map((c) => ({
    type: c.type,
    value: c.value === null || c.value === undefined ? '' : String(c.value),
    prefix: c.prefix || '',
    suffix: c.suffix || '',
    heading: c.heading || '',
    description: c.description || '',
    icon: c.icon || 'Award',
    visible: c.visible !== false,
  })),
};

const DEFAULT_TRACK_META = [
  { variant: 'hs-cit', label: 'Card 1 — HS-CIT' },
  { variant: 'hcoc', label: 'Card 2 — HCOC' },
  { variant: 'typing', label: 'Card 3 — Short Courses / Typing Lab' },
];

const EMPTY_TRACKS = DEFAULT_TRACK_META.map((m) => ({
  variant: m.variant,
  title: '',
  text: '',
  cta: '',
  to: '',
  pointsText: '',
}));

const EMPTY_HOME = {
  headlineLine1: '',
  headlineLine2: '',
  highlightPhrase: '',
  subheadline: '',
  primaryCtaLabel: '',
  secondaryCtaLabel: '',
  trustChipsText: '',
  experienceBanner: EMPTY_BANNER,
  featuredTracks: EMPTY_TRACKS,
};

const EMPTY_ABOUT = {
  heroTitle: '',
  heroIntro: '',
  whoTitle: '',
  whoIntro: '',
  storyParagraph1: '',
  storyParagraph2: '',
  approachPointsText: '',
};

function fromApi(slug, content) {
  if (slug === 'home') {
    const c = content || {};
    const savedTracks = Array.isArray(c.featuredTracks) ? c.featuredTracks : [];
    const featuredTracks = DEFAULT_TRACK_META.map((m, idx) => {
      const t = savedTracks[idx] || {};
      return {
        variant: t.variant || m.variant,
        title: t.title || '',
        text: t.text || '',
        cta: t.cta || '',
        to: t.to || '',
        pointsText: Array.isArray(t.points) ? t.points.join('\n') : '',
      };
    });

    const savedBanner = c.experienceBanner && typeof c.experienceBanner === 'object' ? c.experienceBanner : {};
    const savedBannerCards = Array.isArray(savedBanner.cards) ? savedBanner.cards : [];
    const experienceBanner = {
      heading: typeof savedBanner.heading === 'string' && savedBanner.heading.trim() ? savedBanner.heading : DEFAULT_EXPERIENCE_BANNER.heading,
      subheading: typeof savedBanner.subheading === 'string' && savedBanner.subheading.trim() ? savedBanner.subheading : DEFAULT_EXPERIENCE_BANNER.subheading,
      cards: DEFAULT_EXPERIENCE_BANNER.cards.map((fallback, idx) => {
        const card = savedBannerCards[idx];
        if (!card || typeof card !== 'object') {
          return {
            type: fallback.type,
            value: fallback.value === null || fallback.value === undefined ? '' : String(fallback.value),
            prefix: fallback.prefix || '',
            suffix: fallback.suffix || '',
            heading: fallback.heading || '',
            description: fallback.description || '',
            icon: fallback.icon || 'Award',
            visible: fallback.visible !== false,
          };
        }
        return {
          type: card.type === 'number' || card.type === 'static' ? card.type : fallback.type,
          value:
            card.type === 'number' && card.value !== null && card.value !== undefined && card.value !== ''
              ? String(card.value)
              : '',
          prefix: typeof card.prefix === 'string' ? card.prefix : fallback.prefix,
          suffix: typeof card.suffix === 'string' ? card.suffix : fallback.suffix,
          heading: typeof card.heading === 'string' ? card.heading : fallback.heading,
          description: typeof card.description === 'string' ? card.description : fallback.description,
          icon: typeof card.icon === 'string' && card.icon ? card.icon : fallback.icon,
          visible: typeof card.visible === 'boolean' ? card.visible : true,
        };
      }),
    };

    return {
      headlineLine1: c.headlineLine1 || '',
      headlineLine2: c.headlineLine2 || '',
      highlightPhrase: c.highlightPhrase || '',
      subheadline: c.subheadline || '',
      primaryCtaLabel: c.primaryCtaLabel || '',
      secondaryCtaLabel: c.secondaryCtaLabel || '',
      trustChipsText: Array.isArray(c.trustChips) ? c.trustChips.join('\n') : '',
      experienceBanner,
      featuredTracks,
    };
  }
  const c = content || {};
  return {
    heroTitle: c.heroTitle || '',
    heroIntro: c.heroIntro || '',
    whoTitle: c.whoTitle || '',
    whoIntro: c.whoIntro || '',
    storyParagraph1: c.storyParagraph1 || '',
    storyParagraph2: c.storyParagraph2 || '',
    approachPointsText: Array.isArray(c.approachPoints) ? c.approachPoints.join('\n') : '',
  };
}

export default function AdminPages() {
  const { token, admin } = useAdminAuth();
  const canReset = admin?.role === 'super_admin';

  const [activeTab, setActiveTab] = useState('home');
  const [form, setForm] = useState(EMPTY_HOME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadPage = useCallback(async (slug) => {
    if (!token) return;
    setLoading(true);
    setError('');
    setNotice('');
    setConfirmReset(false);
    try {
      const res = await apiRequest(`/admin/pages/${slug}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to load page content.');
      setForm(fromApi(slug, res.content));
    } catch (err) {
      setError(err.message || 'Unable to load page content.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadPage(activeTab);
  }, [activeTab, loadPage]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    setNotice('');

    const content =
      activeTab === 'home'
        ? {
            headlineLine1: form.headlineLine1.trim(),
            headlineLine2: form.headlineLine2.trim(),
            highlightPhrase: form.highlightPhrase.trim(),
            subheadline: form.subheadline.trim(),
            primaryCtaLabel: form.primaryCtaLabel.trim(),
            secondaryCtaLabel: form.secondaryCtaLabel.trim(),
            trustChips: form.trustChipsText
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean),
            experienceBanner: {
              heading: String(form.experienceBanner?.heading || '').trim(),
              subheading: String(form.experienceBanner?.subheading || '').trim(),
              cards: (form.experienceBanner?.cards || EMPTY_BANNER.cards).map((card, idx) => {
                const rawVal = String(card.value ?? '').trim();
                const parsedVal =
                  card.type === 'number' && rawVal !== '' && Number.isFinite(Number(rawVal)) && Number(rawVal) >= 0
                    ? Number(rawVal)
                    : null;
                return {
                  type: card.type === 'number' || card.type === 'static' ? card.type : DEFAULT_EXPERIENCE_BANNER.cards[idx].type,
                  value: card.type === 'number' ? parsedVal : null,
                  prefix: String(card.prefix || '').trim(),
                  suffix: String(card.suffix || '').trim(),
                  heading: String(card.heading || '').trim(),
                  description: String(card.description || '').trim(),
                  icon: String(card.icon || DEFAULT_EXPERIENCE_BANNER.cards[idx].icon).trim(),
                  visible: typeof card.visible === 'boolean' ? card.visible : true,
                };
              }),
            },
            featuredTracks: (form.featuredTracks || EMPTY_TRACKS).map((t, idx) => ({
              variant: t.variant || DEFAULT_TRACK_META[idx].variant,
              title: (t.title || '').trim(),
              text: (t.text || '').trim(),
              cta: (t.cta || '').trim(),
              to: (t.to || '').trim(),
              points: String(t.pointsText || '')
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean),
            })),
          }
        : {
            heroTitle: form.heroTitle.trim(),
            heroIntro: form.heroIntro.trim(),
            whoTitle: form.whoTitle.trim(),
            whoIntro: form.whoIntro.trim(),
            storyParagraph1: form.storyParagraph1.trim(),
            storyParagraph2: form.storyParagraph2.trim(),
            approachPoints: form.approachPointsText
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean),
          };

    try {
      const res = await apiRequest(`/admin/pages/${activeTab}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content }),
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to save page content.');
      setForm(fromApi(activeTab, res.content));
      setNotice('Page content saved successfully.');
    } catch (err) {
      setError(err.message || 'Unable to save page content.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (resetting || !canReset) return;
    setResetting(true);
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/admin/pages/${activeTab}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res?.success) throw new Error(res?.message || 'Unable to reset page content.');
      setConfirmReset(false);
      setForm(activeTab === 'home' ? EMPTY_HOME : EMPTY_ABOUT);
      setNotice('Reset to default static copy.');
    } catch (err) {
      setError(err.message || 'Unable to reset page content.');
    } finally {
      setResetting(false);
    }
  };

  return (
    <>
      <Seo title="Pages CMS | Admin" path="/admin/pages" noindex />
      <AdminLayout title="Pages CMS">
        <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-[#252E30]/12 bg-white p-3">
          {[
            { id: 'home', label: 'Homepage' },
            { id: 'about', label: 'About Us' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-9 rounded-xl px-4 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#236B79] text-[#FAF7F3]'
                  : 'text-[#252E30]/80 hover:bg-[#F4E9DF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <p className="ml-auto hidden pr-2 text-xs text-[#526063] sm:block">
            Blank fields automatically fall back to default static copy.
          </p>
        </div>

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
            Loading page content…
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-[#252E30]/12 bg-white p-5 sm:p-6">
            {activeTab === 'home' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Headline Line 1</label>
                  <input value={form.headlineLine1} onChange={(e) => setForm((p) => ({ ...p, headlineLine1: e.target.value }))} placeholder="Build Job-Ready Computer &" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Headline Line 2</label>
                  <input value={form.headlineLine2} onChange={(e) => setForm((p) => ({ ...p, headlineLine2: e.target.value }))} placeholder="Typing Skills—Not Just Certificates" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Amber Highlight Phrase (optional)</label>
                  <input value={form.highlightPhrase} onChange={(e) => setForm((p) => ({ ...p, highlightPhrase: e.target.value }))} placeholder="e.g. Computer & Typing Skills (highlights exact phrase in amber with underline)" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Hero Subheadline</label>
                  <textarea rows={3} value={form.subheadline} onChange={(e) => setForm((p) => ({ ...p, subheadline: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Primary CTA Label</label>
                  <input value={form.primaryCtaLabel} onChange={(e) => setForm((p) => ({ ...p, primaryCtaLabel: e.target.value }))} placeholder="Apply for Admission" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Secondary CTA Label</label>
                  <input value={form.secondaryCtaLabel} onChange={(e) => setForm((p) => ({ ...p, secondaryCtaLabel: e.target.value }))} placeholder="Start Free Typing Test" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Trust Chips (one per line — first 3 shown under Hero buttons)</label>
                  <textarea rows={3} value={form.trustChipsText} onChange={(e) => setForm((p) => ({ ...p, trustChipsText: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>

                {/* Experience & Achievement Banner */}
                <div className="mt-4 space-y-4 border-t border-[#252E30]/10 pt-5 sm:col-span-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#252E30]">
                      Experience &amp; Achievement Banner
                    </h3>
                    <p className="mt-0.5 text-xs text-[#526063]">
                      Edit the banner heading, supporting text, and the 3 achievement cards below the homepage hero. Leave Target # empty for unconfigured stats.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#252E30]">Banner Heading</label>
                      <input
                        maxLength={120}
                        value={form.experienceBanner?.heading ?? ''}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            experienceBanner: { ...(prev.experienceBanner || EMPTY_BANNER), heading: e.target.value },
                          }))
                        }
                        placeholder={DEFAULT_EXPERIENCE_BANNER.heading}
                        className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#252E30]">Supporting Text</label>
                      <input
                        maxLength={240}
                        value={form.experienceBanner?.subheading ?? ''}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            experienceBanner: { ...(prev.experienceBanner || EMPTY_BANNER), subheading: e.target.value },
                          }))
                        }
                        placeholder={DEFAULT_EXPERIENCE_BANNER.subheading}
                        className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-3">
                    {(form.experienceBanner?.cards || EMPTY_BANNER.cards).map((card, idx) => {
                      const updateCard = (field, value) => {
                        setForm((prev) => {
                          const banner = prev.experienceBanner || EMPTY_BANNER;
                          const nextCards = (banner.cards || EMPTY_BANNER.cards).map((item, i) =>
                            i === idx ? { ...item, [field]: value } : item
                          );
                          return {
                            ...prev,
                            experienceBanner: { ...banner, cards: nextCards },
                          };
                        });
                      };

                      const isNumber = card.type === 'number';

                      return (
                        <div
                          key={BANNER_CARD_LABELS[idx] || idx}
                          className={`space-y-3 rounded-xl border p-4 transition-opacity ${
                            card.visible !== false
                              ? 'border-[#252E30]/14 bg-[#FAF7F3]/70'
                              : 'border-dashed border-[#252E30]/20 bg-[#FAF7F3]/40 opacity-75'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#236B79]">
                              {BANNER_CARD_LABELS[idx] || `Card ${idx + 1}`}
                            </p>
                            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#252E30]">
                              <input
                                type="checkbox"
                                checked={card.visible !== false}
                                onChange={(e) => updateCard('visible', e.target.checked)}
                                className="h-3.5 w-3.5 rounded border-[#252E30]/30 accent-[#236B79]"
                              />
                              <span>{card.visible !== false ? 'Shown' : 'Hidden'}</span>
                            </label>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#252E30]">Card Type</label>
                              <select
                                value={card.type}
                                onChange={(e) => updateCard('type', e.target.value)}
                                className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2 text-xs"
                              >
                                <option value="number">Animated Number</option>
                                <option value="static">Static Label</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#252E30]">Icon</label>
                              <select
                                value={card.icon}
                                onChange={(e) => updateCard('icon', e.target.value)}
                                className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2 text-xs"
                              >
                                {EXPERIENCE_BANNER_ICON_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {isNumber && (
                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className="block text-[11px] font-semibold text-[#252E30]">Prefix</label>
                                <input
                                  maxLength={10}
                                  value={card.prefix}
                                  onChange={(e) => updateCard('prefix', e.target.value)}
                                  placeholder="~"
                                  className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2 text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-[#252E30]">Target #</label>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={card.value}
                                  onChange={(e) => updateCard('value', e.target.value)}
                                  placeholder="Empty"
                                  className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2 text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-[#252E30]">Suffix</label>
                                <input
                                  maxLength={10}
                                  value={card.suffix}
                                  onChange={(e) => updateCard('suffix', e.target.value)}
                                  placeholder="+"
                                  className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2 text-xs"
                                />
                              </div>
                            </div>
                          )}

                          <div>
                            <label className="block text-[11px] font-semibold text-[#252E30]">Heading</label>
                            <input
                              maxLength={80}
                              value={card.heading}
                              onChange={(e) => updateCard('heading', e.target.value)}
                              placeholder={DEFAULT_EXPERIENCE_BANNER.cards[idx]?.heading || 'Heading'}
                              className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2.5 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#252E30]">Description</label>
                            <textarea
                              rows={2}
                              maxLength={200}
                              value={card.description}
                              onChange={(e) => updateCard('description', e.target.value)}
                              placeholder={DEFAULT_EXPERIENCE_BANNER.cards[idx]?.description || 'Short description'}
                              className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-white p-2 text-xs"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Homepage Cards (3 Flip Cards) */}
                <div className="mt-4 space-y-4 border-t border-[#252E30]/10 pt-5 sm:col-span-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#252E30]">
                      Homepage Cards (HS-CIT, HCOC &amp; Short Courses)
                    </h3>
                    <p className="mt-0.5 text-xs text-[#526063]">
                      Edit the front and back content of the 3 flipping track cards on the homepage. Leave any field blank to keep its default copy.
                    </p>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-3">
                    {(form.featuredTracks || EMPTY_TRACKS).map((track, idx) => {
                      const updateTrack = (field, value) => {
                        setForm((prev) => {
                          const nextTracks = (prev.featuredTracks || EMPTY_TRACKS).map((item, i) =>
                            i === idx ? { ...item, [field]: value } : item
                          );
                          return { ...prev, featuredTracks: nextTracks };
                        });
                      };

                      return (
                        <div
                          key={DEFAULT_TRACK_META[idx].variant}
                          className="space-y-3 rounded-xl border border-[#252E30]/14 bg-[#FAF7F3]/70 p-4"
                        >
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#236B79]">
                            {DEFAULT_TRACK_META[idx].label}
                          </p>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#252E30]">Card Title</label>
                            <input
                              maxLength={80}
                              value={track.title}
                              onChange={(e) => updateTrack('title', e.target.value)}
                              placeholder={idx === 0 ? 'HS-CIT Programmes' : idx === 1 ? 'HCOC Career Courses' : 'Typing Speed Training'}
                              className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#252E30]">Front Description</label>
                            <textarea
                              rows={2}
                              maxLength={240}
                              value={track.text}
                              onChange={(e) => updateTrack('text', e.target.value)}
                              className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-white p-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#252E30]">Back Bullet Points (one per line)</label>
                            <textarea
                              rows={4}
                              value={track.pointsText}
                              onChange={(e) => updateTrack('pointsText', e.target.value)}
                              className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-white p-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#252E30]">Button Label</label>
                            <input
                              maxLength={40}
                              value={track.cta}
                              onChange={(e) => updateTrack('cta', e.target.value)}
                              placeholder={idx === 0 ? 'Explore HS-CIT' : idx === 1 ? 'Browse HCOC' : 'Try Typing Test'}
                              className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#252E30]">Button Link</label>
                            <input
                              maxLength={200}
                              value={track.to}
                              onChange={(e) => updateTrack('to', e.target.value)}
                              placeholder={idx === 0 ? '/courses?category=hs-cit' : idx === 1 ? '/courses?category=hcoc' : '/typing-test'}
                              className="mt-1 min-h-9 w-full rounded-lg border border-[#252E30]/20 bg-white px-2.5 text-xs"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Hero Title</label>
                  <input value={form.heroTitle} onChange={(e) => setForm((p) => ({ ...p, heroTitle: e.target.value }))} placeholder="Practical digital skills for work and study" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Hero Intro</label>
                  <textarea rows={2} value={form.heroIntro} onChange={(e) => setForm((p) => ({ ...p, heroIntro: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Section Heading</label>
                  <input value={form.whoTitle} onChange={(e) => setForm((p) => ({ ...p, whoTitle: e.target.value }))} placeholder="What the centre does" className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#252E30]">Section Intro</label>
                  <input value={form.whoIntro} onChange={(e) => setForm((p) => ({ ...p, whoIntro: e.target.value }))} className="mt-1 min-h-10 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] px-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Story Paragraph 1</label>
                  <textarea rows={3} value={form.storyParagraph1} onChange={(e) => setForm((p) => ({ ...p, storyParagraph1: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Story Paragraph 2</label>
                  <textarea rows={3} value={form.storyParagraph2} onChange={(e) => setForm((p) => ({ ...p, storyParagraph2: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#252E30]">Approach Points (one per line)</label>
                  <textarea rows={4} value={form.approachPointsText} onChange={(e) => setForm((p) => ({ ...p, approachPointsText: e.target.value }))} className="mt-1 w-full rounded-lg border border-[#252E30]/20 bg-[#FAF7F3] p-3 text-sm" />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 pt-4">
              {canReset ? (
                confirmReset ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-rose-800">Reset to default copy?</span>
                    <button type="button" disabled={resetting} onClick={handleReset} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60">
                      {resetting ? 'Resetting…' : 'Confirm'}
                    </button>
                    <button type="button" onClick={() => setConfirmReset(false)} className="rounded-lg border border-[#252E30]/15 px-3 py-1.5 text-xs font-semibold text-[#252E30]">Cancel</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmReset(true)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50">
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset to Default
                  </button>
                )
              ) : (
                <span className="text-xs text-[#526063]">Super admin required to reset</span>
              )}

              <button type="submit" disabled={saving} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#236B79] px-5 text-sm font-semibold text-[#FAF7F3] hover:bg-[#252E30] disabled:opacity-60">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
                <span>{saving ? 'Saving…' : 'Save Page Content'}</span>
              </button>
            </div>
          </form>
        )}
      </AdminLayout>
    </>
  );
}
