import { useRef } from 'react';
import Button from '../Button.jsx';
import { CHHOTI_I_MARKER, applyKrutiDevKeystroke } from '../../utils/krutiDevMapper.js';
import { playKeystrokeSound } from '../../utils/typingSound.js';

export default function TypingInput({
  value,
  passage,
  onChange,
  disabled,
  status,
  mode = 'test',
  language = 'english',
  hindiLayout = 'mangal',
  backspaceMode = 'full', // 'full' | 'word' | 'off'
  soundEnabled = false,
  onBackspacePress,
  onDeletePress,
  inputRef,
  onSubmit,
  onRestart,
  onChangePassage,
  fontFamily = '',
}) {
  const lastKrutiMappedRef = useRef({ key: null, time: 0 });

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

  const handleKeyDown = (e) => {
    if (disabled) return;

    // Backspace modes: Full / Word / Off
    if (e.key === 'Backspace') {
      if (backspaceMode === 'off') {
        e.preventDefault();
        return;
      }

      if (backspaceMode === 'word') {
        const cursor = e.currentTarget.selectionStart ?? value.length;
        const charBefore = cursor > 0 ? value[cursor - 1] : '';
        // In Word mode, stop deletion at whitespace boundaries (cannot cross into previous word)
        if (cursor === 0 || /\s/.test(charBefore)) {
          e.preventDefault();
          return;
        }
      }

      // Delete pending 2-char Kruti Dev pre-base ि marker atomically (prevents orphan ZWSP)
      if (language === 'hindi' && hindiLayout === 'krutidev') {
        const el = e.currentTarget;
        const start = el.selectionStart ?? value.length;
        const end = el.selectionEnd ?? value.length;
        if (start === end && value.slice(0, start).endsWith(CHHOTI_I_MARKER)) {
          e.preventDefault();
          const nextValue = value.slice(0, start - CHHOTI_I_MARKER.length) + value.slice(end);
          const nextCursor = start - CHHOTI_I_MARKER.length;
          if (onBackspacePress) onBackspacePress();
          onChange(nextValue);
          window.requestAnimationFrame(() => {
            if (inputRef?.current) {
              inputRef.current.selectionStart = nextCursor;
              inputRef.current.selectionEnd = nextCursor;
            }
          });
          return;
        }
      }

      if (onBackspacePress) onBackspacePress();
      return;
    }

    if (e.key === 'Delete') {
      if (backspaceMode === 'off') {
        e.preventDefault();
        return;
      }
      if (onDeletePress) onDeletePress();
      return;
    }

    // Kruti Dev 010 in-browser Remington key mapping (with pre-base ि & reph र् reordering)
    if (
      language === 'hindi' &&
      hindiLayout === 'krutidev' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      const el = e.currentTarget;
      const start = el.selectionStart ?? value.length;
      const end = el.selectionEnd ?? value.length;
      const result = applyKrutiDevKeystroke(value, start, end, e.key);
      if (result !== null) {
        e.preventDefault();
        lastKrutiMappedRef.current = { key: e.key, time: performance.now() };
        const { nextValue, nextCursor } = result;
        if (soundEnabled) {
          const expected = passage?.[start];
          const inserted = nextValue[Math.max(0, nextCursor - 1)];
          playKeystrokeSound(expected !== undefined && inserted !== expected);
        }
        onChange(nextValue);
        window.requestAnimationFrame(() => {
          if (inputRef?.current) {
            inputRef.current.selectionStart = nextCursor;
            inputRef.current.selectionEnd = nextCursor;
          }
        });
        return;
      }
    }

    if (soundEnabled && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const idx = e.currentTarget.selectionStart ?? value.length;
      const expected = passage?.[idx];
      playKeystrokeSound(expected !== undefined && e.key !== expected);
    }
  };

  const handleBeforeInput = (e) => {
    if (disabled) return;
    if (language !== 'hindi' || hindiLayout !== 'krutidev') return;

    const inputType = e.nativeEvent?.inputType;
    const data = e.nativeEvent?.data;
    if (inputType !== 'insertText' || !data || data.length !== 1) return;

    const last = lastKrutiMappedRef.current;
    // Suppress duplicate raw English character emitted after onKeyDown already mapped it
    if (last.key === data && performance.now() - last.time < 120) {
      e.preventDefault();
      lastKrutiMappedRef.current = { key: null, time: 0 };
      return;
    }

    // Fallback for synthetic/virtual input where onKeyDown did not handle the key
    const el = e.currentTarget;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const result = applyKrutiDevKeystroke(value, start, end, data);
    if (result !== null) {
      e.preventDefault();
      const { nextValue, nextCursor } = result;
      if (soundEnabled) {
        const expected = passage?.[start];
        const inserted = nextValue[Math.max(0, nextCursor - 1)];
        playKeystrokeSound(expected !== undefined && inserted !== expected);
      }
      onChange(nextValue);
      window.requestAnimationFrame(() => {
        if (inputRef?.current) {
          inputRef.current.selectionStart = nextCursor;
          inputRef.current.selectionEnd = nextCursor;
        }
      });
    }
  };

  const handleTextareaChange = (e) => {
    if (language === 'hindi' && hindiLayout === 'krutidev') {
      const inputType = e.nativeEvent?.inputType;
      const data = e.nativeEvent?.data;
      const last = lastKrutiMappedRef.current;
      // Extra guard: if a browser/IME ignored preventDefault on both keydown & beforeinput,
      // reject the trailing duplicate raw English char from entering React state.
      if (
        inputType === 'insertText' &&
        data &&
        data.length === 1 &&
        last.key === data &&
        performance.now() - last.time < 120
      ) {
        lastKrutiMappedRef.current = { key: null, time: 0 };
        return;
      }
    }
    onChange(e.target.value);
  };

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
        style={fontFamily ? { fontFamily } : undefined}
        onKeyDown={handleKeyDown}
        onBeforeInput={handleBeforeInput}
        onChange={handleTextareaChange}
        onPaste={(e) => e.preventDefault()}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        placeholder={
          disabled
            ? 'Session finished.'
            : language === 'hindi' && hindiLayout === 'krutidev'
              ? 'Type using Remington (Kruti Dev 010) layout on your keyboard...'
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
