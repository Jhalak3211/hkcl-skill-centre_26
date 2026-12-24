import { MessageCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { getWhatsAppHref } from '../utils/contact.js';

export default function WhatsAppButton() {
  const shouldReduceMotion = useReducedMotion();
  const whatsappHref = getWhatsAppHref(
    'Hi! I would like to enquire about courses and admissions.'
  );

  if (!whatsappHref) return null;

  return (
    <motion.aside
      aria-label="Direct WhatsApp Contact"
      className="fixed bottom-5 right-5 z-40"
      initial={shouldReduceMotion ? false : { scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.7, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp (opens in new tab)"
        className="group flex items-center gap-2.5 rounded-full border border-white/25 bg-[#236B79] px-4 py-3 text-sm font-semibold text-[#FAF7F3] shadow-lg shadow-[#252E30]/20 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#25D366] hover:bg-[#25D366] hover:text-white hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2 active:scale-95"
      >
        <span className="relative flex h-2.5 w-2.5">
          {!shouldReduceMotion && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D1B8AB] opacity-75" />
          )}
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#F4E9DF]" />
        </span>
        <MessageCircle className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
        <span className="hidden font-medium sm:inline">WhatsApp Us</span>
      </a>
    </motion.aside>
  );
}
