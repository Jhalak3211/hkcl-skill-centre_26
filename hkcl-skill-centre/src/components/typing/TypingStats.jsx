import { formatTime } from '../../utils/typingUtils.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

export default function TypingStats({
  timeValue,
  isCountdown = true,
  wpm = 0,
  grossWpm = 0,
  accuracy = 0,
  correctChars = 0,
  incorrectChars = 0,
  progressPercent = 0,
  deleteCount = 0,
  backspaceCount = 0,
  status,
  showIndicator = true,
}) {
  const { t } = useLanguage();
  if (!showIndicator) return null;

  const isLowTime = isCountdown && status === 'running' && timeValue <= 10;
  const safeProgress = Math.min(100, Math.max(0, Math.round(progressPercent)));

  const items = [
    {
      label: isCountdown ? t('Time Left', 'Bacha Samay') : t('Elapsed', 'Elapsed'),
      value: formatTime(timeValue),
      valueClass: isLowTime ? 'text-rose-600' : 'text-[#252E30]',
    },
    {
      label: t('Net WPM', 'Net WPM'),
      value: String(wpm),
      valueClass: 'text-[#236B79]',
    },
    {
      label: t('Accuracy', 'Accuracy'),
      value: `${accuracy}%`,
      valueClass: 'text-[#252E30]',
    },
    {
      label: t('Correct', 'Sahi'),
      value: String(correctChars),
      valueClass: 'text-emerald-700',
    },
    {
      label: t('Incorrect', 'Galat'),
      value: String(incorrectChars),
      valueClass: incorrectChars > 0 ? 'text-rose-600' : 'text-[#252E30]',
    },
    {
      label: t('Gross WPM', 'Gross WPM'),
      value: String(grossWpm),
      valueClass: 'text-[#526063]',
    },
  ];

  return (
    <div
      aria-live="polite"
      aria-label="Live typing tracker"
      className="overflow-hidden rounded-2xl border border-[#252E30]/15 bg-[#FAF7F3]"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-[#252E30]/10 sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
        {items.map((item) => (
          <div key={item.label} className="px-3.5 py-2.5 sm:px-4 sm:py-3">
            <p className="text-[11px] font-medium text-[#526063]">{item.label}</p>
            <p className={`mt-0.5 text-lg font-semibold tabular-nums sm:text-xl ${item.valueClass}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Compact Passage Progress & Edit Counters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#252E30]/10 bg-white/70 px-4 py-2 text-xs text-[#526063]">
        <div className="flex min-w-[160px] flex-1 items-center gap-2.5">
          <span className="shrink-0 font-medium">{t('Progress', 'Progress')}</span>
          <div
            role="progressbar"
            aria-valuenow={safeProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Passage progress"
            className="h-2 flex-1 overflow-hidden rounded-full bg-[#F4E9DF]"
          >
            <div
              className="h-full rounded-full bg-[#236B79] transition-[width] duration-150"
              style={{ width: `${safeProgress}%` }}
            />
          </div>
          <span className="shrink-0 font-semibold tabular-nums text-[#252E30]">
            {safeProgress}%
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-4 tabular-nums">
          <span>
            {t('Backspace', 'Backspace')}: <strong className="text-[#252E30]">{backspaceCount}</strong>
          </span>
          <span>
            {t('Delete', 'Delete')}: <strong className="text-[#252E30]">{deleteCount}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
