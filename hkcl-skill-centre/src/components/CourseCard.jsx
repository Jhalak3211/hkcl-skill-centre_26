import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import CourseIllustration from './CourseIllustration.jsx';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import { getDurationText, getFeeText, getFeeUnit } from '../utils/format.js';

/**
 * Dynamic Course Card driven by MongoDB course record.
 * - Top: optional admin-uploaded imageUrl thumbnail, otherwise unified animated SVG illustration
 * - Body: course title, summary, duration & fee, dynamic CTA label
 */
export default function CourseCard({
  course,
  headingLevel: H = 'h3',
}) {
  const { openEnquiry } = useEnquiryModal();
  const [imgError, setImgError] = useState(false);
  const headingId = `course-${course.slug}`;
  const duration = getDurationText(course);
  const fee = getFeeText(course);
  const feeUnit = getFeeUnit(course);
  const hasImage = Boolean(course.imageUrl && !imgError);
  const ctaText = course.ctaLabel?.trim() || 'View Details';

  return (
    <article
      aria-labelledby={headingId}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#252E30]/16 bg-[#FAF7F3] transition-all duration-300 hover:-translate-y-1 hover:border-[#252E30]/40 hover:bg-white"
    >
      {/* Dynamic Thumbnail or Unified Animated Illustration */}
      <Link
        to={`/courses/${course.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="block w-full overflow-hidden border-b border-[#252E30]/10"
      >
        {hasImage ? (
          <img
            src={course.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImgError(true)}
            className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <CourseIllustration
            course={course}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <H
          id={headingId}
          className="font-display text-xl font-semibold tracking-tight text-[#252E30] transition-colors group-hover:text-[#236B79]"
        >
          <Link
            to={`/courses/${course.slug}`}
            className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
          >
            {course.name}
          </Link>
        </H>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#526063]">
          {course.summary || course.subtitle}
        </p>

        {/* Verified Duration & Fee */}
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#252E30]/10 pt-4 text-sm">
          <div>
            <dt className="text-xs text-[#526063]">Duration</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-[#252E30]">{duration}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#526063]">Fee</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-[#252E30]">
              {fee}
              {feeUnit && (
                <span className="block text-xs font-normal text-[#526063]">{feeUnit}</span>
              )}
            </dd>
          </div>
        </dl>

        {/* View Details & Enquire Actions */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <Link
            to={`/courses/${course.slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#236B79] transition-colors hover:text-[#252E30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
          >
            <span>{ctaText}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
            <span className="sr-only"> for {course.name}</span>
          </Link>

          <button
            type="button"
            onClick={() => openEnquiry({ course: course.name, source: 'course-card' })}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#252E30]/18 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#252E30] transition-colors hover:border-[#236B79] hover:bg-[#F4E9DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#236B79]" aria-hidden="true" />
            <span>Enquire</span>
            <span className="sr-only"> about {course.name}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
