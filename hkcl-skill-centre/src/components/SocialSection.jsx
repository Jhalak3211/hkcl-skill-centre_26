import { ArrowUpRight } from 'lucide-react';
import Container from './Container.jsx';
import SectionHeading from './SectionHeading.jsx';
import { ScrollReveal, StaggerReveal, StaggerItem } from './MotionReveal.jsx';
import { siteConfig } from '../data/siteConfig.js';
import {
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from './SocialIcons.jsx';

export default function SocialSection() {
  const { social } = siteConfig;

  const channels = [
    {
      id: 'instagram',
      name: 'Instagram',
      handle: '@hkclachariyainstitution',
      href: social.instagram,
      cta: 'Follow',
      icon: InstagramIcon,
      hoverClass:
        'group-hover:border-transparent group-hover:bg-gradient-to-tr group-hover:from-[#F58529] group-hover:via-[#DD2A7B] group-hover:to-[#8134AF] group-hover:text-white',
    },
    {
      id: 'facebook',
      name: 'Facebook',
      handle: 'Achariya Skill Centre Page',
      href: social.facebook,
      cta: 'Follow',
      icon: FacebookIcon,
      hoverClass: 'group-hover:border-[#1877F2] group-hover:bg-[#1877F2] group-hover:text-white',
    },
    {
      id: 'whatsapp-channel',
      name: 'WhatsApp Channel',
      handle: 'Batch & Exam Updates',
      href: social.whatsappChannel,
      cta: 'Join',
      icon: WhatsAppIcon,
      hoverClass: 'group-hover:border-[#25D366] group-hover:bg-[#25D366] group-hover:text-white',
    },
    ...(social.youtube
      ? [
          {
            id: 'youtube',
            name: 'YouTube',
            handle: 'Learning Highlights',
            href: social.youtube,
            cta: 'Subscribe',
            icon: YouTubeIcon,
            hoverClass: 'group-hover:border-[#FF0000] group-hover:bg-[#FF0000] group-hover:text-white',
          },
        ]
      : []),
  ].filter((c) => c.href);

  if (channels.length === 0) return null;

  return (
    <section aria-labelledby="social-heading" className="pt-16 sm:pt-20">
      <Container>
        <div className="rounded-[2.25rem] border border-[#252E30]/15 bg-[#D1B8AB]/28 p-6 sm:p-10 lg:grid lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-12 lg:p-14">
          <ScrollReveal>
            <SectionHeading
              id="social-heading"
              title="Stay connected"
              intro="Follow our official channels for batch schedules, student work, and practical learning updates."
            />
          </ScrollReveal>

          <StaggerReveal staggerDelay={0.12} className="mt-8 divide-y divide-[#252E30]/12 overflow-hidden rounded-3xl border border-[#252E30]/15 bg-[#FAF7F3] lg:mt-0">
            {channels.map((ch) => {
              const Icon = ch.icon;
              return (
                <StaggerItem key={ch.id}>
                  <a
                    href={ch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-200 hover:bg-[#F4E9DF]/70 sm:px-6 sm:py-5"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#252E30]/12 bg-[#F4E9DF] text-[#236B79] transition-all duration-200 ${ch.hoverClass}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-semibold text-[#252E30] sm:text-lg">
                          {ch.name}
                        </h3>
                        <p className="truncate text-xs font-medium text-[#526063] sm:text-sm">
                          {ch.handle}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#252E30]/18 bg-white px-4 py-1.5 text-xs font-semibold text-[#252E30] transition-all duration-200 group-hover:border-[#252E30] group-hover:bg-[#252E30] group-hover:text-[#FAF7F3] sm:text-sm">
                      <span>{ch.cta}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </a>
                </StaggerItem>
              );
            })}
          </StaggerReveal>
        </div>
      </Container>
    </section>
  );
}
