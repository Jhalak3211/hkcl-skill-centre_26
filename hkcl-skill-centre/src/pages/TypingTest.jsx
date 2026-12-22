import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Download, Eye, EyeOff } from 'lucide-react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import TypingStats from '../components/typing/TypingStats.jsx';
import TypingPassage from '../components/typing/TypingPassage.jsx';
import TypingInput from '../components/typing/TypingInput.jsx';
import TypingResult from '../components/typing/TypingResult.jsx';
import TypingSetupFlow from '../components/typing/TypingSetupFlow.jsx';
import PracticeHistory from '../components/typing/PracticeHistory.jsx';
import TypingPassBanner from '../components/typing/TypingPassBanner.jsx';
import {
  DEFAULT_DURATION_SECONDS,
  DEFAULT_TARGET_WPM,
  DIFFICULTY_LEVELS,
  analyzeCharacterErrors,
  calculateTargetComparison,
  calculateTypingStats,
  getPassagesForConfig,
  getRandomPassage,
} from '../utils/typingUtils.js';
import { normalizeKrutiDevInput } from '../utils/krutiDevMapper.js';
import { apiRequest } from '../services/api.js';
import {
  clearPracticeHistory,
  loadPracticeHistory,
  savePracticeResult,
} from '../utils/typingHistory.js';

const viewEase = [0.22, 1, 0.36, 1];
const DIFF_TO_API = { basic: 'easy', standard: 'medium', advanced: 'hard' };

