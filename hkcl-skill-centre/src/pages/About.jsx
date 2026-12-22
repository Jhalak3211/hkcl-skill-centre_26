import { useEffect, useState } from 'react';
import { ArrowRight, Award, GraduationCap, Monitor } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import Button from '../components/Button.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import ImagePlaceholder from '../components/ImagePlaceholder.jsx';
import { SyllabusStudyIllustration } from '../components/EditorialIllustrations.jsx';
import {
  ScrollReveal,
  StaggerReveal,
  StaggerItem,
  StickyVisualSection,
  OverlapSection,
} from '../components/MotionReveal.jsx';
import { galleryImages } from '../data/gallery.js';
import { siteConfig } from '../data/siteConfig.js';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import { apiRequest } from '../services/api.js';

const offerings = [
  {
    num: '01',
    title: 'HS-CIT programmes',
    text: 'Complete computer and digital skills courses in three lengths: 3 months, 6 months, and 1 year.',
  },
  {
    num: '02',
    title: 'Career-oriented courses',
    text: 'Focused HCOC modules built to bridge college learning and workplace employability.',
  },
  {
    num: '03',
    title: 'Typing & short courses',
    text: 'Dedicated bilingual typing practice and standalone skill courses.',
  },
];

const approach = [
  'Practical digital knowledge learners can apply at work and in daily life',
  'Job-oriented content, including MS Office 365 with AI tools in HS-CIT',
  'Online and offline batch options for HS-CIT',
  'Smart classrooms using audio and video instruction',
  'Bilingual teaching and typing practice in English and Hindi',
];

