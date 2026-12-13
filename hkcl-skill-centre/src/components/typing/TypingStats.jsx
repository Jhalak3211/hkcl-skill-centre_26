import { formatTime } from '../../utils/typingUtils.js';

export default function TypingStats({
  timeLeft,
  wpm,
  accuracy,
  correctChars,
  incorrectChars,
  targetWpm,
  status,
}) {
  const isLowTime = status === 'running' && timeLeft <= 10;

  const items = [
    {
      label: 'Time Left',
      value: formatTime(timeLeft),
      valueClass: isLowTime ? 'text-rose-600' : 'text-brand-950',
    },
    {
      label: 'WPM',
      value: String(wpm),
      valueClass: targetWpm && wpm >= targetWpm ? 'text-emerald-700' : 'text-brand-950',
    },
    {
      label: 'Target',
      value: `${targetWpm} WPM`,
      valueClass: 'text-brand-700',
    },
    {
      label: 'Accuracy',
      value: `${accuracy}%`,
      valueClass: 'text-brand-950',
    },
    {
      label: 'Correct',
      value: String(correctChars),
      valueClass: 'text-emerald-700',
    },
    {
      label: 'Incorrect',
      value: String(incorrectChars),
      valueClass: 'text-rose-700',
    },
  ];

  return (
    <div
      aria-live="polite"
      aria-label="Live typing statistics"
      className="grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 lg:grid-cols-6 sm:divide-x lg:divide-y-0"
    >
      {items.map((item) => (
        <div key={item.label} className="px-4 py-3">
          <p className="text-xs font-medium text-slate-500">{item.label}</p>
          <p className={`mt-0.5 text-xl font-bold tabular-nums sm:text-2xl ${item.valueClass}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
