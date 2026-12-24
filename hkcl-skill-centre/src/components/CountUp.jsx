import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

function getDecimalPlaces(num) {
  if (!Number.isFinite(num)) return 0;
  const str = String(num);
  const dotIdx = str.indexOf('.');
  return dotIdx === -1 ? 0 : str.length - dotIdx - 1;
}

function formatNumber(val, decimals) {
  return val.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function RollingDigit({ digit }) {
  const numericDigit = Number(digit);
  if (!Number.isInteger(numericDigit)) {
    return <span className="inline-block">{digit}</span>;
  }

  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-baseline leading-none">
      <span
        className="flex flex-col leading-none"
        style={{
          transform: `translate3d(0, -${numericDigit * 10}%, 0)`,
          willChange: 'transform',
        }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="block h-[1em] leading-none">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function CountUp({
  value,
  prefix = '',
  suffix = '',
  duration = 1600,
  startDelay = 0,
  variant = 'rise',
  className = '',
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });
  const shouldReduceMotion = useReducedMotion();

  const target = Number(value);
  const isValid = Number.isFinite(target) && target >= 0;
  const decimals = useMemo(() => getDecimalPlaces(target), [target]);
  const finalFormatted = useMemo(
    () => (isValid ? formatNumber(target, decimals) : ''),
    [isValid, target, decimals]
  );

  const [displayValue, setDisplayValue] = useState(() =>
    shouldReduceMotion && isValid ? target : 0
  );
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasSettled, setHasSettled] = useState(() => Boolean(shouldReduceMotion));
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (!isValid) return;

    if (shouldReduceMotion) {
      hasStartedRef.current = true;
      setDisplayValue(target);
      setIsAnimating(false);
      setHasSettled(true);
      return;
    }

    if (!isInView || hasStartedRef.current) return;
    hasStartedRef.current = true;

    let frameId = null;
    let delayTimer = null;
    let startTime = null;

    const begin = () => {
      setIsAnimating(true);

      const step = (timestamp) => {
        if (startTime === null) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Smooth cubic ease-out that settles crisply on the final value
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * target;

        setDisplayValue(progress >= 1 ? target : current);

        if (progress < 1) {
          frameId = window.requestAnimationFrame(step);
        } else {
          setIsAnimating(false);
          setHasSettled(true);
        }
      };

      frameId = window.requestAnimationFrame(step);
    };

    if (startDelay > 0) {
      delayTimer = window.setTimeout(begin, startDelay);
    } else {
      begin();
    }

    return () => {
      if (delayTimer !== null) window.clearTimeout(delayTimer);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [isInView, isValid, target, duration, startDelay, shouldReduceMotion]);

  if (!isValid) return null;

  const currentFormatted = formatNumber(
    shouldReduceMotion || hasSettled ? target : displayValue,
    decimals
  );

  const chars = currentFormatted.split('');

  return (
    <span
      ref={ref}
      aria-label={`${prefix}${finalFormatted}${suffix}`}
      className={`relative inline-flex items-baseline tabular-nums ${className}`}
    >
      <span aria-hidden="true" className="inline-flex items-baseline">
        {prefix && <span className="inline-block">{prefix}</span>}

        {variant === 'odometer' && !shouldReduceMotion ? (
          <span className="inline-flex items-baseline">
            {chars.map((char, idx) => (
              <RollingDigit
                key={`${chars.length}-${idx}-${/\d/.test(char) ? 'd' : char}`}
                digit={char}
              />
            ))}
          </span>
        ) : (
          <span className="inline-block">{currentFormatted}</span>
        )}

        {suffix && (
          <motion.span
            className="inline-block"
            initial={false}
            animate={
              hasSettled && !shouldReduceMotion
                ? { scale: [1, 1.12, 1] }
                : { scale: 1 }
            }
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {suffix}
          </motion.span>
        )}
      </span>

      {/* Subtle restrained underline accent while counting, fades cleanly when settled */}
      {!shouldReduceMotion && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-0 -bottom-1 left-0 h-[2px] rounded-full bg-current transition-opacity duration-500 ${
            isAnimating ? 'opacity-35' : 'opacity-0'
          }`}
        />
      )}
    </span>
  );
}
