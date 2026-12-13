import { formatDurationLabel } from '../../utils/typingUtils.js';

const CHART_W = 640;
const CHART_H = 160;
const PAD = { top: 14, right: 16, bottom: 24, left: 36 };
const PLOT_W = CHART_W - PAD.left - PAD.right;
const PLOT_H = CHART_H - PAD.top - PAD.bottom;

function formatShortDate(isoString) {
  try {
    const date = new Date(isoString);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export default function PracticeHistory({ entries = [], onClearHistory }) {
  if (entries.length === 0) {
    return (
      <section
        aria-label="Practice history"
        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
      >
        <h2 className="text-base font-semibold text-brand-950">Recent Practice History</h2>
        <p className="mt-1 text-sm text-slate-500">
          Complete a typing test to save your WPM, accuracy, and target progress locally in this browser.
        </p>
      </section>
    );
  }

  // Chronological order (oldest -> newest) for the progress chart
  const chronological = [...entries].slice(0, 12).reverse();
  const maxWpm = Math.max(
    40,
    ...chronological.map((item) => Math.max(item.wpm || 0, item.targetWpm || 0))
  );
  const yMax = Math.ceil((maxWpm + 5) / 20) * 20;

  const getX = (idx) => {
    if (chronological.length <= 1) return PAD.left + PLOT_W / 2;
    return PAD.left + (idx / (chronological.length - 1)) * PLOT_W;
  };
  const getY = (wpm) => PAD.top + PLOT_H - (Math.min(yMax, Math.max(0, wpm)) / yMax) * PLOT_H;

  const points = chronological
    .map((item, idx) => `${getX(idx).toFixed(1)},${getY(item.wpm).toFixed(1)}`)
    .join(' ');

  return (
    <section
      aria-label="Practice history"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-brand-950">
            Recent Practice History
          </h2>
          <p className="text-xs text-slate-500">
            Saved locally in your browser ({entries.length} {entries.length === 1 ? 'session' : 'sessions'})
          </p>
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          Clear History
        </button>
      </div>

      {/* Simple Progress Chart */}
      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/50 p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-brand-950">WPM Progress (Recent Sessions)</span>
          <span className="text-slate-500">Oldest → Latest</span>
        </div>
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label="Progress chart of recent typing test WPM"
        >
          {[0, 0.5, 1].map((ratio) => {
            const y = PAD.top + PLOT_H * (1 - ratio);
            return (
              <g key={ratio}>
                <line
                  x1={PAD.left}
                  y1={y}
                  x2={PAD.left + PLOT_W}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray={ratio === 0 ? undefined : '3 3'}
                />
                <text
                  x={PAD.left - 6}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] tabular-nums"
                >
                  {Math.round(yMax * ratio)}
                </text>
              </g>
            );
          })}

          {chronological.length > 1 && (
            <polyline
              fill="none"
              stroke="#1a4690"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={points}
            />
          )}

          {chronological.map((item, idx) => {
            const x = getX(idx);
            const y = getY(item.wpm);
            return (
              <g key={item.id || idx}>
                <circle
                  cx={x}
                  cy={y}
                  r="4"
                  fill={item.targetAchieved ? '#059669' : '#1a4690'}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                <text
                  x={x}
                  y={y - 8}
                  textAnchor="middle"
                  className="fill-brand-950 text-[10px] font-semibold tabular-nums"
                >
                  {item.wpm}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Recent Test Results Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
              <th className="py-2 pr-3">Date</th>
              <th className="py-2 px-3">Duration</th>
              <th className="py-2 px-3">WPM</th>
              <th className="py-2 px-3">Accuracy</th>
              <th className="py-2 px-3">Target</th>
              <th className="py-2 pl-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.slice(0, 8).map((item) => (
              <tr key={item.id} className="text-slate-700">
                <td className="py-2.5 pr-3 whitespace-nowrap text-slate-600">
                  {formatShortDate(item.date)}
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap">
                  {formatDurationLabel(item.durationSeconds)}
                </td>
                <td className="py-2.5 px-3 font-semibold text-brand-950 tabular-nums">
                  {item.wpm} WPM
                </td>
                <td className="py-2.5 px-3 tabular-nums">{item.accuracy}%</td>
                <td className="py-2.5 px-3 tabular-nums">{item.targetWpm} WPM</td>
                <td className="py-2.5 pl-3 text-right">
                  <span
                    className={`text-xs font-semibold ${
                      item.targetAchieved ? 'text-emerald-700' : 'text-slate-600'
                    }`}
                  >
                    {item.targetAchieved ? 'Achieved' : 'Practiced'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
