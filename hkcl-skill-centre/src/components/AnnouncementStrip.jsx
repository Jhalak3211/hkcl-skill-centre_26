import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import { apiRequest } from '../services/api.js';
import Container from './Container.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const DISMISS_KEY_PREFIX = 'hkcl_announcement_dismissed_';

function isAnnouncementDismissed(id) {
  if (typeof window === 'undefined' || !id) return false;
  try {
    return window.sessionStorage.getItem(`${DISMISS_KEY_PREFIX}${id}`) === '1';
  } catch {
    return false;
  }
}

/**
 * Prominent editorial announcement banner below the navbar.
 * Reads the highest-priority active, non-expired announcement from GET /api/announcements.
 * Keys sessionStorage dismissal by announcement ID so fresh announcements are not hidden by stale dismissals.
 */
export default function AnnouncementStrip() {
  const [dismissedId, setDismissedId] = useState(null);
  const [primary, setPrimary] = useState(null);
  const { openEnquiry } = useEnquiryModal();
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;

    apiRequest('/announcements')
      .then((res) => {
        if (cancelled) return;
        const first =
          res?.success && Array.isArray(res.announcements) && res.announcements.length > 0
            ? res.announcements[0]
            : null;
        setPrimary(first);
      })
      .catch(() => {
        if (!cancelled) setPrimary(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!primary) return null;

  const idKey = primary._id || primary.id || primary.text;
  const dismissed = dismissedId === idKey || isAnnouncementDismissed(idKey);

  const displayText =
    language === 'hinglish' && primary.textHinglish ? primary.textHinglish : primary.text;
  const ctaLabel = primary.ctaLabel || t('Enquire', 'Enquiry');
  const ctaLink = (primary.ctaLink || '').trim();
  const isInternalLink = ctaLink.startsWith('/') && !ctaLink.startsWith('//');
  const isExternalLink = /^https?:\/\//i.test(ctaLink);

  const handleDismiss = () => {
    setDismissedId(idKey);
    try {
      window.sessionStorage.setItem(`${DISMISS_KEY_PREFIX}${idKey}`, '1');
    } catch {
      // Ignore storage errors gracefully
    }
  };

  const bgColor =
    typeof primary.bgColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(primary.bgColor)
      ? primary.bgColor
      : '#236B79';
  const textColor =
    typeof primary.textColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(primary.textColor)
      ? primary.textColor
      : '#FAF7F3';

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          role="region"
          aria-label="Admissions announcement"
          initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundColor: bgColor, color: textColor }}
          className="relative overflow-hidden border-b border-white/15"
        >
          {/* Subtle decorative radial peach glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-12 h-40 w-72 rounded-full bg-[#D1B8AB]/20 blur-2xl"
          />

          <Container className="relative z-10 flex min-h-[56px] items-center py-2.5 sm:min-h-[52px]">
            <div className="flex w-full items-center justify-between gap-3 sm:gap-6">
              <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
                <p
                  style={{ color: textColor }}
                  className="truncate font-display text-sm font-semibold tracking-tight sm:text-base"
                >
                  {displayText}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {isInternalLink ? (
                  <Link
                    to={ctaLink}
                    className="group inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#F4E9DF] px-4 py-1.5 text-xs font-semibold text-[#252E30] transition-all duration-200 hover:bg-white hover:shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                ) : isExternalLink ? (
                  <a
                    href={ctaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#F4E9DF] px-4 py-1.5 text-xs font-semibold text-[#252E30] transition-all duration-200 hover:bg-white hover:shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => openEnquiry({ source: 'announcement-strip' })}
                    className="group inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#F4E9DF] px-4 py-1.5 text-xs font-semibold text-[#252E30] transition-all duration-200 hover:bg-white hover:shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                )}

                {/* Close button aligned at far right */}
                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Dismiss announcement"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#F4E9DF] transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </Container>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
