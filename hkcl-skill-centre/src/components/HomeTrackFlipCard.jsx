import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, RotateCcw, RotateCw } from 'lucide-react';
import { CourseTrackIllustration } from './EditorialIllustrations.jsx';

function supportsHover() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}

/**
 * Subtle 3D Flip Card for the 3 Homepage Featured Programme Tracks.
 * - 1000ms duration with cubic-bezier(0.22, 0.61, 0.36, 1) and 1400px perspective.
 * - Desktop: hover (with 75ms intent delay) and keyboard controls.
 * - Mobile: tap card or Details/Front buttons.
 * - Respects prefers-reduced-motion.
 */
export default function HomeTrackFlipCard({ track }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const hoverTimerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    if (!supportsHover()) return;
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setIsFlipped(true);
    }, 75);
  };

  const handleMouseLeave = () => {
    if (!supportsHover()) return;
    clearHoverTimer();
    setIsFlipped(false);
  };

  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      clearHoverTimer();
      setIsFlipped(false);
    }
  };

  const handleCardClick = () => {
    if (!supportsHover()) {
      setIsFlipped((prev) => !prev);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && isFlipped) {
      e.stopPropagation();
      clearHoverTimer();
      setIsFlipped(false);
    }
  };

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className="group relative h-full min-h-[340px] w-full select-none [perspective:1400px]"
    >
      <div
        onClick={handleCardClick}
        role="presentation"
        className={`relative h-full min-h-[340px] w-full cursor-pointer rounded-3xl will-change-transform [transform-style:preserve-3d] ${
          shouldReduceMotion
            ? 'transition-opacity duration-150'
            : 'transition-[transform,box-shadow] duration-[1000ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]'
        } ${
          isFlipped
            ? shouldReduceMotion
              ? 'shadow-sm'
              : '[transform:rotateY(180deg)] shadow-[0_18px_36px_-14px_rgba(37,46,48,0.22)]'
            : 'shadow-none'
        }`}
      >
        {/* ── FRONT FACE ──────────────────────────────────────────────── */}
        <div
          aria-hidden={isFlipped}
          className={`absolute inset-0 flex h-full w-full flex-col justify-between rounded-3xl border border-[#252E30]/15 bg-[#FAF7F3] p-6 text-[#252E30] [transform:rotateY(0deg)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] ${
            isFlipped
              ? shouldReduceMotion
                ? 'pointer-events-none opacity-0'
                : 'pointer-events-none'
              : 'pointer-events-auto opacity-100'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#31869B]">
                {track.tag}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clearHoverTimer();
                  setIsFlipped(true);
                }}
                aria-label={`Show details for ${track.title}`}
                tabIndex={isFlipped ? -1 : 0}
                className="inline-flex items-center gap-1 rounded-full border border-[#252E30]/14 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#526063] transition-colors hover:border-[#252E30]/35 hover:text-[#236B79] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
              >
                <RotateCw className="h-3 w-3" aria-hidden="true" />
                <span>Overview</span>
              </button>
            </div>

            <h3 className="mt-2 font-display text-xl font-semibold text-[#252E30]">
              {track.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#526063]">
              {track.text}
            </p>
          </div>

          <div className="mt-4 flex flex-col items-center">
            <CourseTrackIllustration
              variant={track.variant}
              className="h-28 w-auto transition-transform duration-300 group-hover:scale-105"
            />
            <Link
              to={track.to}
              onClick={(e) => e.stopPropagation()}
              tabIndex={isFlipped ? -1 : 0}
              className="mt-3 inline-flex items-center gap-2 self-start text-xs font-bold uppercase tracking-wider text-[#252E30] hover:text-[#236B79] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
            >
              <span>{track.cta}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* ── BACK FACE ───────────────────────────────────────────────── */}
        <div
          aria-hidden={!isFlipped}
          className={`absolute inset-0 flex h-full w-full flex-col justify-between rounded-3xl border border-[#252E30]/25 bg-[#F4E9DF] p-6 text-[#252E30] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] ${
            shouldReduceMotion ? '' : '[transform:rotateY(180deg)]'
          } ${
            isFlipped
              ? 'pointer-events-auto opacity-100'
              : shouldReduceMotion
                ? 'pointer-events-none opacity-0'
                : 'pointer-events-none'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#236B79]">
                  {track.tag}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-[#252E30]">
                  {track.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  clearHoverTimer();
                  setIsFlipped(false);
                }}
                aria-label={`Flip back to front for ${track.title}`}
                tabIndex={isFlipped ? 0 : -1}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#252E30]/18 bg-[#FAF7F3] px-2.5 py-1 text-[11px] font-semibold text-[#252E30] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Front</span>
              </button>
            </div>

            <ul className="mt-4 space-y-2.5 text-sm leading-snug text-[#252E30]/90">
              {track.points.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#236B79]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4" onClick={(e) => e.stopPropagation()}>
            <Link
              to={track.to}
              tabIndex={isFlipped ? 0 : -1}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#252E30] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#FAF7F3] transition-colors hover:bg-[#236B79] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
            >
              <span>{track.cta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
