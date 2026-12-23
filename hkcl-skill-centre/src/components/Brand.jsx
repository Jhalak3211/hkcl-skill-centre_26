import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../data/siteConfig.js';
import { fetchPublicSiteSettings } from '../services/siteSettingsService.js';

const DEFAULT_LOGO_SRC = '/images/hkcl-brand-logo.png';

export default function Brand({ onDark = false, compact = false }) {
  const { logo, name, locationName } = siteConfig;
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchPublicSiteSettings().then((settings) => {
      if (!cancelled && settings?.logoUrl) {
        setCustomLogoUrl(settings.logoUrl);
        setLogoError(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const logoSrc = customLogoUrl && !logoError ? customLogoUrl : DEFAULT_LOGO_SRC;

  return (
    <Link
      to="/"
      aria-label={`${name}, home`}
      className="group inline-flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
    >
      <img
        src={logoSrc}
        alt={logo.alt || `${name} logo`}
        onError={() => setLogoError(true)}
        className={`w-auto shrink-0 rounded-xl object-contain transition-transform duration-300 group-hover:scale-105 ${
          compact ? 'h-10 sm:h-11' : 'h-11 sm:h-12'
        } ${onDark ? 'bg-[#FAF7F3] p-1' : ''}`}
      />

      <span className="flex min-w-0 flex-col justify-center leading-tight">
        <span
          className={`truncate font-display text-base font-semibold tracking-tight sm:text-lg ${
            onDark ? 'text-[#FAF7F3]' : 'text-[#252E30]'
          }`}
        >
          {name}
        </span>
        <span
          className={`truncate text-[11px] font-medium ${
            onDark ? 'text-[#F4E9DF]/90' : 'text-[#236B79]'
          }`}
        >
          HKCL Authorized Learning Center
        </span>
        <span
          className={`truncate text-[11px] font-medium ${
            onDark ? 'text-[#F4E9DF]/80' : 'text-[#526063]'
          }`}
        >
          {locationName}
        </span>
      </span>
    </Link>
  );
}
