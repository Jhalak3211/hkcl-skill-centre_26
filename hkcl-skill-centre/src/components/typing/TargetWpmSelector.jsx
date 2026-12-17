import { useState } from 'react';
import {
  MAX_CUSTOM_TARGET_WPM,
  MIN_CUSTOM_TARGET_WPM,
  TARGET_WPM_OPTIONS,
} from '../../utils/typingUtils.js';

export default function TargetWpmSelector({
  targetWpm,
  onSelectTargetWpm,
  disabled = false,
}) {
  const isPreset = TARGET_WPM_OPTIONS.includes(targetWpm);
  const [customMode, setCustomMode] = useState(!isPreset);
  const [customInput, setCustomInput] = useState(String(targetWpm));

  const handlePresetClick = (wpm) => {
    setCustomMode(false);
    setCustomInput(String(wpm));
    onSelectTargetWpm(wpm);
  };

  const handleCustomToggle = () => {
    setCustomMode(true);
    const parsed = Number(customInput);
    if (Number.isFinite(parsed) && parsed >= MIN_CUSTOM_TARGET_WPM && parsed <= MAX_CUSTOM_TARGET_WPM) {
      onSelectTargetWpm(Math.round(parsed));
    }
  };

  const handleCustomChange = (event) => {
    const raw = event.target.value;
    setCustomInput(raw);
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= MIN_CUSTOM_TARGET_WPM && parsed <= MAX_CUSTOM_TARGET_WPM) {
      onSelectTargetWpm(Math.round(parsed));
    }
  };

  const handleCustomBlur = () => {
    const parsed = Number(customInput);
    const clamped = Number.isFinite(parsed)
      ? Math.max(MIN_CUSTOM_TARGET_WPM, Math.min(MAX_CUSTOM_TARGET_WPM, Math.round(parsed)))
      : targetWpm;
    setCustomInput(String(clamped));
    onSelectTargetWpm(clamped);
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#252E30]">Target Speed</span>
          <span className="text-xs text-[#526063]">(Practice goal only)</span>
        </div>

        <div
          role="group"
          aria-label="Target WPM options"
          className="flex flex-wrap items-center gap-2"
        >
          {TARGET_WPM_OPTIONS.map((wpm) => {
            const isSelected = !customMode && targetWpm === wpm;
            return (
              <button
                key={wpm}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                onClick={() => handlePresetClick(wpm)}
                className={`min-h-9 cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSelected
                    ? 'bg-[#236B79] text-[#FAF7F3]'
                    : 'border border-[#252E30]/18 bg-white text-[#252E30] hover:border-[#252E30]/40 hover:bg-[#FAF7F3]'
                }`}
              >
                {wpm} WPM
              </button>
            );
          })}

          <button
            type="button"
            disabled={disabled}
            aria-pressed={customMode}
            onClick={handleCustomToggle}
            className={`min-h-9 cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              customMode
                ? 'bg-[#236B79] text-[#FAF7F3]'
                : 'border border-[#252E30]/18 bg-white text-[#252E30] hover:border-[#252E30]/40 hover:bg-[#FAF7F3]'
            }`}
          >
            Custom
          </button>

          {customMode && (
            <div className="flex items-center gap-1.5">
              <label htmlFor="custom-target-wpm" className="sr-only">
                Custom target WPM
              </label>
              <input
                id="custom-target-wpm"
                type="number"
                min={MIN_CUSTOM_TARGET_WPM}
                max={MAX_CUSTOM_TARGET_WPM}
                disabled={disabled}
                value={customInput}
                onChange={handleCustomChange}
                onBlur={handleCustomBlur}
                className="h-9 w-20 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-semibold text-brand-950 tabular-nums focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-slate-50"
              />
              <span className="text-xs font-medium text-slate-500">WPM</span>
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-[#526063]">
        Practice goals help you track personal progress and are not official examination criteria.
      </p>
    </div>
  );
}
