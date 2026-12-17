import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import DurationSelector from '../components/typing/DurationSelector.jsx';
import TypingStats from '../components/typing/TypingStats.jsx';
import TypingPassage from '../components/typing/TypingPassage.jsx';
import TypingInput from '../components/typing/TypingInput.jsx';
import TypingResult from '../components/typing/TypingResult.jsx';
import {
  DEFAULT_DURATION_SECONDS,
  DEFAULT_TARGET_WPM,
  DIFFICULTY_LEVELS,
  HINDI_LAYOUTS,
  analyzeCharacterErrors,
  calculateTargetComparison,
  calculateTypingStats,
  getPassagesForConfig,
  getRandomPassage,
} from '../utils/typingUtils.js';
import {
  savePracticeResult,
} from '../utils/typingHistory.js';

const viewEase = [0.22, 1, 0.36, 1];

export default function TypingTest() {
  const shouldReduceMotion = useReducedMotion();

  // Flow view: 'language' | 'setup' | 'session' | 'result'
  const [view, setView] = useState('language');

  const [language, setLanguage] = useState('english'); // 'english' | 'hindi'
  const [hindiLayout, setHindiLayout] = useState('mangal'); // 'mangal' | 'krutidev'
  const [difficulty, setDifficulty] = useState('basic'); // 'basic' | 'standard' | 'advanced'
  const [mode, setMode] = useState('practice'); // 'practice' | 'test'

  const [durationSeconds, setDurationSeconds] = useState(DEFAULT_DURATION_SECONDS);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_DURATION_SECONDS);
  const [practiceElapsed, setPracticeElapsed] = useState(0);

  const availablePassages = useMemo(
    () => getPassagesForConfig({ language, difficulty }),
    [language, difficulty]
  );

  const [selectedPassageId, setSelectedPassageId] = useState(() => availablePassages[0]?.id || '');
  const [passage, setPassage] = useState(() => availablePassages[0]?.text || '');
  const [typedText, setTypedText] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'finished'
  const [history, setHistory] = useState([]);

  const inputRef = useRef(null);
  const latestInputRef = useRef({ passage, typedText });
  const savedRunRef = useRef(false);

  useEffect(() => {
    latestInputRef.current = { passage, typedText };
  }, [passage, typedText]);

  // Warn before accidentally closing/refreshing during an active typing session
  useEffect(() => {
    if (view !== 'session' || status !== 'running') return undefined;

    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [view, status]);

  const focusInput = useCallback(() => {
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const resetSessionState = useCallback(
    ({ nextPassageText = passage, nextDuration = durationSeconds, shouldFocus = false } = {}) => {
      setDurationSeconds(nextDuration);
      setTimeLeft(nextDuration);
      setPracticeElapsed(0);
      setPassage(nextPassageText);
      setTypedText('');
      setStatus('idle');
      setHistory([]);
      savedRunRef.current = false;
      if (shouldFocus) focusInput();
    },
    [passage, durationSeconds, focusInput]
  );

  const handleSelectLanguage = (langId) => {
    setLanguage(langId);
    const pool = getPassagesForConfig({ language: langId, difficulty });
    setSelectedPassageId(pool[0]?.id || '');
    setPassage(pool[0]?.text || '');
    setView('setup');
  };

  const handleSelectDifficulty = (diffId) => {
    setDifficulty(diffId);
    const pool = getPassagesForConfig({ language, difficulty: diffId });
    setSelectedPassageId(pool[0]?.id || '');
    setPassage(pool[0]?.text || '');
  };

  const startPassage = (passageObj) => {
    const target = passageObj || availablePassages[0];
    if (!target) return;
    setSelectedPassageId(target.id);
    resetSessionState({ nextPassageText: target.text, shouldFocus: true });
    setView('session');
  };

  const handleExitSession = () => {
    if (status === 'running') {
      const ok = window.confirm('Leave the current session? Your current typing progress will be reset.');
      if (!ok) return;
    }
    resetSessionState({ shouldFocus: false });
    setView('setup');
  };

  // Timer effect
  useEffect(() => {
    if (view !== 'session' || status !== 'running') return undefined;

    const intervalId = window.setInterval(() => {
      if (mode === 'test') {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setStatus('finished');
            setView('result');
            return 0;
          }
          return prev - 1;
        });
      } else {
        setPracticeElapsed((prev) => prev + 1);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [view, status, mode]);

  const activeElapsed = mode === 'test' ? durationSeconds - timeLeft : practiceElapsed;

  useEffect(() => {
    if (view !== 'session' && view !== 'result') return;
    if (status !== 'running' && status !== 'finished') return;
    if (activeElapsed <= 0) return;

    const { passage: currentPassage, typedText: currentTyped } = latestInputRef.current;
    const effectiveDuration = mode === 'test' ? durationSeconds : Math.max(1, practiceElapsed);
    const effectiveTimeLeft = mode === 'test' ? timeLeft : 0;

    const snapshot = calculateTypingStats({
      passage: currentPassage,
      typedText: currentTyped,
      durationSeconds: effectiveDuration,
      timeLeft: effectiveTimeLeft,
    });

    setHistory((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].second >= activeElapsed) {
        return prev;
      }
      const prevIncorrect = prev.length > 0 ? prev[prev.length - 1].incorrectChars : 0;
      const newErrors = Math.max(0, snapshot.incorrectChars - prevIncorrect);
      return [
        ...prev,
        {
          second: activeElapsed,
          wpm: snapshot.wpm,
          rawWpm: snapshot.rawWpm,
          accuracy: snapshot.accuracy,
          correctChars: snapshot.correctChars,
          incorrectChars: snapshot.incorrectChars,
          totalTyped: snapshot.totalTyped,
          newErrors,
        },
      ];
    });
  }, [view, activeElapsed, status, mode, durationSeconds, timeLeft, practiceElapsed]);

  const handleInputChange = useCallback(
    (nextValue) => {
      if (status === 'finished') return;

      if (status === 'idle' && nextValue.length > 0) {
        setStatus('running');
      }

      if (nextValue.length >= passage.length - 10) {
        const nextChunk = getRandomPassage(passage, { language, difficulty });
        if (nextChunk) {
          setPassage((prev) => `${prev} ${nextChunk}`);
        }
      }

      setTypedText(nextValue);
    },
    [passage, status, language, difficulty]
  );

  const handleSubmitSession = () => {
    setStatus('finished');
    setView('result');
  };

  const effectiveDurationForStats = mode === 'test' ? durationSeconds : Math.max(1, practiceElapsed);
  const effectiveTimeLeftForStats = mode === 'test' ? timeLeft : 0;

  const stats = useMemo(
    () =>
      calculateTypingStats({
        passage,
        typedText,
        durationSeconds: effectiveDurationForStats,
        timeLeft: effectiveTimeLeftForStats,
      }),
    [passage, typedText, effectiveDurationForStats, effectiveTimeLeftForStats]
  );

  const targetComparison = useMemo(
    () =>
      calculateTargetComparison({
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        targetWpm: DEFAULT_TARGET_WPM,
      }),
    [stats.wpm, stats.accuracy]
  );

  const errorAnalysis = useMemo(
    () =>
      status === 'finished'
        ? analyzeCharacterErrors(passage, typedText)
        : { totalErrors: 0, topMistyped: [] },
    [status, passage, typedText]
  );

  useEffect(() => {
    if (status !== 'finished' || savedRunRef.current) return;
    savedRunRef.current = true;

    if (stats.totalTyped === 0) return;

    savePracticeResult({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      durationSeconds: stats.durationSeconds,
      wpm: stats.wpm,
      grossWpm: stats.grossWpm,
      accuracy: stats.accuracy,
      targetWpm: DEFAULT_TARGET_WPM,
      targetAchieved: targetComparison.targetAchieved,
    });
  }, [status, stats, targetComparison.targetAchieved]);

  const handleTryAgain = () => {
    const current = availablePassages.find((p) => p.id === selectedPassageId) || availablePassages[0];
    resetSessionState({ nextPassageText: current?.text || passage, shouldFocus: true });
    setView('session');
  };

  const handleNextPassage = () => {
    const currentIdx = availablePassages.findIndex((p) => p.id === selectedPassageId);
    const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % availablePassages.length : 0;
    const nextPassage = availablePassages[nextIdx] || availablePassages[0];
    if (nextPassage) {
      startPassage(nextPassage);
    }
  };

  const languageLabel =
    language === 'hindi'
      ? `Hindi (${hindiLayout === 'mangal' ? 'Mangal' : 'Kruti Dev 010'})`
      : 'English';

  const difficultyLabel =
    DIFFICULTY_LEVELS.find((d) => d.id === difficulty)?.label || 'Basic';

  return (
    <>
      <Seo
        title="Typing Practice"
        path="/typing-test"
        description="Minimal, exam-oriented English and Hindi (Mangal & Kruti Dev 010) typing practice and timed typing tests."
      />

      <section className="min-h-[calc(100svh-140px)] bg-[#FAF7F3] py-10 sm:py-14">
        <Container className="max-w-4xl">
          <motion.div
            key={view}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: viewEase }}
          >
            {/* ── VIEW 1: LANGUAGE SELECTION ────────────────────────────── */}
            {view === 'language' && (
              <div>
                <header className="max-w-xl">
                  <h1 className="font-display text-3xl font-semibold tracking-tight text-[#252E30] sm:text-4xl">
                    Typing Practice
                  </h1>
                  <p className="mt-2 text-base text-[#526063] sm:text-lg">
                    Choose a language to begin.
                  </p>
                </header>

                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleSelectLanguage('english')}
                    className="group flex flex-col justify-between rounded-3xl border border-[#252E30]/18 bg-white p-7 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#236B79] hover:bg-[#F4E9DF]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] sm:p-9"
                  >
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
                        English
                      </h2>
                      <p className="mt-2 text-sm text-[#526063]">
                        Standard QWERTY typing practice and timed tests.
                      </p>
                    </div>
                    <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#236B79]">
                      <span>Select English</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectLanguage('hindi')}
                    className="group flex flex-col justify-between rounded-3xl border border-[#252E30]/18 bg-white p-7 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#236B79] hover:bg-[#F4E9DF]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] sm:p-9"
                  >
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
                        Hindi
                      </h2>
                      <p className="mt-2 text-sm text-[#526063]">
                        Devanagari typing in Mangal or Kruti Dev 010.
                      </p>
                    </div>
                    <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#236B79]">
                      <span>Select Hindi</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </button>
                </div>

                <p className="mt-6 text-xs text-[#526063] sm:hidden">
                  A physical keyboard is recommended for examination-style typing tests.
                </p>
              </div>
            )}

            {/* ── VIEW 2: SETTINGS & PASSAGE LIST ───────────────────────── */}
            {view === 'setup' && (
              <div className="space-y-8">
                <div>
                  <button
                    type="button"
                    onClick={() => setView('language')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#526063] transition-colors hover:text-[#236B79]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Change language</span>
                  </button>
                  <h1 className="mt-3 font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
                    {language === 'hindi' ? 'Hindi Typing Practice' : 'English Typing Practice'}
                  </h1>
                </div>

                {/* Hindi Keyboard Mode (Only when Hindi is selected) */}
                {language === 'hindi' && (
                  <section aria-labelledby="hindi-mode-heading">
                    <h2 id="hindi-mode-heading" className="text-sm font-semibold text-[#252E30]">
                      Hindi Typing Mode
                    </h2>
                    <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                      {HINDI_LAYOUTS.map((layout) => {
                        const selected = hindiLayout === layout.id;
                        return (
                          <button
                            key={layout.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setHindiLayout(layout.id)}
                            className={`rounded-2xl border p-4 text-left transition-colors ${
                              selected
                                ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3]'
                                : 'border-[#252E30]/16 bg-white text-[#252E30] hover:border-[#252E30]/40'
                            }`}
                          >
                            <p className="text-base font-semibold">{layout.label}</p>
                            <p
                              className={`mt-1 text-xs ${
                                selected ? 'text-[#F4E9DF]/90' : 'text-[#526063]'
                              }`}
                            >
                              {layout.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Difficulty Selection */}
                <section aria-labelledby="difficulty-heading">
                  <h2 id="difficulty-heading" className="text-sm font-semibold text-[#252E30]">
                    Difficulty
                  </h2>
                  <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
                    {DIFFICULTY_LEVELS.map((lvl) => {
                      const selected = difficulty === lvl.id;
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleSelectDifficulty(lvl.id)}
                          className={`rounded-2xl border p-4 text-left transition-colors ${
                            selected
                              ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3]'
                              : 'border-[#252E30]/16 bg-white text-[#252E30] hover:border-[#252E30]/40'
                          }`}
                        >
                          <p className="text-base font-semibold">{lvl.label}</p>
                          <p
                            className={`mt-1 text-xs ${
                              selected ? 'text-[#F4E9DF]/90' : 'text-[#526063]'
                            }`}
                          >
                            {lvl.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Practice Type */}
                <section aria-labelledby="mode-heading" className="space-y-4">
                  <div>
                    <h2 id="mode-heading" className="text-sm font-semibold text-[#252E30]">
                      Practice Type
                    </h2>
                    <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        aria-pressed={mode === 'practice'}
                        onClick={() => setMode('practice')}
                        className={`rounded-2xl border p-4 text-left transition-colors ${
                          mode === 'practice'
                            ? 'border-[#252E30] bg-[#252E30] text-[#FAF7F3]'
                            : 'border-[#252E30]/16 bg-white text-[#252E30] hover:border-[#252E30]/40'
                        }`}
                      >
                        <p className="text-base font-semibold">Practice</p>
                        <p
                          className={`mt-1 text-xs ${
                            mode === 'practice' ? 'text-[#F4E9DF]/85' : 'text-[#526063]'
                          }`}
                        >
                          Untimed session focused on accuracy.
                        </p>
                      </button>

                      <button
                        type="button"
                        aria-pressed={mode === 'test'}
                        onClick={() => setMode('test')}
                        className={`rounded-2xl border p-4 text-left transition-colors ${
                          mode === 'test'
                            ? 'border-[#252E30] bg-[#252E30] text-[#FAF7F3]'
                            : 'border-[#252E30]/16 bg-white text-[#252E30] hover:border-[#252E30]/40'
                        }`}
                      >
                        <p className="text-base font-semibold">Typing Test</p>
                        <p
                          className={`mt-1 text-xs ${
                            mode === 'test' ? 'text-[#F4E9DF]/85' : 'text-[#526063]'
                          }`}
                        >
                          Timed examination-style session with result summary.
                        </p>
                      </button>
                    </div>
                  </div>

                  {mode === 'test' && (
                    <div className="rounded-2xl border border-[#252E30]/14 bg-[#F4E9DF]/55 p-4">
                      <DurationSelector
                        selectedDuration={durationSeconds}
                        onSelectDuration={(sec) => {
                          setDurationSeconds(sec);
                          setTimeLeft(sec);
                        }}
                      />
                    </div>
                  )}
                </section>

                {/* Passage List */}
                <section aria-labelledby="passages-heading">
                  <h2 id="passages-heading" className="text-sm font-semibold text-[#252E30]">
                    Select a Passage
                  </h2>
                  <ul className="mt-2.5 divide-y divide-[#252E30]/12 overflow-hidden rounded-2xl border border-[#252E30]/16 bg-white">
                    {availablePassages.map((item, idx) => {
                      const wordCount = item.text.trim().split(/\s+/).length;
                      return (
                        <li
                          key={item.id}
                          className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="font-semibold text-[#252E30]">
                              {idx + 1}. {item.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#526063]">
                              {difficultyLabel} · ~{wordCount} words
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => startPassage(item)}
                            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#252E30] px-5 py-2 text-sm font-semibold text-[#FAF7F3] transition-colors hover:bg-[#236B79]"
                          >
                            <span>Start</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <p className="text-xs text-[#526063] sm:hidden">
                  A physical keyboard is recommended for examination-style typing tests.
                </p>
              </div>
            )}

            {/* ── VIEW 3: DISTRACTION-FREE TYPING SCREEN ────────────────── */}
            {view === 'session' && (
              <div className="space-y-5">
                {/* Compact Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#252E30]/14 bg-[#F4E9DF]/65 px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#252E30]">
                    <span className="font-semibold">{languageLabel}</span>
                    <span className="text-[#526063]">·</span>
                    <span>{difficultyLabel}</span>
                    <span className="text-[#526063]">·</span>
                    <span>{mode === 'test' ? 'Typing Test' : 'Practice'}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => resetSessionState({ shouldFocus: true })}
                      className="text-sm font-medium text-[#236B79] hover:text-[#252E30]"
                    >
                      Restart
                    </button>
                    <button
                      type="button"
                      onClick={handleExitSession}
                      className="text-sm font-medium text-[#526063] hover:text-[#252E30]"
                    >
                      Exit
                    </button>
                  </div>
                </div>

                {/* Live Statistics */}
                <TypingStats
                  timeValue={mode === 'test' ? timeLeft : practiceElapsed}
                  isCountdown={mode === 'test'}
                  wpm={stats.wpm}
                  accuracy={stats.accuracy}
                  status={status}
                />

                {/* Passage */}
                <TypingPassage
                  passage={passage}
                  typedText={typedText}
                  status={status}
                  onFocusInput={focusInput}
                />

                {/* Typing Input & Controls */}
                <TypingInput
                  value={typedText}
                  onChange={handleInputChange}
                  disabled={status === 'finished'}
                  status={status}
                  mode={mode}
                  inputRef={inputRef}
                  onSubmit={handleSubmitSession}
                  onRestart={() =>
                    resetSessionState({
                      nextPassageText:
                        availablePassages.find((p) => p.id === selectedPassageId)?.text || passage,
                      shouldFocus: true,
                    })
                  }
                  onChangePassage={handleExitSession}
                />
              </div>
            )}

            {/* ── VIEW 4: RESULT SCREEN ─────────────────────────────────── */}
            {view === 'result' && (
              <TypingResult
                stats={stats}
                history={history}
                targetComparison={targetComparison}
                errorAnalysis={errorAnalysis}
                mode={mode}
                onTryAgain={handleTryAgain}
                onNextPassage={handleNextPassage}
                onBackToPractice={() => {
                  resetSessionState({ shouldFocus: false });
                  setView('setup');
                }}
              />
            )}
          </motion.div>
        </Container>
      </section>
    </>
  );
}
