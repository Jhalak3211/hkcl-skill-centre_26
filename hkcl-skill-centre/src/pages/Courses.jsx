import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Keyboard,
  Monitor,
  Palette,
  Search,
} from 'lucide-react';

import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import Button from '../components/Button.jsx';
import CourseCard from '../components/CourseCard.jsx';
import {
  CourseTrackIllustration,
  SyllabusStudyIllustration,
} from '../components/EditorialIllustrations.jsx';
import {
  OverlapSection,
  ScrollReveal,
  StaggerItem,
  StaggerReveal,
  StickyVisualSection,
} from '../components/MotionReveal.jsx';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import { categories, courses, displayGroups, getCourseBySlug } from '../data/courses.js';
import { getDurationText, getFeeText } from '../utils/format.js';

const OFFICE_PROFESSIONAL_SLUGS = new Set([
  'financial-accounting',
  'advanced-accounting',
  'advanced-excel',
  'data-entry-and-data-management',
  'office-assistance',
  'data-analytics-and-visualization',
  'bfsi',
  'retail-management',
  'dbms',
]);

const CREATIVE_DESIGN_SLUGS = new Set([
  'dtp-adobe',
  'dtp-corel-draw',
  'graphic-designing',
  'photo-editing',
  'video-editing',
  'autocad',
]);

const TYPING_EXAM_SLUGS = new Set(['typing-skills', 'htse']);

function getLearningCategoryId(course) {
  if (course.category === 'hs-cit') return 'computer-fundamentals';
  if (TYPING_EXAM_SLUGS.has(course.slug)) return 'typing-exam';
  if (CREATIVE_DESIGN_SLUGS.has(course.slug)) return 'creative-design';
  if (OFFICE_PROFESSIONAL_SLUGS.has(course.slug)) return 'office-professional';
  return 'programming-technical';
}

