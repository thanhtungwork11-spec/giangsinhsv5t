import React from 'react';
import { OrnamentType } from '../types';
import { OrnamentPreviewIcon } from './CreateWishModal';

/**
 * Plush 3D-shaded red velvet & fluffy white fur Santa Hat designed to perch
 * right on top of the upper-left corner of the "Treo Điều Ước" button!
 */
export const SantaHatBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 64 52"
      className={`santa-hat-svg pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`hatRed-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="42%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id={`hatFold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#991b1b" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#450a0a" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id={`furWhite-${uid}`} cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
      </defs>

      {/* Drooping velvet Santa cap body */}
      <path
        d="M11,36 C12,17 26,6 42,10 C50,12 55,18 56,25 C50,21 43,21 38,24 C39,28 41,32 42,36 Z"
        fill={`url(#hatRed-${uid})`}
      />
      {/* Subtle velvet crease shadow */}
      <path
        d="M27,13 C34,14 40,18 42,24 C36,23 30,24 25,29 C24,22 25,17 27,13 Z"
        fill={`url(#hatFold-${uid})`}
      />
      {/* Bright top specular highlight on velvet crown */}
      <path
        d="M19,21 C24,13 33,10 42,12"
        fill="none"
        stroke="#fecdd3"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Fluffy dangling white fur pom-pom */}
      <circle cx="56" cy="26.5" r="6.4" fill={`url(#furWhite-${uid})`} />
      <circle cx="54.2" cy="24.6" r="2.1" fill="#ffffff" opacity="0.85" />

      {/* Scalloped fluffy white fur brim hugging the button corner */}
      <path
        d="M6,38 C6,33 11,31 15,32.5 C18,30.5 24,30.5 27,32 C31,30.5 37,31 40,33 C44,32.5 47,35 46.5,39.5 C46,43.5 41,45 36.5,44 C32,45.5 24,45.5 19,44 C13,45 6,43 6,38 Z"
        fill={`url(#furWhite-${uid})`}
      />
      <path
        d="M11,36.5 Q26,33.5 42,36.5"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.85"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

/**
 * Hand-illustrated botanical holly leaves, pine needles & glossy crimson berries
 * nestled into the corner of the Christmas Letter stationery.
 */
export const HollyCornerSprig: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 96 68" className={`pointer-events-none select-none ${className}`} aria-hidden="true">
    {/* Delicate Nordic pine needles behind */}
    <g stroke="#166534" strokeWidth="1.5" strokeLinecap="round" opacity="0.55">
      <line x1="22" y1="24" x2="6" y2="10" />
      <line x1="25" y1="22" x2="18" y2="5" />
      <line x1="20" y1="28" x2="4" y2="26" />
      <line x1="28" y1="28" x2="12" y2="46" />
      <line x1="34" y1="22" x2="42" y2="7" />
    </g>
    {/* Left holly leaf */}
    <path
      d="M27,25 C18,22 10,27 7,37 C13,37 16,41 14,47 C21,45 28,42 32,33 Z"
      fill="#15803d"
      stroke="#14532d"
      strokeWidth="1"
    />
    <path d="M27,27 Q18,34 12,41" fill="none" stroke="#86efac" strokeOpacity="0.45" strokeWidth="1" />
    {/* Right holly leaf */}
    <path
      d="M32,24 C42,14 55,14 66,19 C61,24 61,29 66,33 C55,36 43,35 34,29 Z"
      fill="#166534"
      stroke="#14532d"
      strokeWidth="1"
    />
    <path d="M35,26 Q48,24 60,23" fill="none" stroke="#86efac" strokeOpacity="0.45" strokeWidth="1" />
    {/* Glossy crimson holly berries */}
    <circle cx="29" cy="24" r="4.6" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.7" />
    <circle cx="35.5" cy="28.5" r="4.2" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="0.7" />
    <circle cx="26.5" cy="30.5" r="3.9" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.7" />
    {/* Berry specular shine dots */}
    <circle cx="27.6" cy="22.5" r="1.2" fill="#fecdd3" />
    <circle cx="34.3" cy="27.2" r="1.1" fill="#fecdd3" />
    <circle cx="25.4" cy="29.3" r="1.0" fill="#fecdd3" />
    {/* Tiny gold stardust accents */}
    <circle cx="74" cy="14" r="1.8" fill="#d97706" opacity="0.65" />
    <circle cx="52" cy="8" r="1.3" fill="#d97706" opacity="0.55" />
  </svg>
);

