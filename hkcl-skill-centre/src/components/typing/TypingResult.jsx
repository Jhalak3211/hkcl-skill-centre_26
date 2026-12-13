import Button from '../Button.jsx';
import {
  DURATION_OPTIONS,
  formatDurationLabel,
  getPerformanceFeedback,
} from '../../utils/typingUtils.js';

export default function TypingResult({
  stats,
  onTryAgain,
  onChangeDuration,
  onBackToTest,
}) {
  const feedback = getPerformanceFeedback(
    stats.wpm,
    stats.accuracy,
    stats.totalTyped
  );

  return (
    <section
      aria-label="Typing test results"
      className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-700">
            Performance Level: {feedback.level}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-brand-950">
            Typing Test Complete
          </h2>
          <p className="mt-1 text-sm text-slate-600">{feedback.summary}</p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs font-medium text-slate-500">Final Speed</p>
          <p className="mt-0.5 text-3xl font-bold text-brand-950 tabular-nums sm:text-4xl">
            {stats.wpm} <span className="text-base font-semibold text-brand-700">WPM</span>
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-lg border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Accuracy</p>
          <p className="mt-1 text-xl font-bold text-brand-950 tabular-nums">
            {stats.accuracy}%
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Correct Chars</p>
          <p className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">
            {stats.correctChars}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Incorrect Chars</p>
          <p className="mt-1 text-xl font-bold text-rose-700 tabular-nums">
            {stats.incorrectChars}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Errors</p>
          <p className="mt-1 text-xl font-bold text-brand-950 tabular-nums">
            {stats.errors}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Total Typed</p>
          <p className="mt-1 text-xl font-bold text-brand-950 tabular-nums">
            {stats.totalTyped}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 p-3.5">
          <p className="text-xs font-medium text-slate-500">Duration</p>
          <p className="mt-1 text-lg font-bold text-brand-950">
            {formatDurationLabel(stats.durationSeconds)}
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm text-slate-600">
        <span className="font-semibold text-brand-950">Tip: </span>
        {feedback.tip}
      </p>

      <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md" onClick={onTryAgain}>
            Try Again
          </Button>
          <Button variant="secondary" size="md" onClick={onBackToTest}>
            Back to Typing Test
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Change Duration:</span>
          {DURATION_OPTIONS.map((option) => (
            <button
              key={option.seconds}
              type="button"
              onClick={() => onChangeDuration(option.seconds)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                stats.durationSeconds === option.seconds
                  ? 'bg-brand-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50'
              }`}
            >
              {option.shortLabel}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
