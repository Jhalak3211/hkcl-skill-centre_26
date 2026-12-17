import { siteConfig } from '../data/siteConfig.js';
import {
  FacebookIcon,
  InstagramIcon,
  YouTubeIcon,
} from './SocialIcons.jsx';

/**
 * Minimal desktop-only social rail (Instagram / Facebook / YouTube).
 * WhatsApp is handled separately by the single prominent WhatsAppButton.
 * Hidden below 2xl (1536px) so it never overlaps main content or mobile navigation.
 */
export default function FloatingSocialBar() {
  const { social } = siteConfig;

  const socialLinks = [
    {
      name: 'Instagram',
      href: social.instagram,
      icon: InstagramIcon,
      ariaLabel: 'Follow us on Instagram',
    },
    {
      name: 'Facebook',
      href: social.facebook,
      icon: FacebookIcon,
      ariaLabel: 'Follow us on Facebook',
    },
    ...(social.youtube
      ? [
          {
            name: 'YouTube',
            href: social.youtube,
            icon: YouTubeIcon,
            ariaLabel: 'Subscribe on YouTube',
          },
        ]
      : []),
  ].filter((item) => item.href);

  if (socialLinks.length === 0) return null;

  return (
    <aside
      aria-label="Social media quick links"
      className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-1.5 rounded-full border border-[#252E30]/15 bg-[#FAF7F3]/95 p-1.5 shadow-md shadow-[#252E30]/8 backdrop-blur-md 2xl:flex"
    >
      <span className="sr-only">Social links</span>
      {socialLinks.map(({ name, href, icon: Icon, ariaLabel }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${ariaLabel} (opens in new tab)`}
          title={name}
          className="group relative flex h-9 w-9 items-center justify-center rounded-full text-[#252E30] transition-all duration-200 hover:scale-105 hover:bg-[#31869B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
        >
          <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
          <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-full bg-[#252E30] px-3 py-1 text-xs font-semibold text-[#FAF7F3] shadow-md group-hover:block">
            {name}
          </span>
        </a>
      ))}
    </aside>
  );
}
