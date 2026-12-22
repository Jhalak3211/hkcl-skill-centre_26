import { useEffect, useRef } from 'react';

export default function TypingPassage({
  passage,
  typedText,
  status,
  highlightEnabled = true,
  isHidden = false,
  fontFamily = '',
  onFocusInput,
}) {
  const containerRef = useRef(null);
  const activeCharRef = useRef(null);

  useEffect(() => {
    if (isHidden) return;
    const container = containerRef.current;
    const activeChar = activeCharRef.current;
    if (!container || !activeChar) return;

    const containerRect = container.getBoundingClientRect();
    const charRect = activeChar.getBoundingClientRect();

    if (charRect.bottom > containerRect.bottom - 16 || charRect.top < containerRect.top + 16) {
      activeChar.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [typedText.length, isHidden]);

  if (isHidden) {
    return (
      <div
        role="region"
        aria-label="Passage hidden"
        className="flex min-h-[120px] items-center justify-center rounded-2xl border border-dashed border-[#252E30]/20 bg-[#F4E9DF]/40 p-6 text-sm text-[#526063]"
      >
        Passage is hidden. Click &ldquo;Show Passage&rdquo; above to view it again.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onClick={onFocusInput}
      role="region"
      aria-label="Text passage to type"
      style={fontFamily ? { fontFamily } : undefined}
      className="max-h-60 cursor-text overflow-y-auto rounded-2xl border border-[#252E30]/18 bg-white p-5 text-lg leading-[1.9] tracking-wide select-none sm:max-h-72 sm:p-7 sm:text-xl"
    >
      {passage.split('').map((char, index) => {
        const isTyped = index < typedText.length;
        const isCurrent = index === typedText.length && status !== 'finished';

        let charClass = 'text-[#526063]/85';
        if (highlightEnabled) {
          if (isTyped) {
            charClass =
              typedText[index] === char
                ? 'text-[#1D4E59] bg-[#E6F0F2] rounded-[2px]'
                : 'text-rose-700 bg-rose-100 underline decoration-rose-500 decoration-2 underline-offset-4 rounded-[2px]';
          } else if (isCurrent) {
            charClass =
              'bg-[#F4E9DF] text-[#252E30] border-b-2 border-[#236B79] rounded-[2px] font-semibold';
          }
        } else if (isCurrent) {
          charClass = 'border-b-2 border-[#236B79] text-[#252E30]';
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
  );
}
