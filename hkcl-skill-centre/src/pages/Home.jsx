import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  IndianRupee,
  Landmark,
  Languages,
  MapPin,
  MonitorPlay,
  Phone,
} from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import Button from '../components/Button.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import FaqList from '../components/FaqList.jsx';
import GoogleReviews from '../components/GoogleReviews.jsx';
import SocialSection from '../components/SocialSection.jsx';
import {
  ScrollReveal,
  StaggerReveal,
  StaggerItem,
  StickyVisualSection,
} from '../components/MotionReveal.jsx';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import {
  HeroLearnerIllustration,
  SyllabusStudyIllustration,
} from '../components/EditorialIllustrations.jsx';
import HomeTrackFlipCard from '../components/HomeTrackFlipCard.jsx';
import { hcocSectors } from '../data/courses.js';
import { previewFaqs } from '../data/faqs.js';
import { siteConfig } from '../data/siteConfig.js';
import { getTelHref } from '../utils/contact.js';

const editorialEase = [0.22, 1, 0.36, 1];

// Set to true only after the 3.5s entrance completes so StrictMode double-mounts
// never cancel it, while internal route returns stay snappy.
let hasPlayedHomeEntrance = false;

const heroHighlights = [
  {
    dotColor: 'bg-[#31869B]',
    metric: '3–12 mo',
    text: 'HS-CIT programmes in English and Hindi with MS Office 365, AI tools, and typing practice.',
  },
  {
    dotColor: 'bg-[#D1B8AB]',
    metric: '10 Sectors',
    text: 'HCOC career-oriented courses designed to bridge college learning and employability.',
  },
  {
    dotColor: 'bg-[#236B79]',
    metric: 'Smart Labs',
    text: 'Audio-visual classrooms with online and offline batch options on Barnala Road, Sirsa.',
  },
];

const syllabusSteps = [
  {
    num: '01',
    badgeClass: 'bg-[#31869B] text-white',
    title: 'Practical digital knowledge',
    text: 'Hands-on training in MS Office 365 with AI tools, daily office workflows, and real-world computer skills.',
  },
  {
    num: '02',
    badgeClass: 'bg-[#D1B8AB] text-[#252E30]',
    title: 'Flexible smart batches',
    text: 'Online and offline batches for HS-CIT with audio-visual instruction in both English and Hindi.',
  },
  {
    num: '03',
    badgeClass: 'bg-[#252E30] text-[#FAF7F3]',
    title: 'Recognised certification',
    text: 'HS-CIT programmes and 120-hour HCOC courses carry certificates from HKCL and HSBTE.',
  },
];

const featuredTracks = [
  {
    tag: 'FOUNDATION & AI',
    title: 'HS-CIT Programmes',
    text: 'Complete computer and digital skills training in 3-month, 6-month, and 1-year tracks.',
    to: '/courses?category=hs-cit',
    cta: 'Explore HS-CIT',
    variant: 'hs-cit',
    points: [
      'MS Office 365 with 100+ AI tools',
      'Online & offline smart classroom batches',
      'HKCL & HSBTE certificates included',
    ],
  },
  {
    tag: 'CAREER SERIES',
    title: 'HCOC Career Courses',
    text: 'Focused 60 and 120-hour courses across 10 industry sectors from accounting to programming.',
    to: '/courses?category=hcoc',
    cta: 'Browse HCOC',
    variant: 'hcoc',
    points: [
      '60 or 120-hour job-oriented modules',
      'Listed fee of ₹4,500 per course',
      '120-hour courses carry HKCL & HSBTE certificate',
    ],
  },
  {
    tag: 'PRACTICE LAB',
    title: 'Typing Speed Training',
    text: 'Bilingual typing practice and live speed test tracking for office and exam readiness.',
    to: '/typing-test',
    cta: 'Try Typing Test',
    variant: 'typing',
    points: [
      'English & Hindi (Mangal / Kruti Dev 010)',
      'Basic, Standard & Advanced passages',
      'Untimed Practice & timed Test modes',
    ],
  },
];

const reasons = [
  {
    icon: BadgeCheck,
    title: 'Recognised certificates',
    text: 'HS-CIT and 120-hour HCOC courses carry HKCL and HSBTE certification.',
  },
  {
    icon: MonitorPlay,
    title: 'Online and offline batches',
    text: 'Smart audio-visual classrooms with flexible batch formats.',
  },
  {
    icon: Languages,
    title: 'English and Hindi',
    text: 'Instruction and typing practice available in both languages.',
  },
  {
    icon: IndianRupee,
    title: 'Transparent fees',
    text: 'Course fees are listed clearly on every programme page.',
  },
  {
    icon: Landmark,
    title: 'Govt. employee option',
    text: 'HS-CIT (A) lists SETC Part-I exemption subject to state rules.',
  },
  {
    icon: MapPin,
    title: 'Central Barnala Road',
    text: 'Located opposite Lenskart on the first floor in Sirsa.',
  },
];

