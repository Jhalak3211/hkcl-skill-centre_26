import { useEffect, useState } from 'react';
import { ExternalLink, MessageSquare, Star } from 'lucide-react';
import Container from './Container.jsx';
import SectionHeading from './SectionHeading.jsx';
import Button from './Button.jsx';
import { ScrollReveal } from './MotionReveal.jsx';
import { siteConfig } from '../data/siteConfig.js';
import { fetchPublicSiteSettings } from '../services/siteSettingsService.js';

const WIDGET_SCRIPT_SRC =
  (import.meta.env?.VITE_GOOGLE_WIDGET_SCRIPT_SRC || '').trim() ||
  'https://widgets.sociablekit.com/google-reviews/widget.js';
const WIDGET_CLASS =
  (import.meta.env?.VITE_GOOGLE_WIDGET_CLASS || '').trim() ||
  'sk-ww-google-reviews';
const WIDGET_DATA_ATTRS_RAW =
  (import.meta.env?.VITE_GOOGLE_WIDGET_DATA_ATTRS || '').trim() ||
  'data-embed-id=25737279';

function parseWidgetDataAttrs(raw) {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const attrs = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (k.startsWith('data-')) {
          attrs[k] = v === null || v === undefined ? '' : String(v);
        }
      }
      return attrs;
    }
  } catch {
    // Support simple "data-key=value,data-other=value" fallback syntax
    const attrs = {};
    for (const pair of raw.split(',')) {
      const idx = pair.indexOf('=');
      const key = (idx === -1 ? pair : pair.slice(0, idx)).trim();
      const val = idx === -1 ? '' : pair.slice(idx + 1).trim();
      if (key.startsWith('data-')) {
        attrs[key] = val;
      }
    }
    return attrs;
  }
  return {};
}

function GoogleLogo({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function GoogleReviews({ embedded = false }) {
  const [googleUrl, setGoogleUrl] = useState(
    siteConfig.googleReviews?.url ||
      'https://maps.google.com/?q=HKCL+Skill+Centre+Barnala+Road+Sirsa+Haryana'
  );
  const widgetDataAttrs = parseWidgetDataAttrs(WIDGET_DATA_ATTRS_RAW);
  const hasWidget = Boolean(WIDGET_SCRIPT_SRC);

  useEffect(() => {
    let cancelled = false;
    fetchPublicSiteSettings()
      .then((settings) => {
        const url = settings?.social?.googleReviewsUrl;
        if (!cancelled && url) {
          setGoogleUrl(url);
        }
      })
      .catch(() => {
        // Keep default siteConfig fallback URL
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Safely inject external widget script once on mount (deduplicated & cleaned up on unmount)
  useEffect(() => {
    if (!hasWidget) return undefined;

    const existing = document.querySelector(`script[data-hkcl-google-widget="true"][src="${WIDGET_SCRIPT_SRC}"]`);
    if (existing) {
      return undefined;
    }

    const script = document.createElement('script');
    script.src = WIDGET_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.dataset.hkclGoogleWidget = 'true';
    document.body.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [hasWidget]);

  const content = (
    <div className="editorial-cream-panel flex h-full flex-col rounded-[2rem] p-6 sm:p-8 lg:p-10">
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            id="google-reviews-heading"
            title="Student Reviews on Google"
            intro="Read authentic feedback from students on our official Google Maps listing."
          />
          <Button
            href={googleUrl}
            external={true}
            variant="secondary"
            className="self-start sm:self-auto"
          >
            <span>Open Google</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </ScrollReveal>

      {hasWidget ? (
        <div className="mt-6 flex-1 rounded-3xl border border-[#252E30]/14 bg-[#FAF7F3] p-4 sm:p-6">
          <div
            className={WIDGET_CLASS || undefined}
            {...widgetDataAttrs}
          />
        </div>
      ) : (
        <div className="mt-6 flex flex-1 flex-col justify-between rounded-3xl border border-[#252E30]/14 bg-[#FAF7F3] p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#252E30]/12 bg-white">
                <GoogleLogo className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-display text-xl font-semibold text-[#252E30]">
                  Google Reviews
                </h3>
                <p className="text-sm text-[#526063]">Barnala Road, Sirsa</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <div className="flex gap-1" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="h-4 w-4 fill-amber-400 text-amber-400"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-[#252E30]">Verified Google Listing</span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#526063]">
              All public Google ratings and reviews are hosted on our official Google Maps profile.
              Click below to read genuine student reviews or post your own on Google.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={googleUrl} external={true} variant="primary" size="md">
              <span>Read All Reviews on Google</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href={googleUrl} external={true} variant="secondary" size="md">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Write a Review</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <section aria-labelledby="google-reviews-heading" className="pt-16 sm:pt-20">
      <Container>{content}</Container>
    </section>
  );
}
