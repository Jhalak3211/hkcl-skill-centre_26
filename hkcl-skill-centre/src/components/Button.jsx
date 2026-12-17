import { Link } from 'react-router-dom';

const base =
  'group inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 ease-out text-center active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#31869B] focus-visible:ring-offset-2 select-none';

const variants = {
  primary:
    'bg-[#252E30] text-[#FAF7F3] shadow-xs hover:bg-[#236B79] hover:shadow-md hover:shadow-[#236B79]/20 active:bg-[#1D4E59]',
  teal:
    'bg-[#31869B] text-white shadow-xs hover:bg-[#236B79] hover:shadow-md hover:shadow-[#236B79]/25 active:bg-[#1D4E59]',
  accent:
    'bg-[#D1B8AB] text-[#252E30] shadow-xs hover:bg-[#C2A292] hover:shadow-md active:bg-[#B4907F]',
  secondary:
    'border border-[#252E30]/20 bg-[#FAF7F3] text-[#252E30] hover:border-[#252E30]/55 hover:bg-[#F4E9DF] hover:shadow-xs active:bg-[#E9D8CA]',
  onDark:
    'bg-[#F4E9DF] text-[#252E30] shadow-sm hover:bg-white hover:shadow-md hover:shadow-black/15 active:bg-[#E9D8CA]',
  outlineOnDark:
    'border border-[#F4E9DF]/45 text-[#FAF7F3] hover:bg-white/10 hover:border-[#F4E9DF] active:bg-white/20',
};

const sizes = {
  sm: 'min-h-10 px-4 py-2 text-sm',
  md: 'min-h-11 px-5 py-2.5 text-sm sm:text-base',
  lg: 'min-h-12 px-6 py-3 text-base',
};

/**
 * One button for every case:
 *  - `to`   : internal route (React Router <Link>)
 *  - `href` : normal link. http(s) links open in a new tab with safe rel attributes.
 *  - neither: a real <button> (pass onClick)
 */
export default function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  external,
  children,
  ...rest
}) {
  const classes = `${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    const isExternal = external ?? /^https?:/i.test(href);
    return (
      <a
        href={href}
        className={classes}
        {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...rest}
      >
        {children}
        {isExternal && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}
