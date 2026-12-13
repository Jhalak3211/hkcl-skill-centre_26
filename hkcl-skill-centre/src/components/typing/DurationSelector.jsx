import { DURATION_OPTIONS } from '../../utils/typingUtils.js';

export default function DurationSelector({ selectedDuration, onSelectDuration }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm font-medium text-slate-700">Duration</span>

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
              className={`min-h-9 cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-brand-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50 hover:text-brand-900'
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
