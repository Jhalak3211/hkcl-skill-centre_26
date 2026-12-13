import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Seo from '../components/Seo.jsx';
import Container from '../components/Container.jsx';
import TypingTestHeader from '../components/typing/TypingTestHeader.jsx';
import DurationSelector from '../components/typing/DurationSelector.jsx';
import TypingStats from '../components/typing/TypingStats.jsx';
import TypingPassage from '../components/typing/TypingPassage.jsx';
import TypingInput from '../components/typing/TypingInput.jsx';
import TypingResult from '../components/typing/TypingResult.jsx';
import {
  DEFAULT_DURATION_SECONDS,
  calculateTypingStats,
  getRandomPassage,
} from '../utils/typingUtils.js';

export default function TypingTest() {
  const [durationSeconds, setDurationSeconds] = useState(DEFAULT_DURATION_SECONDS);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_DURATION_SECONDS);
  const [passage, setPassage] = useState(() => getRandomPassage());
  const [typedText, setTypedText] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'finished'

  const lastBasePassageRef = useRef(passage);
  const inputRef = useRef(null);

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

  return (
    <>
      <Seo
        title="HKCL Typing Speed Test"
        path="/typing-test"
        description="Practice and measure your English typing speed (WPM) and accuracy with the HKCL Skill Centre Typing Speed Test."
      />

      <section className="bg-white py-6 sm:py-8">
        <Container className="max-w-4xl space-y-4 sm:space-y-5">
          <TypingTestHeader />

          {status === 'finished' ? (
            <TypingResult
              stats={stats}
              onTryAgain={() => resetTest(durationSeconds, { shouldFocus: true })}
              onChangeDuration={(seconds) => resetTest(seconds, { shouldFocus: true })}
              onBackToTest={() => resetTest(durationSeconds, { shouldFocus: true })}
            />
          ) : (
            <>
              <DurationSelector
                selectedDuration={durationSeconds}
                onSelectDuration={handleSelectDuration}
              />

              <TypingStats
                timeLeft={timeLeft}
                wpm={stats.wpm}
                accuracy={stats.accuracy}
                correctChars={stats.correctChars}
                incorrectChars={stats.incorrectChars}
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
        </Container>
      </section>
    </>
  );
}
