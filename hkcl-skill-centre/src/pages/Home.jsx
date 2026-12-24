import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpenCheck,
  BriefcaseBusiness,
  Keyboard,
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
import StudentReviews from '../components/StudentReviews.jsx';
import GoogleReviews from '../components/GoogleReviews.jsx';
import SocialSection from '../components/SocialSection.jsx';
import {
  ScrollReveal,
  StaggerReveal,
  StaggerItem,
  StickyVisualSection,
} from '../components/MotionReveal.jsx';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { apiRequest } from '../services/api.js';
import { fetchPublicSiteSettings } from '../services/siteSettingsService.js';
import HomeTrackFlipCard from '../components/HomeTrackFlipCard.jsx';
import CountUp from '../components/CountUp.jsx';
import {
  HeroLearnerIllustration,
  SyllabusStudyIllustration,
} from '../components/EditorialIllustrations.jsx';
import { hcocSectors } from '../data/courses.js';
import { previewFaqs } from '../data/faqs.js';
import { siteConfig } from '../data/siteConfig.js';
import {
  EXPERIENCE_BANNER_ICONS,
  resolveExperienceBanner,
} from '../data/experienceBanner.js';
import { getTelHref } from '../utils/contact.js';

const editorialEase = [0.22, 1, 0.36, 1];

// Set to true only after the 3.5s entrance completes so StrictMode double-mounts
// never cancel it, while internal route returns stay snappy.
let hasPlayedHomeEntrance = false;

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
    tag: 'Foundation Track',
    title: 'HS-CIT Programmes',
    text: 'Complete computer and digital skills training in 3-month, 6-month, and 1-year tracks.',
    to: '/courses?category=hs-cit',
    cta: 'Explore HS-CIT',
    variant: 'hs-cit',
    points: [
      '3-month, 6-month, and 1-year tracks',
      'MS Office 365 with AI tools and daily office workflows',
      'Online and offline batches in English and Hindi',
      'Recognised certificates from HKCL and HSBTE',
    ],
  },
  {
    tag: 'Career Modules',
    title: 'HCOC Career Courses',
    text: 'Focused 60 and 120-hour courses across 10 industry sectors from accounting to programming.',
    to: '/courses?category=hcoc',
    cta: 'Browse HCOC',
    variant: 'hcoc',
    points: [
      'Focused 60 and 120-hour skill programmes',
      'Covers 10 industry sectors from accounting to programming',
      'Hands-on lab practice with real office projects',
      '120-hour HCOC courses carry HKCL & HSBTE certificates',
    ],
  },
  {
    tag: 'Typing Lab',
    title: 'Typing Speed Training',
    text: 'Bilingual typing practice and live speed test tracking for office and exam readiness.',
    to: '/typing-test',
    cta: 'Try Typing Test',
    variant: 'typing',
    points: [
      'English and Hindi typing (Mangal & Kruti Dev 010)',
      'Timed practice and live speed & accuracy tracking',
      'Built for clerk, typist, and office exam readiness',
      'Free online typing test available anytime',
    ],
  },
];

const bentoItems = [
  {
    id: 'lab-time',
    icon: MonitorPlay,
    title: '1-on-1 Lab Time',
    hiTitle: '1-on-1 Lab Practice',
    text: 'Dedicated computer systems for daily hands-on practice instead of passive theory lectures.',
    hiText: 'Sirf theory nahi, roz dedicated system par practical 1-on-1 lab time milta hai.',
    span: 'sm:col-span-2',
    surface: 'bg-[#F4E9DF]/70',
  },
  {
    id: 'exam-prep',
    icon: Keyboard,
    title: 'Clerk & Typist Exam Prep',
    hiTitle: 'Clerk & Typist Exam Prep',
    text: 'Timed English & Hindi typing drills (Mangal & Kruti Dev 010) built for speed and accuracy.',
    hiText: 'Speed aur accuracy ke liye timed English & Hindi typing drills (Mangal & Kruti Dev 010).',
    span: '',
    surface: 'bg-white',
  },
  {
    id: 'bilingual',
    icon: Languages,
    title: 'Bilingual Coaching',
    hiTitle: 'Bilingual Coaching',
    text: 'Clear explanations and practice support available in both English and Hindi.',
    hiText: 'English aur Hindi dono languages mein aasan samajh aur practice support.',
    span: '',
    surface: 'bg-white',
  },
  {
    id: 'portfolio',
    icon: BriefcaseBusiness,
    title: 'Portfolio & Office Projects',
    hiTitle: 'Portfolio & Office Projects',
    text: 'Real-world documents, spreadsheets, accounting entries, and design files you can demonstrate.',
    hiText: 'Documents, spreadsheets, accounting aur design ke practical office projects.',
    span: 'sm:col-span-2',
    surface: 'bg-[#E6F0F2]/55',
  },
  {
    id: 'location',
    icon: MapPin,
    title: '1st Floor, Back Side of Canara Bank Building, Barnala Road, Sirsa',
    hiTitle: '1st Floor, Back Side of Canara Bank Building, Barnala Road, Sirsa',
    text: 'Conveniently located opposite Lenskart on Barnala Road. Walk in for lab visits and batch guidance.',
    hiText: 'Lenskart ke saamne, Barnala Road par aasaan location. Lab visit aur guidance ke liye aayein.',
    span: 'sm:col-span-2',
    surface: 'bg-[#FAF7F3]',
    linkTo: '/contact',
  },
];

