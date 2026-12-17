import { formatTime } from '../../utils/typingUtils.js';

export default function TypingStats({
  timeValue,
  isCountdown = true,
  wpm,
  accuracy,
  status,
}) {
  const isLowTime = isCountdown && status === 'running' && timeValue <= 10;

  const items = [
    {
      label: isCountdown ? 'Time Left' : 'Time Elapsed',
      value: formatTime(timeValue),
      valueClass: isLowTime ? 'text-rose-600' : 'text-[#252E30]',
    },
    {
      label: 'Typing Speed',
      value: `${wpm} WPM`,
      valueClass: 'text-[#236B79]',
    },
    {
      label: 'Accuracy',
      value: `${accuracy}%`,
      valueClass: 'text-[#252E30]',
    },
  ];

  return (
    <div
      aria-live="polite"
      aria-label="Live typing statistics"
      className="grid grid-cols-3 divide-x divide-[#252E30]/12 rounded-2xl border border-[#252E30]/15 bg-[#FAF7F3]"
    >
      {items.map((item) => (
        <div key={item.label} className="px-4 py-3 sm:px-6 sm:py-3.5">
          <p className="text-xs font-medium text-[#526063]">{item.label}</p>
          <p className={`mt-0.5 text-lg font-semibold tabular-nums sm:text-2xl ${item.valueClass}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
