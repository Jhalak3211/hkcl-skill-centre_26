import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronRight, MessageCircle, Phone } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import Button from '../components/Button.jsx';
import CourseCard from '../components/CourseCard.jsx';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import {
  ScrollReveal,
  StaggerReveal,
  StaggerItem,
  OverlapSection,
} from '../components/MotionReveal.jsx';
import {
  fetchPublishedCourseBySlug,
  fetchPublishedCourses,
} from '../services/courseService.js';
import { getEnquiryProps, getTelHref } from '../utils/contact.js';
import {
  getCategoryLabel,
  getDurationText,
  getEligibilityText,
  getFeeText,
  getFeeUnit,
  valueOrFallback,
} from '../utils/format.js';
import { siteConfig } from '../data/siteConfig.js';

function CourseNotFound() {
  return (
    <>
      <Seo title="Course not found" path="/courses" noindex />
      <Container className="py-20 text-center sm:py-28">
        <ScrollReveal>
          <h1 className="text-3xl font-semibold text-[#252E30] sm:text-4xl">We could not find that course</h1>
          <p className="mx-auto mt-4 max-w-md text-[#526063]">
            The link may be out of date, or the course may no longer be listed. Browse the full list or contact the
            centre.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button to="/courses" variant="primary">View all courses</Button>
            <Button to="/contact" variant="secondary">
              Contact the centre
            </Button>
          </div>
        </ScrollReveal>
      </Container>
    </>
  );
}

function CourseLoadError({ message, onRetry }) {
  return (
    <>
      <Seo title="Unable to load course" path="/courses" noindex />
      <Container className="py-20 text-center sm:py-28">
        <ScrollReveal>
          <h1 className="text-3xl font-semibold text-[#252E30] sm:text-4xl">Unable to load course</h1>
          <p role="alert" className="mx-auto mt-4 max-w-md text-[#526063]">
            {message || 'The course catalog service is temporarily unavailable. Please try again shortly.'}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button variant="primary" onClick={onRetry}>Retry</Button>
            <Button to="/courses" variant="secondary">View all courses</Button>
            <Button to="/contact" variant="secondary">Contact the centre</Button>
          </div>
        </ScrollReveal>
      </Container>
    </>
  );
}

