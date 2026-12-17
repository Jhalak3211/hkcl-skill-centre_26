import { Link } from 'react-router-dom';
import { siteConfig } from '../data/siteConfig.js';

export default function Brand({ onDark = false, compact = false }) {
  const { logo, name, locationName } = siteConfig;

  return (
    <Link
      to="/"
      aria-label={`${name}, home`}
      className="group inline-flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
    >
      <img
        src="/images/hkcl-brand-logo.png"
        alt={logo.alt || `${name} logo`}
        className={`w-auto shrink-0 rounded-xl object-contain transition-transform duration-300 group-hover:scale-105 ${
          compact ? 'h-10 sm:h-11' : 'h-11 sm:h-12'
        } ${onDark ? 'bg-[#FAF7F3] p-1' : ''}`}
      />

      <span className="flex min-w-0 flex-col justify-center">
        <span
          className={`truncate font-display text-base font-semibold tracking-tight sm:text-lg ${
            onDark ? 'text-[#FAF7F3]' : 'text-[#252E30]'
          }`}
        >
          {name}
        </span>
        <span
          className={`truncate text-xs font-medium ${
            onDark ? 'text-[#F4E9DF]/80' : 'text-[#526063]'
          }`}
        >
          {locationName}
        </span>
      </span>
    </Link>
  );
}
