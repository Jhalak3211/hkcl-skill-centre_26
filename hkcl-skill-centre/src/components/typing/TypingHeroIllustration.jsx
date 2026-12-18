import { motion, useReducedMotion } from 'framer-motion';

const easeOut = [0.22, 1, 0.36, 1];

const KEY_ROWS = [
  [
    { x: 58, w: 28, active: false },
    { x: 92, w: 28, active: false },
    { x: 126, w: 28, active: true, delay: 0.4 },
    { x: 160, w: 28, active: false },
    { x: 194, w: 28, active: true, delay: 1.1 },
    { x: 228, w: 28, active: false },
    { x: 262, w: 28, active: false },
    { x: 296, w: 46, active: false },
  ],
  [
    { x: 66, w: 34, active: false },
    { x: 106, w: 28, active: true, delay: 0.75 },
    { x: 140, w: 28, active: false },
    { x: 174, w: 28, active: true, delay: 1.45 },
    { x: 208, w: 28, active: false },
    { x: 242, w: 28, active: false },
    { x: 276, w: 58, active: false },
  ],
  [
    { x: 58, w: 42, active: false },
    { x: 106, w: 144, active: true, delay: 1.8 },
    { x: 256, w: 40, active: false },
    { x: 302, w: 40, active: false },
  ],
];

export default function TypingHeroIllustration({ className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.95, ease: easeOut }}
      className={className}
    >
      <svg
        viewBox="0 0 400 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
        aria-hidden="true"
      >
        {/* Background organic shapes */}
        <motion.circle
          cx="215"
          cy="132"
          r="108"
          fill="#F4E9DF"
          fillOpacity="0.22"
          animate={shouldReduceMotion ? undefined : { scale: [1, 1.04, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="326"
          cy="62"
          r="20"
          fill="#D1B8AB"
          fillOpacity="0.65"
          animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="62"
          cy="88"
          r="12"
          fill="#FAF7F3"
          fillOpacity="0.35"
          animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Mini document / typing preview card */}
        <rect
          x="74"
          y="28"
          width="252"
          height="96"
          rx="16"
          fill="#FAF7F3"
          stroke="#252E30"
          strokeWidth="2.2"
        />
        <circle cx="96" cy="48" r="4" fill="#D1B8AB" />
        <circle cx="109" cy="48" r="4" fill="#58929E" />
        <circle cx="122" cy="48" r="4" fill="#236B79" />

        {/* Typed lines + animated cursor */}
        <rect x="96" y="66" width="164" height="7" rx="3.5" fill="#236B79" fillOpacity="0.25" />
        <motion.rect
          x="96"
          y="66"
          width="116"
          height="7"
          rx="3.5"
          fill="#236B79"
          animate={shouldReduceMotion ? undefined : { width: [72, 138, 72] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <rect x="96" y="84" width="198" height="7" rx="3.5" fill="#252E30" fillOpacity="0.14" />
        <rect x="96" y="102" width="128" height="7" rx="3.5" fill="#252E30" fillOpacity="0.14" />

        {/* Blinking / sliding typing cursor */}
        <motion.rect
          x="216"
          y="63"
          width="2.5"
          height="13"
          rx="1.25"
          fill="#252E30"
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  x: [172, 238, 172],
                  opacity: [1, 0.35, 1],
                }
          }
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Keyboard base */}
        <rect
          x="40"
          y="144"
          width="320"
          height="108"
          rx="20"
          fill="#FAF7F3"
          stroke="#252E30"
          strokeWidth="2.4"
        />
        <rect
          x="48"
          y="152"
          width="304"
          height="92"
          rx="14"
          fill="#F4E9DF"
          stroke="#252E30"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />

        {/* Keyboard rows with subtle keystroke animation */}
        {KEY_ROWS.map((row, rIdx) => {
          const y = 162 + rIdx * 26;
          return row.map((keyItem, kIdx) => {
            const fill =
              rIdx === 2 && kIdx === 1
                ? '#236B79'
                : keyItem.active
                  ? '#31869B'
                  : '#FFFFFF';

            return (
              <motion.rect
                key={`${rIdx}-${kIdx}`}
                x={keyItem.x}
                y={y}
                width={keyItem.w}
                height="20"
                rx="5"
                fill={fill}
                stroke="#252E30"
                strokeWidth="1.4"
                animate={
                  !shouldReduceMotion && keyItem.active
                    ? {
                        y: [y, y + 2, y],
                        fillOpacity: [1, 0.82, 1],
                      }
                    : undefined
                }
                transition={{
                  duration: 0.45,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  delay: keyItem.delay || 0,
                  ease: 'easeInOut',
                }}
              />
            );
          });
        })}
      </svg>
    </motion.div>
  );
}
