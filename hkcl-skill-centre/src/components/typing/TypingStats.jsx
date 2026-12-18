import { formatTime } from '../../utils/typingUtils.js';

export default function TypingStats({
  timeValue,
  isCountdown = true,
  grossWpm,
  deleteCount = 0,
  backspaceCount = 0,
  status,
  showIndicator = true,
}) {
  if (!showIndicator) return null;

  const isLowTime = isCountdown && status === 'running' && timeValue <= 10;

  const items = [
    {
      label: 'Gross Speed',
      value: `${grossWpm} WPM`,
      valueClass: 'text-[#236B79]',
    },
    {
      label: 'Delete Count',
      value: String(deleteCount),
      valueClass: 'text-[#252E30]',
    },
    {
      label: 'Backspace Count',
      value: String(backspaceCount),
      valueClass: 'text-[#252E30]',
    },
    {
      label: isCountdown ? 'Time Remaining' : 'Time Elapsed',
      value: formatTime(timeValue),
      valueClass: isLowTime ? 'text-rose-600' : 'text-[#252E30]',
    },
  ];

  return (
    <div
      aria-live="polite"
      aria-label="Live typing indicators"
      className="grid grid-cols-2 divide-y divide-[#252E30]/12 rounded-2xl border border-[#252E30]/15 bg-[#FAF7F3] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
    >
      {items.map((item) => (
        <div key={item.label} className="px-4 py-3 sm:px-5 sm:py-3.5">
          <p className="text-xs font-medium text-[#526063]">{item.label}</p>
          <p className={`mt-0.5 text-lg font-semibold tabular-nums sm:text-xl ${item.valueClass}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
