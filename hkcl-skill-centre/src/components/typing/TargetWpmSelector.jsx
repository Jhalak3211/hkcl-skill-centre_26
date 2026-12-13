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
          <span className="text-sm font-medium text-slate-700">Target Speed</span>
          <span className="text-xs text-slate-500">(Practice goal only)</span>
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
                className={`min-h-9 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSelected
                    ? 'bg-brand-700 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50 hover:text-brand-900'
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
            className={`min-h-9 cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              customMode
                ? 'bg-brand-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50 hover:text-brand-900'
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

      <p className="text-xs text-slate-500">
        Practice goals help you track personal progress and are not official HKCL course requirements.
      </p>
    </div>
  );
}
