import { motion, useReducedMotion } from 'framer-motion';

const defaultEase = [0.22, 1, 0.36, 1];

/**
 * ScrollReveal: smooth 700-1000ms upward text/block reveal (~30px) on scroll.
 * Respects prefers-reduced-motion automatically.
 */
export function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.78,
  distance = 30,
  className = '',
  as = 'div',
  viewport = { once: true, amount: 0.12 },
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;

  const getOffset = () => {
    switch (direction) {
      case 'up':
        return { y: distance, x: 0 };
      case 'down':
        return { y: -distance, x: 0 };
      case 'left':
        return { x: distance, y: 0 };
      case 'right':
        return { x: -distance, y: 0 };
      default:
        return { x: 0, y: 0 };
    }
  };

  const offset = getOffset();

  return (
    <Component
      initial={shouldReduceMotion ? false : { opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={viewport}
      transition={{
        duration,
        delay,
        ease: defaultEase,
      }}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
}

/**
 * StaggerReveal: staggers child StaggerItem / FadeInItem elements by 100-150ms.
 */
export function StaggerReveal({
  children,
  staggerDelay = 0.12,
  delayChildren = 0.05,
  className = '',
  as = 'div',
  viewport = { once: true, amount: 0.1 },
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;

  const containerVariants = {
    hidden: { opacity: shouldReduceMotion ? 1 : 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : staggerDelay,
        delayChildren: shouldReduceMotion ? 0 : delayChildren,
      },
    },
  };

  return (
    <Component
      variants={containerVariants}
      initial={shouldReduceMotion ? false : 'hidden'}
      whileInView="show"
      viewport={viewport}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  distance = 28,
  duration = 0.75,
  className = '',
  as = 'div',
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const Component = motion[as] || motion.div;

  const itemVariants = {
    hidden: { opacity: shouldReduceMotion ? 1 : 0, y: shouldReduceMotion ? 0 : distance },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration,
        ease: defaultEase,
      },
    },
  };

  return (
    <Component variants={itemVariants} className={className} {...props}>
      {children}
    </Component>
  );
}

/**
 * StickyVisualSection:
 * Keeps the visual column stationary on desktop (lg:sticky lg:top-28)
 * while the text/content column scrolls naturally and reveals progressively.
 * Simplifies to standard vertical stacking on mobile (< 1024px).
 */
export function StickyVisualSection({
  visual,
  children,
  visualPosition = 'left',
  className = '',
  visualClassName = '',
  contentClassName = '',
  gridClassName = 'lg:grid-cols-[0.95fr_1.05fr]',
}) {
  const visualFirst = visualPosition === 'left';

  return (
    <div className={`grid items-start gap-10 lg:gap-14 ${gridClassName} ${className}`}>
      <div
        className={`lg:sticky lg:top-28 lg:self-start ${
          visualFirst ? 'order-2 lg:order-1' : 'order-2'
        } ${visualClassName}`}
      >
        {visual}
      </div>

      <div className={`min-w-0 ${visualFirst ? 'order-1 lg:order-2' : 'order-1'} ${contentClassName}`}>
        {children}
      </div>
    </div>
  );
}

/**
 * OverlapSection:
 * Incoming opaque rounded panel that overlaps the preceding section cleanly.
 */
const overlapSurfaces = {
  light: 'bg-[#FAF7F3] text-[#252E30]',
  cream: 'bg-[#F4E9DF] text-[#252E30]',
  peach: 'bg-[#E9D8CA] text-[#252E30]',
  teal: 'on-dark band-teal-peach text-[#FAF7F3]',
};

export function OverlapSection({
  children,
  surface = 'light',
  className = '',
  as: Tag = 'div',
  ...props
}) {
  return (
    <Tag
      className={`relative z-20 -mt-8 rounded-t-[2.25rem] border-t border-[#252E30]/12 shadow-[0_-16px_42px_-16px_rgba(37,46,48,0.18)] sm:-mt-12 sm:rounded-t-[2.75rem] ${
        overlapSurfaces[surface] || overlapSurfaces.light
      } ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

// Backwards-compatible aliases for existing imports
export const FadeIn = ScrollReveal;
export const FadeInStagger = StaggerReveal;
export const FadeInItem = StaggerItem;
