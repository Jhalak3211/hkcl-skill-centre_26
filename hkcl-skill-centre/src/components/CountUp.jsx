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

function RollingDigit({ digit, isAnimating }) {
  const numericDigit = Number(digit);
  if (!Number.isInteger(numericDigit)) {
    return <span className="inline-block">{digit}</span>;
  }

  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-baseline leading-none">
      <motion.span
        className="flex flex-col"
        animate={{ y: `-${numericDigit * 10}%` }}
        transition={
          isAnimating
            ? { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ willChange: 'transform' }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="block h-[1em] leading-none">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export default function CountUp({
  value,
  prefix = '',
  suffix = '',
  duration = 1600,
  variant = 'rise',
  className = '',
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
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
    setIsAnimating(true);

    let frameId = null;
    let startTime = null;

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

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [isInView, isValid, target, duration, shouldReduceMotion]);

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
      <span
        aria-hidden="true"
        className={`inline-flex items-baseline transition-colors duration-500 ${
          isAnimating ? 'opacity-95' : 'opacity-100'
        }`}
      >
        {prefix && <span className="inline-block">{prefix}</span>}

        {variant === 'odometer' && !shouldReduceMotion ? (
          <span className="inline-flex items-baseline">
            {chars.map((char, idx) => (
              <RollingDigit
                key={`${chars.length}-${idx}-${/\d/.test(char) ? 'd' : char}`}
                digit={char}
                isAnimating={isAnimating}
              />
            ))}
          </span>
        ) : (
          <motion.span
            className="inline-block"
            initial={false}
            animate={
              isAnimating && !shouldReduceMotion
                ? { y: [2, 0] }
                : { y: 0 }
            }
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentFormatted}
          </motion.span>
        )}

        {suffix && (
          <motion.span
            className="inline-block"
            initial={false}
            animate={
              hasSettled && !shouldReduceMotion
                ? { scale: [1, 1.08, 1] }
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
          className={`pointer-events-none absolute right-0 -bottom-1 left-0 h-[2px] rounded-full bg-current transition-opacity duration-700 ${
            isAnimating ? 'opacity-30' : 'opacity-0'
          }`}
        />
      )}
    </span>
  );
}
