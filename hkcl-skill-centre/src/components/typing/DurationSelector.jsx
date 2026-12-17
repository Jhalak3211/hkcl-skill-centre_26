import { DURATION_OPTIONS } from '../../utils/typingUtils.js';

export default function DurationSelector({
  selectedDuration,
  onSelectDuration,
  disabled = false,
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm font-semibold text-[#252E30]">Duration</span>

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
              disabled={disabled}
              aria-pressed={isSelected}
              onClick={() => onSelectDuration(option.seconds)}
              className={`min-h-9 cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? 'bg-[#236B79] text-[#FAF7F3]'
                  : 'border border-[#252E30]/18 bg-white text-[#252E30] hover:border-[#252E30]/40 hover:bg-[#FAF7F3]'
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
