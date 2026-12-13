import { Award, RotateCcw, Clock, ArrowLeft } from 'lucide-react';
import Button from '../Button.jsx';
import {
  DURATION_OPTIONS,
  formatDurationLabel,
  getPerformanceFeedback,
} from '../../utils/typingUtils.js';

const badgeStyles = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  brand: 'border-brand-200 bg-brand-50 text-brand-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  neutral: 'border-slate-200 bg-slate-100 text-slate-700',
};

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
      className="glass-card rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badgeStyles[feedback.tone]}`}
          >
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            {feedback.level}
          </span>
          <h2 className="mt-3 text-2xl font-bold text-brand-950 sm:text-3xl">
            Typing Test Complete
          </h2>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            {feedback.summary}
          </p>
        </div>

        <div className="rounded-2xl border border-brand-200 bg-brand-50/70 px-5 py-4 text-left sm:text-right">
          <p className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
            Final Speed
          </p>
          <p className="mt-1 text-4xl font-bold text-brand-950 tabular-nums">
            {stats.wpm} <span className="text-lg font-semibold text-brand-700">WPM</span>
          </p>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Accuracy</p>
          <p className="mt-1 text-2xl font-bold text-brand-950 tabular-nums">
            {stats.accuracy}%
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4">
          <p className="text-xs font-medium text-emerald-700">Correct Chars</p>
          <p className="mt-1 text-2xl font-bold text-emerald-900 tabular-nums">
            {stats.correctChars}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4">
          <p className="text-xs font-medium text-rose-700">Incorrect Chars</p>
          <p className="mt-1 text-2xl font-bold text-rose-900 tabular-nums">
            {stats.incorrectChars}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Errors</p>
          <p className="mt-1 text-2xl font-bold text-brand-950 tabular-nums">
            {stats.errors}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Typed</p>
          <p className="mt-1 text-2xl font-bold text-brand-950 tabular-nums">
            {stats.totalTyped}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Duration</p>
          <p className="mt-1 text-xl font-bold text-brand-950">
            {formatDurationLabel(stats.durationSeconds)}
          </p>
        </div>
      </div>

      {/* Feedback tip */}
      <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/50 p-4 text-sm text-brand-900">
        <span className="font-semibold">Tip for improvement: </span>
        {feedback.tip}
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-4 border-t border-slate-200/80 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md" onClick={onTryAgain}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </Button>
          <Button variant="secondary" size="md" onClick={onBackToTest}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Typing Test
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Clock className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            Change Duration:
          </span>
          {DURATION_OPTIONS.map((option) => (
            <button
              key={option.seconds}
              type="button"
              onClick={() => onChangeDuration(option.seconds)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                stats.durationSeconds === option.seconds
                  ? 'bg-brand-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50'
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
