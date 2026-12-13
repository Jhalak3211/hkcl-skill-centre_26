/**
 * Core typing test utilities, duration presets, passage bank, and performance calculations.
 * Kept separate from UI components so live stats and final results share identical logic.
 */

export const DURATION_OPTIONS = [
  { label: '1 Minute', shortLabel: '1 min', minutes: 1, seconds: 60 },
  { label: '3 Minutes', shortLabel: '3 min', minutes: 3, seconds: 180 },
  { label: '5 Minutes', shortLabel: '5 min', minutes: 5, seconds: 300 },
  { label: '10 Minutes', shortLabel: '10 min', minutes: 10, seconds: 600 },
];

export const DEFAULT_DURATION_SECONDS = 60;

export const TARGET_WPM_OPTIONS = [20, 25, 30, 35, 40, 50];
export const DEFAULT_TARGET_WPM = 30;
export const TARGET_ACCURACY = 95;
export const MIN_CUSTOM_TARGET_WPM = 10;
export const MAX_CUSTOM_TARGET_WPM = 150;

/**
 * Curated passages using standard QWERTY keyboard characters (ASCII punctuation only)
 * tailored for computer skill centre learners and office-readiness practice.
 */
export const TYPING_PASSAGES = [
  'Learning to type accurately is one of the most valuable computer skills a student can develop. When your fingers know where each key sits without looking down at the keyboard, you can focus your full attention on ideas, documents, and problem solving. Regular daily practice for just ten minutes builds lasting muscle memory and confidence.',
  'Modern workplaces rely on clear digital communication, organized spreadsheets, and well-structured documents. Whether you are preparing a project report, writing an official email, or entering records into a database, steady typing speed with high accuracy saves hours of effort every week and reduces careless mistakes.',
  'In a computer lab, good posture makes a noticeable difference during longer typing sessions. Sit upright with both feet flat on the floor, keep your wrists relaxed and slightly raised above the desk, and let your fingers return naturally to the home row keys between strokes. Comfort and rhythm always come before raw speed.',
  'Digital literacy opens doors to education, employment, and entrepreneurship across every sector. Understanding how to create presentations, manage files safely, and collaborate online helps learners adapt quickly to new tools. Consistent practice turns unfamiliar software into an everyday strength.',
  'Accuracy is the true foundation of fast typing. Rushing through sentences while making frequent errors forces you to pause and press backspace repeatedly, which slows down your overall output. Aim for clean, steady keystrokes first, and your words per minute will rise naturally over time.',
  'Spreadsheets and office suites are essential tools in accounting, administration, and data management. Entering numbers, formatting tables, and reviewing formulas require calm concentration and reliable keyboard control. Mastering keyboard shortcuts alongside touch typing makes daily office tasks much smoother.',
  'Every skilled typist started by learning one row of keys at a time. Patience during the early stages pays off when complex words and punctuation begin to flow smoothly from your fingertips. Track your progress after each session and celebrate steady improvements in both speed and precision.',
  'Technology continues to reshape how businesses serve customers and manage information. Students who combine practical computer training with strong communication habits stand out in interviews and workplace assessments. Keep practicing with focus, and every minute at the keyboard will count.',
  'Writing clean notes during a lecture or meeting requires listening carefully while typing at a comfortable pace. When touch typing becomes automatic, you no longer lose your train of thought searching for letters or symbols. That freedom makes studying and working on a computer far more enjoyable.',
  'Before submitting any formal document, take a moment to review spelling, spacing, and punctuation. Careful habits built during practice tests carry directly into real exams, job applications, and client deliverables. Precision and consistency are what turn basic typing into a professional skill.',
];

/**
 * Picks a random passage from the collection, avoiding immediate repetition.
 */