const headingLines = ['Computer Education &', 'AI Skill Training'];

export default function Home() {
  const tel = getTelHref();
  const shouldReduceMotion = useReducedMotion();
  const animateFull = !hasPlayedHomeEntrance && !shouldReduceMotion;
  const { openEnquiry } = useEnquiryModal();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      hasPlayedHomeEntrance = true;
    }, 3500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <Seo path="/" />

      {/* ── STICKY HERO + OVERLAPPING SHEET WRAPPER ──────────────────────── */}
      <div className="relative">
        {/* ── HERO SECTION (Sticky on lg+, ~100svh) ─────────────────────── */}
        <section
          aria-labelledby="hero-title"
          className="on-dark hero-teal-peach relative z-10 overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-24 lg:sticky lg:top-[76px] lg:flex lg:min-h-[calc(100svh-76px)] lg:items-center lg:py-20"
        >
        {/* Layered organic background shapes that bloom smoothly on entrance (200-1500ms) */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <motion.div
            initial={animateFull ? { opacity: 0, scale: 0.86, x: -32 } : false}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1.3, delay: 0.2, ease: editorialEase }}
            className="absolute -top-24 -left-24 h-[26rem] w-[26rem] rounded-full bg-[#31869B]/35 blur-[85px]"
          />
          <motion.div
            initial={animateFull ? { opacity: 0, scale: 0.84, y: 32 } : false}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.35, delay: 0.35, ease: editorialEase }}
            className="absolute -right-20 -bottom-24 h-[30rem] w-[30rem] rounded-full bg-[#D1B8AB]/45 blur-[100px]"
          />
          <motion.div
            initial={animateFull ? { opacity: 0, scale: 0.88 } : false}
            animate={{ opacity: 0.18, scale: 1 }}
            transition={{ duration: 1.15, delay: 0.45, ease: editorialEase }}
            className="absolute top-12 right-[12%] h-64 w-64 rounded-full border border-[#F4E9DF]/40"
          />
        </div>

        <Container className="relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
            <div>
              {/* Location Eyebrow */}
              <motion.p
                initial={animateFull ? { opacity: 0, y: 14 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4, ease: editorialEase }}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#F4E9DF] backdrop-blur-xs"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#D1B8AB]" aria-hidden="true" />
                <span>{siteConfig.locationName}</span>
              </motion.p>

              {/* Line-by-line masked upward reveal for main heading (500-1700ms) */}
              <h1
                id="hero-title"
                className="mt-5 text-4xl font-semibold tracking-tight text-[#FAF7F3] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]"
              >
                {headingLines.map((line, idx) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <motion.span
                      className="block"
                      initial={animateFull ? { y: '105%', opacity: 0 } : false}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.95,
                        delay: 0.5 + idx * 0.22,
                        ease: editorialEase,
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              {/* Supporting paragraph (1200-2100ms) */}
              <motion.p
                initial={animateFull ? { opacity: 0, y: 20 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 1.2, ease: editorialEase }}
                className="mt-3 max-w-xl text-base leading-relaxed text-[#F4E9DF]/95 sm:text-lg"
              >
                {siteConfig.heroTagline} Practical HS-CIT programmes, HCOC career courses, and bilingual typing training on Barnala Road.
              </motion.p>

              {/* Staggered CTA buttons (1700-2500ms) */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <motion.div
                  initial={animateFull ? { opacity: 0, y: 18 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 1.7, ease: editorialEase }}
                >
                  <Button to="/courses" variant="primary" size="lg">
                    <span>Explore courses</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Button>
                </motion.div>

                <motion.div
                  initial={animateFull ? { opacity: 0, y: 18 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 1.88, ease: editorialEase }}
                >
                  <Button to="/contact" variant="onDark" size="lg">
                    Contact us
                  </Button>
                </motion.div>
              </div>

              {tel && (
                <motion.p
                  initial={animateFull ? { opacity: 0, y: 12 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 2.05, ease: editorialEase }}
                  className="mt-6 flex items-center gap-2 text-sm text-[#F4E9DF]/90"
                >
                  <Phone className="h-4 w-4 text-[#D1B8AB]" aria-hidden="true" />
                  <span>
                    Prefer to talk?{' '}
                    <a
                      href={tel}
                      className="font-semibold text-[#FAF7F3] underline underline-offset-4 hover:text-[#F4E9DF]"
                    >
                      {siteConfig.contact.phoneDisplay}
                    </a>
                  </span>
                </motion.p>
              )}
            </div>

            {/* Editorial Illustration: spring scale 0.92 -> 1.0 + gentle upward rise (800-2400ms) */}
            <motion.div
              initial={animateFull ? { opacity: 0, scale: 0.92, y: 24 } : false}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                type: 'spring',
                stiffness: 52,
                damping: 16,
                mass: 1.15,
                delay: 0.8,
              }}
              className="flex justify-center lg:justify-end"
            >
              <HeroLearnerIllustration className="h-auto w-full max-w-[440px] drop-shadow-sm" />
            </motion.div>
          </div>
        </Container>
      </section>

      {/* ── INCOMING OVERLAPPING SECTION SHEET ──────────────────────────── */}
      <div className="relative z-20 -mt-10 rounded-t-[2.25rem] border-t border-[#252E30]/12 bg-[#FAF7F3] shadow-[0_-18px_45px_-16px_rgba(37,46,48,0.2)] sm:-mt-14 sm:rounded-t-[2.75rem] lg:-mt-20">
        {/* ── CREAM HIGHLIGHTS PANEL (2200-3200ms) ──────────────────────── */}
        <section aria-label="Centre highlights" className="pt-8 sm:pt-10 lg:pt-12">
        <Container>
          <motion.div
            initial={animateFull ? { opacity: 0, y: 28 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 2.2, ease: editorialEase }}
          >
            <div className="editorial-cream-panel rounded-[2rem] p-6 shadow-[0_20px_45px_-18px_rgba(37,46,48,0.16)] sm:p-8 lg:p-10">
              <div className="grid gap-6 md:grid-cols-3 md:gap-8">
                {heroHighlights.map((item, idx) => (
                  <motion.div
                    key={item.metric}
                    initial={animateFull ? { opacity: 0, y: 16 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 2.45 + idx * 0.18,
                      ease: editorialEase,
                    }}
                    className="flex flex-col"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${item.dotColor}`} aria-hidden="true" />
                      <p className="font-display text-2xl font-semibold tracking-tight text-[#252E30] sm:text-3xl">
                        {item.metric}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#526063]">{item.text}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </Container>
      </section>

      {/* ── ASYMMETRICAL SYLLABUS & APPROACH (Sticky Visual + Scrolling Text) */}
      <section aria-labelledby="intro-title" className="pt-16 sm:pt-20">
        <Container>
          <div className="editorial-light-panel rounded-[2.25rem] p-6 sm:p-10 lg:p-14">
            <StickyVisualSection
              visualPosition="left"
              visual={
                <ScrollReveal className="flex justify-center">
                  <SyllabusStudyIllustration className="h-auto w-full max-w-[380px]" />
                </ScrollReveal>
              }
            >
              <ScrollReveal>
                <SectionHeading
                  id="intro-title"
                  eyebrow="Learning Approach"
                  title="Practical training for work and study"
                  intro="Courses are structured to build digital fluency, support employability, and prepare learners for modern workplaces."
                />
              </ScrollReveal>

              <StaggerReveal staggerDelay={0.13} className="mt-8 space-y-6">
                {syllabusSteps.map((step) => (
                  <StaggerItem key={step.num} className="flex items-start gap-4">
                    <span
                      className={`inline-flex h-8 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold tracking-wider ${step.badgeClass}`}
                    >
                      {step.num}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#252E30]">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#526063]">{step.text}</p>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerReveal>

              <ScrollReveal delay={0.15} className="mt-8">
                <Button to="/about" variant="secondary">
                  <span>About the centre</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Button>
              </ScrollReveal>
            </StickyVisualSection>
          </div>
        </Container>
      </section>

      {/* ── FEATURED PROGRAMMES (Teal + Peach Band) ───────────────────────── */}
      <section aria-labelledby="programmes-title" className="pt-16 sm:pt-20">
        <Container>
          <div className="on-dark band-teal-peach rounded-[2.25rem] p-6 sm:p-10 lg:p-14">
            <ScrollReveal>
              <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
                <SectionHeading
                  id="programmes-title"
                  onDark
                  eyebrow="Curriculum"
                  title="Structured courses for digital careers"
                />
                <p className="text-sm leading-relaxed text-[#F4E9DF]/90 sm:text-base">
                  Choose a comprehensive foundation like HS-CIT, a career-oriented HCOC module, or dedicated bilingual typing practice.
                </p>
              </div>
            </ScrollReveal>

            <StaggerReveal staggerDelay={0.12} className="mt-10 grid gap-6 md:grid-cols-3">
              {featuredTracks.map((track) => (
                <StaggerItem key={track.title}>
                  <HomeTrackFlipCard track={track} />
                </StaggerItem>
              ))}
            </StaggerReveal>
          </div>
        </Container>
      </section>

      {/* ── WHY CHOOSE (Editorial List) + HCOC SECTORS (Sticky Teal Panel) ── */}
      <section aria-labelledby="why-title" className="pt-16 sm:pt-20">
        <Container>
          <StickyVisualSection
            visualPosition="right"
            gridClassName="lg:grid-cols-[1.15fr_0.95fr]"
            visual={
              <ScrollReveal delay={0.1}>
                <div className="on-dark band-teal-peach rounded-[2.25rem] p-6 text-[#FAF7F3] sm:p-8 lg:p-9">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F4E9DF]">
                    HCOC Series
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-[#FAF7F3]">
                    Ten career-oriented sectors
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#F4E9DF]/90">
                    A bridge from college to careers. Courses run for 60 or 120 hours, and the listed fee is ₹4,500 per course.
                  </p>

                  <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {hcocSectors.map((sector) => (
                      <li
                        key={sector}
                        className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-medium text-[#FAF7F3] backdrop-blur-xs"
                      >
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#D1B8AB]" aria-hidden="true" />
                        <span>{sector}</span>
                      </li>
                    ))}
                  </ul>

                  <Button to="/courses?category=hcoc" variant="onDark" className="mt-7 w-full sm:w-auto">
                    <span>Browse HCOC courses</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Button>
                </div>
              </ScrollReveal>
            }
          >
            <ScrollReveal>
              <SectionHeading
                id="why-title"
                eyebrow="Why Learners Choose Us"
                title="Built around clarity and practical skill"
              />
            </ScrollReveal>

            <StaggerReveal staggerDelay={0.11} className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2" as="ul">
              {reasons.map(({ icon: Icon, title, text }) => (
                <StaggerItem
                  key={title}
                  as="li"
                  className="group border-t border-[#252E30]/15 pt-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F4E9DF] text-[#236B79] transition-colors duration-200 group-hover:bg-[#31869B] group-hover:text-white">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-semibold text-[#252E30]">{title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#526063]">{text}</p>
                </StaggerItem>
              ))}
            </StaggerReveal>
          </StickyVisualSection>
        </Container>
      </section>

      {/* ── GOOGLE REVIEWS ───────────────────────────────────────────────── */}
      <GoogleReviews />

      {/* ── STAY CONNECTED (Peach Asymmetrical Band) ──────────────────────── */}
      <SocialSection />

      {/* ── FAQ PREVIEW ──────────────────────────────────────────────────── */}
      <section aria-labelledby="faq-title" className="pt-16 sm:pt-20">
        <Container>
          <ScrollReveal className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <SectionHeading
                id="faq-title"
                eyebrow="FAQ"
                title="Common questions"
                intro="Short answers about courses, fees and where to find us."
              />
              <p className="mt-5 flex items-start gap-2 text-sm text-[#526063]">
                <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#31869B]" aria-hidden="true" />
                <span>
                  Still unsure?{' '}
                  <Link
                    to="/contact"
                    className="font-semibold text-[#236B79] underline underline-offset-4 hover:text-[#252E30]"
                  >
                    Ask the centre directly.
                  </Link>
                </span>
              </p>
            </div>
            <FaqList items={previewFaqs} />
          </ScrollReveal>
        </Container>
      </section>

      {/* ── PROMINENT HOME ENQUIRY SECTION ───────────────────────────────── */}
      <section aria-labelledby="home-enquiry-title" className="pt-16 sm:pt-20">
        <Container>
          <ScrollReveal className="editorial-cream-panel rounded-[2.25rem] p-6 sm:p-10 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:p-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#236B79]">
                Admissions &amp; Batch Guidance
              </p>
              <h2
                id="home-enquiry-title"
                className="mt-2 font-display text-2xl font-semibold text-[#252E30] sm:text-3xl"
              >
                Ready to start your course?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#526063] sm:text-base">
                Request syllabus details, fee structure, and upcoming batch timings in one quick step.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-0 lg:shrink-0">
              <Button
                onClick={() => openEnquiry({ source: 'homepage-section' })}
                variant="primary"
                size="lg"
              >
                <span>Enquire Now</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button to="/contact" variant="secondary" size="lg">
                Visit Contact Page
              </Button>
            </div>
          </ScrollReveal>
        </Container>
      </section>
      </div>
      </div>
    </>
  );
}
