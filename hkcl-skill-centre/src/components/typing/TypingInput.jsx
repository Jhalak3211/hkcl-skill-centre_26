import Button from '../Button.jsx';

export default function TypingInput({
  value,
  onChange,
  disabled,
  status,
  mode = 'test',
  inputRef,
  onSubmit,
  onRestart,
  onChangePassage,
}) {
  const statusHelper =
    status === 'idle'
      ? mode === 'practice'
        ? 'Start typing to begin practice.'
        : 'Start typing to begin the timer.'
      : status === 'running'
        ? mode === 'practice'
          ? 'Practice in progress.'
          : 'Test in progress.'
        : 'Session completed.';

  return (
    <div>
      <label htmlFor="typing-test-input" className="sr-only">
        Typing input area
      </label>

      <textarea
        ref={inputRef}
        id="typing-test-input"
        rows={5}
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
            ? 'Session finished.'
            : 'Click here and start typing the passage above...'
        }
        className="w-full resize-none rounded-2xl border border-[#252E30]/22 bg-white px-5 py-4 text-base leading-relaxed text-[#252E30] placeholder:text-[#526063]/60 transition-colors focus:border-[#31869B] focus:outline-none focus:ring-3 focus:ring-[#31869B]/20 disabled:cursor-not-allowed disabled:bg-[#FAF7F3] disabled:text-[#526063] sm:text-lg"
      />

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#526063]">
          {statusHelper} ({value.length} {value.length === 1 ? 'char' : 'chars'})
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          {status === 'running' && onSubmit && (
            <Button variant="primary" size="sm" onClick={onSubmit}>
              {mode === 'practice' ? 'Finish Practice' : 'Submit Test'}
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={onRestart}>
            Restart
          </Button>
          {onChangePassage && (
            <Button variant="secondary" size="sm" onClick={onChangePassage}>
              Change Passage
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
