import { motion, useReducedMotion } from 'framer-motion';

/**
 * Subtle ambient background orbs in teal, warm cream, and muted peach.
 */
export default function AmbientBackground() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Top Left - Soft Teal */}
      <motion.div
        className="absolute -top-36 -left-36 h-[30rem] w-[30rem] rounded-full bg-[#58929E]/12 blur-[110px]"
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, 24, 0],
                y: [0, -18, 0],
                scale: [1, 1.05, 1],
              }
        }
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Center Right - Soft Peach */}
      <motion.div
        className="absolute top-1/3 -right-36 h-[32rem] w-[32rem] rounded-full bg-[#D1B8AB]/22 blur-[120px]"
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, -24, 0],
                y: [0, 20, 0],
                scale: [1, 1.04, 1],
              }
        }
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Bottom Left - Warm Cream / Teal */}
      <motion.div
        className="absolute bottom-8 left-1/4 h-[26rem] w-[26rem] rounded-full bg-[#31869B]/8 blur-[110px]"
        animate={
          shouldReduceMotion
            ? {}
            : {
                x: [0, 18, 0],
                y: [0, -15, 0],
              }
        }
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}
