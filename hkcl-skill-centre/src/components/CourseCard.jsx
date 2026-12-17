import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CourseIllustration from './CourseIllustration.jsx';
import { getDurationText, getFeeText, getFeeUnit } from '../utils/format.js';

/**
 * Clean, static, illustration-led Course Card.
 * - Top: unified animated SVG illustration
 * - Body: official course title, 1-2 line description, verified duration & fee, View Details link
 * - No 3D flips, no photographs, no unnecessary badges.
 */
export default function CourseCard({
  course,
  headingLevel: H = 'h3',
}) {
  const headingId = `course-${course.slug}`;
  const duration = getDurationText(course);
  const fee = getFeeText(course);
  const feeUnit = getFeeUnit(course);

  return (
    <article
      aria-labelledby={headingId}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#252E30]/16 bg-[#FAF7F3] transition-all duration-300 hover:-translate-y-1 hover:border-[#252E30]/40 hover:bg-white"
    >
      {/* Unified Animated Illustration */}
      <Link
        to={`/courses/${course.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="block w-full overflow-hidden border-b border-[#252E30]/10"
      >
        <CourseIllustration
          course={course}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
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
            <dd className="mt-0.5 font-semibold text-[#252E30]">{duration}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#526063]">Fee</dt>
            <dd className="mt-0.5 font-semibold text-[#252E30]">
              {fee}
              {feeUnit && (
                <span className="block text-xs font-normal text-[#526063]">{feeUnit}</span>
              )}
            </dd>
          </div>
        </dl>

        {/* View Details Action */}
        <div className="mt-auto pt-5">
          <Link
            to={`/courses/${course.slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#236B79] transition-colors hover:text-[#252E30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
          >
            <span>View Details</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
            <span className="sr-only"> for {course.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
