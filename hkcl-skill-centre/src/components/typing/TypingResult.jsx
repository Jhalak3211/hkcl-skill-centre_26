import Button from '../Button.jsx';
import TypingResultCharts from './TypingResultCharts.jsx';
import { formatTime } from '../../utils/typingUtils.js';

export default function TypingResult({
  studentName = '',
  passageTitle = '',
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
  const timeTakenSeconds =
    mode === 'test' ? stats.elapsedSeconds || stats.durationSeconds : stats.durationSeconds;

  const metrics = [
    { label: 'Gross Speed', value: `${stats.grossWpm ?? stats.rawWpm ?? stats.wpm} WPM` },
    { label: 'Net Speed', value: `${stats.wpm} WPM`, highlight: true },
    { label: 'Accuracy', value: `${stats.accuracy}%` },
    { label: 'Total Typed', value: String(stats.totalTyped) },
    { label: 'Correct Chars', value: String(stats.correctChars) },
    { label: 'Incorrect Chars', value: String(stats.incorrectChars) },
    { label: 'Backspace Count', value: String(backspaceCount) },
    { label: 'Delete Count', value: String(deleteCount) },
    { label: 'Test Duration', value: formatTime(timeTakenSeconds) },
  ];

  return (
    <section
      aria-label="Typing session results"
      className="rounded-3xl border border-[#252E30]/16 bg-white p-6 sm:p-8 lg:p-10"
    >
      <div className="border-b border-[#252E30]/12 pb-5">
        <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
          {mode === 'practice' ? 'Practice Summary' : 'Typing Test Result'}
        </h2>
        <p className="mt-1 text-sm text-[#526063]">
          {studentName ? `${studentName} · ` : ''}
          {passageTitle || 'Completed Session'}
        </p>
      </div>

      {/* Detailed Examination Metrics */}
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

      {/* Transparent Calculation Note */}
      <p className="mt-5 rounded-2xl border border-[#252E30]/10 bg-[#FAF7F3] px-4 py-3 text-xs leading-relaxed text-[#526063]">
        <strong>Scoring formula:</strong> Gross Speed = (Total typed characters ÷ 5) ÷ minutes; Net Speed = (Correct characters ÷ 5) ÷ minutes; Accuracy = (Correct characters ÷ Total typed characters) × 100.
      </p>

      {history.length > 1 && (
        <TypingResultCharts
          stats={stats}
          history={history}
          targetComparison={targetComparison}
          errorAnalysis={errorAnalysis}
        />
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#252E30]/12 pt-6">
        <Button variant="primary" size="md" onClick={onTryAgain}>
          Try Again
        </Button>
        <Button variant="secondary" size="md" onClick={onNextPassage}>
          Next Passage
        </Button>
        <Button variant="secondary" size="md" onClick={onBackToPractice}>
          Back to Practice
        </Button>
      </div>
    </section>
  );
}
