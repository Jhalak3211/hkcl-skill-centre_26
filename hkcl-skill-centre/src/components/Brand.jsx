import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../data/siteConfig.js';
import { fetchPublicSiteSettings } from '../services/siteSettingsService.js';

const DEFAULT_LOGO_SRC = '/images/hkcl-brand-logo.png';
const DEFAULT_SUBTITLE = 'HKCL Authorized Learning Center';

export default function Brand({ onDark = false, compact = false }) {
  const { logo, name, locationName } = siteConfig;
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [brandText, setBrandText] = useState({
    name,
    subtitle: DEFAULT_SUBTITLE,
    location: locationName,
  });
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadBrand = (force = false) => {
      fetchPublicSiteSettings({ force }).then((settings) => {
        if (cancelled || !settings) return;
        if (settings.logoUrl) {
          setCustomLogoUrl(settings.logoUrl);
          setLogoError(false);
        }
        if (settings.brand) {
          setBrandText({
            name: settings.brand.name || name,
            subtitle: settings.brand.subtitle || DEFAULT_SUBTITLE,
            location: settings.brand.location || locationName,
          });
        }
      });
    };

    loadBrand(false);
    const onSettingsUpdated = () => loadBrand(true);
    window.addEventListener('hkcl:settings-updated', onSettingsUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener('hkcl:settings-updated', onSettingsUpdated);
    };
  }, [name, locationName]);

  const logoSrc = customLogoUrl && !logoError ? customLogoUrl : DEFAULT_LOGO_SRC;

  return (
    <Link
      to="/"
      aria-label={`${brandText.name}, home`}
      className="group inline-flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
    >
      <img
        src={logoSrc}
        alt={logo.alt || `${brandText.name} logo`}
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
          {brandText.name}
        </span>
        {brandText.subtitle && (
          <span
            className={`truncate text-[11px] font-medium ${
              onDark ? 'text-[#F4E9DF]/90' : 'text-[#236B79]'
            }`}
          >
            {brandText.subtitle}
          </span>
        )}
        {brandText.location && (
          <span
            className={`truncate text-[11px] font-medium ${
              onDark ? 'text-[#F4E9DF]/80' : 'text-[#526063]'
            }`}
          >
            {brandText.location}
          </span>
        )}
      </span>
    </Link>
  );
}
