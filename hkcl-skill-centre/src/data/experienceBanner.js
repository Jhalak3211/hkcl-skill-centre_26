import {
  Award,
  BriefcaseBusiness,
  CalendarCheck,
  GraduationCap,
  Keyboard,
  MonitorPlay,
  PhoneCall,
  ShieldCheck,
  Star,
  UsersRound,
} from 'lucide-react';

export const EXPERIENCE_BANNER_ICONS = {
  Award,
  UsersRound,
  ShieldCheck,
  GraduationCap,
  Star,
  MonitorPlay,
  CalendarCheck,
  BriefcaseBusiness,
  Keyboard,
  PhoneCall,
};

export const EXPERIENCE_BANNER_ICON_OPTIONS = [
  { value: 'Award', label: 'Award (Experience)' },
  { value: 'UsersRound', label: 'Users (Students)' },
  { value: 'ShieldCheck', label: 'Shield Check (Commitment)' },
  { value: 'GraduationCap', label: 'Graduation Cap' },
  { value: 'Star', label: 'Star (Rating)' },
  { value: 'MonitorPlay', label: 'Monitor (Lab)' },
  { value: 'CalendarCheck', label: 'Calendar (Batches)' },
  { value: 'BriefcaseBusiness', label: 'Briefcase (Career)' },
  { value: 'Keyboard', label: 'Keyboard (Typing)' },
  { value: 'PhoneCall', label: 'Phone Call (Support)' },
];

export const DEFAULT_EXPERIENCE_BANNER = {
  heading: 'Experience That Makes a Difference',
  subheading: 'Empowering learners through over two decades of computer education.',
  cards: [
    {
      type: 'number',
      value: 20,
      prefix: '',
      suffix: '+',
      heading: 'Years of Experience',
      description: 'A legacy of trusted computer education.',
      icon: 'Award',
      visible: true,
    },
    {
      type: 'number',
      value: 22000,
      prefix: '',
      suffix: '+',
      heading: 'Students Trained',
      description: 'Building practical knowledge and digital skills.',
      icon: 'UsersRound',
      visible: true,
    },
    {
      type: 'static',
      value: null,
      prefix: '',
      suffix: '',
      heading: 'Commitment to Skill Development',
      description: 'Practical learning and dedicated guidance for a confident future.',
      icon: 'ShieldCheck',
      visible: true,
    },
  ],
};

export function resolveExperienceBanner(saved) {
  if (!saved || typeof saved !== 'object') {
    return DEFAULT_EXPERIENCE_BANNER;
  }

  const savedCards = Array.isArray(saved.cards) ? saved.cards : [];
  const cards = DEFAULT_EXPERIENCE_BANNER.cards.map((fallback, idx) => {
    const c = savedCards[idx];
    if (!c || typeof c !== 'object') return fallback;

    const type = c.type === 'number' || c.type === 'static' ? c.type : fallback.type;
    const rawNum = c.value;
    const hasValidNumber =
      type === 'number' &&
      rawNum !== null &&
      rawNum !== undefined &&
      rawNum !== '' &&
      Number.isFinite(Number(rawNum)) &&
      Number(rawNum) >= 0;

    return {
      type,
      value: type === 'number' ? (hasValidNumber ? Number(rawNum) : null) : null,
      prefix: typeof c.prefix === 'string' ? c.prefix : fallback.prefix,
      suffix: typeof c.suffix === 'string' ? c.suffix : fallback.suffix,
      heading:
        typeof c.heading === 'string' && c.heading.trim() ? c.heading.trim() : fallback.heading,
      description:
        typeof c.description === 'string' && c.description.trim()
          ? c.description.trim()
          : fallback.description,
      icon: EXPERIENCE_BANNER_ICONS[c.icon] ? c.icon : fallback.icon,
      visible: typeof c.visible === 'boolean' ? c.visible : true,
    };
  });

  return {
    heading:
      typeof saved.heading === 'string' && saved.heading.trim()
        ? saved.heading.trim()
        : DEFAULT_EXPERIENCE_BANNER.heading,
    subheading:
      typeof saved.subheading === 'string' && saved.subheading.trim()
        ? saved.subheading.trim()
        : DEFAULT_EXPERIENCE_BANNER.subheading,
    cards,
  };
}
