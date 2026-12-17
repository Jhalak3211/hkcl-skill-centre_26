import { ChevronDown } from 'lucide-react';

/** Accessible accordion built on native <details>/<summary>: works with keyboard and screen readers. */
export default function FaqList({ items }) {
  return (
    <div className="divide-y divide-[#252E30]/12 overflow-hidden rounded-3xl border border-[#252E30]/16 bg-[#FAF7F3] shadow-xs">
      {items.map((faq) => (
        <details key={faq.id} className="group transition-colors duration-200 open:bg-[#F4E9DF]/60">
          <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-semibold text-[#252E30] transition-colors hover:bg-[#F4E9DF]/45 sm:px-6 sm:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#31869B]">
            <span className="transition-colors group-hover:text-[#236B79]">{faq.question}</span>
            <ChevronDown
              className="h-5 w-5 shrink-0 text-[#31869B] transition-transform duration-300 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="px-5 pb-5 text-sm leading-relaxed text-[#526063] sm:px-6 sm:text-base">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
