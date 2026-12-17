import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import TypingTestHeader from '../components/typing/TypingTestHeader.jsx';
import DurationSelector from '../components/typing/DurationSelector.jsx';
import TargetWpmSelector from '../components/typing/TargetWpmSelector.jsx';
import TypingStats from '../components/typing/TypingStats.jsx';
import TypingPassage from '../components/typing/TypingPassage.jsx';
import TypingInput from '../components/typing/TypingInput.jsx';
import TypingResult from '../components/typing/TypingResult.jsx';
import PracticeHistory from '../components/typing/PracticeHistory.jsx';
import {
  DEFAULT_DURATION_SECONDS,
  DEFAULT_TARGET_WPM,
  analyzeCharacterErrors,
  calculateTargetComparison,
  calculateTypingStats,
  getRandomPassage,
} from '../utils/typingUtils.js';
import {
  clearPracticeHistory,
  loadPracticeHistory,
  savePracticeResult,
} from '../utils/typingHistory.js';

export default function TypingTest() {
  const [durationSeconds, setDurationSeconds] = useState(DEFAULT_DURATION_SECONDS);
  const [targetWpm, setTargetWpm] = useState(DEFAULT_TARGET_WPM);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_DURATION_SECONDS);
  const [passage, setPassage] = useState(() => getRandomPassage());
  const [typedText, setTypedText] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'finished'
  const [history, setHistory] = useState([]);
  const [practiceHistory, setPracticeHistory] = useState(() => loadPracticeHistory());

  const lastBasePassageRef = useRef(passage);
  const inputRef = useRef(null);
  const latestInputRef = useRef({ passage, typedText });
  const savedRunRef = useRef(false);

  useEffect(() => {
    latestInputRef.current = { passage, typedText };
  }, [passage, typedText]);

  // Single countdown interval while test is running; cleaned up automatically.
  useEffect(() => {
    if (status !== 'running') return undefined;

    const intervalId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [status]);

  // Capture a per-second performance snapshot for the result charts.
  useEffect(() => {
    if (status !== 'running' && status !== 'finished') return;

    const elapsed = durationSeconds - timeLeft;
    if (elapsed <= 0) return;

    const { passage: currentPassage, typedText: currentTyped } = latestInputRef.current;
    const snapshot = calculateTypingStats({
      passage: currentPassage,
      typedText: currentTyped,
      durationSeconds,
      timeLeft,
    });

    setHistory((prev) => {
      if (prev.length > 0 && prev[prev.length - 1].second >= elapsed) {
        return prev;
      }
      const prevIncorrect = prev.length > 0 ? prev[prev.length - 1].incorrectChars : 0;
      const newErrors = Math.max(0, snapshot.incorrectChars - prevIncorrect);
      return [
        ...prev,
        {
          second: elapsed,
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
  }, [timeLeft, status, durationSeconds]);

  const focusInput = useCallback(() => {
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const resetTest = useCallback(
    (nextDuration = durationSeconds, { shouldFocus = true } = {}) => {
      const freshPassage = getRandomPassage(lastBasePassageRef.current);
      lastBasePassageRef.current = freshPassage;

      setDurationSeconds(nextDuration);
      setTimeLeft(nextDuration);
      setPassage(freshPassage);
      setTypedText('');
      setStatus('idle');
      setHistory([]);
      savedRunRef.current = false;

      if (shouldFocus) {
        focusInput();
      }
    },
    [durationSeconds, focusInput]
  );

  const handleSelectDuration = useCallback(
    (seconds) => {
      resetTest(seconds, { shouldFocus: true });
    },
    [resetTest]
  );

  const handleInputChange = useCallback(
    (nextValue) => {
      if (status === 'finished') return;

      // Start the timer only on the first non-empty keystroke.
      if (status === 'idle' && nextValue.length > 0) {
        setStatus('running');
      }

      // Seamlessly append another random passage if the student reaches the end before time runs out.
      if (nextValue.length >= passage.length - 10) {
        const nextChunk = getRandomPassage(lastBasePassageRef.current);
        lastBasePassageRef.current = nextChunk;
        setPassage((prev) => `${prev} ${nextChunk}`);
      }

      setTypedText(nextValue);
    },
    [passage.length, status]
  );

  const stats = useMemo(
    () =>
      calculateTypingStats({
        passage,
        typedText,
        durationSeconds,
        timeLeft,
      }),
    [passage, typedText, durationSeconds, timeLeft]
  );

  const targetComparison = useMemo(
    () =>
      calculateTargetComparison({
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        targetWpm,
      }),
    [stats.wpm, stats.accuracy, targetWpm]
  );

  const errorAnalysis = useMemo(
    () => (status === 'finished' ? analyzeCharacterErrors(passage, typedText) : { totalErrors: 0, topMistyped: [] }),
    [status, passage, typedText]
  );

  // Persist completed practice sessions to localStorage once per test.
  useEffect(() => {
    if (status !== 'finished' || savedRunRef.current) return;
    savedRunRef.current = true;

    if (stats.totalTyped === 0) return;

    const updated = savePracticeResult({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      durationSeconds: stats.durationSeconds,
      wpm: stats.wpm,
      grossWpm: stats.grossWpm,
      accuracy: stats.accuracy,
      targetWpm,
      targetAchieved: targetComparison.targetAchieved,
    });
    setPracticeHistory(updated);
  }, [status, stats, targetWpm, targetComparison.targetAchieved]);

  const handleClearPracticeHistory = useCallback(() => {
    setPracticeHistory(clearPracticeHistory());
  }, []);

  return (
    <>
      <Seo
        title="Typing Speed Test"
        path="/typing-test"
        description="Practice and measure your English typing speed (WPM) and accuracy with our interactive Typing Speed Test."
      />

      <section className="bg-[#FAF7F3] py-8 sm:py-10">
        <Container className="max-w-4xl space-y-4 sm:space-y-5">
          <TypingTestHeader />

          {status === 'finished' ? (
            <TypingResult
              stats={stats}
              history={history}
              targetComparison={targetComparison}
              errorAnalysis={errorAnalysis}
              onTryAgain={() => resetTest(durationSeconds, { shouldFocus: true })}
              onChangeDuration={(seconds) => resetTest(seconds, { shouldFocus: true })}
              onBackToTest={() => resetTest(durationSeconds, { shouldFocus: true })}
            />
          ) : (
            <>
              <div className="space-y-3 rounded-2xl border border-[#252E30]/15 bg-[#F4E9DF]/55 p-4 sm:p-5">
                <DurationSelector
                  selectedDuration={durationSeconds}
                  onSelectDuration={handleSelectDuration}
                />
                <div className="border-t border-[#252E30]/12 pt-3">
                  <TargetWpmSelector
                    targetWpm={targetWpm}
                    onSelectTargetWpm={setTargetWpm}
                    disabled={status === 'running'}
                  />
                </div>
              </div>

              <TypingStats
                timeLeft={timeLeft}
                wpm={stats.wpm}
                accuracy={stats.accuracy}
                correctChars={stats.correctChars}
                incorrectChars={stats.incorrectChars}
                targetWpm={targetWpm}
                status={status}
              />

              <TypingPassage
                passage={passage}
                typedText={typedText}
                status={status}
                onFocusInput={focusInput}
              />

              <TypingInput
                value={typedText}
                onChange={handleInputChange}
                disabled={status === 'finished'}
                status={status}
                inputRef={inputRef}
                onRestart={() => resetTest(durationSeconds, { shouldFocus: true })}
              />
            </>
          )}

          <PracticeHistory
            entries={practiceHistory}
            onClearHistory={handleClearPracticeHistory}
          />
        </Container>
      </section>
    </>
  );
}
