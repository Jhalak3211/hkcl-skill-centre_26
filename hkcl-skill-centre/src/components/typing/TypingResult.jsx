import { useState } from 'react';
import { ArrowRight, Check, Printer, Share2 } from 'lucide-react';
import Button from '../Button.jsx';
import TypingResultCharts from './TypingResultCharts.jsx';
import { useEnquiryModal } from '../../context/EnquiryContext.jsx';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { getCourseBySlug } from '../../data/courses.js';
import { formatTime } from '../../utils/typingUtils.js';

function AccuracyRing({ accuracy = 0 }) {
  const safeAcc = Math.min(100, Math.max(0, Number(accuracy) || 0));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeAcc / 100) * circumference;

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#F4E9DF"
          strokeWidth="9"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={safeAcc >= 90 ? '#236B79' : safeAcc >= 75 ? '#31869B' : '#D97706'}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-xl font-semibold tabular-nums text-[#252E30]">
          {safeAcc}%
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wide text-[#526063]">
          Accuracy
        </span>
      </div>
    </div>
  );
}

export default function TypingResult({
  studentName = '',
  passageTitle = '',
  languageLabel = 'English',
  difficultyLabel = 'Basic',
  stats,
  deleteCount = 0,
  backspaceCount = 0,
  history = [],
  targetComparison,
  errorAnalysis,
  mode = 'test',
  onTryAgain,
  onNextPassage,
  onBackToPractice,
}) {
  const { openEnquiry } = useEnquiryModal();
  const { t } = useLanguage();
  const [shareFeedback, setShareFeedback] = useState('');

  const timeTakenSeconds =
    mode === 'test' ? stats.elapsedSeconds || stats.durationSeconds : stats.durationSeconds;

  const typingCourse = getCourseBySlug('typing-skills');
  const recommendedCourseName = typingCourse?.name || 'Typing Skills';

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    // Never include personal name or private information in shared text
    const shareText = [
      'HKCL Skill Centre — Typing Practice Score',
      `Language: ${languageLabel} | Difficulty: ${difficultyLabel} | Mode: ${mode === 'practice' ? 'Practice' : 'Timed Test'}`,
      `Net WPM: ${stats.wpm} | Gross WPM: ${stats.grossWpm ?? stats.rawWpm ?? stats.wpm} | Accuracy: ${stats.accuracy}%`,
      `Correct: ${stats.correctChars} | Incorrect: ${stats.incorrectChars} | Duration: ${formatTime(timeTakenSeconds)}`,
      '(Practice score — not an official examination result.)',
    ].join('\n');

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: 'HKCL Typing Practice Score',
          text: shareText,
        });
        setShareFeedback(t('Shared successfully.', 'Share ho gaya.'));
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        setShareFeedback(t('Score copied to clipboard.', 'Score clipboard mein copy ho gaya.'));
        return;
      }
      setShareFeedback(t('Sharing is not supported in this browser.', 'Is browser mein share supported nahi hai.'));
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setShareFeedback(t('Could not share result right now.', 'Abhi result share nahi ho saka.'));
      }
    }
  };

  const metrics = [
    { label: t('Net Speed', 'Net Speed'), value: `${stats.wpm} WPM`, highlight: true },
    { label: t('Gross Speed', 'Gross Speed'), value: `${stats.grossWpm ?? stats.rawWpm ?? stats.wpm} WPM` },
    { label: t('Total Errors', 'Total Errors'), value: String(stats.incorrectChars) },
    { label: t('Correct Chars', 'Sahi Chars'), value: String(stats.correctChars) },
    { label: t('Incorrect Chars', 'Galat Chars'), value: String(stats.incorrectChars) },
    { label: t('Total Typed', 'Total Typed'), value: String(stats.totalTyped) },
    { label: t('Backspace Count', 'Backspace Count'), value: String(backspaceCount) },
    { label: t('Delete Count', 'Delete Count'), value: String(deleteCount) },
    { label: t('Test Duration', 'Duration'), value: formatTime(timeTakenSeconds) },
  ];

  return (
    <div className="space-y-6">
      <section
        aria-label="Typing session scorecard"
        className="rounded-3xl border border-[#252E30]/16 bg-white p-6 sm:p-8 lg:p-10 print:border-0 print:p-0"
      >
        {/* Scorecard Header & Branding */}
        <div className="flex flex-col gap-5 border-b border-[#252E30]/12 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#236B79]">
              HKCL Skill Centre · Sirsa, Haryana
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
              {t('Typing Practice Performance Report', 'Typing Practice Performance Report')}
            </h2>
            <p className="mt-1.5 text-sm text-[#526063]">
              {studentName ? `${studentName} · ` : ''}
              {languageLabel} · {difficultyLabel} ·{' '}
              {mode === 'practice' ? t('Practice', 'Practice') : t('Timed Test', 'Timed Test')}
              {passageTitle ? ` · ${passageTitle}` : ''}
            </p>
          </div>

          <AccuracyRing accuracy={stats.accuracy} />
        </div>

        {/* Performance Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`rounded-2xl border p-4 ${
                m.highlight
                  ? 'border-[#236B79]/30 bg-[#F4E9DF]/65'
                  : 'border-[#252E30]/14 bg-[#FAF7F3]'
              }`}
            >
              <p className="text-xs font-medium text-[#526063]">{m.label}</p>
              <p
                className={`mt-1 text-xl font-semibold tabular-nums sm:text-2xl ${
                  m.highlight ? 'text-[#236B79]' : 'text-[#252E30]'
                }`}
              >
                {m.value}
              </p>
            </div>
          ))}
        </div>

        {/* Honest Practice Disclaimer + Scoring Formula */}
        <p className="mt-5 rounded-2xl border border-[#252E30]/10 bg-[#FAF7F3] px-4 py-3 text-xs leading-relaxed text-[#526063]">
          <strong>{t('Scoring formula:', 'Scoring formula:')}</strong> Gross Speed = (Total typed characters ÷ 5) ÷ minutes; Net Speed = (Correct characters ÷ 5) ÷ minutes; Accuracy = (Correct characters ÷ Total typed characters) × 100.{' '}
          <span className="italic">
            {t(
              'Practice report only — not an official examination result.',
              'Ye sirf practice report hai — official exam result nahi.'
            )}
          </span>
        </p>

        {history.length > 1 && (
          <TypingResultCharts
            stats={stats}
            history={history}
            targetComparison={targetComparison}
            errorAnalysis={errorAnalysis}
          />
        )}

        {/* Scorecard Actions (hidden on print) */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/12 pt-6 print:hidden">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" size="md" onClick={onTryAgain}>
              {t('Try Again', 'Dobara Try Karein')}
            </Button>
            <Button variant="secondary" size="md" onClick={onNextPassage}>
              {t('Next Passage', 'Next Passage')}
            </Button>
            <Button variant="secondary" size="md" onClick={onBackToPractice}>
              {t('Back to Setup', 'Setup Par Jayein')}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#252E30]/18 bg-[#FAF7F3] px-4 text-xs font-semibold text-[#252E30] transition-colors hover:bg-[#F4E9DF]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Print Scorecard', 'Print Karein')}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#252E30]/18 bg-[#FAF7F3] px-4 text-xs font-semibold text-[#252E30] transition-colors hover:bg-[#F4E9DF]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('Share Result', 'Share Karein')}</span>
            </button>
          </div>
        </div>

        {shareFeedback && (
          <p role="status" className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#236B79] print:hidden">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{shareFeedback}</span>
          </p>
        )}
      </section>

      {/* Batch Recommendation CTA (hidden on print) */}
      <section
        aria-labelledby="batch-rec-title"
        className="rounded-3xl border border-[#252E30]/16 bg-[#F4E9DF] p-6 sm:flex sm:items-center sm:justify-between sm:gap-8 sm:p-8 print:hidden"
      >
        <div className="max-w-xl">
          <h3 id="batch-rec-title" className="font-display text-xl font-semibold text-[#252E30] sm:text-2xl">
            {t('Want to Improve Your Typing Speed?', 'Apni Typing Speed Improve Karni Hai?')}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#526063]">
            {t(
              'Get guidance about suitable English or Hindi typing batches at HKCL Skill Centre.',
              'HKCL Skill Centre mein suitable English ya Hindi typing batches ki guidance lein.'
            )}
          </p>
          <p className="mt-2 text-xs font-medium text-[#236B79]">
            {t(
              'No spam—only batch timings, fees, and demo options.',
              'No spam—sirf batch timings, fees, aur demo options.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            openEnquiry({
              course: recommendedCourseName,
              source: 'typing-result-scorecard',
            })
          }
          className="mt-5 inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#252E30] transition-colors duration-200 hover:bg-[#D97706] hover:text-white sm:mt-0"
        >
          <span>{t('Get Batch Recommendation', 'Batch Recommendation Lein')}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
