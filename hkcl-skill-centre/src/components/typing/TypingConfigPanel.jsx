import { BookOpen, Clock, Compass, Keyboard, Languages, SlidersHorizontal } from 'lucide-react';
import {
  DIFFICULTY_LEVELS,
  HINDI_LAYOUTS,
  SESSION_MODES,
  TYPING_LANGUAGES,
} from '../../utils/typingUtils.js';
import DurationSelector from './DurationSelector.jsx';
import TargetWpmSelector from './TargetWpmSelector.jsx';

export default function TypingConfigPanel({
  language,
  onSelectLanguage,
  hindiLayout,
  onSelectHindiLayout,
  difficulty,
  onSelectDifficulty,
  mode,
  onSelectMode,
  passages,
  selectedPassageId,
  onSelectPassage,
  durationSeconds,
  onSelectDuration,
  targetWpm,
  onSelectTargetWpm,
  disabled = false,
}) {
  const activeLanguage = TYPING_LANGUAGES.find((l) => l.id === language);
  const activeHindiLayout = HINDI_LAYOUTS.find((h) => h.id === hindiLayout);

  return (
    <div className="space-y-5 rounded-3xl border border-[#252E30]/16 bg-[#F4E9DF]/55 p-5 sm:p-6">
      {/* Row 1: Language & Mode */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Language Selection */}
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#252E30]">
            <Languages className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
            <span>Language</span>
          </div>
          <div
            role="group"
            aria-label="Typing language"
            className="mt-2.5 grid grid-cols-2 gap-2.5"
          >
            {TYPING_LANGUAGES.map((lang) => {
              const isSelected = language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  onClick={() => onSelectLanguage(lang.id)}
                  className={`flex min-h-11 flex-col items-start rounded-2xl border px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3] shadow-xs'
                      : 'border-[#252E30]/15 bg-[#FAF7F3] text-[#252E30] hover:border-[#252E30]/40 hover:bg-white'
                  }`}
                >
                  <span className="text-sm font-semibold">{lang.label}</span>
                </button>
              );
            })}
          </div>
          {activeLanguage && (
            <p className="mt-1.5 text-xs text-[#526063]">{activeLanguage.description}</p>
          )}
        </div>

        {/* Practice vs Examination Mode */}
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#252E30]">
            <Compass className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
            <span>Session Mode</span>
          </div>
          <div
            role="group"
            aria-label="Session mode"
            className="mt-2.5 grid grid-cols-2 gap-2.5"
          >
            {SESSION_MODES.map((m) => {
              const isSelected = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  onClick={() => onSelectMode(m.id)}
                  className={`flex min-h-11 flex-col items-start rounded-2xl border px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? 'border-[#252E30] bg-[#252E30] text-[#FAF7F3] shadow-xs'
                      : 'border-[#252E30]/15 bg-[#FAF7F3] text-[#252E30] hover:border-[#252E30]/40 hover:bg-white'
                  }`}
                >
                  <span className="text-sm font-semibold">{m.label}</span>
                  <span
                    className={`mt-0.5 text-[11px] ${
                      isSelected ? 'text-[#F4E9DF]/85' : 'text-[#526063]'
                    }`}
                  >
                    {m.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hindi Keyboard / Font Mode (Conditional when Hindi is selected) */}
      {language === 'hindi' && (
        <div className="rounded-2xl border border-[#31869B]/30 bg-[#FAF7F3] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#252E30]">
            <Keyboard className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
            <span>Hindi Font / Keyboard Mode</span>
          </div>
          <div
            role="group"
            aria-label="Hindi font or keyboard mode"
            className="mt-2.5 grid gap-2.5 sm:grid-cols-2"
          >
            {HINDI_LAYOUTS.map((layout) => {
              const isSelected = hindiLayout === layout.id;
              return (
                <button
                  key={layout.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  onClick={() => onSelectHindiLayout(layout.id)}
                  className={`flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3]'
                      : 'border-[#252E30]/15 bg-white text-[#252E30] hover:border-[#252E30]/40'
                  }`}
                >
                  <span className="text-sm font-semibold">{layout.label}</span>
                  <span
                    className={`mt-0.5 text-xs ${
                      isSelected ? 'text-[#F4E9DF]/90' : 'text-[#526063]'
                    }`}
                  >
                    {layout.description}
                  </span>
                </button>
              );
            })}
          </div>
          {activeHindiLayout && (
            <p className="mt-2.5 text-xs text-[#526063]">
              <strong>Active Mode:</strong> {activeHindiLayout.label} —{' '}
              {activeHindiLayout.id === 'mangal'
                ? 'Enable your system Hindi (Inscript / Phonetic) keyboard to type Unicode Devanagari.'
                : 'Practice with Kruti Dev 010 Remington layout; ensure the Kruti Dev font/IME is active on your system if required.'}
            </p>
          )}
        </div>
      )}

      {/* Row 2: Difficulty & Passage Selection */}
      <div className="grid gap-5 border-t border-[#252E30]/10 pt-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#252E30]">
            <SlidersHorizontal className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
            <span>Difficulty</span>
          </div>
          <div
            role="group"
            aria-label="Difficulty level"
            className="mt-2.5 grid gap-2 sm:grid-cols-3"
          >
            {DIFFICULTY_LEVELS.map((lvl) => {
              const isSelected = difficulty === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  onClick={() => onSelectDifficulty(lvl.id)}
                  className={`flex flex-col items-start rounded-xl border px-3.5 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? 'border-[#236B79] bg-[#236B79] text-[#FAF7F3]'
                      : 'border-[#252E30]/15 bg-[#FAF7F3] text-[#252E30] hover:border-[#252E30]/40 hover:bg-white'
                  }`}
                >
                  <span className="text-sm font-semibold">{lvl.label}</span>
                  <span
                    className={`mt-0.5 text-[11px] ${
                      isSelected ? 'text-[#F4E9DF]/85' : 'text-[#526063]'
                    }`}
                  >
                    {lvl.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Passage Selector */}
        <div>
          <label
            htmlFor="typing-passage-select"
            className="flex items-center gap-2 text-sm font-semibold text-[#252E30]"
          >
            <BookOpen className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
            <span>Passage</span>
          </label>
          <select
            id="typing-passage-select"
            disabled={disabled}
            value={selectedPassageId}
            onChange={(e) => onSelectPassage(e.target.value)}
            className="mt-2.5 min-h-11 w-full rounded-xl border border-[#252E30]/20 bg-white px-3.5 text-sm font-medium text-[#252E30] transition-all focus:border-[#31869B] focus:outline-none focus:ring-2 focus:ring-[#31869B]/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {passages.map((p, idx) => (
              <option key={p.id} value={p.id}>
                {idx + 1}. {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 3: Duration (Test Mode) & Target Speed */}
      <div className="space-y-3 border-t border-[#252E30]/10 pt-4">
        {mode === 'test' ? (
          <DurationSelector
            selectedDuration={durationSeconds}
            onSelectDuration={onSelectDuration}
            disabled={disabled}
          />
        ) : (
          <div className="flex items-center gap-2 text-xs text-[#526063]">
            <Clock className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
            <span>
              <strong>Practice Mode:</strong> Untimed session — type at your own pace and click &ldquo;Finish Practice&rdquo; whenever you want to review your speed and accuracy.
            </span>
          </div>
        )}

        <div className="border-t border-[#252E30]/10 pt-3">
          <TargetWpmSelector
            targetWpm={targetWpm}
            onSelectTargetWpm={onSelectTargetWpm}
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}
