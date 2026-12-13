import { Timer, Gauge, Target, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatTime } from '../../utils/typingUtils.js';

export default function TypingStats({
  timeLeft,
  wpm,
  accuracy,
  correctChars,
  incorrectChars,
  status,
}) {
  const isLowTime = status === 'running' && timeLeft <= 10;

  const items = [
    {
      label: 'Time Remaining',
      value: formatTime(timeLeft),
      icon: Timer,
      tone: isLowTime
        ? 'border-rose-200 bg-rose-50/80 text-rose-700'
        : 'border-brand-100 bg-white/90 text-brand-950',
      iconColor: isLowTime ? 'text-rose-600' : 'text-brand-600',
    },
    {
      label: 'Live WPM',
      value: String(wpm),
      icon: Gauge,
      tone: 'border-brand-100 bg-white/90 text-brand-950',
      iconColor: 'text-brand-600',
    },
    {
      label: 'Accuracy',
      value: `${accuracy}%`,
      icon: Target,
      tone: 'border-brand-100 bg-white/90 text-brand-950',
      iconColor: 'text-brand-600',
    },
    {
      label: 'Correct Chars',
      value: String(correctChars),
      icon: CheckCircle2,
      tone: 'border-emerald-200/80 bg-emerald-50/50 text-emerald-900',
      iconColor: 'text-emerald-600',
    },
    {
      label: 'Incorrect Chars',
      value: String(incorrectChars),
      icon: AlertCircle,
      tone: 'border-rose-200/80 bg-rose-50/50 text-rose-900',
      iconColor: 'text-rose-600',
    },
  ];

  return (
    <div
      aria-live="polite"
      aria-label="Live typing statistics"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className={`rounded-2xl border p-4 shadow-xs transition-colors ${item.tone}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">{item.label}</span>
              <Icon className={`h-4 w-4 shrink-0 ${item.iconColor}`} aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              {item.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
