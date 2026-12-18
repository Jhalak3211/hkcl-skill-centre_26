import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import { siteConfig } from '../data/siteConfig.js';
import Container from './Container.jsx';

/**
 * Prominent editorial announcement banner below the navbar.
 * Reads from `siteConfig.announcements[0]` so batch promotions can be updated in one place.
 */
export default function AnnouncementStrip() {
  const [dismissed, setDismissed] = useState(false);
  const { openEnquiry } = useEnquiryModal();
  const shouldReduceMotion = useReducedMotion();
  const primary = siteConfig.announcements?.[0];

  if (!primary) return null;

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
          className="on-dark relative overflow-hidden border-b border-white/15 bg-[#236B79] text-[#FAF7F3]"
        >
          {/* Subtle decorative radial peach glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-12 h-40 w-72 rounded-full bg-[#D1B8AB]/20 blur-2xl"
          />

          <Container className="relative z-10 py-3.5 sm:py-4">
            <div className="flex items-start justify-between gap-4 sm:items-center">
              {/* Left + CTA: single row on sm+, compact 2-row on mobile */}
              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  {primary.badge && (
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D1B8AB]">
                      {primary.badge}
                    </p>
                  )}
                  <p className="mt-0.5 font-display text-base font-semibold tracking-tight text-[#FAF7F3] sm:text-lg">
                    {primary.title}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openEnquiry({ source: 'announcement-strip' })}
                  className="group inline-flex min-h-10 w-fit shrink-0 items-center gap-2 rounded-full bg-[#F4E9DF] px-5 py-2 text-xs font-semibold text-[#252E30] transition-all duration-200 hover:bg-white hover:shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF] sm:text-sm"
                >
                  <span>Enquire Now</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Close button aligned at far right */}
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss announcement"
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#F4E9DF] transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF] sm:mt-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </Container>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
