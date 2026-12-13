import { Clock } from 'lucide-react';
import { DURATION_OPTIONS } from '../../utils/typingUtils.js';

export default function DurationSelector({
  selectedDuration,
  onSelectDuration,
  highlight = false,
}) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border bg-white/90 p-4 shadow-xs transition-colors sm:flex-row sm:items-center sm:justify-between ${
        highlight ? 'border-brand-400 ring-2 ring-brand-500/20' : 'border-brand-100'
      }`}
    >
      <div className="flex items-center gap-2.5 text-sm font-semibold text-brand-950">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Clock className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="leading-tight">Test Duration</p>
          <p className="text-xs font-normal text-slate-500">
            Select a timer length before or between attempts
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Test duration options"
        className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
      >
        {DURATION_OPTIONS.map((option) => {
          const isSelected = selectedDuration === option.seconds;
          return (
            <button
              key={option.seconds}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectDuration(option.seconds)}
              className={`min-h-10 cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-brand-700 text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50/80 text-slate-700 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
