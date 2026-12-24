import { siteConfig } from '../data/siteConfig.js';
import {
  FacebookIcon,
  InstagramIcon,
  YouTubeIcon,
} from './SocialIcons.jsx';

/**
 * Minimal desktop-only social rail (Instagram / Facebook / YouTube).
 * Each icon uses its original brand color and transitions to a solid brand fill on hover.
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
      colorClass:
        'text-[#E4405F] hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white',
    },
    {
      name: 'Facebook',
      href: social.facebook,
      icon: FacebookIcon,
      ariaLabel: 'Follow us on Facebook',
      colorClass: 'text-[#1877F2] hover:bg-[#1877F2] hover:text-white',
    },
    ...(social.youtube
      ? [
          {
            name: 'YouTube',
            href: social.youtube,
            icon: YouTubeIcon,
            ariaLabel: 'Subscribe on YouTube',
            colorClass: 'text-[#FF0000] hover:bg-[#FF0000] hover:text-white',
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
      {socialLinks.map(({ name, href, icon: Icon, ariaLabel, colorClass }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${ariaLabel} (opens in new tab)`}
          title={name}
          className={`group relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] ${colorClass}`}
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