/**
 * Vintage perforated Christmas Postage Stamp displaying the live chosen 3D ornament
 * with delicate North Pole postmark rings!
 */
export const ChristmasPostageStamp: React.FC<{
  type: OrnamentType;
  hex: string;
  label?: string;
}> = ({ type, hex, label = 'NOEL 2026' }) => (
  <div className="relative flex items-center shrink-0 select-none">
    {/* Subtle vintage wavy postmark cancellation lines overlapping stamp left edge */}
    <svg
      viewBox="0 0 64 40"
      className="w-12 h-8 -mr-4 relative z-10 text-amber-900/30 pointer-events-none hidden sm:block"
      aria-hidden="true"
    >
      <circle cx="32" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 1.5" />
      <text
        x="32"
        y="19"
        textAnchor="middle"
        fontSize="6.2"
        fontWeight="700"
        fill="currentColor"
        letterSpacing="0.8"
      >
        25 • 12
      </text>
      <text x="32" y="26" textAnchor="middle" fontSize="5" fill="currentColor" letterSpacing="0.6">
        5SS UET
      </text>
    </svg>

    {/* Perforated stamp body */}
    <div
      className="relative w-[62px] h-[72px] rounded-[4px] p-[4px] bg-[#fffdf7] shadow-[0_4px_12px_rgba(92,52,20,0.16)]"
      style={{
        border: '1.5px dashed rgba(180, 128, 60, 0.55)',
      }}
    >
      <div
        className="w-full h-full rounded-[2px] flex flex-col items-center justify-between py-1 px-0.5 overflow-hidden"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${hex}26 0%, #172038 100%)`,
          border: '1px solid rgba(217, 169, 98, 0.5)',
        }}
      >
        <span className="text-[7px] font-bold tracking-[0.14em] text-amber-200/90 uppercase leading-none">
          {label}
        </span>
        <OrnamentPreviewIcon type={type} hex={hex} size={36} />
        <span className="text-[6.5px] font-semibold tracking-[0.1em] text-amber-100/75 uppercase leading-none">
          AIR MAIL
        </span>
      </div>
    </div>
  </div>
);

/**
 * Embossed Royal Crimson & 24K Gold Wax Seal stamped with the 5SS Star emblem
 * for the Club's special Collector's Edition Christmas Welcome Letter!
 */
export const WaxSeal5SS: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 84 84"
      className={`select-none pointer-events-none ${className}`}
      style={{ filter: 'drop-shadow(0 5px 10px rgba(92, 16, 16, 0.34))' }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`waxOuter-${uid}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="46%" stopColor="#b91c1c" />
          <stop offset="86%" stopColor="#7f1d1d" />
          <stop offset="100%" stopColor="#5c1010" />
        </radialGradient>
        <radialGradient id={`waxInner-${uid}`} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="70%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#691212" />
        </radialGradient>
        <linearGradient id={`waxGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#f5c969" />
          <stop offset="100%" stopColor="#b46914" />
        </linearGradient>
      </defs>

      {/* Organic hand-pressed melted wax outer puddle */}
      <path
        d="M42,5 C52,4 61,9 68,15 C75,21 79,30 78,41 C79,51 75,62 67,69 C59,76 50,79 40,78 C29,79 19,75 13,67 C7,59 5,49 6,39 C5,29 9,19 16,13 C23,7 33,5 42,5 Z"
        fill={`url(#waxOuter-${uid})`}
      />
      {/* Wax specular sheen highlight on top-left rim */}
      <path
        d="M19,20 C26,12 38,9 51,12"
        fill="none"
        stroke="#fecaca"
        strokeOpacity="0.45"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Pressed circular stamp recess & gold rim */}
      <circle cx="42" cy="42" r="26.5" fill={`url(#waxInner-${uid})`} stroke={`url(#waxGold-${uid})`} strokeWidth="1.6" />
      <circle cx="42" cy="42" r="22.5" fill="none" stroke={`url(#waxGold-${uid})`} strokeOpacity="0.55" strokeWidth="0.9" strokeDasharray="2.2 2" />

      {/* Embossed 5-pointed 5SS Gold Star */}
      <polygon
        points="42,23 45.5,33 56,33.5 47.6,39.8 50.4,50 42,44 33.6,50 36.4,39.8 28,33.5 38.5,33"
        fill={`url(#waxGold-${uid})`}
      />
      {/* Tiny 5SS Monogram below star */}
      <text
        x="42"
        y="60.5"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.4"
        fill="#fef08a"
      >
        5SS
      </text>
    </svg>
  );
};