export function getRandomPassage(excludePassage = '') {
  if (TYPING_PASSAGES.length === 0) return '';
  if (TYPING_PASSAGES.length === 1) return TYPING_PASSAGES[0];

  const candidates = TYPING_PASSAGES.filter((item) => item !== excludePassage);
  const pool = candidates.length > 0 ? candidates : TYPING_PASSAGES;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

/**
 * Compares typed text against the target passage character by character.
 */
export function evaluateCharacters(passage, typedText) {
  const totalTyped = typedText.length;
  let correctChars = 0;
  let incorrectChars = 0;

  for (let i = 0; i < totalTyped; i += 1) {
    if (typedText[i] === passage[i]) {
      correctChars += 1;
    } else {
      incorrectChars += 1;
    }
  }

  return {
    correctChars,
    incorrectChars,
    totalTyped,
  };
}

/**
 * Calculates live and final typing metrics using consistent formulas:
 * - Net WPM = (Correct characters / 5) / elapsed minutes
 * - Accuracy = (Correct characters / Total typed characters) * 100
 */
export function calculateTypingStats({ passage, typedText, durationSeconds, timeLeft }) {
  const { correctChars, incorrectChars, totalTyped } = evaluateCharacters(passage, typedText);
  const elapsedSeconds = Math.max(0, durationSeconds - timeLeft);
  const elapsedMinutes = elapsedSeconds / 60;

  const wpm =
    elapsedSeconds > 0 && correctChars > 0
      ? Math.max(0, Math.round(correctChars / 5 / elapsedMinutes))
      : 0;

  const rawWpm =
    elapsedSeconds > 0 && totalTyped > 0
      ? Math.max(0, Math.round(totalTyped / 5 / elapsedMinutes))
      : 0;

  const accuracy =
    totalTyped > 0 ? Math.round((correctChars / totalTyped) * 1000) / 10 : 0;

  return {
    wpm,
    rawWpm,
    grossWpm: rawWpm,
    accuracy,
    correctChars,
    incorrectChars,
    errors: incorrectChars,
    totalTyped,
    durationSeconds,
    elapsedSeconds,
  };
}

/**
 * Compares achieved WPM and accuracy against the selected practice target.
 */
export function calculateTargetComparison({
  wpm,
  accuracy,
  targetWpm,
  targetAccuracy = TARGET_ACCURACY,
}) {
  const safeTargetWpm = Math.max(MIN_CUSTOM_TARGET_WPM, Number(targetWpm) || DEFAULT_TARGET_WPM);
  const wpmAchieved = wpm >= safeTargetWpm;
  const accuracyAchieved = accuracy >= targetAccuracy;
  const speedImprovementRequired = Math.max(0, safeTargetWpm - wpm);
  const accuracyImprovementRequired = Math.max(
    0,
    Math.round((targetAccuracy - accuracy) * 10) / 10
  );

  return {
    targetWpm: safeTargetWpm,
    targetAccuracy,
    wpmAchieved,
    accuracyAchieved,
    targetAchieved: wpmAchieved && accuracyAchieved,
    speedImprovementRequired,
    accuracyImprovementRequired,
    wpmDelta: wpm - safeTargetWpm,
  };
}

/**
 * Finds the most frequently mistyped expected characters from the completed input.
 */
export function analyzeCharacterErrors(passage, typedText, limit = 6) {
  const counts = new Map();
  let totalErrors = 0;

  for (let i = 0; i < typedText.length; i += 1) {
    const expected = passage[i];
    if (expected !== undefined && typedText[i] !== expected) {
      totalErrors += 1;
      counts.set(expected, (counts.get(expected) || 0) + 1);
    }
  }

  const topMistyped = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([char, count]) => ({
      char,
      displayChar: char === ' ' ? 'Space' : char,
      count,
      share: totalErrors > 0 ? Math.round((count / totalErrors) * 100) : 0,
    }));

  return {
    totalErrors,
    topMistyped,
  };
}

/**
 * Downsamples a per-second typing history array to at most `maxPoints` entries
 * while always preserving the first and last recorded points and aggregating
 * any error bursts within each bucket.
 */
export function downsampleHistory(history, maxPoints = 60) {
  if (!Array.isArray(history) || history.length === 0) return [];
  if (history.length <= maxPoints) return history;

  const result = [];
  const step = (history.length - 1) / (maxPoints - 1);

  for (let i = 0; i < maxPoints; i += 1) {
    const startIdx = i === 0 ? 0 : Math.floor((i - 0.5) * step) + 1;
    const endIdx = i === maxPoints - 1 ? history.length - 1 : Math.floor((i + 0.5) * step);
    const sampleIdx = Math.min(history.length - 1, Math.round(i * step));
    const point = history[sampleIdx];

    let bucketErrors = 0;
    for (let j = Math.max(0, startIdx); j <= Math.min(history.length - 1, endIdx); j += 1) {
      bucketErrors += history[j].newErrors || 0;
    }

    result.push({
      ...point,
      newErrors: bucketErrors,
    });
  }

  return result;
}

/**
 * Formats seconds into MM:SS (e.g., 65 -> "01:05").
 */
export function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Formats a duration in seconds to a readable label (e.g., 60 -> "1 Minute").
 */
export function formatDurationLabel(durationSeconds) {
  const match = DURATION_OPTIONS.find((opt) => opt.seconds === durationSeconds);
  if (match) return match.label;
  const minutes = Math.round(durationSeconds / 60);
  return `${minutes} ${minutes === 1 ? 'Minute' : 'Minutes'}`;
}

/**
 * Generates constructive performance feedback based on Net WPM and Accuracy.
 */
export function getPerformanceFeedback(wpm, accuracy, totalTyped) {
  if (totalTyped === 0) {
    return {
      level: 'No Input Recorded',
      tone: 'neutral',
      summary: 'No characters were typed during this session.',
      tip: 'Click in the typing box and start typing as soon as you are ready.',
    };
  }

  if (wpm >= 60 && accuracy >= 95) {
    return {
      level: 'Excellent',
      tone: 'emerald',
      summary: 'Outstanding speed and precision. You are operating at a strong professional pace.',
      tip: 'Challenge yourself with 5-minute or 10-minute tests to build long-session stamina.',
    };
  }

  if (wpm >= 45 && accuracy >= 92) {
    return {
      level: 'Proficient',
      tone: 'brand',
      summary: 'Very solid typing speed with dependable accuracy for office and exam tasks.',
      tip: 'Keep your rhythm steady on punctuation and capital letters to push past 60 WPM.',
    };
  }

  if (wpm >= 30 && accuracy >= 88) {
    return {
      level: 'Good Progress',
      tone: 'brand',
      summary: 'You have a reliable foundation and comfortable control over the keyboard.',
      tip:
        accuracy < 92
          ? 'Slow down slightly to lift your accuracy above 95% before pushing for higher speed.'
          : 'Practice daily for 10 minutes without looking at the keys to boost fluency.',
    };
  }

  if (wpm >= 15) {
    return {
      level: 'Developing',
      tone: 'amber',
      summary: 'Good start! Your speed is building steadily as you get more familiar with key positions.',
      tip: 'Focus on accuracy first and use all fingers from the home row rather than rushing.',
    };
  }

  return {
    level: 'Beginner',
    tone: 'amber',
    summary: 'Every expert started here. Keep practicing consistently to build finger muscle memory.',
    tip: 'Take your time with each word, keep your eyes on the passage, and avoid looking at the keyboard.',
  };
}
