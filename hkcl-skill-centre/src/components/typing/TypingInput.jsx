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
      ? 'Start typing to begin the timer.'
      : status === 'running'
        ? 'Test in progress. Backspace is enabled.'
        : 'Test completed.';

  return (
    <div>
      <label htmlFor="typing-test-input" className="sr-only">
        Typing test input
      </label>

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
            ? 'Time is up.'
            : 'Click here and start typing the passage above...'
        }
        className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-base leading-relaxed text-brand-950 placeholder:font-sans placeholder:text-slate-400 transition-colors focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
      />

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          {statusHelper} ({value.length} {value.length === 1 ? 'char' : 'chars'})
        </p>

        <Button
          variant="secondary"
          size="sm"
          onClick={onRestart}
          className="shrink-0"
        >
          Restart Test
        </Button>
      </div>
    </div>
  );
}
