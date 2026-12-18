import { motion, useReducedMotion } from 'framer-motion';

/**
 * Coherent flat + thin-line-art editorial illustrations
 * Palette: #236B79 (deep teal), #31869B (teal), #58929E (blue-green),
 *          #F4E9DF (warm cream), #D1B8AB (soft peach), #252E30 (ink outline)
 */

export function HeroLearnerIllustration({ className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 480 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Background circles: slow, subtle scaling and opacity change */}
      <motion.circle
        cx="275"
        cy="205"
        r="145"
        fill="#F4E9DF"
        style={{ transformOrigin: '275px 205px' }}
        animate={
          shouldReduceMotion
            ? { fillOpacity: 0.22 }
            : { scale: [1, 1.04, 1], fillOpacity: [0.18, 0.28, 0.18] }
        }
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.circle
        cx="275"
        cy="205"
        r="112"
        fill="#D1B8AB"
        style={{ transformOrigin: '275px 205px' }}
        animate={
          shouldReduceMotion
            ? { fillOpacity: 0.28 }
            : { scale: [1.02, 0.98, 1.02], fillOpacity: [0.24, 0.36, 0.24] }
        }
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Decorative dotted grid: gentle independent float */}
      <motion.g
        fill="#F4E9DF"
        fillOpacity="0.55"
        animate={shouldReduceMotion ? {} : { y: [0, -4, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="72" cy="84" r="3" />
        <circle cx="92" cy="84" r="3" />
        <circle cx="112" cy="84" r="3" />
        <circle cx="72" cy="104" r="3" />
        <circle cx="92" cy="104" r="3" />
        <circle cx="112" cy="104" r="3" />
      </motion.g>

      {/* Dotted trail: subtle animated flow */}
      <motion.path
        d="M110 158C145 128 188 135 215 104"
        stroke="#F4E9DF"
        strokeWidth="1.6"
        strokeDasharray="4 5"
        strokeLinecap="round"
        animate={
          shouldReduceMotion
            ? {}
            : { strokeDashoffset: [0, -18], opacity: [0.65, 1, 0.65] }
        }
        transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
      />

      {/* Paper plane: gentle curved floating movement */}
      <motion.g
        style={{ transformOrigin: '240px 92px' }}
        animate={
          shouldReduceMotion
            ? {}
            : { x: [0, 5, 0], y: [0, -6, 0], rotate: [0, 2, 0] }
        }
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M222 86L258 76L236 108L230 95L222 86Z"
          fill="#F4E9DF"
          stroke="#252E30"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M230 95L258 76"
          stroke="#252E30"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Globe: slow rotation + gentle float */}
      <motion.g
        style={{ transformOrigin: '154px 148px' }}
        animate={shouldReduceMotion ? {} : { rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        <circle
          cx="154"
          cy="148"
          r="20"
          fill="#FAF7F3"
          stroke="#252E30"
          strokeWidth="1.8"
        />
        <ellipse
          cx="154"
          cy="148"
          rx="9"
          ry="20"
          stroke="#31869B"
          strokeWidth="1.5"
        />
        <path d="M134 148H174" stroke="#31869B" strokeWidth="1.5" />
      </motion.g>

      {/* Floor shadow */}
      <ellipse cx="268" cy="348" rx="152" ry="11" fill="#252E30" fillOpacity="0.16" />

      {/* Potted plant on left: gentle leaf sway */}
      <motion.path
        d="M108 296C108 272 95 256 85 248C98 248 112 258 115 278C118 258 132 246 144 246C134 258 124 274 124 296H108Z"
        fill="#58929E"
        stroke="#252E30"
        strokeWidth="1.8"
        strokeLinejoin="round"
        style={{ transformOrigin: '115px 296px' }}
        animate={shouldReduceMotion ? {} : { rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <path
        d="M101 296H131L126 336H106L101 296Z"
        fill="#D1B8AB"
        stroke="#252E30"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Modern armchair */}
      <path
        d="M210 218C210 198 226 184 246 184H312C332 184 348 198 348 218V296H210V218Z"
        fill="#F4E9DF"
        stroke="#252E30"
        strokeWidth="2"
      />
      <path
        d="M192 250C192 239 201 230 212 230H224V306H192V250Z"
        fill="#D1B8AB"
        stroke="#252E30"
        strokeWidth="2"
      />
      <path
        d="M334 230H346C357 230 366 239 366 250V306H334V230Z"
        fill="#D1B8AB"
        stroke="#252E30"
        strokeWidth="2"
      />
      {/* Chair legs */}
      <path d="M212 306L205 344" stroke="#252E30" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M346 306L353 344" stroke="#252E30" strokeWidth="2.4" strokeLinecap="round" />

      {/* Learner figure: gentle breathing */}
      <motion.g
        style={{ transformOrigin: '279px 238px' }}
        animate={shouldReduceMotion ? {} : { y: [0, -2.5, 0], scaleY: [1, 1.014, 1] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Torso */}
        <path
          d="M250 180C250 164 263 152 279 152C295 152 308 164 308 180L314 238H244L250 180Z"
          fill="#31869B"
          stroke="#252E30"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Head & Hair */}
        <circle cx="279" cy="126" r="19" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
        <path
          d="M261 122C261 109 270 102 281 102C292 102 300 110 299 122C293 116 285 114 277 115C270 116 265 119 261 122Z"
          fill="#252E30"
        />
      </motion.g>

      {/* Legs */}
      <path
        d="M244 238H314L332 286L298 294L280 264L256 322L232 318L244 238Z"
        fill="#252E30"
      />

      {/* Laptop: subtle screen glow & indicator pulse */}
      <rect
        x="222"
        y="214"
        width="68"
        height="42"
        rx="6"
        fill="#FAF7F3"
        stroke="#252E30"
        strokeWidth="2"
      />
      <motion.circle
        cx="256"
        cy="235"
        r="5"
        fill="#D1B8AB"
        animate={shouldReduceMotion ? {} : { opacity: [0.45, 1, 0.45], scale: [0.92, 1.15, 0.92] }}
        style={{ transformOrigin: '256px 235px' }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <path d="M214 256H298" stroke="#252E30" strokeWidth="2.4" strokeLinecap="round" />

      {/* Side table with mug */}
      <path d="M388 266H432" stroke="#252E30" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M410 266V344" stroke="#252E30" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M392 344H428" stroke="#252E30" strokeWidth="2.2" strokeLinecap="round" />
      <rect
        x="401"
        y="246"
        width="18"
        height="20"
        rx="4"
        fill="#FAF7F3"
        stroke="#252E30"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function SyllabusStudyIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 420 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Organic peach & teal backdrop shapes */}
      <circle cx="198" cy="194" r="138" fill="#D1B8AB" fillOpacity="0.32" />
      <circle cx="242" cy="148" r="88" fill="#58929E" fillOpacity="0.16" />

      {/* Floating decorative icons */}
      <g className="animate-editorial-float">
        <rect
          x="284"
          y="78"
          width="64"
          height="46"
          rx="10"
          fill="#FAF7F3"
          stroke="#252E30"
          strokeWidth="1.8"
        />
        <path d="M298 96H334" stroke="#31869B" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M298 107H322" stroke="#D1B8AB" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Floor line */}
      <path d="M58 328H362" stroke="#252E30" strokeWidth="1.8" strokeLinecap="round" />

      {/* Beanbag */}
      <path
        d="M84 282C84 236 122 206 168 206C214 206 244 238 244 284C244 314 220 328 164 328C112 328 84 314 84 282Z"
        fill="#FAF7F3"
        stroke="#252E30"
        strokeWidth="2"
      />

      {/* Person seated with tablet/laptop */}
      <path
        d="M138 178C138 160 152 148 168 148C184 148 196 160 196 178L204 242H130L138 178Z"
        fill="#236B79"
        stroke="#252E30"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="167" cy="122" r="18" fill="#F4E9DF" stroke="#252E30" strokeWidth="2" />
      <path
        d="M150 116C152 103 163 97 174 99C184 101 189 111 186 122C180 114 166 113 150 116Z"
        fill="#252E30"
      />
      {/* Legs */}
      <path
        d="M136 242L218 246L242 308L216 314L194 270L142 272L136 242Z"
        fill="#252E30"
      />
      {/* Laptop on desk/lap */}
      <rect
        x="248"
        y="246"
        width="76"
        height="48"
        rx="8"
        fill="#FAF7F3"
        stroke="#252E30"
        strokeWidth="2"
      />
      <path d="M262 266H310" stroke="#31869B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M262 278H296" stroke="#D1B8AB" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M240 294H332" stroke="#252E30" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M286 294V328" stroke="#252E30" strokeWidth="2" strokeLinecap="round" />

      {/* Accent dots */}
      <circle cx="96" cy="158" r="5" fill="#D1B8AB" />
      <circle cx="332" cy="186" r="4" fill="#31869B" />
    </svg>
  );
}

export function CourseTrackIllustration({ variant = 'hs-cit', className = '' }) {
  if (variant === 'hcoc') {
    return (
      <svg viewBox="0 0 220 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
        <circle cx="152" cy="84" r="54" fill="#D1B8AB" fillOpacity="0.4" />
        <rect
          x="64"
          y="28"
          width="112"
          height="78"
          rx="12"
          fill="#FAF7F3"
          stroke="#252E30"
          strokeWidth="2"
        />
        <rect x="78" y="42" width="44" height="24" rx="5" fill="#31869B" fillOpacity="0.22" stroke="#252E30" strokeWidth="1.5" />
        <path d="M132 48H162" stroke="#252E30" strokeWidth="2" strokeLinecap="round" />
        <path d="M132 58H154" stroke="#58929E" strokeWidth="2" strokeLinecap="round" />
        <path d="M78 82H162" stroke="#D1B8AB" strokeWidth="4" strokeLinecap="round" />
        <path d="M78 92H136" stroke="#252E30" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
        <circle cx="48" cy="48" r="6" fill="#31869B" />
        <circle cx="192" cy="36" r="4" fill="#D1B8AB" />
      </svg>
    );
  }

  if (variant === 'typing') {
    return (
      <svg viewBox="0 0 220 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
        <circle cx="158" cy="78" r="50" fill="#58929E" fillOpacity="0.2" />
        {/* Pie / Speed analytics disc */}
        <circle cx="132" cy="74" r="40" fill="#F4E9DF" stroke="#252E30" strokeWidth="2" />
        <path
          d="M132 74V34A40 40 0 0 1 170 86L132 74Z"
          fill="#31869B"
          stroke="#252E30"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M132 74L170 86A40 40 0 0 1 116 111L132 74Z"
          fill="#D1B8AB"
          stroke="#252E30"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="68" cy="44" r="7" fill="#D1B8AB" />
        <circle cx="186" cy="46" r="5" fill="#236B79" />
      </svg>
    );
  }

  // Default: 'hs-cit'
  return (
    <svg viewBox="0 0 220 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <circle cx="148" cy="82" r="52" fill="#D1B8AB" fillOpacity="0.38" />
      <circle cx="134" cy="74" r="42" fill="#FAF7F3" stroke="#252E30" strokeWidth="2" />
      <circle cx="134" cy="74" r="30" fill="#E6F0F2" stroke="#31869B" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M134 52V74L150 84" stroke="#252E30" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="134" cy="74" r="4" fill="#236B79" />
      <circle cx="72" cy="48" r="6" fill="#31869B" />
      <circle cx="188" cy="44" r="4" fill="#D1B8AB" />
    </svg>
  );
}

export function ContactMobileIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle peach halo */}
      <circle cx="195" cy="155" r="115" fill="#F4E9DF" fillOpacity="0.2" />

      {/* Phone frame */}
      <rect
        x="110"
        y="34"
        width="162"
        height="242"
        rx="26"
        fill="#236B79"
        stroke="#252E30"
        strokeWidth="2.4"
      />
      <rect
        x="120"
        y="46"
        width="142"
        height="218"
        rx="18"
        fill="#FAF7F3"
        stroke="#252E30"
        strokeWidth="1.6"
      />
      {/* Notch */}
      <rect x="164" y="52" width="54" height="6" rx="3" fill="#252E30" />

      {/* Inside illustration: mini learner */}
      <circle cx="191" cy="134" r="48" fill="#F4E9DF" />
      <path
        d="M168 134C168 122 178 114 191 114C204 114 214 122 214 134V162H168V134Z"
        fill="#31869B"
        stroke="#252E30"
        strokeWidth="1.8"
      />
      <circle cx="191" cy="96" r="13" fill="#FAF7F3" stroke="#252E30" strokeWidth="1.8" />
      <rect x="160" y="152" width="62" height="32" rx="5" fill="#D1B8AB" stroke="#252E30" strokeWidth="1.8" />

      {/* Caption lines inside phone */}
      <path d="M150 206H232" stroke="#252E30" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M162 220H220" stroke="#58929E" strokeWidth="2" strokeLinecap="round" />
      <rect x="158" y="234" width="66" height="16" rx="8" fill="#252E30" />

      {/* Floating paper plane */}
      <g className="animate-editorial-float-slow">
        <path
          d="M58 92L94 82L72 114L66 101L58 92Z"
          fill="#F4E9DF"
          stroke="#252E30"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </g>
      <circle cx="298" cy="94" r="7" fill="#D1B8AB" />
      <circle cx="76" cy="216" r="5" fill="#F4E9DF" />
    </svg>
  );
}