export default function About() {
  const photos = galleryImages.slice(0, 2);
  const { openEnquiry } = useEnquiryModal();
  const [cmsAbout, setCmsAbout] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/pages/about')
      .then((res) => {
        if (!cancelled && res?.success && res.content) {
          setCmsAbout(res.content);
        }
      })
      .catch(() => {
        // Keep static copy as fallback
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const heroTitle = cmsAbout?.heroTitle || 'Practical digital skills for work and study';
  const heroIntro =
    cmsAbout?.heroIntro ||
    'Computer education and career-oriented skill training for students, job seekers, and working professionals in Sirsa.';
  const whoTitle = cmsAbout?.whoTitle || 'What the centre does';
  const whoIntro =
    cmsAbout?.whoIntro ||
    'We focus on practical computer fluency so learners build lasting confidence in an increasingly digital workplace.';
  const storyP1 =
    cmsAbout?.storyParagraph1 ||
    'Our training covers computer fundamentals, IT skills, digital literacy, and career-oriented programmes designed to strengthen technical capability and support employability.';
  const storyP2 =
    cmsAbout?.storyParagraph2 ||
    'Programmes follow structured curricula, with HS-CIT courses and 120-hour HCOC courses carrying HKCL and HSBTE certificates as listed in each course description.';

  return (
    <>
      <Seo
        title="About"
        path="/about"
        description={`About ${siteConfig.name} in ${siteConfig.locationName}: practical computer education, HS-CIT and HCOC courses, and typing training.`}
      />

      {/* Asymmetrical Hero */}
      <section className="on-dark hero-teal-peach">
        <Container className="pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-18 lg:pb-28">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div>
              <SectionHeading
                as="h1"
                size="lg"
                onDark
                title={heroTitle}
                intro={heroIntro}
              />
            </div>

            <div className="hidden rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xs lg:flex lg:items-center lg:gap-5">
              <SyllabusStudyIllustration className="h-32 w-auto shrink-0" />
              <div className="text-sm leading-relaxed text-[#F4E9DF]/95">
                <p className="font-semibold text-[#FAF7F3]">Barnala Road, Sirsa</p>
                <p className="mt-1">
                  Structured smart-classroom instruction paired with hands-on practical lab sessions.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <OverlapSection surface="light">
        {/* Story & Core Focus */}
        <section aria-labelledby="who-title" className="pt-14 sm:pt-18">
          <Container>
            <ScrollReveal className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <div>
                <SectionHeading id="who-title" title={whoTitle} />

                <p className="mt-4 max-w-md text-base leading-relaxed text-[#526063]">
                  {whoIntro}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-2xl border border-[#252E30]/14 bg-[#FAF7F3] p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4E9DF] text-[#236B79]">
                      <Monitor className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#252E30]">Computer Education</h3>
                      <p className="mt-1 text-xs leading-5 text-[#526063]">
                        Foundational IT and digital literacy.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl border border-[#252E30]/14 bg-[#FAF7F3] p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4E9DF] text-[#236B79]">
                      <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#252E30]">Skill Development</h3>
                      <p className="mt-1 text-xs leading-5 text-[#526063]">
                        Practical, career-oriented learning.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="min-w-0 space-y-4">
                <p className="text-base leading-relaxed text-[#252E30]/90">
                  {storyP1}
                </p>

                <p className="text-base leading-relaxed text-[#252E30]/90">
                  {storyP2}
                </p>

                <div className="editorial-cream-panel rounded-3xl p-5 sm:p-6">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F3] text-[#236B79] ring-1 ring-[#252E30]/12">
                      <Award className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#252E30]">
                        Courses &amp; certification
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#526063]">
                        Explore our programmes to compare syllabus topics, durations, fees, and applicable certification details.
                      </p>
                      <Button to="/courses" variant="primary" size="sm" className="mt-4">
                        <span>Explore courses</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </Container>
        </section>

        {/* What you can study (Warm Cream Panel) */}
        <section aria-labelledby="offer-title" className="pt-14 sm:pt-18">
          <Container>
            <div className="editorial-cream-panel rounded-[2.25rem] p-6 sm:p-10 lg:p-12">
              <ScrollReveal>
                <SectionHeading id="offer-title" title="What you can study" />
              </ScrollReveal>
              <StaggerReveal staggerDelay={0.12} className="mt-8 grid gap-6 md:grid-cols-3" as="dl">
                {offerings.map((offering) => (
                  <StaggerItem
                    key={offering.title}
                    className="group rounded-3xl border border-[#252E30]/14 bg-[#FAF7F3] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#252E30]/35 hover:shadow-md"
                  >
                    <span className="inline-flex h-7 w-10 items-center justify-center rounded-full bg-[#31869B] text-xs font-bold text-white">
                      {offering.num}
                    </span>
                    <dt className="mt-4 font-display text-lg font-semibold text-[#252E30]">
                      {offering.title}
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-[#526063]">{offering.text}</dd>
                  </StaggerItem>
                ))}
              </StaggerReveal>
              <ScrollReveal delay={0.15}>
                <Button to="/courses" variant="primary" className="mt-8">
                  <span>View all courses</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </ScrollReveal>
            </div>
          </Container>
        </section>

        {/* Learning environment and facilities (Sticky Visual Photos + Scrolling Text) */}
        <section aria-labelledby="approach-title" className="pt-14 sm:pt-18">
          <Container>
            <StickyVisualSection
              visualPosition="right"
              gridClassName="lg:grid-cols-[1fr_1.1fr]"
              visual={
                <StaggerReveal staggerDelay={0.14} className="grid gap-5 sm:grid-cols-2">
                  {photos.length > 0
                    ? photos.map((image) => (
                        <StaggerItem
                          key={image.src}
                          className="group overflow-hidden rounded-3xl border border-[#252E30]/15 bg-[#FAF7F3] transition-all duration-300 hover:-translate-y-1 hover:border-[#252E30]/35 hover:shadow-md"
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4E9DF]">
                            <img
                              src={image.src}
                              alt={image.alt}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                          <div className="p-4 text-left">
                            <h3 className="text-sm font-semibold text-[#252E30]">{image.title}</h3>
                            {image.caption && (
                              <p className="mt-1 text-xs text-[#526063]">{image.caption}</p>
                            )}
                          </div>
                        </StaggerItem>
                      ))
                    : ['Classroom photograph', 'Reception photograph'].map((label) => (
                        <ImagePlaceholder key={label} label={label} className="aspect-[4/3]" />
                      ))}
                </StaggerReveal>
              }
            >
              <ScrollReveal>
                <SectionHeading
                  id="approach-title"
                  title="Smart classes and practical lab support"
                  intro="A focused, supportive space designed for hands-on computer training."
                />
              </ScrollReveal>
              <StaggerReveal staggerDelay={0.11} className="mt-6 space-y-3.5 text-[#252E30]" as="ul">
                {approach.map((point) => (
                  <StaggerItem key={point} as="li" className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#31869B]" />
                    <span className="text-base leading-relaxed text-[#526063]">{point}</span>
                  </StaggerItem>
                ))}
              </StaggerReveal>
            </StickyVisualSection>
          </Container>
        </section>

        {/* Closing Enquiry CTA */}
        <section aria-labelledby="visit-title" className="pt-14 pb-10 sm:pt-18 sm:pb-14">
          <Container>
            <ScrollReveal className="band-teal-peach rounded-[2.25rem] p-4 sm:p-6 lg:p-8">
              <div className="flex flex-col justify-between gap-6 rounded-[1.75rem] border border-[#252E30]/15 bg-[#FAF7F3] p-6 sm:flex-row sm:items-center sm:p-8">
                <div>
                  <h2 id="visit-title" className="text-xl font-semibold text-[#252E30] sm:text-2xl">
                    Visit or call the centre
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#526063]">
                    Ask about upcoming batches, fees, and eligibility for the course you have in mind.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  <Button
                    onClick={() => openEnquiry({ source: 'about-page' })}
                    variant="primary"
                    size="lg"
                  >
                    <span>Enquire Now</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button to="/contact" variant="secondary" size="lg">
                    Contact us
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          </Container>
        </section>
      </OverlapSection>
    </>
  );
}
