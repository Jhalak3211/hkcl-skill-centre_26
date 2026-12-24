import { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import { FadeInStagger, FadeInItem } from './MotionReveal.jsx';
import {
  fetchPublicSiteSettings,
  getFallbackSiteSettings,
} from '../services/siteSettingsService.js';

const rowClass =
  'group flex min-h-14 items-start gap-4 rounded-2xl border border-[#252E30]/15 bg-[#FAF7F3] p-4.5 transition-all duration-300';
const linkRowClass = `${rowClass} hover:-translate-y-0.5 hover:border-[#252E30]/40 hover:bg-[#F4E9DF]/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]`;

function IconBadge({ icon: Icon }) {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#252E30]/12 bg-[#F4E9DF] text-[#236B79] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#31869B] group-hover:text-white">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

/**
 * Lists every contact method from live SiteSettings (falling back to siteConfig.js).
 */
export default function ContactMethods({ showHours = true }) {
  const [settings, setSettings] = useState(getFallbackSiteSettings);
  const { hours } = siteConfig;

  useEffect(() => {
    let cancelled = false;
    const load = (force = false) => {
      fetchPublicSiteSettings({ force }).then((data) => {
        if (!cancelled && data) setSettings(data);
      });
    };
    load(false);
    const onUpdated = () => load(true);
    window.addEventListener('hkcl:settings-updated', onUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener('hkcl:settings-updated', onUpdated);
    };
  }, []);

  const contact = settings.contact || {};
  const tel = contact.phoneE164
    ? `tel:${contact.phoneE164.replace(/\s+/g, '')}`
    : contact.phoneDisplay
    ? `tel:${contact.phoneDisplay.replace(/\s+/g, '')}`
    : '';
  const waDigits = String(contact.whatsappNumber || '').replace(/\D/g, '');
  const whatsapp = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent('Hi, I would like to know more about your courses.')}`
    : '';
  const mailto = contact.email
    ? `mailto:${contact.email}?subject=${encodeURIComponent('Course enquiry')}`
    : '';

  const addressLines = Array.isArray(contact.addressLines) && contact.addressLines.length > 0
    ? contact.addressLines
    : [contact.city, contact.state, contact.postalCode].filter(Boolean);

  const mapsQuery = [
    ...(Array.isArray(contact.addressLines) ? contact.addressLines : []),
    contact.city,
    contact.state,
    contact.postalCode,
    contact.country,
  ]
    .filter(Boolean)
    .join(', ');
  const maps = mapsQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`
    : '';

  return (
    <FadeInStagger className="space-y-3" as="ul">
      {tel && (
        <FadeInItem as="li">
          <a href={tel} className={linkRowClass}>
            <IconBadge icon={Phone} />
            <span>
              <span className="block text-xs font-medium uppercase tracking-wider text-[#526063]">Call</span>
              <span className="block font-semibold text-[#252E30]">{contact.phoneDisplay}</span>
            </span>
          </a>
        </FadeInItem>
      )}

      {whatsapp && (
        <FadeInItem as="li">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={linkRowClass}>
            <IconBadge icon={MessageCircle} />
            <span>
              <span className="block text-xs font-medium uppercase tracking-wider text-[#526063]">WhatsApp</span>
              <span className="block font-semibold text-[#252E30]">Send a message</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>
        </FadeInItem>
      )}

      {mailto && (
        <FadeInItem as="li">
          <a href={mailto} className={linkRowClass}>
            <IconBadge icon={Mail} />
            <span className="min-w-0">
              <span className="block text-xs font-medium uppercase tracking-wider text-[#526063]">Email</span>
              <span className="block break-all font-semibold text-[#252E30]">{contact.email}</span>
            </span>
          </a>
        </FadeInItem>
      )}

      {addressLines.length > 0 && (
        <FadeInItem as="li" className={rowClass}>
          <IconBadge icon={MapPin} />
          <address className="not-italic">
            <span className="block text-xs font-medium uppercase tracking-wider text-[#526063]">Visit</span>
            <span className="block font-semibold text-[#252E30]">
              {addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
            {maps && (
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-10 items-center rounded-sm text-sm font-semibold text-[#236B79] underline underline-offset-4 hover:text-[#252E30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
              >
                Open in Google Maps
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </address>
        </FadeInItem>
      )}

      {showHours && hours?.length > 0 && (
        <FadeInItem as="li" className={rowClass}>
          <IconBadge icon={Clock} />
          <div className="w-full">
            <p className="text-xs font-medium uppercase tracking-wider text-[#526063]">Opening hours</p>
            <dl className="mt-1.5 space-y-1 text-sm">
              {hours.map((row) => (
                <div key={row.days} className="flex flex-wrap justify-between gap-x-4">
                  <dt className="font-medium text-[#252E30]">{row.days}</dt>
                  <dd className="text-[#526063]">{row.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </FadeInItem>
      )}
    </FadeInStagger>
  );
}
