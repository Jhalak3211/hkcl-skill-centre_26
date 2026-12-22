import { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Menu, X, ArrowRight, Globe } from 'lucide-react';
import Brand from './Brand.jsx';
import Container from './Container.jsx';
import { SHOW_LANGUAGE_TOGGLE, useLanguage } from '../context/LanguageContext.jsx';

const navLinks = [
  { to: '/', label: 'Home', hiLabel: 'Home', end: true },
  { to: '/about', label: 'About', hiLabel: 'About', end: false },
  { to: '/courses', label: 'Courses', hiLabel: 'Courses', end: false },
  { to: '/typing-test', label: 'Typing Test', hiLabel: 'Typing Test', end: false },
  { to: '/gallery', label: 'Gallery', hiLabel: 'Gallery', end: false },
  { to: '/contact', label: 'Contact', hiLabel: 'Sampark', end: false },
];

const ease = [0.22, 1, 0.36, 1];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { isHinglish, toggleLang, t } = useLanguage();
  const toggleBtnRef = useRef(null);
  const firstMobileLinkRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile drawer keyboard & focus management
  useEffect(() => {
    if (!open) return undefined;
    const raf = window.requestAnimationFrame(() => {
      firstMobileLinkRef.current?.focus();
    });
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const linkClass = ({ isActive }) =>
    `inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-[#F4E9DF] text-[#252E30] ring-1 ring-[#252E30]/15'
        : 'text-[#252E30]/80 hover:bg-[#F4E9DF]/60 hover:text-[#236B79]'
    }`;

  return (
    <motion.header
      initial={shouldReduceMotion ? false : { opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease }}
      className={`sticky top-0 z-50 w-full transition-colors duration-300 ${
        scrolled
          ? 'border-b border-[#252E30]/12 bg-[#FAF7F3]/92 shadow-[0_6px_24px_-12px_rgba(37,46,48,0.12)] backdrop-blur-md'
          : 'border-b border-[#252E30]/8 bg-[#FAF7F3]/95 backdrop-blur-sm'
      }`}
    >
      <Container>
        <div className="flex min-h-[72px] items-center justify-between gap-4 py-2 sm:min-h-[78px]">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease }}
            className="min-w-0 shrink-0"
          >
            <Brand compact />
          </motion.div>

          {/* Desktop navigation */}
          <div className="hidden min-w-0 flex-1 items-center justify-end gap-3 lg:flex xl:gap-5">
            <nav aria-label="Main navigation" className="flex items-center gap-1">
              {navLinks.map((link, idx) => (
                <motion.div
                  key={link.to}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.18 + idx * 0.06,
                    ease,
                  }}
                >
                  <NavLink to={link.to} end={link.end} className={linkClass}>
                    {t(link.label, link.hiLabel)}
                  </NavLink>
                </motion.div>
              ))}
            </nav>

            {SHOW_LANGUAGE_TOGGLE && (
              <button
                type="button"
                onClick={toggleLang}
                aria-pressed={isHinglish}
                aria-label={isHinglish ? 'Switch language to English' : 'Switch language to Hinglish'}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#252E30]/16 bg-white px-3 text-xs font-semibold text-[#252E30] transition-colors hover:border-[#236B79]/50 hover:bg-[#F4E9DF]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
              >
                <Globe className="h-3.5 w-3.5 text-[#236B79]" aria-hidden="true" />
                <span>{isHinglish ? 'Hinglish' : 'EN'}</span>
              </button>
            )}

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55, ease }}
            >
              <NavLink
                to="/contact"
                className="group inline-flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#F59E0B] px-5 py-2 text-sm font-semibold text-[#252E30] transition-all duration-200 hover:bg-[#D97706] hover:text-white hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] focus-visible:ring-offset-2"
              >
                <span>{t('Apply for Admission', 'Admission Apply Karein')}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </NavLink>
            </motion.div>
          </div>

          {/* Mobile menu button */}
          <button
            ref={toggleBtnRef}
            type="button"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#252E30]/18 bg-[#FAF7F3] text-[#252E30] transition-colors hover:border-[#252E30]/40 hover:bg-[#F4E9DF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-navbar-menu"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile navigation */}
        <div
          id="mobile-navbar-menu"
          className={`grid transition-[grid-template-rows,opacity] duration-200 ease-in-out lg:hidden ${
            open
              ? 'grid-rows-[1fr] border-t border-[#252E30]/10 opacity-100'
              : 'pointer-events-none grid-rows-[0fr] opacity-0'
          }`}
          aria-hidden={!open}
          inert={!open}
        >
          <div className="overflow-hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1 py-4">
              {navLinks.map((link, idx) => (
                <NavLink
                  key={link.to}
                  ref={idx === 0 ? firstMobileLinkRef : undefined}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F4E9DF] text-[#252E30] ring-1 ring-[#252E30]/15'
                        : 'text-[#252E30]/80 hover:bg-[#F4E9DF]/60 hover:text-[#236B79]'
                    }`
                  }
                >
                  {t(link.label, link.hiLabel)}
                </NavLink>
              ))}

              {SHOW_LANGUAGE_TOGGLE && (
                <button
                  type="button"
                  onClick={toggleLang}
                  aria-pressed={isHinglish}
                  className="mt-2 flex min-h-11 items-center justify-between rounded-xl border border-[#252E30]/14 bg-white px-4 text-sm font-medium text-[#252E30] hover:bg-[#F4E9DF]/50"
                >
                  <span className="inline-flex items-center gap-2">
                    <Globe className="h-4 w-4 text-[#236B79]" aria-hidden="true" />
                    Language
                  </span>
                  <span className="font-semibold text-[#236B79]">
                    {isHinglish ? 'Hinglish' : 'English'}
                  </span>
                </button>
              )}

              <NavLink
                to="/contact"
                className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#F59E0B] px-5 py-3 text-sm font-semibold text-[#252E30] transition-colors hover:bg-[#D97706] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]"
              >
                <span>{t('Apply for Admission', 'Admission Apply Karein')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </NavLink>
            </nav>
          </div>
        </div>
      </Container>
    </motion.header>
  );
}
