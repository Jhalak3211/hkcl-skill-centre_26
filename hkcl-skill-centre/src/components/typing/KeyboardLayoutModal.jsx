import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export default function KeyboardLayoutModal({ layout, onClose }) {
  const shouldReduceMotion = useReducedMotion();
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!layout) return undefined;
    setZoom(1);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [layout, onClose]);

  return (
    <AnimatePresence>
      {layout && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="keyboard-modal-title"
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#252E30]/75 p-3 backdrop-blur-xs sm:p-6"
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#252E30]/20 bg-[#FAF7F3] shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252E30]/12 bg-white px-5 py-4 sm:px-6">
              <div>
                <h2 id="keyboard-modal-title" className="font-display text-lg font-semibold text-[#252E30] sm:text-xl">
                  {layout.title}
                </h2>
                <p className="mt-0.5 text-xs text-[#526063] sm:text-sm">
                  {layout.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center rounded-full border border-[#252E30]/15 bg-[#FAF7F3] p-1">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                    disabled={zoom <= 1}
                    aria-label="Zoom out"
                    className="rounded-full p-1.5 text-[#252E30] transition-colors hover:bg-white disabled:opacity-40"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="min-w-12 text-center text-xs font-semibold text-[#252E30] tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                    disabled={zoom >= 2}
                    aria-label="Zoom in"
                    className="rounded-full p-1.5 text-[#252E30] transition-colors hover:bg-white disabled:opacity-40"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  {zoom > 1 && (
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      aria-label="Reset zoom"
                      className="rounded-full p-1.5 text-[#526063] transition-colors hover:bg-white hover:text-[#252E30]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close keyboard layout"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#252E30]/15 bg-white text-[#252E30] transition-colors hover:bg-[#F4E9DF]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable / Zoomable Diagram Area */}
            <div className="overflow-auto p-4 sm:p-6">
              <div
                style={{ width: `${zoom * 100}%`, minWidth: '680px' }}
                className="mx-auto transition-[width] duration-200"
              >
                <img
                  src={layout.imageSrc}
                  alt={layout.title}
                  className="h-auto w-full rounded-2xl border border-[#252E30]/15 bg-[#FAF7F3]"
                />
              </div>
              <p className="mt-3 text-center text-xs text-[#526063] sm:hidden">
                Swipe horizontally to inspect every key, or use the zoom buttons above.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
