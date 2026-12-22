import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Check, ChevronDown, ChevronUp, Maximize2 } from 'lucide-react';
import Container from '../Container.jsx';
import TypingHeroIllustration from './TypingHeroIllustration.jsx';
import KeyboardLayoutModal from './KeyboardLayoutModal.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  DIFFICULTY_LEVELS,
  DURATION_OPTIONS,
  HINDI_LAYOUTS,
} from '../../utils/typingUtils.js';

const PRACTICE_PRESETS = [
  {
    id: 'en-practice',
    title: 'English Typing Practice',
    hiTitle: 'English Typing Practice',
    language: 'english',
    hindiLayout: 'mangal',
    difficulty: 'basic',
    mode: 'practice',
    durationSeconds: 60,
    meta: 'English · Basic · Untimed Practice',
  },
  {
    id: 'hi-practice',
    title: 'Hindi Typing Practice',
    hiTitle: 'Hindi Typing Practice',
    language: 'hindi',
    hindiLayout: 'krutidev',
    difficulty: 'basic',
    mode: 'practice',
    durationSeconds: 180,
    meta: 'Hindi (Kruti Dev 010) · Basic · Practice',
  },
  {
    id: 'clerk-practice',
    title: 'Clerk Exam Practice',
    hiTitle: 'Clerk Exam Practice',
    language: 'english',
    hindiLayout: 'mangal',
    difficulty: 'standard',
    mode: 'test',
    durationSeconds: 300,
    meta: 'English · Standard · 5 min Test',
  },
  {
    id: 'general-assessment',
    title: 'General Typing Assessment',
    hiTitle: 'General Typing Assessment',
    language: 'english',
    hindiLayout: 'mangal',
    difficulty: 'standard',
    mode: 'test',
    durationSeconds: 180,
    meta: 'English · Standard · 3 min Test',
  },
];

const easeOut = [0.22, 1, 0.36, 1];

const KEYBOARD_META = {
  mangal: {
    id: 'mangal',
    title: 'Mangal — Hindi InScript Keyboard Layout',
    subtitle: 'Standard Unicode Devanagari InScript layout (uses your OS Hindi InScript keyboard).',
    imageSrc: '/images/keyboards/mangal-inscript-keyboard.svg',
    note: 'Home row: ASDF · JKL; — Shift accesses vowels (अ, आ, इ, ई, उ, ऊ) & aspirated consonants.',
  },
  krutidev: {
    id: 'krutidev',
    title: 'Kruti Dev 010 — Remington Keyboard Layout',
    subtitle: 'Built-in QWERTY-to-Remington key mapping (works directly on any English keyboard).',
    imageSrc: '/images/keyboards/krutidev-010-keyboard.svg',
    note: 'Type directly on a standard English keyboard; keys map automatically in the workspace.',
  },
};

