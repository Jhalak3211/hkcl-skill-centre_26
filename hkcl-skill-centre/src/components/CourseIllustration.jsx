/**
 * Unified, lightweight animated SVG illustrations for CourseCard.
 * Uses the established palette (#236B79, #31869B, #58929E, #F4E9DF, #D1B8AB, #FAF7F3, #252E30)
 * and subtle CSS animations (respects prefers-reduced-motion via index.css).
 */

function getIllustrationTheme(course) {
  const slug = course?.slug || '';
  if (course?.category === 'hs-cit') return 'fundamentals';
  if (['typing-skills', 'htse'].includes(slug)) return 'typing';
  if (['dtp-adobe', 'dtp-corel-draw', 'graphic-designing', 'photo-editing', 'video-editing'].includes(slug)) {
    return 'design';
  }
  if (slug === 'autocad') return 'cad';
  if (['web-designing', 'html-with-css', 'php'].includes(slug)) return 'web';
  if (['java', 'python', 'c-and-cpp-programming', 'c-sharp', 'data-structures-using-c-and-cpp', 'scratch'].includes(slug)) {
    return 'code';
  }
  if (['cyber-security', 'desktop-support', 'it-hardware-support', 'network-support'].includes(slug)) {
    return 'hardware';
  }
  if (['ai-ml', 'iot'].includes(slug)) return 'ai';
  if (['data-analytics-and-visualization', 'dbms'].includes(slug)) return 'data';
  return 'office';
}

