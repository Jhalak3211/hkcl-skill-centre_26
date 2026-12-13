import { RotateCcw } from 'lucide-react';
import Button from '../Button.jsx';

export default function TypingInput({
  value,
  onChange,
  disabled,
  status,
  inputRef,
  onRestart,
}) {
  const statusHelper =
    status === 'idle'
      ? 'Start typing above—the timer begins automatically on your first keystroke.'
      : status === 'running'
        ? 'Test in progress. Use Backspace to fix mistakes.'
        : 'Test completed. View your performance summary below.';

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <label
          htmlFor="typing-test-input"
          className="text-sm font-semibold text-brand-950"
        >
          Your Typing Area
        </label>
        <span className="text-xs font-medium text-slate-500">
          {value.length} {value.length === 1 ? 'character' : 'characters'} typed
        </span>
      </div>

      <textarea
        ref={inputRef}
        id="typing-test-input"
        rows={4}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onPaste={(e) => e.preventDefault()}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        placeholder={
          disabled
            ? 'Time is up! Click Try Again to start a new test.'
            : 'Click here and start typing the passage above...'
        }
        className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-base leading-relaxed text-brand-950 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
      />

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">{statusHelper}</p>

        <Button
          variant="secondary"
          size="sm"
          onClick={onRestart}
          className="shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Restart Test
        </Button>
      </div>
    </div>
  );
}