export default function CourseDetails() {
  const { slug } = useParams();
  const { openEnquiry } = useEnquiryModal();
  const [course, setCourse] = useState(null);
  const [related, setRelated] = useState([]);
  const [loadStatus, setLoadStatus] = useState('loading');
  const [loadError, setLoadError] = useState('');

  const loadRelated = useCallback(async (currentCourse, isCancelled = () => false) => {
    const allRes = await fetchPublishedCourses();
    if (isCancelled() || !allRes?.courses) return;
    const sameCategory = allRes.courses.filter(
      (item) => item.slug !== currentCourse.slug && item.category === currentCourse.category
    );
    setRelated(sameCategory.slice(0, 3));
  }, []);

  const loadCourse = useCallback(async () => {
    setLoadStatus('loading');
    setLoadError('');
    setCourse(null);
    setRelated([]);
    const result = await fetchPublishedCourseBySlug(slug);
    if (result?.status === 'ok' && result.course) {
      setCourse(result.course);
      setLoadStatus('ok');
      loadRelated(result.course);
    } else if (result?.status === 'not_found') {
      setCourse(null);
      setLoadStatus('not_found');
    } else {
      setCourse(null);
      setLoadError(result?.error || 'Unable to load course details right now.');
      setLoadStatus('error');
    }
  }, [slug, loadRelated]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadStatus('loading');
      setLoadError('');
      setCourse(null);
      setRelated([]);
      const result = await fetchPublishedCourseBySlug(slug);
      if (cancelled) return;
      if (result?.status === 'ok' && result.course) {
        setCourse(result.course);
        setLoadStatus('ok');
        loadRelated(result.course, () => cancelled);
      } else if (result?.status === 'not_found') {
        setCourse(null);
        setLoadStatus('not_found');
      } else {
        setCourse(null);
        setLoadError(result?.error || 'Unable to load course details right now.');
        setLoadStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, loadRelated]);

  if (loadStatus === 'loading') {
    return (
      <Container className="py-20 text-center sm:py-28">
        <p role="status" className="text-sm font-medium text-[#526063]">
          Loading course details…
        </p>
      </Container>
    );
  }
  if (loadStatus === 'error') return <CourseLoadError message={loadError} onRetry={loadCourse} />;
  if (loadStatus === 'not_found' || !course) return <CourseNotFound />;

  const enquiry = getEnquiryProps(course);
  const tel = getTelHref();
  const feeUnit = getFeeUnit(course);
  const highlights = Array.isArray(course.highlights) ? course.highlights : [];
  const learningObjectives = Array.isArray(course.learningObjectives) ? course.learningObjectives : [];
  const syllabus = Array.isArray(course.syllabus) ? course.syllabus : [];
  const outcomes = Array.isArray(course.outcomes) ? course.outcomes : [];

  const facts = [
    { label: 'Duration', value: getDurationText(course) },
    { label: 'Fee', value: feeUnit ? `${getFeeText(course)} ${feeUnit}` : getFeeText(course) },
    { label: 'Eligibility', value: getEligibilityText(course) },
    { label: 'Certificate', value: valueOrFallback(course.certificate) },
    course.audience && { label: 'Suitable for', value: course.audience },
    course.language && { label: 'Language', value: course.language },
    course.mode && { label: 'Mode', value: course.mode },
  ].filter(Boolean);

  return (
    <>
      <Seo
        title={course.name}
        path={`/courses/${course.slug}`}
        description={`${course.name} at ${siteConfig.name}, ${siteConfig.locationName}. ${course.summary}`}
      />

      <section className="on-dark hero-teal-peach">
        <Container className="pt-12 pb-20 sm:pt-16 sm:pb-24">
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-[#F4E9DF]/85">
              <ol className="flex flex-wrap items-center gap-1">
                <li>
                  <Link
                    to="/courses"
                    className="rounded-sm font-medium text-[#FAF7F3] underline underline-offset-4 hover:text-[#F4E9DF]"
                  >
                    Courses
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="h-4 w-4" />
                </li>
                <li aria-current="page" className="font-medium text-[#F4E9DF]">
                  {course.name}
                </li>
              </ol>
            </nav>
            <p className="mt-5 text-sm font-medium text-[#F4E9DF]/85">
              {getCategoryLabel(course)}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#FAF7F3] sm:text-4xl lg:text-5xl">
              {course.name}
            </h1>
            {course.subtitle && <p className="mt-2 text-lg text-[#F4E9DF]/90">{course.subtitle}</p>}
          </div>
        </Container>
      </section>

      <OverlapSection surface="light">
      <Container className="grid gap-10 pt-10 pb-16 lg:grid-cols-[1.5fr_1fr] lg:gap-14 sm:pt-12 sm:pb-20">
        <ScrollReveal className="min-w-0 space-y-10">
          {course.imageUrl && (
            <div className="overflow-hidden rounded-3xl border border-[#252E30]/12 bg-[#FAF7F3]">
              <img
                src={course.imageUrl}
                alt={course.name}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          )}

          <section aria-labelledby="overview-title">
            <h2 id="overview-title" className="text-2xl font-semibold text-[#252E30]">
              Overview
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#526063] sm:text-lg">
              {course.description || course.summary}
            </p>
          </section>

          <section aria-labelledby="facts-title">
            <h2 id="facts-title" className="text-2xl font-semibold text-[#252E30]">
              Course information
            </h2>
            <dl className="mt-4 divide-y divide-[#252E30]/10 rounded-3xl border border-[#252E30]/15 bg-[#FAF7F3] shadow-xs">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid gap-1 px-5 py-4 transition-colors hover:bg-[#F4E9DF]/40 sm:grid-cols-[10rem_1fr] sm:gap-4"
                >
                  <dt className="text-sm font-medium text-[#526063]">{fact.label}</dt>
                  <dd className="font-semibold text-[#252E30]">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {learningObjectives.length > 0 && (
            <section aria-labelledby="objectives-title">
              <h2 id="objectives-title" className="text-2xl font-semibold text-[#252E30]">
                Learning objectives
              </h2>
              <ul className="mt-4 space-y-3">
                {learningObjectives.map((point) => (
                  <li key={point} className="flex gap-3 text-[#252E30]/90">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E6F0F2] text-[#236B79]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {syllabus.length > 0 && (
            <section aria-labelledby="syllabus-title">
              <h2 id="syllabus-title" className="text-2xl font-semibold text-[#252E30]">
                Syllabus &amp; modules
              </h2>
              <ol className="mt-4 space-y-2.5">
                {syllabus.map((item, idx) => (
                  <li
                    key={`${idx}-${item}`}
                    className="flex items-start gap-3 rounded-2xl border border-[#252E30]/12 bg-[#FAF7F3] px-4 py-3 text-sm text-[#252E30] sm:text-base"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#236B79] text-xs font-semibold tabular-nums text-[#FAF7F3]">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {highlights.length > 0 && (
            <section aria-labelledby="includes-title">
              <h2 id="includes-title" className="text-2xl font-semibold text-[#252E30]">
                What it includes
              </h2>
              <ul className="mt-4 space-y-3">
                {highlights.map((point) => (
                  <li key={point} className="flex gap-3 text-[#252E30]/90">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F4E9DF] text-[#236B79]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {outcomes.length > 0 && (
            <section aria-labelledby="outcomes-title">
              <h2 id="outcomes-title" className="text-2xl font-semibold text-[#252E30]">
                Learning outcomes
              </h2>
              <ul className="mt-4 space-y-3">
                {outcomes.map((point) => (
                  <li key={point} className="flex gap-3 text-[#252E30]/90">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {course.notes && (
            <aside
              aria-label="Note"
              className="rounded-3xl border border-[#D1B8AB] bg-[#F4E9DF] p-5 text-sm leading-relaxed text-[#252E30]"
            >
              {course.notes}
            </aside>
          )}
        </ScrollReveal>

        <aside aria-labelledby="enquire-title" className="lg:sticky lg:top-24 lg:self-start">
          <ScrollReveal delay={0.12}>
            <div className="editorial-cream-panel rounded-3xl p-6 sm:p-7">
              <h2 id="enquire-title" className="text-xl font-semibold text-[#252E30]">
                Enquire about this course
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#526063]">
                Ask about batches, start dates and eligibility. Fees are as listed by the centre, so confirm before you
                enrol.
              </p>
              <div className="mt-6 flex flex-col gap-3">
                <Button
                  onClick={() => openEnquiry({ course: course.name, source: 'course-details' })}
                  variant="primary"
                  size="lg"
                >
                  <MessageCircle className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                  <span>Enquire Now</span>
                </Button>
                {enquiry.href && (
                  <Button {...enquiry} variant="secondary" size="lg">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    <span>Enquire on WhatsApp</span>
                  </Button>
                )}
                {tel && (
                  <Button href={tel} variant="secondary" size="lg">
                    <Phone className="h-5 w-5 transition-transform duration-200 group-hover:rotate-12" aria-hidden="true" />
                    Call {siteConfig.contact.phoneDisplay}
                  </Button>
                )}
                <Button to="/contact" variant="secondary">
                  All contact details
                </Button>
              </div>
            </div>
          </ScrollReveal>
        </aside>
      </Container>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="pt-8 pb-16 sm:pt-12 sm:pb-20">
          <Container>
            <ScrollReveal>
              <h2 id="related-title" className="text-2xl font-semibold text-[#252E30]">
                Related courses
              </h2>
            </ScrollReveal>
            <StaggerReveal staggerDelay={0.1} className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <StaggerItem key={item.slug}>
                  <CourseCard course={item} variant="compact" />
                </StaggerItem>
              ))}
            </StaggerReveal>
          </Container>
        </section>
      )}
      </OverlapSection>
    </>
  );
}
