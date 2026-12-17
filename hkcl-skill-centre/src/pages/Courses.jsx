import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Monitor,
  BriefcaseBusiness,
  Keyboard,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  Layers3,
} from 'lucide-react';

import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import Button from '../components/Button.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import CourseCard from '../components/CourseCard.jsx';
import {
  ScrollReveal,
  StaggerReveal,
  StaggerItem,
  OverlapSection,
} from '../components/MotionReveal.jsx';
import { categories, courses, displayGroups } from '../data/courses.js';
import { CourseTrackIllustration } from '../components/EditorialIllustrations.jsx';

const getGroupIcon = (group) => {
  if (group.id === 'hs-cit') return Monitor;
  if (group.id === 'other') return Keyboard;

  if (
    group.id === 'business-management' ||
    group.id === 'accounting-office'
  ) {
    return BriefcaseBusiness;
  }

  return BookOpen;
};

const cardVariantFor = (categoryId) =>
  categoryId === 'hcoc' ? 'compact' : 'default';

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');

  const requestedCategory = searchParams.get('category');
  const requestedGroup = searchParams.get('group');

  const activeCategory = categories.some(
    (category) => category.id === requestedCategory,
  )
    ? requestedCategory
    : 'all';

  const activeGroup = displayGroups.some(
    (group) => group.id === requestedGroup,
  )
    ? requestedGroup
    : null;

  const hasSearch = query.trim().length > 0;

  const isBrowsingAll =
    activeCategory === 'all' && !activeGroup && !hasSearch;

  const updateFilters = (updates = {}) => {
    const next = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });

    setSearchParams(next, { replace: true });
  };

  const setCategory = (id) => {
    updateFilters({
      category: id === 'all' ? null : id,
      group: null,
    });
  };

  const setGroup = (groupId) => {
    updateFilters({
      category: null,
      group: groupId,
    });
    document.getElementById('course-catalogue')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearFilters = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  const countForGroup = (group) =>
    courses.filter(
      (course) =>
        course.published !== false &&
        group.courseSlugs.includes(course.slug),
    ).length;

  const selectedCategory = categories.find(
    (category) => category.id === activeCategory,
  );

  const selectedGroup = displayGroups.find(
    (group) => group.id === activeGroup,
  );

  const filteredCourses = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return courses.filter((course) => {
      if (course.published === false) return false;

      if (
        activeCategory !== 'all' &&
        course.category !== activeCategory
      ) {
        return false;
      }

      if (
        selectedGroup &&
        !selectedGroup.courseSlugs.includes(course.slug)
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
        .some((value) => value.toLowerCase().includes(needle));
    });
  }, [activeCategory, selectedGroup, query]);

  const groupedResults = useMemo(() => {
    const results = displayGroups
      .map((group) => {
        const items = filteredCourses.filter((course) =>
          group.courseSlugs.includes(course.slug),
        );

        return {
          id: group.id,
          label: group.label,
          items,
          categoryId: items[0]?.category || 'hcoc',
        };
      })
      .filter((group) => group.items.length > 0);

    const assignedSlugs = new Set(
      displayGroups.flatMap((group) => group.courseSlugs),
    );

    const ungrouped = filteredCourses.filter(
      (course) => !assignedSlugs.has(course.slug),
    );

    if (ungrouped.length > 0) {
      results.push({
        id: 'ungrouped-courses',
        label: 'Other Courses',
        items: ungrouped,
        categoryId: ungrouped[0]?.category || 'short',
      });
    }

    return results;
  }, [filteredCourses]);

  const visibleGroups = selectedGroup
    ? groupedResults.filter((group) => group.id === selectedGroup.id)
    : activeCategory === 'hcoc'
      ? groupedResults.filter((group) =>
          group.items.some((course) => course.category === 'hcoc'),
        )
      : activeCategory === 'all'
        ? groupedResults
        : groupedResults.filter((group) =>
            group.items.some(
              (course) => course.category === activeCategory,
            ),
          );

  // Flagship HS-CIT & standalone short courses for varied editorial layout on the default view
  const hscitCourses = useMemo(
    () => courses.filter((c) => c.published !== false && c.category === 'hs-cit'),
    [],
  );

  const shortCourses = useMemo(
    () => courses.filter((c) => c.published !== false && c.category === 'short'),
    [],
  );

  const careerGroups = useMemo(
    () => displayGroups.filter((g) => g.id !== 'hs-cit' && g.id !== 'other'),
    [],
  );

  return (
    <>
      <Seo
        title="Courses"
        path="/courses"
        description="Explore HS-CIT programmes, HCOC career courses, computer education and typing courses at HKCL Skill Centre, Sirsa."
      />

      {/* ── COURSE DISCOVERY HERO ──────────────────────────────────────── */}
      <section className="on-dark hero-teal-peach">
        <Container className="pt-12 pb-20 sm:pt-14 sm:pb-24">
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
            <div>
              <SectionHeading
                as="h1"
                size="lg"
                onDark
                eyebrow="Course Directory"
                title="Explore Our Courses"
                intro="Structured computer education, AI-enabled office training, and career-oriented programmes with transparent durations and fees."
              />

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="#course-catalogue"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#252E30] px-6 py-2.5 text-sm font-semibold text-[#FAF7F3] transition-all duration-200 hover:bg-[#1D4E59] hover:shadow-md active:scale-[0.98]"
                >
                  <span>Browse catalogue</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
                <Button to="/contact" variant="onDark" size="md">
                  Admission Enquiry
                </Button>
              </div>
            </div>

            <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xs lg:flex lg:items-center lg:gap-5">
              <CourseTrackIllustration variant="hcoc" className="h-28 w-auto shrink-0" />
              <div className="text-sm leading-relaxed text-[#F4E9DF]/95">
                <p className="font-semibold text-[#FAF7F3]">Clear durations &amp; fees</p>
                <p className="mt-1">
                  Compare HS-CIT tracks, 10 HCOC career sectors, and typing courses. Confirm batch timings with the centre before enrolment.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ── OVERLAPPING COURSE CATALOGUE ───────────────────────────────── */}
      <OverlapSection surface="light" id="course-catalogue">
        <Container className="py-10 sm:py-14">
          {/* Search & Category Navigation Bar */}
          <ScrollReveal>
            <div className="flex flex-col gap-5 rounded-3xl border border-[#252E30]/14 bg-[#F4E9DF]/55 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Filter by course category"
              >
                <button
                  type="button"
                  onClick={() => setCategory('all')}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    activeCategory === 'all' && !activeGroup
                      ? 'bg-[#252E30] text-[#FAF7F3] shadow-xs'
                      : 'border border-[#252E30]/18 bg-[#FAF7F3] text-[#252E30] hover:bg-white'
                  }`}
                >
                  All Programmes
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                      activeCategory === cat.id
                        ? 'bg-[#252E30] text-[#FAF7F3] shadow-xs'
                        : 'border border-[#252E30]/18 bg-[#FAF7F3] text-[#252E30] hover:bg-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:max-w-xs">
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
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search courses..."
                  className="min-h-11 w-full rounded-full border border-[#252E30]/20 bg-white pl-11 pr-4 text-sm text-[#252E30] placeholder:text-[#526063]/65 focus:border-[#31869B] focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
                />
              </div>
            </div>
          </ScrollReveal>

          {/* ── DEFAULT DISCOVERY VIEW (Varied Editorial Layout) ────────── */}
          {isBrowsingAll && (
            <div className="mt-10 space-y-14">
              {/* 1. Flagship HS-CIT Programmes (Warm Cream Panel) */}
              <section aria-labelledby="hscit-showcase-title">
                <div className="editorial-cream-panel rounded-[2.25rem] p-6 sm:p-8 lg:p-10">
                  <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#236B79]">
                        Flagship Tracks
                      </p>
                      <h2
                        id="hscit-showcase-title"
                        className="mt-1.5 font-display text-2xl font-semibold text-[#252E30] sm:text-3xl"
                      >
                        HS-CIT Programmes
                      </h2>
                      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#526063] sm:text-base">
                        Complete computer and digital skills courses with MS Office 365, AI tools, and bilingual typing in 3-month, 6-month, and 1-year tracks.
                      </p>
                    </div>
                    <Button
                      onClick={() => setCategory('hs-cit')}
                      variant="secondary"
                      size="sm"
                      className="self-start sm:self-auto"
                    >
                      Compare HS-CIT
                    </Button>
                  </ScrollReveal>

                  <StaggerReveal staggerDelay={0.12} className="mt-7 grid gap-6 md:grid-cols-3 md:pb-5">
                    {hscitCourses.map((course, idx) => (
                      <StaggerItem
                        key={course.slug}
                        className={idx === 1 ? 'md:translate-y-4' : ''}
                      >
                        <CourseCard course={course} variant="feature" showCategory={false} />
                      </StaggerItem>
                    ))}
                  </StaggerReveal>
                </div>
              </section>

              {/* 2. HCOC Career Sectors (Staggered Editorial Arrangement) */}
              <section aria-labelledby="hcoc-directory-title">
                <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#31869B]">
                      Career-Oriented Series
                    </p>
                    <h2
                      id="hcoc-directory-title"
                      className="mt-1.5 font-display text-2xl font-semibold text-[#252E30] sm:text-3xl"
                    >
                      Browse HCOC Subject Areas
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#526063] sm:text-base">
                      Choose a specialised subject area to explore 60-hour and 120-hour career courses.
                    </p>
                  </div>
                </ScrollReveal>

                <StaggerReveal
                  staggerDelay={0.11}
                  className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:pb-8"
                >
                  {careerGroups.map((group, idx) => {
                    const Icon = getGroupIcon(group);
                    const total = countForGroup(group);
                    const isCream = idx % 3 === 0;
                    const offsetClass =
                      idx % 3 === 1
                        ? 'lg:translate-y-4'
                        : idx % 3 === 2
                          ? 'lg:translate-y-2'
                          : '';

                    return (
                      <StaggerItem key={`${group.id}-${idx}`} className={offsetClass}>
                        <button
                          type="button"
                          onClick={() => setGroup(group.id)}
                          className={`group flex h-full w-full flex-col rounded-3xl border p-6 text-left transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] ${
                            isCream
                              ? 'min-h-[235px] border-[#252E30]/20 bg-[#F4E9DF]/75 hover:border-[#252E30]/45 hover:bg-[#F4E9DF]'
                              : 'min-h-[215px] border-[#252E30]/15 bg-[#FAF7F3] hover:border-[#252E30]/40 hover:bg-white'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#252E30]/12 bg-white text-[#236B79] transition-colors group-hover:bg-[#31869B] group-hover:text-white">
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <span className="shrink-0 rounded-full border border-[#252E30]/12 bg-white px-3 py-1 text-xs font-semibold text-[#236B79]">
                              {total} {total === 1 ? 'course' : 'courses'}
                            </span>
                          </div>

                          <h3 className="mt-5 text-lg font-semibold text-[#252E30] group-hover:text-[#236B79]">
                            {group.label}
                          </h3>

                          <p className="mt-2 text-sm leading-relaxed text-[#526063]">
                            {group.description}
                          </p>

                          <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-[#236B79] group-hover:text-[#252E30]">
                            <span>Explore courses</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </span>
                        </button>
                      </StaggerItem>
                    );
                  })}
                </StaggerReveal>
              </section>

              {/* 3. Typing & Standalone Courses (Muted Peach Overlapping Band) */}
              {shortCourses.length > 0 && (
                <section aria-labelledby="short-courses-title" className="relative z-10 pt-2">
                  <div className="rounded-[2.25rem] border border-[#252E30]/16 bg-[#D1B8AB]/35 p-6 shadow-[0_-12px_32px_-16px_rgba(37,46,48,0.12)] sm:p-8 lg:p-10">
                    <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#236B79]">
                          Skill &amp; Standalone Tracks
                        </p>
                        <h2
                          id="short-courses-title"
                          className="mt-1.5 font-display text-2xl font-semibold text-[#252E30]"
                        >
                          Typing &amp; Additional Courses
                        </h2>
                      </div>
                      <Button to="/typing-test" variant="primary" size="sm">
                        <span>Try Live Typing Test</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </ScrollReveal>

                    <StaggerReveal staggerDelay={0.12} className="mt-7 grid gap-6 md:grid-cols-2">
                      {shortCourses.map((course) => (
                        <StaggerItem key={course.slug}>
                          <CourseCard course={course} variant="default" showCategory={false} />
                        </StaggerItem>
                      ))}
                    </StaggerReveal>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ── FILTERED / SEARCH RESULTS ───────────────────────────────── */}
          {!isBrowsingAll && (
            <>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#252E30]/12 pb-4">
                <div>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-[#526063] transition-colors hover:text-[#236B79]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>All programmes</span>
                  </button>

                  <h2 className="text-xl font-semibold text-[#252E30]">
                    {selectedGroup?.label ||
                      selectedCategory?.label ||
                      'Search results'}
                  </h2>

                  <p className="mt-1 text-sm text-[#526063]">
                    {filteredCourses.length}{' '}
                    {filteredCourses.length === 1 ? 'course' : 'courses'} found
                    {hasSearch ? ` for "${query.trim()}"` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-full border border-[#252E30]/20 bg-[#FAF7F3] px-4 py-2 text-sm font-medium text-[#252E30] transition-colors hover:bg-[#F4E9DF]"
                >
                  Clear filters
                </button>
              </div>

              {filteredCourses.length === 0 ? (
                <ScrollReveal className="mt-8 rounded-3xl border border-dashed border-[#252E30]/25 bg-[#F4E9DF]/40 p-8 text-center">
                  <Search className="mx-auto h-8 w-8 text-[#526063]" />

                  <h3 className="mt-3 text-lg font-semibold text-[#252E30]">
                    No courses found
                  </h3>

                  <p className="mt-2 text-sm text-[#526063]">
                    Try another search term or browse all programmes.
                  </p>

                  <Button
                    variant="primary"
                    className="mt-5"
                    onClick={clearFilters}
                  >
                    Browse all programmes
                  </Button>
                </ScrollReveal>
              ) : (
                <div className="mt-8 space-y-10">
                  {visibleGroups.map((group, idx) => (
                    <section
                      key={`${group.id}-${idx}`}
                      aria-labelledby={`group-${group.id}-${idx}`}
                    >
                      {(activeCategory === 'all' ||
                        activeCategory === 'hcoc') &&
                        !selectedGroup && (
                          <div className="mb-5 flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4E9DF] text-[#236B79]">
                              <Layers3 className="h-4 w-4" aria-hidden="true" />
                            </div>

                            <div>
                              <h3
                                id={`group-${group.id}-${idx}`}
                                className="text-lg font-semibold text-[#252E30]"
                              >
                                {group.label}
                              </h3>

                              <p className="mt-0.5 text-sm text-[#526063]">
                                {group.items.length}{' '}
                                {group.items.length === 1
                                  ? 'course'
                                  : 'courses'}
                              </p>
                            </div>
                          </div>
                        )}

                      <StaggerReveal
                        staggerDelay={0.09}
                        className={`grid gap-5 sm:grid-cols-2 ${
                          cardVariantFor(group.categoryId) === 'compact'
                            ? 'lg:grid-cols-3 xl:grid-cols-4'
                            : 'lg:grid-cols-3'
                        }`}
                      >
                        {group.items.map((course) => (
                          <StaggerItem key={course.slug}>
                            <CourseCard
                              course={course}
                              variant={cardVariantFor(course.category)}
                              showCategory={false}
                            />
                          </StaggerItem>
                        ))}
                      </StaggerReveal>
                    </section>
                  ))}
                </div>
              )}
            </>
          )}

          {/* E. Final CTA: Distinct foreground panel over teal background */}
          <ScrollReveal className="band-teal-peach mt-14 rounded-[2.25rem] p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col gap-4 rounded-[1.75rem] border border-[#252E30]/15 bg-[#FAF7F3] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#31869B]">
                  Guidance &amp; Enrolment
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#252E30]">
                  Need help choosing a course?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#526063]">
                  Contact the centre to discuss course details, fees and upcoming batches.
                </p>
              </div>

              <Button to="/contact" variant="primary" size="lg" className="shrink-0">
                <span>Contact the centre</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </ScrollReveal>
        </Container>
      </OverlapSection>
    </>
  );
}
