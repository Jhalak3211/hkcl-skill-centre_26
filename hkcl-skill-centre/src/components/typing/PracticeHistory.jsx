import { Fragment, useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { formatDurationLabel, formatTime } from '../../utils/typingUtils.js';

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
    return isoString || '—';
  }
}

function formatLanguageLabel(item) {
  if (!item.language) return 'English';
  if (item.language === 'hindi') {
    const layout = item.hindiLayout === 'krutidev' ? 'Kruti Dev 010' : 'Mangal';
    return `Hindi (${layout})`;
  }
  return 'English';
}

export default function PracticeHistory({ entries = [], onClearHistory }) {
  const [expandedId, setExpandedId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  if (entries.length === 0) {
    return (
      <section
        aria-label="Practice history"
        className="rounded-3xl border border-[#252E30]/14 bg-white p-6"
      >
        <h2 className="font-display text-lg font-semibold text-[#252E30]">
          Recent Typing History
        </h2>
        <p className="mt-1.5 text-sm text-[#526063]">
          Complete a practice or timed test session to save your WPM, accuracy, and details locally in this browser.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Practice history"
      className="rounded-3xl border border-[#252E30]/14 bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#252E30] sm:text-xl">
            Recent Typing History
          </h2>
          <p className="mt-0.5 text-xs text-[#526063]">
            Saved locally in your browser ({entries.length} {entries.length === 1 ? 'attempt' : 'attempts'})
          </p>
        </div>

        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#252E30]/18 bg-[#FAF7F3] px-3.5 text-xs font-semibold text-[#252E30] transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear History</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1">
            <span className="text-xs font-medium text-rose-800">Clear all saved history?</span>
            <button
              type="button"
              onClick={() => {
                setConfirmClear(false);
                setExpandedId(null);
                if (onClearHistory) onClearHistory();
              }}
              className="rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="rounded-full border border-[#252E30]/18 bg-white px-3 py-1 text-xs font-semibold text-[#252E30] hover:bg-[#FAF7F3]"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#252E30]/12 text-xs font-semibold text-[#526063]">
              <th className="py-2.5 pr-3">Date</th>
              <th className="py-2.5 px-3">Language</th>
              <th className="py-2.5 px-3">Mode</th>
              <th className="py-2.5 px-3">Net WPM</th>
              <th className="py-2.5 px-3">Accuracy</th>
              <th className="py-2.5 px-3">Duration</th>
              <th className="py-2.5 pl-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#252E30]/10">
            {entries.slice(0, 15).map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <Fragment key={item.id}>
                  <tr className="text-[#252E30] hover:bg-[#FAF7F3]/70">
                    <td className="whitespace-nowrap py-3 pr-3 text-[#526063]">
                      {formatShortDate(item.date)}
                    </td>
                    <td className="whitespace-nowrap py-3 px-3 font-medium">
                      {formatLanguageLabel(item)}
                    </td>
                    <td className="whitespace-nowrap py-3 px-3 capitalize text-[#526063]">
                      {item.mode === 'practice' ? 'Practice' : 'Test'}
                    </td>
                    <td className="whitespace-nowrap py-3 px-3 font-semibold text-[#236B79] tabular-nums">
                      {item.wpm ?? 0} WPM
                    </td>
                    <td className="whitespace-nowrap py-3 px-3 tabular-nums">
                      {item.accuracy ?? 0}%
                    </td>
                    <td className="whitespace-nowrap py-3 px-3 text-[#526063] tabular-nums">
                      {item.elapsedSeconds
                        ? formatTime(item.elapsedSeconds)
                        : formatDurationLabel(item.durationSeconds || 60)}
                    </td>
                    <td className="whitespace-nowrap py-3 pl-3 text-right">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#252E30]/15 bg-[#FAF7F3] px-2.5 py-1 text-xs font-semibold text-[#236B79] hover:bg-[#E6F0F2]"
                      >
                        <span>{isExpanded ? 'Hide' : 'View'}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="bg-[#FAF7F3]/80">
                      <td colSpan={7} className="px-4 py-3.5">
                        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 lg:grid-cols-6">
                          <div>
                            <p className="text-[#526063]">Passage</p>
                            <p className="mt-0.5 font-semibold text-[#252E30]">
                              {item.passageTitle || 'Saved Session'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#526063]">Gross Speed</p>
                            <p className="mt-0.5 font-semibold tabular-nums text-[#252E30]">
                              {item.grossWpm ?? item.wpm ?? 0} WPM
                            </p>
                          </div>
                          <div>
                            <p className="text-[#526063]">Correct / Incorrect</p>
                            <p className="mt-0.5 font-semibold tabular-nums text-[#252E30]">
                              {item.correctChars ?? '—'} / {item.incorrectChars ?? '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#526063]">Total Typed</p>
                            <p className="mt-0.5 font-semibold tabular-nums text-[#252E30]">
                              {item.totalTyped ?? '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#526063]">Backspace / Delete</p>
                            <p className="mt-0.5 font-semibold tabular-nums text-[#252E30]">
                              {item.backspaceCount ?? 0} / {item.deleteCount ?? 0}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#526063]">Difficulty</p>
                            <p className="mt-0.5 font-semibold capitalize text-[#252E30]">
                              {item.difficulty || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