const learningCategories = [
  {
    id: 'computer-fundamentals',
    label: 'Computer Fundamentals',
    description: 'Core computer literacy, office tools, and digital skills programmes.',
    icon: Monitor,
    surfaceClass: 'bg-[#F4E9DF]/80',
  },
  {
    id: 'office-professional',
    label: 'Office & Professional Skills',
    description: 'Accounting, spreadsheets, data management, and business courses.',
    icon: BriefcaseBusiness,
    surfaceClass: 'bg-[#FAF7F3]',
  },
  {
    id: 'programming-technical',
    label: 'Programming & Technical Skills',
    description: 'Coding, web development, hardware, networking, and emerging tech.',
    icon: Code2,
    surfaceClass: 'bg-[#F4E9DF]/80',
  },
  {
    id: 'creative-design',
    label: 'Creative & Design Skills',
    description: 'Graphic design, desktop publishing, media editing, and CAD.',
    icon: Palette,
    surfaceClass: 'bg-[#FAF7F3]',
  },
  {
    id: 'typing-exam',
    label: 'Typing & Exam Preparation',
    description: 'English and Hindi typing training alongside preparation courses.',
    icon: Keyboard,
    surfaceClass: 'bg-[#D1B8AB]/35',
  },
];

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [activeLearningCategory, setActiveLearningCategory] = useState('all');
  const { openEnquiry } = useEnquiryModal();

  const requestedCategory = searchParams.get('category');
  const requestedGroup = searchParams.get('group');

  const activeLegacyCategory = categories.some((c) => c.id === requestedCategory)
    ? requestedCategory
    : null;

  const activeGroup = displayGroups.find((g) => g.id === requestedGroup) || null;

  const hscitCourse = useMemo(() => getCourseBySlug('hs-cit'), []);
  const typingSkillsCourse = useMemo(() => getCourseBySlug('typing-skills'), []);
  const htseCourse = useMemo(() => getCourseBySlug('htse'), []);

  const hcocGroups = useMemo(
    () => displayGroups.filter((g) => g.id !== 'hs-cit' && g.id !== 'other'),
    []
  );

  const updateUrlFilters = (updates = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next, { replace: true });
  };

  const selectLearningCategory = (categoryId) => {
    setActiveLearningCategory(categoryId);
    updateUrlFilters({ category: null, group: null });
  };

  const handleCategoryCardClick = (categoryId) => {
    selectLearningCategory(categoryId);
    document.getElementById('course-catalogue')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleGroupClick = (groupId) => {
    setActiveLearningCategory('all');
    updateUrlFilters({ category: null, group: groupId });
    document.getElementById('course-catalogue')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const clearAllFilters = () => {
    setQuery('');
    setActiveLearningCategory('all');
    setSearchParams({}, { replace: true });
  };

  const countForGroup = (group) =>
    courses.filter(
      (c) => c.published !== false && group.courseSlugs.includes(c.slug)
    ).length;

  const filteredCourses = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return courses.filter((course) => {
      if (course.published === false) return false;

      if (activeLegacyCategory && course.category !== activeLegacyCategory) {
        return false;
      }

      if (activeGroup && !activeGroup.courseSlugs.includes(course.slug)) {
        return false;
      }

      if (
        !activeLegacyCategory &&
        !activeGroup &&
        activeLearningCategory !== 'all' &&
        getLearningCategoryId(course) !== activeLearningCategory
      ) {
        return false;
      }

      if (!needle) return true;

      return [
        course.name,
        course.subtitle,
        course.summary,
        course.description,
        course.category,
      ]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(needle));
    });
  }, [activeLegacyCategory, activeGroup, activeLearningCategory, query]);

  // Group filtered courses by the 5 learning categories so courses never appear as one flat undifferentiated grid
  const categorizedSections = useMemo(() => {
    return learningCategories
      .map((cat) => ({
        ...cat,
        items: filteredCourses.filter((c) => getLearningCategoryId(c) === cat.id),
      }))
      .filter((section) => section.items.length > 0);
  }, [filteredCourses]);

  const hasActiveFilter =
    Boolean(activeLegacyCategory) ||
    Boolean(activeGroup) ||
    activeLearningCategory !== 'all' ||
    query.trim().length > 0;

  return (
    <>
      <Seo
        title="Courses"
        path="/courses"
        description="Explore structured computer fundamentals, office, programming, creative design, and typing preparation courses."
      />

      {/* ── HERO SECTION ─────────────────────────────────────────────────── */}
      <section className="on-dark hero-teal-peach">
        <Container className="pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <div>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-[#FAF7F3] sm:text-5xl lg:leading-[1.1]">
                Find the right course for your next step.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F4E9DF]/95 sm:text-lg">
                Explore practical computer, technical and professional training programmes.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#course-catalogue"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#252E30] px-6 py-3 text-sm font-semibold text-[#FAF7F3] transition-colors hover:bg-[#1D4E59] sm:text-base"
                >
                  <span>Explore Courses</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Button
                  onClick={() => openEnquiry({ source: 'courses-hero' })}
                  variant="onDark"
                  size="lg"
                >
                  Enquire Now
                </Button>
              </div>
            </div>

            <div className="flex justify-center rounded-[2rem] border border-white/20 bg-[#FAF7F3]/12 p-8 backdrop-blur-xs">
              <CourseTrackIllustration variant="hcoc" className="h-44 w-auto" />
            </div>
          </div>
        </Container>
      </section>

      <OverlapSection surface="light">
        {/* ── FEATURED COURSE – HS-CIT (Sticky Visual + Editorial Info) ─── */}
        {hscitCourse && (
          <section aria-labelledby="featured-hscit-title" className="pt-12 sm:pt-16">
            <Container>
              <div className="editorial-cream-panel rounded-[2.25rem] p-6 sm:p-10 lg:p-12">
                <StickyVisualSection
                  visualPosition="left"
                  gridClassName="lg:grid-cols-[0.9fr_1.1fr]"
                  visual={
                    <ScrollReveal className="flex justify-center rounded-3xl border border-[#252E30]/12 bg-[#FAF7F3] p-6">
                      <SyllabusStudyIllustration className="h-auto w-full max-w-[340px]" />
                    </ScrollReveal>
                  }
                >
                  <ScrollReveal>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#236B79]">
                      Featured Programme
                    </p>
                    <h2
                      id="featured-hscit-title"
                      className="mt-2 font-display text-3xl font-semibold text-[#252E30] sm:text-4xl"
                    >
                      {hscitCourse.name}
                    </h2>
                    <p className="mt-3 text-base leading-relaxed text-[#526063]">
                      {hscitCourse.description}
                    </p>

                    <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#252E30]/12 pt-5 sm:grid-cols-3">
                      <div>
                        <dt className="text-xs text-[#526063]">Duration</dt>
                        <dd className="mt-0.5 font-semibold text-[#252E30]">
                          {getDurationText(hscitCourse)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#526063]">Fee</dt>
                        <dd className="mt-0.5 font-semibold text-[#252E30]">
                          {getFeeText(hscitCourse)}
                        </dd>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <dt className="text-xs text-[#526063]">Languages</dt>
                        <dd className="mt-0.5 font-semibold text-[#252E30]">
                          {hscitCourse.language}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <Button to={`/courses/${hscitCourse.slug}`} variant="primary" size="md">
                        <span>View Course Details</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        onClick={() =>
                          openEnquiry({ course: hscitCourse.name, source: 'featured-hscit' })
                        }
                        variant="secondary"
                        size="md"
                      >
                        Enquire Now
                      </Button>
                    </div>
                  </ScrollReveal>
                </StickyVisualSection>
              </div>
            </Container>
          </section>
        )}

        {/* ── LEARNING PATH CATEGORIES ──────────────────────────────────── */}
        <section aria-labelledby="categories-title" className="pt-14 sm:pt-18">
          <Container>
            <ScrollReveal>
              <h2
                id="categories-title"
                className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl"
              >
                Learning paths
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#526063] sm:text-base">
                Choose a learning category to jump directly to its courses.
              </p>
            </ScrollReveal>

            <StaggerReveal staggerDelay={0.08} className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {learningCategories.map((cat) => {
                const Icon = cat.icon;
                const isSelected =
                  activeLearningCategory === cat.id && !activeGroup && !activeLegacyCategory;
                return (
                  <StaggerItem key={cat.id}>
                    <button
                      type="button"
                      onClick={() => handleCategoryCardClick(cat.id)}
                      className={`group flex h-full w-full flex-col rounded-3xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] ${
                        isSelected
                          ? 'border-[#236B79] ring-2 ring-[#236B79]/20'
                          : 'border-[#252E30]/16 hover:border-[#252E30]/40'
                      } ${cat.surfaceClass}`}
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#252E30]/12 bg-white text-[#236B79]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 font-display text-base font-semibold text-[#252E30]">
                        {cat.label}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#526063]">
                        {cat.description}
                      </p>
                    </button>
                  </StaggerItem>
                );
              })}
            </StaggerReveal>
          </Container>
        </section>

        {/* ── STRUCTURED COURSE CATALOGUE ───────────────────────────────── */}
        <section
          id="course-catalogue"
          aria-labelledby="catalogue-title"
          className="pt-16 sm:pt-20"
        >
          <Container>
            <ScrollReveal className="flex flex-col gap-5 border-b border-[#252E30]/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2
                  id="catalogue-title"
                  className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl"
                >
                  Explore all courses
                </h2>
                <p className="mt-1.5 text-sm text-[#526063]">
                  {filteredCourses.length}{' '}
                  {filteredCourses.length === 1 ? 'course' : 'courses'} available
                  {activeGroup ? ` in ${activeGroup.label}` : ''}
                  {query.trim() ? ` matching "${query.trim()}"` : ''}
                </p>
              </div>

              <div className="relative w-full lg:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526063]"
                  aria-hidden="true"
                />
                <label htmlFor="course-search" className="sr-only">
                  Search courses
                </label>
                <input
                  id="course-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by course name or keyword..."
                  className="min-h-11 w-full rounded-full border border-[#252E30]/20 bg-white pl-11 pr-4 text-sm text-[#252E30] placeholder:text-[#526063]/65 focus:border-[#31869B] focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
                />
              </div>
            </ScrollReveal>

            {/* Compact Category Filters */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => selectLearningCategory('all')}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  activeLearningCategory === 'all' && !activeGroup && !activeLegacyCategory
                    ? 'bg-[#252E30] text-[#FAF7F3]'
                    : 'border border-[#252E30]/18 bg-white text-[#252E30] hover:bg-[#F4E9DF]/60'
                }`}
              >
                All Courses
              </button>
              {learningCategories.map((cat) => {
                const isSelected =
                  activeLearningCategory === cat.id && !activeGroup && !activeLegacyCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => selectLearningCategory(cat.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      isSelected
                        ? 'bg-[#252E30] text-[#FAF7F3]'
                        : 'border border-[#252E30]/18 bg-white text-[#252E30] hover:bg-[#F4E9DF]/60'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="ml-auto text-xs font-semibold text-[#236B79] underline underline-offset-4 hover:text-[#252E30]"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Categorized Sections */}
            {categorizedSections.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-dashed border-[#252E30]/25 bg-[#F4E9DF]/40 p-10 text-center">
                <p className="font-display text-lg font-semibold text-[#252E30]">
                  No courses found
                </p>
                <p className="mt-1.5 text-sm text-[#526063]">
                  Try another keyword or clear your active filters.
                </p>
                <Button variant="primary" size="sm" onClick={clearAllFilters} className="mt-5">
                  Show All Courses
                </Button>
              </div>
            ) : (
              <div className="mt-10 space-y-14">
                {categorizedSections.map((section) => (
                  <section
                    key={`${section.id}-${activeLearningCategory}-${activeGroup?.id || ''}-${query}`}
                    aria-labelledby={`section-${section.id}`}
                  >
                    <ScrollReveal className="flex flex-col justify-between gap-2 border-b border-[#252E30]/10 pb-3 sm:flex-row sm:items-end">
                      <div>
                        <h3
                          id={`section-${section.id}`}
                          className="font-display text-xl font-semibold text-[#252E30] sm:text-2xl"
                        >
                          {section.label}
                        </h3>
                        <p className="mt-1 text-sm text-[#526063]">{section.description}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#236B79]">
                        {section.items.length} {section.items.length === 1 ? 'course' : 'courses'}
                      </span>
                    </ScrollReveal>

                    <StaggerReveal
                      staggerDelay={0.05}
                      className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                    >
                      {section.items.map((course) => (
                        <StaggerItem key={course.slug}>
                          <CourseCard course={course} />
                        </StaggerItem>
                      ))}
                    </StaggerReveal>
                  </section>
                ))}
              </div>
            )}
          </Container>
        </section>

        {/* ── HCOC SUBJECT GROUPS (Compact Editorial Index) ─────────────── */}
        <section aria-labelledby="hcoc-groups-title" className="pt-16 sm:pt-20">
          <Container>
            <ScrollReveal className="rounded-[2.25rem] border border-[#252E30]/15 bg-[#F4E9DF]/55 p-6 sm:p-10">
              <div className="border-b border-[#252E30]/12 pb-5">
                <h2
                  id="hcoc-groups-title"
                  className="font-display text-2xl font-semibold text-[#252E30]"
                >
                  HCOC Subject Areas
                </h2>
                <p className="mt-1 text-sm text-[#526063]">
                  Career-oriented certificate courses grouped by subject. Select any area to filter the catalogue.
                </p>
              </div>

              <div className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                {hcocGroups.map((group) => {
                  const total = countForGroup(group);
                  const isActive = activeGroup?.id === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => handleGroupClick(group.id)}
                      className={`group flex items-center justify-between gap-3 border-b border-[#252E30]/10 py-3.5 text-left transition-colors ${
                        isActive ? 'text-[#236B79]' : 'text-[#252E30] hover:text-[#236B79]'
                      }`}
                    >
                      <span className="text-sm font-semibold sm:text-base">{group.label}</span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#526063] group-hover:text-[#236B79]">
                        <span>{total}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </ScrollReveal>
          </Container>
        </section>

        {/* ── TYPING & EXAM PREPARATION (Muted Peach Section) ───────────── */}
        <section aria-labelledby="typing-section-title" className="pt-14 sm:pt-18">
          <Container>
            <ScrollReveal className="rounded-[2.25rem] border border-[#252E30]/15 bg-[#D1B8AB]/35 p-6 sm:p-10">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2
                    id="typing-section-title"
                    className="font-display text-2xl font-semibold text-[#252E30]"
                  >
                    Typing &amp; Exam Preparation
                  </h2>
                  <p className="mt-1.5 text-sm text-[#526063]">
                    English and Hindi typing preparation alongside our interactive online typing practice lab.
                  </p>
                </div>
                <Button to="/typing-test" variant="primary" size="md" className="shrink-0">
                  <span>Open Typing Practice</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="mt-7 grid gap-6 md:grid-cols-2">
                {[typingSkillsCourse, htseCourse].filter(Boolean).map((course) => (
                  <div
                    key={course.slug}
                    className="flex flex-col justify-between rounded-3xl border border-[#252E30]/15 bg-[#FAF7F3] p-6"
                  >
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#252E30]">
                        {course.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#526063]">
                        {course.summary}
                      </p>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 pt-4 text-sm">
                      <span className="font-semibold text-[#252E30]">
                        {getDurationText(course)} · {getFeeText(course)}
                      </span>
                      <Link
                        to={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#236B79] hover:text-[#252E30]"
                      >
                        <span>View Details</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </Container>
        </section>

        {/* ── FINAL ENQUIRY SECTION ─────────────────────────────────────── */}
        <section aria-labelledby="courses-enquiry-title" className="pt-14 pb-12 sm:pt-18 sm:pb-16">
          <Container>
            <ScrollReveal className="band-teal-peach rounded-[2.25rem] p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col justify-between gap-6 rounded-[1.75rem] border border-[#252E30]/15 bg-[#FAF7F3] p-6 sm:flex-row sm:items-center sm:p-8">
                <div>
                  <h2
                    id="courses-enquiry-title"
                    className="font-display text-2xl font-semibold text-[#252E30]"
                  >
                    Need help choosing a course?
                  </h2>
                  <p className="mt-1.5 text-sm text-[#526063] sm:text-base">
                    Talk to our team to find a suitable learning programme.
                  </p>
                </div>
                <Button
                  onClick={() => openEnquiry({ source: 'courses-final-cta' })}
                  variant="primary"
                  size="lg"
                  className="shrink-0"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </ScrollReveal>
          </Container>
        </section>
      </OverlapSection>
    </>
  );
}
