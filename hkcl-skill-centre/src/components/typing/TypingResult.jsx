import Button from '../Button.jsx';
import TypingResultCharts from './TypingResultCharts.jsx';
import { formatTime } from '../../utils/typingUtils.js';

export default function TypingResult({
  stats,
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
    {
      label: 'Gross Speed',
      value: `${stats.grossWpm ?? stats.rawWpm ?? stats.wpm} WPM`,
    },
    {
      label: 'Net Speed',
      value: `${stats.wpm} WPM`,
      highlight: true,
    },
    {
      label: 'Accuracy',
      value: `${stats.accuracy}%`,
    },
    {
      label: 'Total Mistakes',
      value: String(stats.incorrectChars),
    },
    {
      label: 'Time Taken',
      value: formatTime(timeTakenSeconds),
    },
  ];

  return (
    <section
      aria-label="Typing session results"
      className="rounded-3xl border border-[#252E30]/16 bg-white p-6 sm:p-8 lg:p-10"
    >
      <div className="border-b border-[#252E30]/12 pb-5">
        <h2 className="font-display text-2xl font-semibold text-[#252E30] sm:text-3xl">
          {mode === 'practice' ? 'Practice Summary' : 'Test Result'}
        </h2>
        <p className="mt-1 text-sm text-[#526063]">
          Review your speed, accuracy, and typing mistakes below.
        </p>
      </div>

      {/* 5 Core Metrics */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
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
