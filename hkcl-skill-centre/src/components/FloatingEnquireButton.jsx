import { FileText } from 'lucide-react';
import { useEnquiryModal } from '../context/EnquiryContext.jsx';

/**
 * Floating "Enquire Now" button positioned cleanly above/beside the bottom-left
 * on public pages (hidden on /typing-test and /contact).
 */
export default function FloatingEnquireButton() {
  const { openEnquiry } = useEnquiryModal();

  return (
    <aside aria-label="Quick Course Enquiry" className="fixed bottom-5 left-5 z-40">
      <button
        type="button"
        onClick={() => openEnquiry({ source: 'floating-button' })}
        className="group flex items-center gap-2 rounded-full border border-[#252E30]/20 bg-[#F4E9DF] px-4 py-3 text-sm font-semibold text-[#252E30] shadow-lg shadow-[#252E30]/12 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#252E30]/45 hover:bg-[#FAF7F3] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B] active:scale-95"
      >
        <FileText className="h-4 w-4 text-[#236B79] transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
        <span>Enquire Now</span>
      </button>
    </aside>
  );
}