export default function CourseIllustration({ course, className = '' }) {
  const theme = getIllustrationTheme(course);

  return (
    <div
      className={`relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-[#F4E9DF]/85 p-5 ${className}`}
      aria-hidden="true"
    >
      {/* Consistent subtle backdrop circle */}
      <svg
        viewBox="0 0 280 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full max-w-[260px]"
      >
        <circle cx="140" cy="92" r="66" fill="#D1B8AB" fillOpacity="0.34" />
        <circle cx="176" cy="64" r="34" fill="#58929E" fillOpacity="0.16" />

        {theme === 'fundamentals' && (
          <>
            <rect x="64" y="42" width="136" height="88" rx="12" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
            <rect x="74" y="52" width="116" height="62" rx="6" fill="#E6F0F2" stroke="#31869B" strokeWidth="1.5" />
            <path d="M112 130L106 146H158L152 130" fill="#D1B8AB" stroke="#252E30" strokeWidth="2" strokeLinejoin="round" />
            <path d="M96 146H168" stroke="#252E30" strokeWidth="2" strokeLinecap="round" />
            <g className="animate-editorial-float">
              <rect x="172" y="34" width="44" height="32" rx="8" fill="#236B79" stroke="#252E30" strokeWidth="1.8" />
              <path d="M182 48H206" stroke="#F4E9DF" strokeWidth="2" strokeLinecap="round" />
              <path d="M182 55H198" stroke="#D1B8AB" strokeWidth="2" strokeLinecap="round" />
            </g>
            <path d="M88 76H134" stroke="#236B79" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M88 88H120" stroke="#58929E" strokeWidth="2" strokeLinecap="round" />
            <rect x="88" y="98" width="6" height="10" rx="1" fill="#252E30" className="animate-editorial-blink" />
          </>
        )}

        {theme === 'office' && (
          <>
            <rect x="68" y="34" width="128" height="110" rx="12" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
            <path d="M84 56H152" stroke="#236B79" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="84" y="68" width="96" height="60" rx="6" fill="#E6F0F2" stroke="#31869B" strokeWidth="1.5" />
            <path d="M116 68V128M148 68V128M84 88H180M84 108H180" stroke="#31869B" strokeWidth="1.2" strokeOpacity="0.6" />
            <g className="animate-editorial-float-slow">
              <circle cx="196" cy="52" r="20" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.8" />
              <path d="M188 52L194 58L205 46" stroke="#252E30" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </>
        )}

        {theme === 'data' && (
          <>
            <rect x="66" y="38" width="144" height="104" rx="12" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
            <path d="M86 122H190" stroke="#252E30" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="92" y="92" width="18" height="30" rx="4" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.6" />
            <rect x="122" y="74" width="18" height="48" rx="4" fill="#58929E" stroke="#252E30" strokeWidth="1.6" />
            <rect x="152" y="56" width="18" height="66" rx="4" fill="#236B79" stroke="#252E30" strokeWidth="1.6" className="animate-editorial-float" />
            <circle cx="182" cy="54" r="5" fill="#31869B" />
          </>
        )}

        {theme === 'code' && (
          <>
            <rect x="60" y="38" width="152" height="102" rx="12" fill="#252E30" stroke="#252E30" strokeWidth="2" />
            <circle cx="76" cy="52" r="3" fill="#D1B8AB" />
            <circle cx="88" cy="52" r="3" fill="#F4E9DF" />
            <circle cx="100" cy="52" r="3" fill="#58929E" />
            <path d="M80 78L94 90L80 102" stroke="#F4E9DF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M126 78L112 90L126 102" stroke="#D1B8AB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M108 74L100 106" stroke="#58929E" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M142 84H190" stroke="#FAF7F3" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.8" />
            <path d="M142 96H176" stroke="#D1B8AB" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="142" y="108" width="10" height="12" rx="2" fill="#F4E9DF" className="animate-editorial-blink" />
          </>
        )}

        {theme === 'web' && (
          <>
            <rect x="60" y="38" width="156" height="104" rx="12" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
            <path d="M60 58H216" stroke="#252E30" strokeWidth="1.6" />
            <circle cx="74" cy="48" r="2.8" fill="#236B79" />
            <circle cx="84" cy="48" r="2.8" fill="#D1B8AB" />
            <rect x="74" y="70" width="58" height="58" rx="8" fill="#E6F0F2" stroke="#31869B" strokeWidth="1.5" />
            <path d="M144 76H200" stroke="#236B79" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M144 90H190" stroke="#58929E" strokeWidth="2" strokeLinecap="round" />
            <rect x="144" y="104" width="44" height="18" rx="9" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.5" />
            <g className="animate-editorial-float-slow">
              <path d="M186 116L196 138L201 128L211 124L186 116Z" fill="#252E30" />
            </g>
          </>
        )}

        {theme === 'hardware' && (
          <>
            <rect x="76" y="42" width="128" height="92" rx="14" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
            <rect x="96" y="60" width="88" height="56" rx="8" fill="#E6F0F2" stroke="#31869B" strokeWidth="1.6" />
            <circle cx="140" cy="88" r="16" fill="#236B79" stroke="#252E30" strokeWidth="1.8" />
            <path d="M134 88L138 92L147 83" stroke="#FAF7F3" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <g className="animate-editorial-float">
              <circle cx="68" cy="64" r="8" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.6" />
              <circle cx="212" cy="112" r="8" fill="#58929E" stroke="#252E30" strokeWidth="1.6" />
            </g>
          </>
        )}

        {theme === 'ai' && (
          <>
            <g className="animate-editorial-float">
              <circle cx="140" cy="88" r="24" fill="#236B79" stroke="#252E30" strokeWidth="2" />
              <circle cx="140" cy="88" r="10" fill="#F4E9DF" />
            </g>
            <circle cx="82" cy="62" r="12" fill="#FAF7F3" stroke="#252E30" strokeWidth="1.8" />
            <circle cx="198" cy="62" r="12" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.8" />
            <circle cx="82" cy="122" r="12" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.8" />
            <circle cx="198" cy="122" r="12" fill="#FAF7F3" stroke="#252E30" strokeWidth="1.8" />
            <path d="M93 68L118 80M187 68L162 80M93 116L118 98M187 116L162 98" stroke="#252E30" strokeWidth="1.6" strokeDasharray="3 3" />
          </>
        )}

        {theme === 'design' && (
          <>
            <g className="animate-editorial-float-slow">
              <circle cx="116" cy="84" r="34" fill="#D1B8AB" stroke="#252E30" strokeWidth="2" />
            </g>
            <rect x="128" y="66" width="68" height="68" rx="14" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
            <path d="M148 112L178 82L184 88L154 118H148V112Z" fill="#31869B" stroke="#252E30" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="188" cy="54" r="7" fill="#236B79" />
          </>
        )}

        {theme === 'cad' && (
          <>
            <rect x="64" y="40" width="152" height="100" rx="10" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
            <path d="M84 122H196M84 56V122" stroke="#31869B" strokeWidth="1.4" strokeDasharray="4 4" />
            <g className="animate-editorial-float">
              <polygon points="104,112 104,64 166,112" fill="#E6F0F2" stroke="#252E30" strokeWidth="2" strokeLinejoin="round" />
              <polygon points="116,102 116,84 142,102" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          </>
        )}

        {theme === 'typing' && (
          <>
            <rect x="54" y="54" width="172" height="84" rx="14" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
            <rect x="68" y="68" width="20" height="18" rx="4" fill="#E6F0F2" stroke="#252E30" strokeWidth="1.4" />
            <rect x="94" y="68" width="20" height="18" rx="4" fill="#31869B" stroke="#252E30" strokeWidth="1.4" className="animate-editorial-float" />
            <rect x="120" y="68" width="20" height="18" rx="4" fill="#E6F0F2" stroke="#252E30" strokeWidth="1.4" />
            <rect x="146" y="68" width="20" height="18" rx="4" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.4" />
            <rect x="172" y="68" width="38" height="18" rx="4" fill="#E6F0F2" stroke="#252E30" strokeWidth="1.4" />
            <rect x="68" y="94" width="26" height="18" rx="4" fill="#F4E9DF" stroke="#252E30" strokeWidth="1.4" />
            <rect x="100" y="94" width="76" height="18" rx="4" fill="#236B79" stroke="#252E30" strokeWidth="1.4" />
            <rect x="182" y="94" width="28" height="18" rx="4" fill="#F4E9DF" stroke="#252E30" strokeWidth="1.4" />
          </>
        )}
      </svg>
    </div>
  );
}
