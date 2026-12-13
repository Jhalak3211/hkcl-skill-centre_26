import { useEffect, useRef } from 'react';

export default function TypingPassage({ passage, typedText, status, onFocusInput }) {
  const containerRef = useRef(null);
  const activeCharRef = useRef(null);

  // Keep the current character visible inside the scrollable passage box.
  useEffect(() => {
    const container = containerRef.current;
    const activeChar = activeCharRef.current;
    if (!container || !activeChar) return;

    const containerRect = container.getBoundingClientRect();
    const charRect = activeChar.getBoundingClientRect();

    if (charRect.bottom > containerRect.bottom - 16 || charRect.top < containerRect.top + 16) {
      activeChar.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [typedText.length]);

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
          Practice Passage
        </span>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Correct
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
            Incorrect
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-brand-600" aria-hidden="true" />
            Current
          </span>
        </div>
      </div>

      <div
        ref={containerRef}
        onClick={onFocusInput}
        role="region"
        aria-label="Text passage to type"
        className="max-h-56 cursor-text overflow-y-auto rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 font-mono text-base leading-relaxed tracking-wide select-none sm:max-h-64 sm:p-5 sm:text-lg"
      >
        {passage.split('').map((char, index) => {
          const isTyped = index < typedText.length;
          const isCurrent = index === typedText.length && status !== 'finished';

          let charClass = 'text-slate-500';
          if (isTyped) {
            charClass =
              typedText[index] === char
                ? 'text-emerald-700 bg-emerald-100/70 rounded-[2px]'
                : 'text-rose-700 bg-rose-100 underline decoration-rose-500 decoration-2 underline-offset-4 rounded-[2px]';
          } else if (isCurrent) {
            charClass =
              'bg-brand-100 text-brand-950 border-b-2 border-brand-600 rounded-[2px] font-semibold';
          }

          return (
            <span
              key={index}
              ref={isCurrent ? activeCharRef : undefined}
              className={charClass}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
}