function countWords(text = '') {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export default function TypingSetupFlow({
  studentName,
  onStudentNameChange,
  language,
  onLanguageChange,
  hindiLayout,
  onHindiLayoutChange,
  difficulty,
  onDifficultyChange,
  mode,
  onModeChange,
  durationSeconds,
  onDurationChange,
  availablePassages,
  selectedPassageId,
  onSelectPassage,
  customPassageText,
  onCustomPassageChange,
  setupError,
  onApplyPreset,
  onStartTest,
}) {
  const shouldReduceMotion = useReducedMotion();
  const { t } = useLanguage();

  // Progressive reveal flags (keeps setup guided without hiding changed options)
  const [hasChosenLanguage, setHasChosenLanguage] = useState(false);
  const [hasChosenHindiMode, setHasChosenHindiMode] = useState(false);
  const [hasChosenDifficulty, setHasChosenDifficulty] = useState(false);
  const [hasChosenSession, setHasChosenSession] = useState(false);
  const [customExpanded, setCustomExpanded] = useState(Boolean(customPassageText.trim()));
  const [modalLayout, setModalLayout] = useState(null);

  // Refs for smooth auto-scrolling
  const languageRef = useRef(null);
  const hindiModeRef = useRef(null);
  const difficultyRef = useRef(null);
  const sessionRef = useRef(null);
  const passageRef = useRef(null);

  // Track manual user scrolling so we never fight the user's scroll position
  const userScrolledManuallyRef = useRef(false);
  const autoScrollTimerRef = useRef(null);

  const cancelPendingScroll = useCallback(() => {
    if (autoScrollTimerRef.current) {
      window.clearTimeout(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const markManual = () => {
      userScrolledManuallyRef.current = true;
      cancelPendingScroll();
    };
    const onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        markManual();
      }
    };

    window.addEventListener('wheel', markManual, { passive: true });
    window.addEventListener('touchstart', markManual, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });

    return () => {
      window.removeEventListener('wheel', markManual);
      window.removeEventListener('touchstart', markManual);
      window.removeEventListener('keydown', onKeyDown);
      cancelPendingScroll();
    };
  }, [cancelPendingScroll]);

  const scrollToRef = useCallback(
    (ref, { delay = 180, force = false } = {}) => {
      cancelPendingScroll();
      autoScrollTimerRef.current = window.setTimeout(() => {
        if (!force && userScrolledManuallyRef.current) return;
        const el = ref?.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const targetY = window.scrollY + rect.top - 136;
        window.scrollTo({
          top: Math.max(0, targetY),
          behavior: shouldReduceMotion ? 'auto' : 'smooth',
        });
      }, delay);
    },
    [cancelPendingScroll, shouldReduceMotion]
  );

  // Opening auto-scroll to Language selection after entrance animation finishes (~1750ms)
  useEffect(() => {
    if (shouldReduceMotion) return undefined;
    const timer = window.setTimeout(() => {
      if (!userScrolledManuallyRef.current && window.scrollY < 40 && !hasChosenLanguage) {
        const el = languageRef.current;
        if (el) {
          const targetY = window.scrollY + el.getBoundingClientRect().top - 136;
          window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        }
      }
    }, 1750);

    return () => window.clearTimeout(timer);
  }, [shouldReduceMotion, hasChosenLanguage]);

  const handleSelectLanguage = (nextLang) => {
    userScrolledManuallyRef.current = false;
    onLanguageChange(nextLang);
    setHasChosenLanguage(true);
    if (nextLang === 'hindi') {
      scrollToRef(hindiModeRef, { delay: 200, force: true });
    } else {
      scrollToRef(difficultyRef, { delay: 200, force: true });
    }
  };

  const handleSelectHindiMode = (nextLayout) => {
    userScrolledManuallyRef.current = false;
    onHindiLayoutChange(nextLayout);
    setHasChosenHindiMode(true);
    scrollToRef(difficultyRef, { delay: 220, force: true });
  };

  const handleSelectDifficulty = (nextDiff) => {
    userScrolledManuallyRef.current = false;
    onDifficultyChange(nextDiff);
    setHasChosenDifficulty(true);
    scrollToRef(sessionRef, { delay: 200, force: true });
  };

  const handleSelectSession = (nextMode) => {
    userScrolledManuallyRef.current = false;
    onModeChange(nextMode);
    setHasChosenSession(true);
    scrollToRef(passageRef, { delay: 200, force: true });
  };

  const showHindiMode = hasChosenLanguage && language === 'hindi';
  const showDifficulty = hasChosenLanguage && (language === 'english' || hasChosenHindiMode);
  const showSession = showDifficulty && hasChosenDifficulty;
  const showPassage = showSession && hasChosenSession;

  const progressSteps = useMemo(() => {
    const steps = [
      { id: 'language', label: 'Language', done: hasChosenLanguage, active: !hasChosenLanguage, ref: languageRef, unlocked: true },
    ];
    if (language === 'hindi' || !hasChosenLanguage) {
      steps.push({
        id: 'hindi-mode',
        label: 'Typing Mode',
        done: language === 'hindi' && hasChosenHindiMode,
        active: showHindiMode && !hasChosenHindiMode,
        ref: hindiModeRef,
        unlocked: showHindiMode,
      });
    }
    steps.push(
      {
        id: 'difficulty',
        label: 'Difficulty',
        done: hasChosenDifficulty,
        active: showDifficulty && !hasChosenDifficulty,
        ref: difficultyRef,
        unlocked: showDifficulty,
      },
      {
        id: 'session',
        label: 'Session',
        done: hasChosenSession,
        active: showSession && !hasChosenSession,
        ref: sessionRef,
        unlocked: showSession,
      },
      {
        id: 'passage',
        label: 'Passage & Duration',
        done: false,
        active: showPassage,
        ref: passageRef,
        unlocked: showPassage,
      }
    );
    return steps;
  }, [
    language,
    hasChosenLanguage,
    hasChosenHindiMode,
    hasChosenDifficulty,
    hasChosenSession,
    showHindiMode,
    showDifficulty,
    showSession,
    showPassage,
  ]);

  const customWords = countWords(customPassageText);
  const customChars = customPassageText.length;

  const sectionAnim = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: easeOut },
      };

  return (
    <div className="bg-[#FAF7F3]">
      {/* ── 1. OPENING INTRODUCTORY HERO ───────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#236B79] via-[#31869B] to-[#58929E] pb-16 pt-10 text-[#FAF7F3] sm:pb-20 sm:pt-14">
        <Container className="max-w-5xl">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.35, ease: easeOut }}
              >
                <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[#FAF7F3] sm:text-4xl lg:text-[2.75rem]">
                  Improve Your Typing Skills
                </h1>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-[#F4E9DF]/95 sm:text-lg">
                  Choose your language and start practising for typing examinations.
                </p>
              </motion.div>

              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.85, ease: easeOut }}
                className="mt-7"
              >
                <button
                  type="button"
                  onClick={() => {
                    userScrolledManuallyRef.current = false;
                    scrollToRef(languageRef, { delay: 0, force: true });
                  }}
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#FAF7F3] px-7 py-3 text-sm font-semibold text-[#252E30] transition-colors hover:bg-[#F4E9DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F3]"
                >
                  <span>Start Practising</span>
                  <ArrowDown className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
                </button>
              </motion.div>
            </div>

            <div className="lg:col-span-6">
              <TypingHeroIllustration className="mx-auto max-w-md" />
            </div>
          </div>
        </Container>
      </section>

      {/* ── MINIMAL PROGRESS INDICATOR ─────────────────────────────── */}
      <div className="sticky top-[64px] z-30 border-b border-[#252E30]/10 bg-[#FAF7F3]/95 backdrop-blur-sm">
        <Container className="max-w-5xl">
          <nav
            aria-label="Setup progress"
            className="flex items-center gap-1.5 overflow-x-auto py-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:gap-3"
          >
            {progressSteps.map((step, idx) => (
              <div key={step.id} className="flex shrink-0 items-center gap-1.5 sm:gap-3">
                <button
                  type="button"
                  disabled={!step.unlocked}
                  onClick={() => step.unlocked && scrollToRef(step.ref, { delay: 0, force: true })}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    step.active
                      ? 'bg-[#236B79] text-[#FAF7F3]'
                      : step.done
                        ? 'bg-[#E6F0F2] text-[#236B79] hover:bg-[#D5E6EA]'
                        : 'text-[#526063]/65'
                  } disabled:cursor-default`}
                >
                  {step.done && !step.active ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span className="tabular-nums">{idx + 1}.</span>
                  )}
                  <span>{step.label}</span>
                </button>
                {idx < progressSteps.length - 1 && (
                  <span className="h-px w-3 bg-[#252E30]/15 sm:w-5" aria-hidden="true" />
                )}
              </div>
            ))}
          </nav>
        </Container>
      </div>

      {/* ── GUIDED SETUP FORM ──────────────────────────────────────── */}
      <form onSubmit={onStartTest} className="pb-20 pt-10 sm:pt-14">
        <Container className="max-w-5xl space-y-12 sm:space-y-16">
          {/* ── QUICK PRACTICE PRESETS ─────────────────────────────── */}
          {onApplyPreset && (
            <section aria-labelledby="typing-presets-title">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 id="typing-presets-title" className="font-display text-xl font-semibold text-[#252E30] sm:text-2xl">
                    {t('Quick Practice Presets', 'Quick Practice Presets')}
                  </h2>
                  <p className="mt-1 text-xs text-[#526063] sm:text-sm">
                    {t(
                      'Practice presets using the standard wizard settings (not official examination simulations).',
                      'Ye practice presets hain (official exam simulation nahi).'
                    )}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PRACTICE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      userScrolledManuallyRef.current = false;
                      onApplyPreset(preset);
                      setHasChosenLanguage(true);
                      if (preset.language === 'hindi') setHasChosenHindiMode(true);
                      setHasChosenDifficulty(true);
                      setHasChosenSession(true);
                      scrollToRef(passageRef, { delay: 180, force: true });
                    }}
                    className="flex flex-col justify-between rounded-2xl border border-[#252E30]/15 bg-white p-4 text-left transition-colors duration-200 hover:border-[#236B79] hover:bg-[#F4E9DF]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
                  >
                    <span className="font-display text-sm font-semibold text-[#252E30]">
                      {t(preset.title, preset.hiTitle)}
                    </span>
                    <span className="mt-1.5 text-xs tabular-nums text-[#526063]">
                      {preset.meta}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* ── 2. LANGUAGE SELECTION ──────────────────────────────── */}
          <section ref={languageRef} id="typing-language-section" className="scroll-mt-36">
            <div className="mb-5">
              <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
                1. Choose Your Language
              </h2>
              <p className="mt-1.5 text-sm text-[#526063]">
                Select the typing language you want to practise. You can change this anytime.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  id: 'english',
                  title: 'English',
                  subtitle: 'Standard QWERTY layout for office and examination practice.',
                },
                {
                  id: 'hindi',
                  title: 'Hindi',
                  subtitle: 'Devanagari typing in Mangal (InScript) or Kruti Dev 010 (Remington).',
                },
              ].map((item) => {
                const selected = hasChosenLanguage && language === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
                    aria-pressed={selected}
                    onClick={() => handleSelectLanguage(item.id)}
                    className={`group flex flex-col justify-between rounded-3xl border p-6 text-left transition-colors sm:p-8 ${
                      selected
                        ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3]'
                        : 'border-[#252E30]/16 bg-white text-[#252E30] hover:border-[#236B79]/60 hover:bg-[#F4E9DF]/45'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                        {item.title}
                      </span>
                      <span
                        className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          selected
                            ? 'border-[#FAF7F3] bg-[#FAF7F3] text-[#236B79]'
                            : 'border-[#252E30]/25 bg-transparent'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      </span>
                    </div>
                    <p
                      className={`mt-3 text-sm leading-relaxed ${
                        selected ? 'text-[#F4E9DF]/90' : 'text-[#526063]'
                      }`}
                    >
                      {item.subtitle}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* ── 3. HINDI KEYBOARD MODE & MAPPING REFERENCE ─────────── */}
          {showHindiMode && (
            <motion.section
              ref={hindiModeRef}
              id="typing-hindi-mode-section"
              className="scroll-mt-28 rounded-3xl border border-[#252E30]/14 bg-[#F4E9DF]/55 p-5 sm:p-8"
              {...sectionAnim}
            >
              <div className="mb-6">
                <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
                  2. Choose Hindi Typing Mode &amp; Keyboard Layout
                </h2>
                <p className="mt-1.5 text-sm text-[#526063]">
                  Review the exact key mapping below before selecting your preferred layout. Click any keyboard diagram to zoom.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {HINDI_LAYOUTS.map((layout) => {
                  const meta = KEYBOARD_META[layout.id];
                  const selected = hasChosenHindiMode && hindiLayout === layout.id;

                  return (
                    <div
                      key={layout.id}
                      className={`min-w-0 flex flex-col rounded-2xl border bg-white p-4 transition-colors sm:p-5 ${
                        selected
                          ? 'border-[#236B79] ring-2 ring-[#236B79]/20'
                          : 'border-[#252E30]/16'
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleSelectHindiMode(layout.id)}
                        className="flex w-full items-start justify-between gap-3 text-left"
                      >
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-semibold text-[#252E30]">
                            {layout.label}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#526063] sm:text-sm">
                            {layout.description}
                          </p>
                        </div>
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3]'
                              : 'border-[#252E30]/25 bg-[#FAF7F3]'
                          }`}
                        >
                          {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                      </button>

                      {/* Keyboard Reference Image (horizontally scrollable on mobile, clickable to zoom) */}
                      <div className="mt-4 w-full max-w-full overflow-x-auto rounded-xl border border-[#252E30]/12 bg-[#FAF7F3] p-2">
                        <button
                          type="button"
                          onClick={() => setModalLayout(meta)}
                          aria-label={`Zoom ${meta.title}`}
                          className="block w-[540px] cursor-zoom-in text-left sm:w-full"
                        >
                          <img
                            src={meta.imageSrc}
                            alt={meta.title}
                            loading="lazy"
                            className="h-auto w-full rounded-lg"
                          />
                        </button>
                      </div>

                      <p className="mt-2.5 text-xs text-[#526063]">{meta.note}</p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 pt-3.5">
                        <button
                          type="button"
                          onClick={() => setModalLayout(meta)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#236B79] underline-offset-4 hover:underline"
                        >
                          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View Keyboard Layout</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectHindiMode(layout.id)}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                            selected
                              ? 'bg-[#236B79] text-[#FAF7F3]'
                              : 'border border-[#252E30]/20 bg-[#FAF7F3] text-[#252E30] hover:bg-[#E6F0F2]'
                          }`}
                        >
                          {selected ? `Selected: ${layout.label}` : `Use ${layout.label}`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* ── 4. DIFFICULTY SELECTION ────────────────────────────── */}
          {showDifficulty && (
            <motion.section
              ref={difficultyRef}
              id="typing-difficulty-section"
              className="scroll-mt-36"
              {...sectionAnim}
            >
              <div className="mb-5">
                <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
                  {language === 'hindi' ? '3. Select Difficulty' : '2. Select Difficulty'}
                </h2>
                <p className="mt-1.5 text-sm text-[#526063]">
                  Pick a passage level that matches your current typing comfort.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {DIFFICULTY_LEVELS.map((lvl) => {
                  const selected = hasChosenDifficulty && difficulty === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectDifficulty(lvl.id)}
                      className={`rounded-2xl border p-5 text-left transition-colors ${
                        selected
                          ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3]'
                          : 'border-[#252E30]/16 bg-white text-[#252E30] hover:border-[#236B79]/60 hover:bg-[#F4E9DF]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-lg font-semibold">{lvl.label}</span>
                        {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      </div>
                      <p
                        className={`mt-1.5 text-xs leading-relaxed ${
                          selected ? 'text-[#F4E9DF]/90' : 'text-[#526063]'
                        }`}
                      >
                        {lvl.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* ── 5. SESSION TYPE ────────────────────────────────────── */}
          {showSession && (
            <motion.section
              ref={sessionRef}
              id="typing-session-section"
              className="scroll-mt-36"
              {...sectionAnim}
            >
              <div className="mb-5">
                <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
                  {language === 'hindi' ? '4. Choose Session Type' : '3. Choose Session Type'}
                </h2>
                <p className="mt-1.5 text-sm text-[#526063]">
                  Practise freely without a countdown, or take a timed examination-style test.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    id: 'practice',
                    title: 'Practice',
                    description: 'Learn at your own pace with no countdown pressure.',
                  },
                  {
                    id: 'test',
                    title: 'Typing Test',
                    description: 'Complete a timed examination-style session with live speed & accuracy.',
                  },
                ].map((item) => {
                  const selected = hasChosenSession && mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectSession(item.id)}
                      className={`rounded-2xl border p-6 text-left transition-colors ${
                        selected
                          ? 'border-[#252E30] bg-[#252E30] text-[#FAF7F3]'
                          : 'border-[#252E30]/16 bg-white text-[#252E30] hover:border-[#252E30]/45 hover:bg-[#F4E9DF]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xl font-semibold">{item.title}</span>
                        {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      </div>
                      <p
                        className={`mt-1.5 text-sm leading-relaxed ${
                          selected ? 'text-[#F4E9DF]/85' : 'text-[#526063]'
                        }`}
                      >
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* ── 6. PASSAGE, DURATION & START ───────────────────────── */}
          {showPassage && (
            <motion.section
              ref={passageRef}
              id="typing-passage-section"
              className="scroll-mt-28 rounded-3xl border border-[#252E30]/16 bg-white p-6 sm:p-8"
              {...sectionAnim}
            >
              <div className="border-b border-[#252E30]/12 pb-5">
                <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
                  {language === 'hindi' ? '5. Passage & Duration' : '4. Passage & Duration'}
                </h2>
                <p className="mt-1.5 text-sm text-[#526063]">
                  Select a passage from the library or paste your own text, then start typing.
                </p>
              </div>

              {setupError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                >
                  {setupError}
                </div>
              )}

              {/* Passage Library Cards */}
              <div className="mt-6">
                <span className="block text-sm font-semibold text-[#252E30]">
                  Available Passages
                </span>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {availablePassages.map((p, idx) => {
                    const isSelected = !customPassageText.trim() && selectedPassageId === p.id;
                    const words = countWords(p.text);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          onSelectPassage(p.id);
                          onCustomPassageChange('');
                        }}
                        className={`rounded-2xl border p-4 text-left transition-colors ${
                          isSelected
                            ? 'border-[#236B79] bg-[#E6F0F2]/75 text-[#252E30]'
                            : 'border-[#252E30]/14 bg-[#FAF7F3]/70 text-[#252E30] hover:border-[#236B79]/45'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-[#252E30]">
                            {idx + 1}. {p.title}
                          </p>
                          <span className="shrink-0 text-xs font-medium text-[#236B79] tabular-nums">
                            {words} words
                          </span>
                        </div>
                        <p className="mt-1 text-xs capitalize text-[#526063]">
                          {language} · {difficulty}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Expandable Custom Passage */}
              <div className="mt-6 border-t border-[#252E30]/10 pt-5">
                <button
                  type="button"
                  aria-expanded={customExpanded}
                  onClick={() => setCustomExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#236B79] hover:underline"
                >
                  <span>Use your own passage</span>
                  {customExpanded ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>

                {customExpanded && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="custom-passage" className="block text-xs font-medium text-[#526063]">
                        Paste custom text (overrides library selection when non-empty)
                      </label>
                      <span className="text-xs text-[#526063] tabular-nums">
                        {customWords} {customWords === 1 ? 'word' : 'words'} · {customChars} chars
                      </span>
                    </div>
                    <textarea
                      id="custom-passage"
                      rows={4}
                      value={customPassageText}
                      onChange={(e) => onCustomPassageChange(e.target.value)}
                      placeholder="Paste your own paragraph here to practice with custom text..."
                      className="mt-2 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3]/50 p-3.5 text-sm text-[#252E30] placeholder:text-[#526063]/60 focus:border-[#31869B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
                    />
                  </div>
                )}
              </div>

              {/* Student Name + Duration */}
              <div className="mt-6 grid gap-5 border-t border-[#252E30]/10 pt-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="student-name" className="block text-sm font-semibold text-[#252E30]">
                    Student Name (Optional)
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => onStudentNameChange(e.target.value)}
                    placeholder="Enter your name"
                    className="mt-2 min-h-11 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3]/50 px-4 text-sm text-[#252E30] placeholder:text-[#526063]/60 focus:border-[#31869B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
                  />
                </div>

                <div>
                  <label htmlFor="test-duration" className="block text-sm font-semibold text-[#252E30]">
                    {mode === 'practice' ? 'Session Duration' : 'Test Duration'}
                  </label>
                  {mode === 'practice' ? (
                    <div className="mt-2 flex min-h-11 items-center rounded-xl border border-[#252E30]/15 bg-[#FAF7F3] px-4 text-sm text-[#526063]">
                      Unlimited (Untimed Practice)
                    </div>
                  ) : (
                    <select
                      id="test-duration"
                      value={durationSeconds}
                      onChange={(e) => onDurationChange(Number(e.target.value))}
                      className="mt-2 h-11 w-full rounded-xl border border-[#252E30]/20 bg-[#FAF7F3]/50 px-3.5 py-2 text-sm text-[#252E30] focus:border-[#31869B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#31869B]/20"
                    >
                      {DURATION_OPTIONS.map((opt) => (
                        <option key={opt.seconds} value={opt.seconds}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {/* Start CTA */}
              <div className="mt-8 flex flex-col gap-3 border-t border-[#252E30]/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#526063]">
                  A physical keyboard is recommended for examination-style typing tests.
                </p>
                <button
                  type="submit"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#F59E0B] px-8 py-3 text-sm font-semibold text-[#252E30] transition-colors duration-200 hover:bg-[#D97706] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
                >
                  <span>{mode === 'test' ? t('Start Test', 'Test Start Karein') : t('Start Practice', 'Practice Start Karein')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.section>
          )}
        </Container>
      </form>

      <KeyboardLayoutModal layout={modalLayout} onClose={() => setModalLayout(null)} />
    </div>
  );
}
