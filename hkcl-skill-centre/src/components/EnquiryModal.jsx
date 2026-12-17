import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import EnquiryForm from './EnquiryForm.jsx';

export default function EnquiryModal() {
  const { isOpen, course, source, mode, switchToForm, closeEnquiry } = useEnquiryModal();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeEnquiry();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeEnquiry]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          {/* Backdrop */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeEnquiry}
            className="absolute inset-0 bg-[#252E30]/70 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] border border-[#252E30]/20 bg-[#FAF7F3] shadow-2xl"
          >
            {/* Teal-Peach Header Strip */}
            <div className="on-dark hero-teal-peach flex items-start justify-between gap-4 px-6 py-5 sm:px-7">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#F4E9DF]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D1B8AB]" aria-hidden="true" />
                  <span>{mode === 'promo' ? 'Course Guidance' : 'Admission Enquiry'}</span>
                </p>
                <h2
                  id="enquiry-modal-title"
                  className="mt-1 font-display text-xl font-semibold text-[#FAF7F3] sm:text-2xl"
                >
                  {mode === 'promo'
                    ? 'Looking for the Right Course?'
                    : course
                      ? `Enquire: ${course}`
                      : 'Enquire Now'}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeEnquiry}
                aria-label="Close enquiry popup"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-[#FAF7F3] transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6">
              {mode === 'promo' ? (
                <div className="rounded-3xl border border-[#252E30]/14 bg-[#F4E9DF]/65 p-6 text-left">
                  <p className="text-base leading-relaxed text-[#252E30]">
                    Explore our programmes and get guidance on admissions, batch timings, and fee details.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={switchToForm}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#252E30] px-6 py-2.5 text-sm font-semibold text-[#FAF7F3] transition-all hover:bg-[#236B79] active:scale-[0.98]"
                    >
                      <span>Enquire Now</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={closeEnquiry}
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#252E30]/20 bg-[#FAF7F3] px-5 py-2.5 text-sm font-medium text-[#252E30] transition-colors hover:bg-white"
                    >
                      Maybe later
                    </button>
                  </div>
                </div>
              ) : (
                <EnquiryForm
                  initialCourse={course}
                  source={source}
                  compact
                />
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
