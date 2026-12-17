import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Keyboard,
  MessageCircle,
  Monitor,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import Button from './Button.jsx';
import { getEnquiryProps } from '../utils/contact.js';
import {
  getCategoryLabel,
  getDurationText,
  getFeeText,
  getFeeUnit,
} from '../utils/format.js';

function getCourseIcon(category) {
  if (category === 'hs-cit') return Monitor;
  if (category === 'short') return Keyboard;
  if (category === 'hcoc') return Award;
  return BookOpen;
}

function supportsHover() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}

/**
 * Interactive 3D Flip Course Card.
 * - 1100ms smooth 3D rotation using cubic-bezier(0.22, 0.61, 0.36, 1) and 1400px perspective.
 * - Desktop: flips on hover (with 75ms intent delay) and keyboard focus/controls.
 * - Mobile / Touch: tap card or Details/Front buttons to flip cleanly.
 * - Respects prefers-reduced-motion.
 */
export default function CourseCard({
  course,
  variant = 'default',
  headingLevel: H = 'h3',
  showCategory = true,
}) {
  const [isFlipped, setIsFlipped] = useState(false);
  const hoverTimerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const headingId = `course-${course.slug}`;
  const duration = getDurationText(course);
  const fee = getFeeText(course);
  const feeUnit = getFeeUnit(course);
  const enquiry = getEnquiryProps(course);
  const Icon = getCourseIcon(course.category);

  const feature = variant === 'feature';
  const compact = variant === 'compact';

  const highlights = Array.isArray(course.highlights)
    ? course.highlights.slice(0, compact ? 2 : 3)
    : [];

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

  const minHeightClass = feature
    ? 'min-h-[380px] sm:min-h-[400px]'
    : compact
      ? 'min-h-[315px]'
      : 'min-h-[350px]';

  return (
    <article
      aria-labelledby={headingId}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={`group relative h-full w-full select-none [perspective:1400px] ${minHeightClass}`}
    >
      <div
        onClick={handleCardClick}
        role="presentation"
        className={`relative h-full w-full cursor-pointer rounded-3xl will-change-transform [transform-style:preserve-3d] ${
          shouldReduceMotion
            ? 'transition-opacity duration-150'
            : 'transition-[transform,box-shadow] duration-[1100ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]'
        } ${minHeightClass} ${
          isFlipped
            ? shouldReduceMotion
              ? 'shadow-sm'
              : '[transform:rotateY(180deg)] shadow-[0_18px_36px_-14px_rgba(35,107,121,0.18)]'
            : 'shadow-none'
        }`}
      >
        {/* ── FRONT FACE ────────────────────────────────────────────────── */}
        <div
          aria-hidden={isFlipped}
          className={`absolute inset-0 flex h-full w-full flex-col rounded-3xl border border-[#252E30]/18 bg-[#FAF7F3] [transform:rotateY(0deg)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] transition-colors duration-300 group-hover:border-[#252E30]/40 ${
            feature ? 'p-6 sm:p-7' : 'p-5 sm:p-6'
          } ${
            isFlipped
              ? shouldReduceMotion
                ? 'pointer-events-none opacity-0'
                : 'pointer-events-none'
              : 'pointer-events-auto opacity-100'
          }`}
        >
          {/* Top bar: Icon / Category + Interactive Flip Hint */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#252E30]/12 bg-[#F4E9DF] text-[#236B79]">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              {showCategory && (
                <span className="rounded-full border border-[#252E30]/12 bg-[#F4E9DF] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#236B79]">
                  {getCategoryLabel(course)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearHoverTimer();
                setIsFlipped(true);
              }}
              aria-label={`Show more details for ${course.name}`}
              tabIndex={isFlipped ? -1 : 0}
              className="inline-flex items-center gap-1 rounded-full border border-[#252E30]/14 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#526063] transition-colors hover:border-[#252E30]/35 hover:text-[#236B79] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
            >
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              <span>Details</span>
            </button>
          </div>

          {/* Course Title & Subtitle */}
          <H
            id={headingId}
            className={`mt-4 font-semibold tracking-tight text-[#252E30] ${
              feature ? 'text-2xl sm:text-[1.65rem]' : compact ? 'text-lg' : 'text-xl'
            }`}
          >
            {course.name}
          </H>

          {course.subtitle && (
            <p className={`mt-1 text-[#526063] ${compact ? 'text-xs' : 'text-sm'}`}>
              {course.subtitle}
            </p>
          )}

          {!compact && (
            <p className="mt-3 mb-4 text-sm leading-relaxed text-[#526063]">
              {course.summary}
            </p>
          )}

          {/* Duration & Fee Strip */}
          <dl
            className={`mt-auto grid gap-3 rounded-2xl border border-[#252E30]/10 bg-[#F4E9DF]/65 p-3.5 ${
              compact ? 'grid-cols-1 gap-2' : 'grid-cols-2'
            }`}
          >
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#526063]">
                Duration
              </dt>
              <dd
                className={`mt-0.5 font-display font-semibold text-[#236B79] ${
                  feature ? 'text-lg sm:text-xl' : 'text-sm'
                }`}
              >
                {duration}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#526063]">
                Fee
              </dt>
              <dd
                className={`mt-0.5 font-display font-semibold text-[#236B79] ${
                  feature ? 'text-lg sm:text-xl' : 'text-sm'
                }`}
              >
                {fee}
                {feeUnit && (
                  <span className="ml-1 text-[11px] font-normal text-[#526063]">
                    {feeUnit}
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </div>

        {/* ── BACK FACE ─────────────────────────────────────────────────── */}
        <div
          aria-hidden={!isFlipped}
          className={`absolute inset-0 flex h-full w-full flex-col rounded-3xl border border-[#252E30]/25 bg-[#F4E9DF] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] ${
            shouldReduceMotion ? '' : '[transform:rotateY(180deg)]'
          } ${feature ? 'p-6 sm:p-7' : 'p-5 sm:p-6'} ${
            isFlipped
              ? 'pointer-events-auto opacity-100'
              : shouldReduceMotion
                ? 'pointer-events-none opacity-0'
                : 'pointer-events-none'
          }`}
        >
          {/* Back Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#236B79]">
                Course Overview
              </p>
              <p className="truncate font-display text-base font-semibold text-[#252E30] sm:text-lg">
                {course.name}
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearHoverTimer();
                setIsFlipped(false);
              }}
              aria-label={`Flip back to summary for ${course.name}`}
              tabIndex={isFlipped ? 0 : -1}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#252E30]/18 bg-[#FAF7F3] px-2.5 py-1 text-[11px] font-semibold text-[#252E30] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Front</span>
            </button>
          </div>

          {/* Detailed Description */}
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#252E30]/85 sm:text-sm">
            {course.description || course.summary}
          </p>

          {/* Highlights / Topics Covered (if available in existing data) */}
          {highlights.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-xs text-[#252E30]">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#236B79]"
                    aria-hidden="true"
                  />
                  <span className="line-clamp-1">{item}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Eligibility / Certificate info */}
          {(course.eligibility || course.certificate) && (
            <p className="mt-2.5 line-clamp-1 text-[11px] font-medium text-[#526063]">
              {course.eligibility ? `Eligibility: ${course.eligibility}` : course.certificate}
            </p>
          )}

          {/* Action Buttons (stopPropagation so clicks don't flip card) */}
          <div
            className="mt-auto flex flex-wrap items-center gap-2 pt-4"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              to={`/courses/${course.slug}`}
              variant="secondary"
              size="sm"
              tabIndex={isFlipped ? 0 : -1}
            >
              <span>View details</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              {...enquiry}
              variant="primary"
              size="sm"
              tabIndex={isFlipped ? 0 : -1}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Enquire</span>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
