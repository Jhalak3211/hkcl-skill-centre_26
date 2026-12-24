import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Container from './Container.jsx';
import Brand from './Brand.jsx';
import Button from './Button.jsx';
import { ContactMobileIllustration } from './EditorialIllustrations.jsx';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';
import { siteConfig } from '../data/siteConfig.js';
import {
  fetchPublicSiteSettings,
  getFallbackSiteSettings,
} from '../services/siteSettingsService.js';
import {
  getTelHref,
  getWhatsAppHref,
} from '../utils/contact.js';
import {
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './SocialIcons.jsx';

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/courses', label: 'Courses' },
  { to: '/typing-test', label: 'Typing Test' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

const programmeLinks = [
  { to: '/courses/hs-cit', label: 'HS-CIT' },
  { to: '/courses/hs-cit-a', label: 'HS-CIT (A)' },
  { to: '/courses/hs-cit-a-plus', label: 'HS-CIT (A+)' },
  { to: '/courses?category=hcoc', label: 'HCOC courses' },
];

const headingStyle = 'text-xs font-semibold uppercase tracking-[0.14em] text-[#F4E9DF]/80';

const linkStyle =
  'inline-flex min-h-8 items-center rounded-sm text-sm leading-5 text-[#FAF7F3]/90 transition-colors hover:text-[#F4E9DF] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]';

export default function Footer() {
  const [settings, setSettings] = useState(() => getFallbackSiteSettings());
  const { openEnquiry } = useEnquiryModal();

  useEffect(() => {
    let cancelled = false;
    fetchPublicSiteSettings().then((data) => {
      if (!cancelled && data) setSettings(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const { contact, social } = settings;
  const tel = contact.phoneE164 ? `tel:${contact.phoneE164}` : getTelHref();
  const whatsapp = contact.whatsappNumber
    ? `https://wa.me/${String(contact.whatsappNumber).replace(/\D/g, '')}`
    : getWhatsAppHref();
  const mailto = contact.email
    ? `mailto:${contact.email}?subject=${encodeURIComponent('Course enquiry – HKCL Skill Centre')}`
    : '';
  const addressLines = [
    ...(Array.isArray(contact.addressLines) ? contact.addressLines : []),
    [contact.city, contact.state, contact.postalCode].filter(Boolean).join(', '),
    contact.country,
  ].filter(Boolean);

  const socialLinks = [
    {
      href: social.facebook,
      label: 'Facebook',
      ariaLabel: 'Follow HKCL Skill Centre on Facebook (opens in new tab)',
      icon: FacebookIcon,
      hoverClass: 'hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white',
    },
    {
      href: social.instagram,
      label: 'Instagram',
      ariaLabel: 'Follow HKCL Skill Centre on Instagram (opens in new tab)',
      icon: InstagramIcon,
      hoverClass:
        'hover:border-transparent hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white',
    },
    {
      href: social.whatsappChannel,
      label: 'WhatsApp Channel',
      ariaLabel: 'Join HKCL Skill Centre official WhatsApp Channel (opens in new tab)',
      icon: WhatsAppIcon,
      hoverClass: 'hover:border-[#25D366] hover:bg-[#25D366] hover:text-white',
    },
    ...(social.youtube
      ? [
          {
            href: social.youtube,
            label: 'YouTube',
            ariaLabel: 'Subscribe to HKCL Skill Centre on YouTube (opens in new tab)',
            icon: YouTubeIcon,
            hoverClass: 'hover:border-[#FF0000] hover:bg-[#FF0000] hover:text-white',
          },
        ]
      : []),
  ].filter((item) => item.href);

  return (
    <footer className="on-dark band-teal-peach mt-16 text-[#FAF7F3] sm:mt-20">
      {/* Editorial CTA Band */}
      <Container className="pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div className="grid items-center gap-8 rounded-[2rem] border border-white/15 bg-[#252E30]/15 p-6 backdrop-blur-xs sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#FAF7F3] sm:text-4xl">
              Still have questions?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#F4E9DF]/90 sm:text-base">
              Reach out to our Barnala Road centre in Sirsa for syllabus details, fee structure, and upcoming batch timings.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                onClick={() => openEnquiry({ source: 'footer-cta' })}
                variant="primary"
                size="lg"
              >
                <span>Send an Enquiry</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Button>
              {whatsapp && (
                <Button href={whatsapp} variant="onDark" size="lg">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Chat</span>
                </Button>
              )}
            </div>
          </div>

          <div className="hidden justify-center lg:flex">
            <ContactMobileIllustration className="h-56 w-auto" />
          </div>
        </div>
      </Container>

      {/* Main footer links & details */}
      <Container className="border-t border-white/15 py-10 sm:py-12">
        <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1.2fr] lg:gap-x-10">
          {/* Brand and address */}
          <div className="min-w-0">
            <Brand onDark />

            {addressLines.length > 0 && (
              <address className="mt-4 flex min-w-0 items-start gap-2.5 text-sm leading-relaxed text-[#F4E9DF]/85 not-italic">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#D1B8AB]" aria-hidden="true" />
                <span className="min-w-0">
                  {addressLines.map((line, index) => (
                    <span key={`${line}-${index}`} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              </address>
            )}
          </div>

          {/* Quick links */}
          <nav aria-label="Footer quick links" className="min-w-0">
            <h2 className={headingStyle}>Quick Links</h2>
            <ul className="mt-3.5 space-y-1.5">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkStyle}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Programmes */}
          <nav aria-label="Footer programmes" className="min-w-0">
            <h2 className={headingStyle}>Programmes</h2>
            <ul className="mt-3.5 space-y-1.5">
              {programmeLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkStyle}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact and social links */}
          <div className="min-w-0">
            <h2 className={headingStyle}>Get in Touch</h2>

            <ul className="mt-3.5 space-y-2">
              {tel && (
                <li>
                  <a href={tel} className={linkStyle}>
                    <Phone className="mr-2 h-4 w-4 shrink-0 text-[#D1B8AB]" aria-hidden="true" />
                    <span>{contact.phoneDisplay}</span>
                  </a>
                </li>
              )}

              {whatsapp && (
                <li>
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={linkStyle}>
                    <MessageCircle className="mr-2 h-4 w-4 shrink-0 text-[#D1B8AB]" aria-hidden="true" />
                    <span>WhatsApp Chat</span>
                  </a>
                </li>
              )}

              {mailto && (
                <li>
                  <a href={mailto} className={`${linkStyle} max-w-full`}>
                    <Mail className="mr-2 h-4 w-4 shrink-0 text-[#D1B8AB]" aria-hidden="true" />
                    <span className="break-all">{contact.email}</span>
                  </a>
                </li>
              )}
            </ul>

            {socialLinks.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {socialLinks.map(({ href, label, ariaLabel, icon: Icon, hoverClass }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ariaLabel}
                    title={label}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#FAF7F3] transition-all duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF] ${hoverClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>

      {/* Copyright bar */}
      <div className="border-t border-white/15 bg-[#252E30]/20">
        <Container className="flex flex-col gap-2 py-4 text-xs text-[#F4E9DF]/80 sm:flex-row sm:items-center sm:justify-between sm:pr-40">
          <p>&copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>Barnala Road, {siteConfig.locationName}</p>
            <Link
              to="/admin/login"
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-[#FAF7F3] transition-colors hover:bg-[#F4E9DF] hover:text-[#252E30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4E9DF]"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Admin Login</span>
            </Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}