export default function TypingTest() {
  const shouldReduceMotion = useReducedMotion();

  // Flow view: 'setup' | 'session' | 'result'
  const [view, setView] = useState('setup');

  // Setup state
  const [studentName, setStudentName] = useState('');
  const [language, setLanguage] = useState('english'); // 'english' | 'hindi'
  const [hindiLayout, setHindiLayout] = useState('mangal'); // 'mangal' | 'krutidev'
  const [difficulty, setDifficulty] = useState('basic'); // 'basic' | 'standard' | 'advanced'
  const [mode, setMode] = useState('test'); // 'practice' | 'test'
  const [durationSeconds, setDurationSeconds] = useState(DEFAULT_DURATION_SECONDS);
  const [customPassageText, setCustomPassageText] = useState('');
  const [setupError, setSetupError] = useState('');

  const [dbPassages, setDbPassages] = useState([]);
  const [dbFonts, setDbFonts] = useState([]);
  const [selectedFontId, setSelectedFontId] = useState('');
  const [activeStudent, setActiveStudent] = useState(null);
  const [demoStatus, setDemoStatus] = useState(null);
  const [demoBlockedMessage, setDemoBlockedMessage] = useState('');

  // Silently check existing student HttpOnly cookie session & server-side daily demo status
  useEffect(() => {
    let cancelled = false;

    apiRequest('/typing/auth/me')
      .then((res) => {
        if (cancelled) return;
        if (res?.authenticated) {
          setActiveStudent({
            studentId: res.studentId,
            studentName: res.studentName,
            validUntil: res.validUntil,
          });
          setDemoBlockedMessage('');
        }
      })
      .catch(() => {
        // Not logged in — check server-side daily free demo status
        if (cancelled) return;
        apiRequest('/typing/demo/status')
          .then((d) => {
            if (!cancelled && d?.success) {
              setDemoStatus({ used: d.used, remaining: d.remaining, limit: d.limit, date: d.date });
            }
          })
          .catch(() => {});
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch published passages (server checks HttpOnly student cookie or Bearer header) & active fonts
  useEffect(() => {
    let cancelled = false;
    const headers = activeStudent?.studentToken
      ? { Authorization: `Bearer ${activeStudent.studentToken}` }
      : undefined;

    apiRequest('/typing/passages', headers ? { headers } : undefined)
      .then((res) => {
        if (!cancelled && res?.success && Array.isArray(res.passages)) {
          setDbPassages(res.passages);
        }
      })
      .catch(() => {
        // Gracefully fall back to static passages
      });
    apiRequest('/typing/fonts')
      .then((res) => {
        if (!cancelled && res?.success && Array.isArray(res.fonts)) {
          setDbFonts(res.fonts);
        }
      })
      .catch(() => {
        // Gracefully fall back to system/default fonts
      });
    return () => {
      cancelled = true;
    };
  }, [activeStudent]);

  const handleStudentLoggedIn = useCallback((studentData) => {
    setActiveStudent(studentData);
    setDemoBlockedMessage('');
  }, []);

  const handleStudentLogout = useCallback(async () => {
    try {
      await apiRequest('/typing/auth/logout', { method: 'POST' });
    } catch {
      // Clear local state regardless
    }
    setActiveStudent(null);
    setDurationSeconds(60);
    apiRequest('/typing/demo/status')
      .then((d) => {
        if (d?.success) setDemoStatus({ used: d.used, remaining: d.remaining, limit: d.limit, date: d.date });
      })
      .catch(() => {});
  }, []);

  const availableFonts = useMemo(() => {
    const apiLang = language === 'hindi' ? 'hi' : 'en';
    return dbFonts.filter((f) => f.language === apiLang || f.language === 'both');
  }, [dbFonts, language]);

  const activeFont = useMemo(() => {
    if (availableFonts.length === 0) return null;
    return (
      availableFonts.find((f) => f._id === selectedFontId) ||
      availableFonts.find((f) => f.isDefault) ||
      availableFonts[0]
    );
  }, [availableFonts, selectedFontId]);

  const activeFontFamily = activeFont?.cssFamily || '';

  // Dynamically inject stylesheet (<link>) or direct font file (@font-face) for selected font
  useEffect(() => {
    const url = (activeFont?.sourceUrl || '').trim();
    if (!url) return undefined;
    const isDirectFile = /\.(woff2?|ttf|otf)(\?.*)?$/i.test(url);

    if (isDirectFile) {
      const styleId = `hkcl-font-face-${activeFont._id}`;
      if (document.getElementById(styleId)) return undefined;
      const familyName = (activeFont.cssFamily.split(',')[0] || activeFont.name)
        .replace(/['"]/g, '')
        .trim();
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `@font-face { font-family: '${familyName}'; src: url('${url}'); font-display: swap; }`;
      document.head.appendChild(style);
      return undefined;
    }

    const linkId = `hkcl-font-link-${activeFont._id}`;
    if (document.getElementById(linkId)) return undefined;
    const link = document.createElement('link');
    link.id = linkId;
    link.rel = 'stylesheet';
    link.href = url;
    document.head.appendChild(link);
    return undefined;
  }, [activeFont]);

  const availablePassages = useMemo(() => {
    const apiLang = language === 'hindi' ? 'hi' : 'en';
    const apiDiff = DIFF_TO_API[difficulty] || 'medium';
    const matchingDb = dbPassages
      .filter((p) => p.language === apiLang && p.difficulty === apiDiff)
      .map((p) => ({
        id: `db-${p._id}`,
        title: p.title,
        text: p.content,
        category: p.category,
        wordCount: p.wordCount,
      }));
    if (matchingDb.length > 0) return matchingDb;
    return getPassagesForConfig({ language, difficulty });
  }, [dbPassages, language, difficulty]);

  const [selectedPassageId, setSelectedPassageId] = useState(() => availablePassages[0]?.id || '');

  // Active session state
  const [passage, setPassage] = useState(() => availablePassages[0]?.text || '');
  const [passageTitle, setPassageTitle] = useState(() => availablePassages[0]?.title || '');
  const [typedText, setTypedText] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'finished'
  const [timeLeft, setTimeLeft] = useState(DEFAULT_DURATION_SECONDS);
  const [practiceElapsed, setPracticeElapsed] = useState(0);
  const [deleteCount, setDeleteCount] = useState(0);
  const [backspaceCount, setBackspaceCount] = useState(0);
  const [history, setHistory] = useState([]);

  // Workspace controls (IndiaTyping-style)
  const [highlightEnabled, setHighlightEnabled] = useState(true);
  const [showIndicator, setShowIndicator] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [backspaceMode, setBackspaceMode] = useState('full'); // 'full' | 'word' | 'off'
  const [passageHidden, setPassageHidden] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [practiceHistory, setPracticeHistory] = useState(() => loadPracticeHistory());

  const inputRef = useRef(null);
  const latestInputRef = useRef({ passage, typedText });
  const savedRunRef = useRef(false);

  useEffect(() => {
    latestInputRef.current = { passage, typedText };
  }, [passage, typedText]);

  // Scroll to top cleanly when transitioning into active typing workspace or result screen
  useEffect(() => {
    if (view === 'session' || view === 'result') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [view]);

  // Warn before accidentally closing/refreshing tab during an active test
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
      inputRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const resetSessionState = useCallback(
    ({ nextPassageText, nextPassageTitle, nextDuration = durationSeconds, shouldFocus = false } = {}) => {
      setDurationSeconds(nextDuration);
      setTimeLeft(nextDuration);
      setPracticeElapsed(0);
      if (nextPassageText !== undefined) setPassage(nextPassageText);
      if (nextPassageTitle !== undefined) setPassageTitle(nextPassageTitle);
      setTypedText('');
      setStatus('idle');
      setDeleteCount(0);
      setBackspaceCount(0);
      setHistory([]);
      setPassageHidden(false);
      setConfirmExitOpen(false);
      savedRunRef.current = false;
      if (shouldFocus) focusInput();
    },
    [durationSeconds, focusInput]
  );

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    const pool = getPassagesForConfig({ language: nextLang, difficulty });
    setSelectedPassageId(pool[0]?.id || '');
    setSetupError('');
  };

  const handleDifficultyChange = (nextDiff) => {
    setDifficulty(nextDiff);
    const pool = getPassagesForConfig({ language, difficulty: nextDiff });
    setSelectedPassageId(pool[0]?.id || '');
    setSetupError('');
  };

  const handleApplyPreset = (preset) => {
    setLanguage(preset.language);
    setHindiLayout(preset.hindiLayout);
    setDifficulty(preset.difficulty);
    setMode(preset.mode);
    setDurationSeconds(preset.durationSeconds);
    setCustomPassageText('');
    const pool = getPassagesForConfig({
      language: preset.language,
      difficulty: preset.difficulty,
    });
    setSelectedPassageId(pool[0]?.id || '');
    setSetupError('');
  };

  const handleStartTest = async (e) => {
    e.preventDefault();
    const trimmedCustom = customPassageText.trim();

    let nextPassageText = '';
    let nextPassageTitle = '';

    if (trimmedCustom.length > 0) {
      if (trimmedCustom.length < 15) {
        setSetupError('Please paste at least 15 characters for a custom passage, or clear it to use a selected passage.');
        return;
      }
      nextPassageText = trimmedCustom.replace(/\s+/g, ' ');
      nextPassageTitle = 'Custom Passage';
    } else {
      const chosen =
        availablePassages.find((p) => p.id === selectedPassageId) || availablePassages[0];
      if (!chosen) {
        setSetupError('Please select a passage or paste custom text.');
        return;
      }
      nextPassageText = chosen.text;
      nextPassageTitle = chosen.title;
    }

    // Enforce server-side daily free demo cap on test start for non-logged-in users
    let effectiveDuration = durationSeconds;
    if (!activeStudent) {
      effectiveDuration = Math.min(durationSeconds, 60);
      try {
        const consumed = await apiRequest('/typing/demo/consume', { method: 'POST' });
        if (consumed?.success) {
          setDemoStatus({
            used: consumed.used,
            remaining: consumed.remaining,
            limit: consumed.limit,
            date: consumed.date,
          });
          setDemoBlockedMessage('');
        }
      } catch (err) {
        const msg =
          err?.message ||
          'You have used all free demo tests for today. Log in with your Student ID to continue.';
        if (err?.status === 429) {
          const limit = demoStatus?.limit ?? 1;
          setDemoStatus({ used: limit, remaining: 0, limit, date: demoStatus?.date });
          setDemoBlockedMessage(msg);
        }
        setSetupError(msg);
        return;
      }
    }

    setSetupError('');
    resetSessionState({
      nextPassageText,
      nextPassageTitle,
      nextDuration: effectiveDuration,
      shouldFocus: true,
    });
    setView('session');
  };

  const handleRequestExit = () => {
    if (status === 'running') {
      setConfirmExitOpen(true);
      return;
    }
    resetSessionState({ shouldFocus: false });
    setView('setup');
  };

  const handleConfirmExit = () => {
    resetSessionState({ shouldFocus: false });
    setView('setup');
  };

  const handleDownloadPassage = () => {
    if (!passage) return;
    const blob = new Blob([`${passageTitle || 'Typing Passage'}\n\n${passage}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(passageTitle || 'typing-passage').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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

      if (customPassageText.trim()) {
        const comparableNext =
          language === 'hindi' && hindiLayout === 'krutidev'
            ? normalizeKrutiDevInput(nextValue)
            : nextValue;
        setTypedText(nextValue);
        if (passage.length > 0 && comparableNext.length >= passage.length) {
          setStatus('finished');
          setView('result');
        }
        return;
      }

      if (nextValue.length >= passage.length - 10) {
        const nextChunk = getRandomPassage(passage, { language, difficulty });
        if (nextChunk) {
          setPassage((prev) => `${prev} ${nextChunk}`);
        }
      }

      setTypedText(nextValue);
    },
    [passage, status, language, difficulty, customPassageText]
  );

  const handleSubmitSession = () => {
    setStatus('finished');
    setView('result');
  };

  const comparableTypedText = useMemo(
    () =>
      language === 'hindi' && hindiLayout === 'krutidev'
        ? normalizeKrutiDevInput(typedText)
        : typedText,
    [typedText, language, hindiLayout]
  );

  const effectiveDurationForStats = mode === 'test' ? durationSeconds : Math.max(1, practiceElapsed);
  const effectiveTimeLeftForStats = mode === 'test' ? timeLeft : 0;

  const stats = useMemo(
    () =>
      calculateTypingStats({
        passage,
        typedText: comparableTypedText,
        durationSeconds: effectiveDurationForStats,
        timeLeft: effectiveTimeLeftForStats,
      }),
    [passage, comparableTypedText, effectiveDurationForStats, effectiveTimeLeftForStats]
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
        ? analyzeCharacterErrors(passage, comparableTypedText)
        : { totalErrors: 0, topMistyped: [] },
    [status, passage, comparableTypedText]
  );

  useEffect(() => {
    if (status !== 'finished' || savedRunRef.current) return;
    savedRunRef.current = true;
    if (stats.totalTyped === 0) return;

    const updated = savePracticeResult({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      language,
      hindiLayout: language === 'hindi' ? hindiLayout : null,
      mode,
      difficulty,
      passageTitle: passageTitle || 'Typing Session',
      durationSeconds: stats.durationSeconds,
      elapsedSeconds: stats.elapsedSeconds,
      wpm: stats.wpm,
      grossWpm: stats.grossWpm,
      accuracy: stats.accuracy,
      correctChars: stats.correctChars,
      incorrectChars: stats.incorrectChars,
      totalTyped: stats.totalTyped,
      backspaceCount,
      deleteCount,
      targetWpm: DEFAULT_TARGET_WPM,
      targetAchieved: targetComparison.targetAchieved,
    });
    setPracticeHistory(updated);
  }, [
    status,
    stats,
    targetComparison.targetAchieved,
    language,
    hindiLayout,
    mode,
    difficulty,
    passageTitle,
    backspaceCount,
    deleteCount,
  ]);

  const handleTryAgain = () => {
    const trimmedCustom = customPassageText.trim();
    if (trimmedCustom) {
      resetSessionState({
        nextPassageText: trimmedCustom.replace(/\s+/g, ' '),
        nextPassageTitle: 'Custom Passage',
        shouldFocus: true,
      });
    } else {
      const current = availablePassages.find((p) => p.id === selectedPassageId) || availablePassages[0];
      resetSessionState({
        nextPassageText: current?.text || passage,
        nextPassageTitle: current?.title || passageTitle,
        shouldFocus: true,
      });
    }
    setView('session');
  };

  const handleNextPassage = () => {
    setCustomPassageText('');
    const currentIdx = availablePassages.findIndex((p) => p.id === selectedPassageId);
    const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % availablePassages.length : 0;
    const nextP = availablePassages[nextIdx] || availablePassages[0];
    if (nextP) {
      setSelectedPassageId(nextP.id);
      resetSessionState({
        nextPassageText: nextP.text,
        nextPassageTitle: nextP.title,
        shouldFocus: true,
      });
      setView('session');
    }
  };

  const customChars = customPassageText.length;
  const customWords = customPassageText.trim()
    ? customPassageText.trim().split(/\s+/).length
    : 0;

  const languageLabel =
    language === 'hindi'
      ? `Hindi (${hindiLayout === 'mangal' ? 'Mangal' : 'Kruti Dev 010'})`
      : 'English';

  const difficultyLabel =
    DIFFICULTY_LEVELS.find((d) => d.id === difficulty)?.label || 'Basic';

  return (
    <>
      <Seo
        title="Typing Practice & Exam Test"
        path="/typing-test"
        description="Examination-oriented English and Hindi (Mangal & Kruti Dev 010) typing test and practice platform."
      />

      {view === 'setup' ? (
        <>
          <Container className="pt-6">
            <TypingPassBanner
              activeStudent={activeStudent}
              demoStatus={demoStatus}
              demoBlockedMessage={demoBlockedMessage}
              onLoggedIn={handleStudentLoggedIn}
              onLogout={handleStudentLogout}
            />
          </Container>
          <TypingSetupFlow
            studentName={studentName}
            onStudentNameChange={setStudentName}
            language={language}
            onLanguageChange={handleLanguageChange}
            hindiLayout={hindiLayout}
            onHindiLayoutChange={setHindiLayout}
            difficulty={difficulty}
            onDifficultyChange={handleDifficultyChange}
            mode={mode}
            onModeChange={setMode}
            durationSeconds={activeStudent ? durationSeconds : 60}
            onDurationChange={(sec) => setDurationSeconds(activeStudent ? sec : 60)}
            availablePassages={availablePassages}
            selectedPassageId={selectedPassageId}
            onSelectPassage={(id) => {
              setSelectedPassageId(id);
              setSetupError('');
            }}
            customPassageText={customPassageText}
            onCustomPassageChange={(val) => {
              setCustomPassageText(val);
              setSetupError('');
            }}
            setupError={setupError}
            onApplyPreset={handleApplyPreset}
            onStartTest={handleStartTest}
          />
          <section className="bg-[#FAF7F3] pb-16">
            <Container className="max-w-5xl">
              <PracticeHistory
                entries={practiceHistory}
                onClearHistory={() => setPracticeHistory(clearPracticeHistory())}
              />
            </Container>
          </section>
        </>
      ) : (
        <section className="min-h-[calc(100svh-140px)] bg-[#FAF7F3] py-8 sm:py-12">
          <Container className="max-w-4xl">
            <motion.div
              key={view}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: viewEase }}
            >

            {/* ── 2. ACTIVE TYPING TEST INTERFACE ───────────────────────── */}
            {view === 'session' && (
              <div className="space-y-4">
                {/* Top Bar */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#252E30]/15 bg-[#F4E9DF]/65 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#526063]">
                      Welcome, <strong className="text-[#252E30]">{studentName.trim() || 'Student'}</strong> · {languageLabel} · {difficultyLabel}
                    </p>
                    <h1 className="mt-0.5 font-display text-lg font-semibold text-[#252E30]">
                      {passageTitle || 'Typing Passage'}
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {availableFonts.length > 0 && (
                      <label className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#252E30]/18 bg-white px-3 text-xs font-semibold text-[#252E30]">
                        <span className="sr-only">Typing font</span>
                        <select
                          aria-label="Select typing font"
                          value={activeFont?._id || ''}
                          onChange={(e) => setSelectedFontId(e.target.value)}
                          className="bg-transparent text-xs font-semibold text-[#252E30] focus:outline-none"
                        >
                          {availableFonts.map((f) => (
                            <option key={f._id} value={f._id}>
                              {f.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <button
                      type="button"
                      onClick={() => setPassageHidden((v) => !v)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#252E30]/18 bg-white px-3.5 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]"
                    >
                      {passageHidden ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{passageHidden ? 'Show Passage' : 'Hide Passage'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadPassage}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#252E30]/18 bg-white px-3.5 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestExit}
                      className="inline-flex min-h-9 items-center rounded-full border border-[#252E30]/18 bg-white px-3.5 text-xs font-semibold text-[#236B79] hover:bg-[#FAF7F3]"
                    >
                      Change Passage
                    </button>
                  </div>
                </div>

                {/* Inline Confirmation Banner (No browser alert/confirm) */}
                {confirmExitOpen && (
                  <div
                    role="alertdialog"
                    aria-label="Confirm leaving active test"
                    className="flex flex-col gap-3 rounded-2xl border border-[#236B79]/35 bg-[#F4E9DF] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <p className="text-sm font-medium text-[#252E30]">
                      Leave the active session? Your current typing progress will be reset.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleConfirmExit}
                        className="rounded-full bg-[#252E30] px-4 py-1.5 text-xs font-semibold text-[#FAF7F3] hover:bg-[#236B79]"
                      >
                        Yes, Leave
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmExitOpen(false);
                          focusInput();
                        }}
                        className="rounded-full border border-[#252E30]/20 bg-white px-4 py-1.5 text-xs font-semibold text-[#252E30]"
                      >
                        Continue Typing
                      </button>
                    </div>
                  </div>
                )}

                {/* Compact Controls Panel (Highlight, Indicator, Sound, Backspace) */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-2xl border border-[#252E30]/14 bg-white px-5 py-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#526063]">Highlight:</span>
                    <button
                      type="button"
                      aria-pressed={highlightEnabled}
                      onClick={() => setHighlightEnabled((v) => !v)}
                      className={`rounded-full px-2.5 py-1 font-semibold ${
                        highlightEnabled
                          ? 'bg-[#236B79] text-white'
                          : 'bg-[#F4E9DF] text-[#252E30]'
                      }`}
                    >
                      {highlightEnabled ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#526063]">Indicator:</span>
                    <button
                      type="button"
                      aria-pressed={showIndicator}
                      onClick={() => setShowIndicator((v) => !v)}
                      className={`rounded-full px-2.5 py-1 font-semibold ${
                        showIndicator
                          ? 'bg-[#236B79] text-white'
                          : 'bg-[#F4E9DF] text-[#252E30]'
                      }`}
                    >
                      {showIndicator ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#526063]">Sound:</span>
                    <button
                      type="button"
                      aria-pressed={soundEnabled}
                      onClick={() => setSoundEnabled((v) => !v)}
                      className={`rounded-full px-2.5 py-1 font-semibold ${
                        soundEnabled
                          ? 'bg-[#236B79] text-white'
                          : 'bg-[#F4E9DF] text-[#252E30]'
                      }`}
                    >
                      {soundEnabled ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-[#526063]">Backspace:</span>
                    {['full', 'word', 'off'].map((bMode) => (
                      <button
                        key={bMode}
                        type="button"
                        aria-pressed={backspaceMode === bMode}
                        onClick={() => setBackspaceMode(bMode)}
                        className={`rounded-full px-2.5 py-1 font-semibold capitalize ${
                          backspaceMode === bMode
                            ? 'bg-[#252E30] text-[#FAF7F3]'
                            : 'bg-[#FAF7F3] text-[#252E30] hover:bg-[#F4E9DF]'
                        }`}
                      >
                        {bMode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Performance Indicators */}
                <TypingStats
                  timeValue={mode === 'test' ? timeLeft : practiceElapsed}
                  isCountdown={mode === 'test'}
                  wpm={stats.wpm}
                  grossWpm={stats.grossWpm}
                  accuracy={stats.accuracy}
                  correctChars={stats.correctChars}
                  incorrectChars={stats.incorrectChars}
                  progressPercent={
                    passage.length > 0 ? (comparableTypedText.length / passage.length) * 100 : 0
                  }
                  deleteCount={deleteCount}
                  backspaceCount={backspaceCount}
                  status={status}
                  showIndicator={showIndicator}
                />

                {/* Passage Display */}
                <TypingPassage
                  passage={passage}
                  typedText={comparableTypedText}
                  status={status}
                  highlightEnabled={highlightEnabled}
                  isHidden={passageHidden}
                  fontFamily={activeFontFamily}
                  onFocusInput={focusInput}
                />

                {/* Typing Input */}
                <TypingInput
                  value={typedText}
                  passage={passage}
                  onChange={handleInputChange}
                  disabled={status === 'finished'}
                  status={status}
                  mode={mode}
                  language={language}
                  hindiLayout={hindiLayout}
                  backspaceMode={backspaceMode}
                  soundEnabled={soundEnabled}
                  onBackspacePress={() => setBackspaceCount((c) => c + 1)}
                  onDeletePress={() => setDeleteCount((c) => c + 1)}
                  inputRef={inputRef}
                  onSubmit={handleSubmitSession}
                  onRestart={handleTryAgain}
                  onChangePassage={handleRequestExit}
                  fontFamily={activeFontFamily}
                />
              </div>
            )}

            {/* ── 3. RESULT SCREEN ─────────────────────────────────────── */}
            {view === 'result' && (
              <>
                {!activeStudent && (
                  <TypingPassBanner
                    activeStudent={activeStudent}
                    demoStatus={demoStatus}
                    demoBlockedMessage={demoBlockedMessage}
                    onLoggedIn={handleStudentLoggedIn}
                    onLogout={handleStudentLogout}
                    compact
                  />
                )}
                <TypingResult
                studentName={studentName.trim()}
                passageTitle={passageTitle}
                languageLabel={languageLabel}
                difficultyLabel={difficultyLabel}
                stats={stats}
                deleteCount={deleteCount}
                backspaceCount={backspaceCount}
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
              </>
            )}
          </motion.div>
        </Container>
      </section>
      )}
    </>
  );
}