const trustChips = [
  { en: 'Govt.-Recognized HSOCT', hi: 'Govt.-Recognized HSOCT' },
  { en: 'English & Hindi Typing Lab', hi: 'English & Hindi Typing Lab' },
  { en: 'Flexible Batches', hi: 'Flexible Batches' },
];

const HERO_VIDEO_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_HERO_VIDEO_URL) ||
  '/videos/hero-bg.mp4';
const HERO_POSTER_URL = '/images/hero-poster.jpg';

export default function Home() {
  const tel = getTelHref();
  const shouldReduceMotion = useReducedMotion();
  const animateFull = !hasPlayedHomeEntrance && !shouldReduceMotion;
  const { openEnquiry } = useEnquiryModal();
  const { lang, t } = useLanguage();
  const [cmsHome, setCmsHome] = useState(null);
  const [cmsMedia, setCmsMedia] = useState({ heroVideoUrl: '', heroPosterUrl: '' });
  const [heroVideoFailed, setHeroVideoFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/pages/home', { cache: 'no-store' })
      .then((res) => {
        if (!cancelled && res?.success && res.content) {
          setCmsHome(res.content);
        }
      })
      .catch(() => {
        // Gracefully keep existing static copy as fallback
      });
    fetchPublicSiteSettings()
      .then((settings) => {
        if (!cancelled && settings) {
          setCmsMedia({
            heroVideoUrl: settings.heroVideoUrl || '',
            heroPosterUrl: settings.heroPosterUrl || '',
          });
          setHeroVideoFailed(false);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const useCms = lang === 'en' && Boolean(cmsHome);
  const activePrimaryCta =
    useCms && cmsHome.primaryCtaLabel
      ? cmsHome.primaryCtaLabel
      : t('Apply for Admission', 'Admission Apply Karein');
  const activeSecondaryCta =
    useCms && cmsHome.secondaryCtaLabel
      ? cmsHome.secondaryCtaLabel
      : t('Start Free Typing Test', 'Free Typing Test Start Karein');
  const activeHighlightPhrase =
    useCms && cmsHome.highlightPhrase ? cmsHome.highlightPhrase.trim() : '';

  const activeHeroVideoUrl = cmsMedia.heroVideoUrl || HERO_VIDEO_URL;
  const activeHeroPosterUrl = cmsMedia.heroPosterUrl || HERO_POSTER_URL;
  const headingLines = [
    useCms && cmsHome.headlineLine1
      ? cmsHome.headlineLine1
      : t('Build Job-Ready Computer &', 'Job-Ready Computer &'),
    useCms && cmsHome.headlineLine2
      ? cmsHome.headlineLine2
      : t('Typing Skills—Not Just Certificates', 'Typing Skills Seekhein'),
  ];
  const heroSubheadline =
    useCms && cmsHome.subheadline
      ? cmsHome.subheadline
      : t(
          'Daily lab practice in MS Office, accounting, design, and English/Hindi typing with morning & evening batches.',
          'MS Office, accounting, design, aur English/Hindi typing ki roz lab practice — morning aur evening batches ke saath.'
        );
  const displayTrustChips =
    useCms && Array.isArray(cmsHome.trustChips) && cmsHome.trustChips.length > 0
      ? cmsHome.trustChips.map((label) => ({ en: label, hi: label }))
      : trustChips;

  const experienceBanner = resolveExperienceBanner(cmsHome?.experienceBanner);
  const visibleBannerCards = experienceBanner.cards.filter((card) => card.visible !== false);
  const bannerGridCols =
    visibleBannerCards.length === 1
      ? 'md:grid-cols-1'
      : visibleBannerCards.length === 2
        ? 'md:grid-cols-2'
        : 'md:grid-cols-3';

  const displayTracks = featuredTracks.map((fallback, idx) => {
    const saved =
      useCms && Array.isArray(cmsHome.featuredTracks) ? cmsHome.featuredTracks[idx] : null;
    if (!saved) return fallback;
    return {
      ...fallback,
      variant: saved.variant || fallback.variant,
      title: saved.title || fallback.title,
      text: saved.text || fallback.text,
      cta: saved.cta || fallback.cta,
      to: saved.to || fallback.to,
      points: Array.isArray(saved.points) && saved.points.length > 0 ? saved.points : fallback.points,
    };
  });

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
          className="on-dark relative z-10 overflow-x-clip overflow-y-hidden bg-[#141A1C] pt-12 pb-24 sm:pt-16 sm:pb-28 lg:sticky lg:top-[76px] lg:flex lg:min-h-[calc(100svh-76px)] lg:items-center lg:py-20"
        >
        {/* Accessible background video layer (hidden on reduced-motion or load error) */}
        {!heroVideoFailed && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden motion-reduce:hidden"
          >
            <video
              key={activeHeroVideoUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={activeHeroPosterUrl}
              onError={() => setHeroVideoFailed(true)}
              className="h-full w-full object-cover"
            >
              <source src={activeHeroVideoUrl} type="video/mp4" onError={() => setHeroVideoFailed(true)} />
            </video>
          </div>
        )}

        {/* Neutral dark charcoal scrim for natural video colors & crisp readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#141A1C]/85 via-[#141A1C]/55 to-[#141A1C]/25"
        />

        {/* Subtle dot grid & decorative ring */}
        <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden="true">
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: 'radial-gradient(#FAF7F3 1px, transparent 1px)',
              backgroundSize: '24px 24px',
              maskImage: 'radial-gradient(ellipse 80% 70% at 50% 45%, black 40%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 80% 70% at 50% 45%, black 40%, transparent 100%)',
            }}
          />
          <motion.div
            initial={animateFull ? { opacity: 0, scale: 0.88 } : false}
            animate={{ opacity: 0.14, scale: 1 }}
            transition={{ duration: 1.15, delay: 0.45, ease: editorialEase }}
            className="absolute top-12 right-[12%] h-64 w-64 rounded-full border border-[#F4E9DF]/40"
          />
        </div>

        <Container className="relative z-10">
          <div className="max-w-2xl">
              {/* Line-by-line masked upward reveal for main heading (driven by CMS / fallback) */}
              <h1
                id="hero-title"
                className="text-4xl font-semibold tracking-tight text-[#FAF7F3] sm:text-5xl lg:text-[3.2rem] lg:leading-[1.1]"
              >
                {headingLines.map((line, idx) => {
                  const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                  const customRx = activeHighlightPhrase
                    ? new RegExp(`(${escapeRx(activeHighlightPhrase)})`, 'i')
                    : null;
                  const highlightMatch =
                    (customRx && line.match(customRx)) ||
                    (!activeHighlightPhrase &&
                      line.match(/(Computer & Typing Skills|Computer &|Typing Skills)/i));
                  const renderLine = () => {
                    if (!highlightMatch) return line;
                    const matchText = highlightMatch[0];
                    const startIdx = highlightMatch.index;
                    const before = line.slice(0, startIdx);
                    const after = line.slice(startIdx + matchText.length);
                    return (
                      <>
                        {before}
                        <span className="relative inline-block text-amber-300">
                          {matchText}
                          {(Boolean(activeHighlightPhrase) ||
                            matchText.toLowerCase().includes('typing')) && (
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 220 12"
                              preserveAspectRatio="none"
                              className="absolute -bottom-1 left-0 h-2.5 w-full text-amber-300/80"
                            >
                              <path
                                d="M2 9 C60 2, 160 2, 218 9"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                              />
                            </svg>
                          )}
                        </span>
                        {after}
                      </>
                    );
                  };

                  return (
                    <span key={idx} className="block overflow-hidden pb-1.5">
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
                        {renderLine()}
                      </motion.span>
                    </span>
                  );
                })}
              </h1>

              {/* Supporting paragraph (1200-2100ms) */}
              <motion.p
                initial={animateFull ? { opacity: 0, y: 20 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 1.2, ease: editorialEase }}
                className="mt-4 max-w-xl text-base leading-relaxed text-[#F4E9DF]/95 sm:text-lg"
              >
                {heroSubheadline}
              </motion.p>

              {/* Staggered CTA buttons (1700-2500ms) */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <motion.div
                  initial={animateFull ? { opacity: 0, y: 18 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 1.7, ease: editorialEase }}
                >
                  <button
                    type="button"
                    onClick={() => openEnquiry({ source: 'homepage-hero' })}
                    className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#252E30] transition-colors duration-200 hover:bg-[#D97706] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#236B79] sm:text-base"
                  >
                    <span>{activePrimaryCta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                </motion.div>

                <motion.div
                  initial={animateFull ? { opacity: 0, y: 18 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 1.88, ease: editorialEase }}
                >
                  <Button to="/typing-test" variant="onDark" size="lg">
                    {activeSecondaryCta}
                  </Button>
                </motion.div>
              </div>

              {displayTrustChips.length > 0 && (
                <motion.ul
                  initial={animateFull ? { opacity: 0, y: 12 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 2.05, ease: editorialEase }}
                  aria-label="Key highlights"
                  className="mt-6 flex flex-wrap items-center gap-2.5"
                >
                  {displayTrustChips.slice(0, 3).map((chip, idx) => (
                    <li
                      key={`${idx}-${chip.en}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#FAF7F3] backdrop-blur-xs"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" aria-hidden="true" />
                      <span>{t(chip.en, chip.hi)}</span>
                    </li>
                  ))}
                </motion.ul>
              )}
            </div>
        </Container>

        {/* Smooth subtle curved bottom edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 h-8 w-full text-[#FAF7F3]/20 sm:h-11"
        >
          <path d="M0,48 L0,24 Q720,-16 1440,24 L1440,48 Z" fill="currentColor" />
        </svg>
      </section>

      {/* ── INCOMING OVERLAPPING SECTION SHEET ──────────────────────────── */}
      <div className="relative z-20 -mt-10 rounded-t-[2.25rem] border-t border-[#252E30]/12 bg-[#FAF7F3] shadow-[0_-18px_45px_-16px_rgba(37,46,48,0.2)] sm:-mt-14 sm:rounded-t-[2.75rem] lg:-mt-20">
        {/* ── PROMOTIONAL EXPERIENCE BANNER (CMS editable) ───────────────── */}
        {visibleBannerCards.length > 0 && (
          <section aria-labelledby="experience-banner-title" className="pt-8 sm:pt-10 lg:pt-12">
            <Container>
              <motion.div
                initial={animateFull ? { opacity: 0, y: 28 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 2.2, ease: editorialEase }}
              >
                <div className="editorial-cream-panel rounded-[2rem] p-6 shadow-[0_20px_45px_-18px_rgba(37,46,48,0.14)] sm:p-8 lg:p-10">
                  {/* Banner Header */}
                  <div className="max-w-2xl">
                    <h2
                      id="experience-banner-title"
                      className="font-display text-2xl font-semibold tracking-tight text-[#252E30] sm:text-3xl"
                    >
                      {experienceBanner.heading}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#526063] sm:text-base">
                      {experienceBanner.subheading}
                    </p>
                  </div>

                  {/* Subtle theme divider */}
                  <div
                    aria-hidden="true"
                    className="my-6 h-px w-full bg-[#252E30]/10 sm:my-7"
                  />

                  {/* Dynamic Achievement Cards */}
                  <div className={`grid gap-4 sm:gap-5 ${bannerGridCols}`}>
                    {visibleBannerCards.map((card, idx) => {
                      const Icon =
                        EXPERIENCE_BANNER_ICONS[card.icon] || EXPERIENCE_BANNER_ICONS.Award;
                      const showCounter = card.type === 'number' && card.value !== null;
                      const isFeatured = idx === 1 && showCounter;
                      const counterVariant =
                        isFeatured || (showCounter && card.value >= 1000) ? 'odometer' : 'rise';
                      const cardAccent = isFeatured
                        ? 'border-[#31869B]/22 shadow-[0_8px_22px_-12px_rgba(35,107,121,0.16)] hover:shadow-[0_14px_30px_-14px_rgba(35,107,121,0.22)]'
                        : 'border-[#252E30]/10 shadow-[0_8px_22px_-12px_rgba(37,46,48,0.12)] hover:shadow-[0_14px_30px_-14px_rgba(35,107,121,0.18)]';
                      const iconAccent = isFeatured
                        ? 'border-[#31869B]/20 bg-[#E6F0F2] text-[#236B79]'
                        : card.type === 'static'
                          ? 'border-[#D1B8AB]/60 bg-[#F4E9DF]/80 text-[#236B79]'
                          : 'border-[#236B79]/15 bg-[#F2F7F8] text-[#236B79]';
                      const numberColor = isFeatured ? 'text-[#31869B]' : 'text-[#236B79]';

                      return (
                        <motion.div
                          key={`${card.heading}-${idx}`}
                          initial={animateFull ? { opacity: 0, y: 16 } : false}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.6,
                            delay: 2.35 + idx * 0.15,
                            ease: editorialEase,
                          }}
                          className={`flex flex-col justify-between rounded-2xl border bg-[#FAF7F3] p-5 transition-shadow duration-300 sm:p-6 ${cardAccent}`}
                        >
                          <div>
                            {showCounter ? (
                              <>
                                <div className="flex items-center justify-between gap-3">
                                  <p
                                    className={`font-display text-4xl font-semibold leading-none tracking-tight sm:text-[2.75rem] ${numberColor}`}
                                  >
                                    <CountUp
                                      key={`${card.value}-${card.prefix}-${card.suffix}-${counterVariant}`}
                                      value={card.value}
                                      prefix={card.prefix}
                                      suffix={card.suffix}
                                      duration={counterVariant === 'odometer' ? 1800 : 1500}
                                      startDelay={animateFull ? 2450 + idx * 150 : 0}
                                      variant={counterVariant}
                                    />
                                  </p>
                                  <span
                                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${iconAccent}`}
                                  >
                                    <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                                  </span>
                                </div>
                                <h3 className="mt-3 font-display text-base font-semibold tracking-tight text-[#252E30] sm:text-lg">
                                  {card.heading}
                                </h3>
                              </>
                            ) : (
                              <>
                                <span
                                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${iconAccent}`}
                                >
                                  <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                                </span>
                                <h3 className="mt-4 font-display text-base font-semibold leading-snug tracking-tight text-[#252E30] sm:text-lg">
                                  {card.heading}
                                </h3>
                              </>
                            )}
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-[#526063]">
                            {card.description}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </Container>
          </section>
        )}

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
                  title="Structured courses for digital careers"
                />
                <p className="text-sm leading-relaxed text-[#F4E9DF]/90 sm:text-base">
                  Choose a comprehensive foundation like HS-CIT, a career-oriented HCOC module, or dedicated bilingual typing practice.
                </p>
              </div>
            </ScrollReveal>

            <StaggerReveal staggerDelay={0.12} className="mt-10 grid gap-6 md:grid-cols-3">
              {displayTracks.map((track, idx) => (
                <StaggerItem key={`${track.variant}-${idx}`} className="h-full">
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
                  <h2 className="font-display text-2xl font-semibold text-[#FAF7F3]">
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
                title={t('Why HKCL Skill Centre', 'HKCL Skill Centre Kyun Chunein')}
                intro={t(
                  'Practical daily lab training designed for real office work and typing exams.',
                  'Asli office work aur typing exams ke liye roz practical lab training.'
                )}
              />
            </ScrollReveal>

            <StaggerReveal staggerDelay={0.11} className="mt-8 grid gap-4 sm:grid-cols-2" as="ul">
              {bentoItems.map(({ id, icon: Icon, title, hiTitle, text, hiText, span, surface, linkTo }) => (
                <StaggerItem
                  key={id}
                  as="li"
                  className={`group rounded-2xl border border-[#252E30]/14 p-5 transition-colors duration-200 hover:border-[#236B79]/40 ${surface} ${span}`}
                >
                  <div className="flex items-start gap-3.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#236B79] transition-colors duration-200 group-hover:bg-[#236B79] group-hover:text-white">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold leading-snug text-[#252E30]">
                        {t(title, hiTitle)}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#526063]">
                        {t(text, hiText)}
                      </p>
                      {linkTo && (
                        <Link
                          to={linkTo}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#236B79] hover:text-[#252E30]"
                        >
                          <span>{t('Visit Contact Page', 'Contact Page Dekhein')}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerReveal>
          </StickyVisualSection>
        </Container>
      </section>

      {/* ── STUDENT REVIEWS (Admin-Selected Top 3) ───────────────────────── */}
      <StudentReviews />

      {/* ── GOOGLE REVIEWS (SociableKIT Live Widget) ─────────────────────── */}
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
              <h2
                id="home-enquiry-title"
                className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl"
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
