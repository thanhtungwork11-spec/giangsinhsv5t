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

/**
 * Embossed Royal UET Cobalt-Blue & Frost-Silver/Gold Wax Seal stamped with the 5SS Star emblem
 * for the White & Blue UET × Sinh Viên 5 Tốt Christmas Envelope!
 */
export const WaxSeal5SSBlue: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 84 84"
      className={`select-none pointer-events-none ${className}`}
      style={{ filter: 'drop-shadow(0 6px 12px rgba(4, 24, 58, 0.52))' }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`waxBlueOuter-${uid}`} cx="32%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="34%" stopColor="#0284c7" />
          <stop offset="72%" stopColor="#004b87" />
          <stop offset="100%" stopColor="#071b3e" />
        </radialGradient>
        <radialGradient id={`waxBlueInner-${uid}`} cx="40%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#0369a1" />
          <stop offset="62%" stopColor="#004b87" />
          <stop offset="100%" stopColor="#06193a" />
        </radialGradient>
        <linearGradient id={`waxIceSilver-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>

      {/* Organic hand-pressed melted sapphire-blue wax puddle */}
      <path
        d="M42,5 C52,4 61,9 68,15 C75,21 79,30 78,41 C79,51 75,62 67,69 C59,76 50,79 40,78 C29,79 19,75 13,67 C7,59 5,49 6,39 C5,29 9,19 16,13 C23,7 33,5 42,5 Z"
        fill={`url(#waxBlueOuter-${uid})`}
      />
      {/* Glossy frost specular rim */}
      <path
        d="M19,20 C26,12 38,9 51,12"
        fill="none"
        stroke="#e0f2fe"
        strokeOpacity="0.65"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Pressed circular stamp recess & frost-silver rim */}
      <circle cx="42" cy="42" r="26.5" fill={`url(#waxBlueInner-${uid})`} stroke={`url(#waxIceSilver-${uid})`} strokeWidth="1.7" />
      <circle cx="42" cy="42" r="22.5" fill="none" stroke="#bae6fd" strokeOpacity="0.62" strokeWidth="0.9" strokeDasharray="2.2 2" />

      {/* Embossed 5-pointed Luminous Gold-White 5SS Star */}
      <polygon
        points="42,22.5 45.6,32.8 56.4,33.3 47.8,39.8 50.6,50.2 42,44.1 33.4,50.2 36.2,39.8 27.6,33.3 38.4,32.8"
        fill={`url(#waxIceSilver-${uid})`}
      />
      {/* Crisp 5SS Monogram */}
      <text
        x="42"
        y="60.5"
        textAnchor="middle"
        fontSize="8.6"
        fontWeight="800"
        letterSpacing="1.4"
        fill="#ffffff"
      >
        5SS
      </text>
    </svg>
  );
};

/**
 * Snow-frosted Winter Pine & Ice-Blue/Silver Bauble Corner Garland for the White & Blue
 * UET × Sinh Viên 5 Tốt Christmas Envelope!
 */
export const WinterPineGarlandCorner: React.FC<{
  className?: string;
  flip?: boolean;
}> = ({ className = '', flip = false }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 148 112"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`iceBaubleBlue-${uid}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="36%" stopColor="#38bdf8" />
          <stop offset="82%" stopColor="#004b87" />
          <stop offset="100%" stopColor="#082f49" />
        </radialGradient>
        <radialGradient id={`iceBaubleSilver-${uid}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="48%" stopColor="#e0f2fe" />
          <stop offset="88%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </radialGradient>
        <radialGradient id={`iceFairyGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="42%" stopColor="#bae6fd" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Deep winter blue-spruce pine bough skeleton */}
      <g stroke="#0c4a6e" strokeWidth="2.4" strokeLinecap="round" opacity="0.92">
        <line x1="6" y1="8" x2="122" y2="14" />
        <line x1="8" y1="8" x2="26" y2="96" />
        <line x1="10" y1="10" x2="72" y2="54" />
      </g>
      <g stroke="#0369a1" strokeWidth="1.9" strokeLinecap="round">
        <line x1="22" y1="10" x2="34" y2="26" />
        <line x1="36" y1="10" x2="48" y2="28" />
        <line x1="52" y1="11" x2="64" y2="28" />
        <line x1="68" y1="12" x2="80" y2="27" />
        <line x1="84" y1="13" x2="96" y2="26" />
        <line x1="100" y1="13" x2="112" y2="24" />
        <line x1="30" y1="10" x2="42" y2="2" />
        <line x1="56" y1="11" x2="68" y2="3" />
        <line x1="86" y1="13" x2="98" y2="5" />
        <line x1="11" y1="24" x2="29" y2="34" />
        <line x1="14" y1="40" x2="32" y2="50" />
        <line x1="17" y1="56" x2="34" y2="66" />
        <line x1="20" y1="72" x2="35" y2="82" />
        <line x1="12" y1="34" x2="2" y2="48" />
        <line x1="15" y1="54" x2="5" y2="68" />
      </g>
      {/* Snow-dusted frost needles highlight */}
      <g stroke="#e0f2fe" strokeWidth="1.4" strokeLinecap="round" opacity="0.88">
        <line x1="26" y1="11" x2="40" y2="22" />
        <line x1="58" y1="12" x2="72" y2="22" />
        <line x1="90" y1="13" x2="104" y2="20" />
        <line x1="13" y1="30" x2="26" y2="40" />
        <line x1="17" y1="60" x2="29" y2="69" />
      </g>

      {/* Hanging miniature pearl-silver bauble */}
      <line x1="92" y1="16" x2="92" y2="35" stroke="#e0f2fe" strokeWidth="1" opacity="0.88" />
      <rect x="89.5" y="33" width="5" height="3" rx="0.8" fill="#cbd5e1" />
      <circle cx="92" cy="43" r="7.5" fill={`url(#iceBaubleSilver-${uid})`} stroke="#ffffff" strokeWidth="0.7" />
      <circle cx="89.5" cy="40.5" r="2.1" fill="#ffffff" opacity="0.92" />

      {/* Hanging miniature UET cobalt-blue bauble */}
      <line x1="56" y1="14" x2="56" y2="43" stroke="#e0f2fe" strokeWidth="1" opacity="0.88" />
      <rect x="53.5" y="41" width="5" height="3" rx="0.8" fill="#fde68a" />
      <circle cx="56" cy="52" r="8.6" fill={`url(#iceBaubleBlue-${uid})`} stroke="#bae6fd" strokeWidth="0.7" />
      <circle cx="53.2" cy="49" r="2.3" fill="#ffffff" opacity="0.92" />

      {/* Frosted blue-silver holly leaves + pearl & ice-blue winter berries */}
      <path
        d="M28,22 C16,24 9,32 7,44 C15,43 20,47 19,54 C28,50 35,43 37,32 Z"
        fill="#0284c7"
        stroke="#082f49"
        strokeWidth="0.9"
      />
      <path
        d="M32,19 C43,9 58,9 70,15 C64,21 65,27 70,31 C57,34 44,33 34,26 Z"
        fill="#0369a1"
        stroke="#082f49"
        strokeWidth="0.9"
      />
      <path d="M27,26 Q18,35 12,42" fill="none" stroke="#e0f2fe" strokeOpacity="0.65" strokeWidth="1" />
      <path d="M35,23 Q48,21 61,20" fill="none" stroke="#e0f2fe" strokeOpacity="0.65" strokeWidth="1" />
      {/* Glowing snow-pearl & golden mistletoe berries */}
      <circle cx="30" cy="23" r="5" fill="#f8fafc" stroke="#0284c7" strokeWidth="0.8" />
      <circle cx="37.5" cy="27.5" r="4.5" fill="#7dd3fc" stroke="#0369a1" strokeWidth="0.8" />
      <circle cx="27.5" cy="30.5" r="4.3" fill="#fef08a" stroke="#b45309" strokeWidth="0.7" />
      <circle cx="28.6" cy="21.5" r="1.4" fill="#ffffff" />
      <circle cx="36.2" cy="26" r="1.2" fill="#ffffff" />

      {/* Sparkling ice-white fairy-light orbs */}
      <circle cx="116" cy="18" r="7" fill={`url(#iceFairyGlow-${uid})`} />
      <circle cx="116" cy="18" r="2.2" fill="#ffffff" />
      <circle cx="74" cy="22" r="6.5" fill={`url(#iceFairyGlow-${uid})`} />
      <circle cx="74" cy="22" r="2" fill="#fef9c3" />
      <circle cx="23" cy="66" r="6.5" fill={`url(#iceFairyGlow-${uid})`} />
      <circle cx="23" cy="66" r="2" fill="#ffffff" />
      <circle cx="18" cy="90" r="5.5" fill={`url(#iceFairyGlow-${uid})`} />
      <circle cx="18" cy="90" r="1.7" fill="#fef9c3" />
    </svg>
  );
};

/**
 * Adorable blushing 5SS Chibi Golden Star peeking cheerfully with tiny rosy paws
 * and wearing a cozy plush Christmas Santa Hat — directly honoring the official
 * CLB Sinh viên 5 Tốt VNU-UET cosmic poster mascot!
 */
export const ChibiStarSantaMascot: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 110 86"
      className={`pointer-events-none select-none ${className}`}
      style={{ filter: 'drop-shadow(0 4px 12px rgba(253, 224, 71, 0.45))' }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`chibiStar-${uid}`} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#fffdf0" />
          <stop offset="52%" stopColor="#fef08a" />
          <stop offset="86%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
        <linearGradient id={`chibiHat-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="45%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <radialGradient id={`chibiFur-${uid}`} cx="40%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </radialGradient>
      </defs>

      {/* Soft warm halo behind the chibi star */}
      <ellipse cx="55" cy="54" rx="42" ry="24" fill="#fde047" opacity="0.2" />

      {/* Plump rounded chibi 5-point star silhouette */}
      <path
        d="M55,20 C60,20 64,34 69,36 C74,38 92,39 94,45 C96,51 82,60 79,65 C77,69 78,75 72,76 C64,77 60,72 55,72 C50,72 46,77 38,76 C32,75 33,69 31,65 C28,60 14,51 16,45 C18,39 36,38 41,36 C46,34 50,20 55,20 Z"
        fill={`url(#chibiStar-${uid})`}
        stroke="#fef9c3"
        strokeWidth="1.4"
      />

      {/* Rosy blushing cheeks */}
      <ellipse cx="38.5" cy="58.5" rx="5.2" ry="3.2" fill="#fda4af" opacity="0.72" />
      <ellipse cx="71.5" cy="58.5" rx="5.2" ry="3.2" fill="#fda4af" opacity="0.72" />

      {/* Glossy dark kawaii eyes with bright starlight sparkles */}
      <circle cx="44.5" cy="54.5" r="3.4" fill="#1e1b4b" />
      <circle cx="43.4" cy="53.3" r="1.2" fill="#ffffff" />
      <circle cx="65.5" cy="54.5" r="3.4" fill="#1e1b4b" />
      <circle cx="64.4" cy="53.3" r="1.2" fill="#ffffff" />

      {/* Cheerful happy smile */}
      <path
        d="M50.5,58.5 Q55,63.2 59.5,58.5"
        fill="none"
        stroke="#9f1239"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Tiny peeking paws resting on top of the letter "T" */}
      <ellipse cx="36" cy="73.5" rx="7.2" ry="5" fill="#fde68a" stroke="#f59e0b" strokeWidth="1" />
      <ellipse cx="36" cy="74.2" rx="4.2" ry="2.4" fill="#fecdd3" opacity="0.75" />
      <ellipse cx="74" cy="73.5" rx="7.2" ry="5" fill="#fde68a" stroke="#f59e0b" strokeWidth="1" />
      <ellipse cx="74" cy="74.2" rx="4.2" ry="2.4" fill="#fecdd3" opacity="0.75" />

      {/* Cute tilted plush Santa Hat perched atop the chibi star's crown! */}
      <g transform="translate(32, -2) rotate(9 24 22)">
        <path
          d="M10,27 C12,11 25,2 39,6 C47,8 52,14 52,20 C46,16 39,16 34,19 C35,22 36,25 37,27 Z"
          fill={`url(#chibiHat-${uid})`}
        />
        <path
          d="M17,14 C22,8 30,6 38,8"
          fill="none"
          stroke="#fecdd3"
          strokeOpacity="0.6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Fluffy white pom-pom */}
        <circle cx="52.5" cy="21" r="5" fill={`url(#chibiFur-${uid})`} />
        <circle cx="51" cy="19.5" r="1.6" fill="#ffffff" />
        {/* Soft white fur cuff */}
        <path
          d="M6,28 C6,24 11,22.5 16,24 C20,22.5 26,22.5 30,24 C34,22.5 40,24 40,28 C40,32 34,33.5 29,32.5 C24,33.8 18,33.8 13,32.5 C9,33 6,31.5 6,28 Z"
          fill={`url(#chibiFur-${uid})`}
        />
      </g>
    </svg>
  );
};

/**
 * Lush Nordic evergreen pine bough corner garland with glossy crimson holly berries,
 * miniature hanging metallic gold & ruby baubles, and warm golden fairy-light orbs.
 */
export const PineGarlandCorner: React.FC<{
  className?: string;
  flip?: boolean;
}> = ({ className = '', flip = false }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 148 112"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`baubleGold-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="45%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#92400e" />
        </radialGradient>
        <radialGradient id={`baubleRuby-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fecdd3" />
          <stop offset="45%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <radialGradient id={`fairyGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="1" />
          <stop offset="45%" stopColor="#fbbf24" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Deep spruce pine needles backdrop */}
      <g stroke="#0f4c29" strokeWidth="2.4" strokeLinecap="round" opacity="0.92">
        <line x1="6" y1="8" x2="122" y2="14" />
        <line x1="8" y1="8" x2="26" y2="96" />
        <line x1="10" y1="10" x2="72" y2="54" />
      </g>
      <g stroke="#15803d" strokeWidth="1.9" strokeLinecap="round">
        {/* Top horizontal bough needles */}
        <line x1="22" y1="10" x2="34" y2="26" />
        <line x1="36" y1="10" x2="48" y2="28" />
        <line x1="52" y1="11" x2="64" y2="28" />
        <line x1="68" y1="12" x2="80" y2="27" />
        <line x1="84" y1="13" x2="96" y2="26" />
        <line x1="100" y1="13" x2="112" y2="24" />
        <line x1="30" y1="10" x2="42" y2="2" />
        <line x1="56" y1="11" x2="68" y2="3" />
        <line x1="86" y1="13" x2="98" y2="5" />
        {/* Left vertical draping bough needles */}
        <line x1="11" y1="24" x2="29" y2="34" />
        <line x1="14" y1="40" x2="32" y2="50" />
        <line x1="17" y1="56" x2="34" y2="66" />
        <line x1="20" y1="72" x2="35" y2="82" />
        <line x1="12" y1="34" x2="2" y2="48" />
        <line x1="15" y1="54" x2="5" y2="68" />
        <line x1="18" y1="74" x2="9" y2="88" />
      </g>
      {/* Frosted sage-emerald top pine highlights */}
      <g stroke="#4ade80" strokeWidth="1.2" strokeLinecap="round" opacity="0.65">
        <line x1="28" y1="12" x2="42" y2="24" />
        <line x1="60" y1="12" x2="73" y2="23" />
        <line x1="92" y1="14" x2="106" y2="21" />
        <line x1="14" y1="32" x2="27" y2="42" />
        <line x1="18" y1="62" x2="30" y2="71" />
      </g>

      {/* Hanging miniature gold bauble on silk thread */}
      <line x1="92" y1="16" x2="92" y2="36" stroke="#fde68a" strokeWidth="1" opacity="0.8" />
      <rect x="89.5" y="34" width="5" height="3" rx="0.8" fill="#fbbf24" />
      <circle cx="92" cy="44" r="7.5" fill={`url(#baubleGold-${uid})`} stroke="#fef3c7" strokeWidth="0.6" />
      <circle cx="89.6" cy="41.4" r="2.1" fill="#ffffff" opacity="0.82" />

      {/* Hanging miniature ruby bauble on silk thread */}
      <line x1="56" y1="14" x2="56" y2="44" stroke="#fde68a" strokeWidth="1" opacity="0.8" />
      <rect x="53.5" y="42" width="5" height="3" rx="0.8" fill="#fbbf24" />
      <circle cx="56" cy="53" r="8.5" fill={`url(#baubleRuby-${uid})`} stroke="#fecdd3" strokeWidth="0.6" />
      <circle cx="53.3" cy="50" r="2.3" fill="#ffffff" opacity="0.82" />

      {/* Holly leaves + glossy crimson berry cluster at the corner knot */}
      <path
        d="M28,22 C16,24 9,32 7,44 C15,43 20,47 19,54 C28,50 35,43 37,32 Z"
        fill="#166534"
        stroke="#052e16"
        strokeWidth="0.9"
      />
      <path
        d="M32,19 C43,9 58,9 70,15 C64,21 65,27 70,31 C57,34 44,33 34,26 Z"
        fill="#15803d"
        stroke="#052e16"
        strokeWidth="0.9"
      />
      <circle cx="30" cy="23" r="5.2" fill="#dc2626" stroke="#7f1d1d" strokeWidth="0.7" />
      <circle cx="37.5" cy="27.5" r="4.6" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="0.7" />
      <circle cx="27.5" cy="30.5" r="4.4" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.7" />
      <circle cx="28.4" cy="21.3" r="1.4" fill="#fff1f2" />
      <circle cx="36.2" cy="26" r="1.2" fill="#fff1f2" />
      <circle cx="26.2" cy="29.2" r="1.2" fill="#fff1f2" />

      {/* Warm golden fairy-light orbs woven through the pine boughs */}
      <circle cx="116" cy="18" r="7" fill={`url(#fairyGlow-${uid})`} />
      <circle cx="116" cy="18" r="2.2" fill="#fffbeb" />
      <circle cx="74" cy="22" r="6.5" fill={`url(#fairyGlow-${uid})`} />
      <circle cx="74" cy="22" r="2" fill="#fffbeb" />
      <circle cx="23" cy="66" r="6.5" fill={`url(#fairyGlow-${uid})`} />
      <circle cx="23" cy="66" r="2" fill="#fffbeb" />
      <circle cx="18" cy="90" r="5.5" fill={`url(#fairyGlow-${uid})`} />
      <circle cx="18" cy="90" r="1.7" fill="#fffbeb" />
    </svg>
  );
};

/**
 * Twin glossy metallic 24K golden Christmas Jingle Bells tied with a royal crimson ribbon bow
 * and pine sprigs — crowning the 3D envelope's wax seal!
 */
export const TwinJingleBells: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 112 72"
      className={`pointer-events-none select-none ${className}`}
      style={{ filter: 'drop-shadow(0 4px 8px rgba(24, 4, 8, 0.55))' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bellGold-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="32%" stopColor="#fde047" />
          <stop offset="68%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id={`bowRed-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="50%" stopColor="#be123c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
      </defs>

      {/* Pine sprig fronds fanning behind the bells */}
      <g stroke="#15803d" strokeWidth="2.2" strokeLinecap="round">
        <line x1="56" y1="22" x2="14" y2="16" />
        <line x1="56" y1="22" x2="98" y2="16" />
        <line x1="56" y1="22" x2="22" y2="34" />
        <line x1="56" y1="22" x2="90" y2="34" />
      </g>
      <g stroke="#4ade80" strokeWidth="1.2" strokeLinecap="round" opacity="0.75">
        <line x1="42" y1="19" x2="26" y2="10" />
        <line x1="70" y1="19" x2="86" y2="10" />
        <line x1="34" y1="26" x2="18" y2="27" />
        <line x1="78" y1="26" x2="94" y2="27" />
      </g>

      {/* Left tilted golden Christmas bell */}
      <g transform="translate(36, 42) rotate(22)">
        <path
          d="M-12,-14 C-14,0 -18,9 -20,14 C-10,18 10,18 20,14 C18,9 14,0 12,-14 C8,-21 -8,-21 -12,-14 Z"
          fill={`url(#bellGold-${uid})`}
          stroke="#fef3c7"
          strokeWidth="0.9"
        />
        <ellipse cx="0" cy="14" rx="18" ry="4.2" fill="#92400e" opacity="0.68" />
        <circle cx="0" cy="16" r="4.5" fill="#fde047" stroke="#92400e" strokeWidth="0.8" />
        <path d="M-7,-9 C-8,0 -10,6 -12,10" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Right tilted golden Christmas bell */}
      <g transform="translate(76, 42) rotate(-22)">
        <path
          d="M-12,-14 C-14,0 -18,9 -20,14 C-10,18 10,18 20,14 C18,9 14,0 12,-14 C8,-21 -8,-21 -12,-14 Z"
          fill={`url(#bellGold-${uid})`}
          stroke="#fef3c7"
          strokeWidth="0.9"
        />
        <ellipse cx="0" cy="14" rx="18" ry="4.2" fill="#92400e" opacity="0.68" />
        <circle cx="0" cy="16" r="4.5" fill="#fde047" stroke="#92400e" strokeWidth="0.8" />
        <path d="M-7,-9 C-8,0 -10,6 -12,10" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Crimson velvet holiday bow tying the bells together */}
      <path
        d="M54,20 C42,6 26,8 28,20 C30,30 45,27 54,23 Z"
        fill={`url(#bowRed-${uid})`}
        stroke="#fecdd3"
        strokeOpacity="0.45"
        strokeWidth="0.8"
      />
      <path
        d="M58,20 C70,6 86,8 84,20 C82,30 67,27 58,23 Z"
        fill={`url(#bowRed-${uid})`}
        stroke="#fecdd3"
        strokeOpacity="0.45"
        strokeWidth="0.8"
      />
      <circle cx="56" cy="21" r="6.2" fill="#dc2626" stroke="#fde68a" strokeWidth="1.2" />
      <circle cx="54.2" cy="19.3" r="1.6" fill="#fecdd3" opacity="0.85" />
    </svg>
  );
};

/**
 * Crisp 6-point hexagonal crystal snowflake filigree for frosting both the 3D envelope and letter.
 */
export const SnowflakeFiligree: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    className={`pointer-events-none select-none ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {[0, 60, 120, 180, 240, 300].map((deg) => (
      <g key={deg} transform={`rotate(${deg} 32 32)`}>
        <line x1="32" y1="32" x2="32" y2="6" />
        <polyline points="26,15 32,20 38,15" />
        <polyline points="28,10 32,13 36,10" />
      </g>
    ))}
    <circle cx="32" cy="32" r="3.2" fill="currentColor" stroke="none" opacity="0.8" />
  </svg>
);

/**
 * Full-card Cosmic UET × Sinh Viên 5 Tốt starlight background SVG featuring:
 * - Elliptical glowing orbit tracks
 * - The iconic 5 colored shooting stars (Gold, Lavender, Mint, Cyan, Rose) from the 5SS poster
 * - Swirling painterly pastel-blue & violet cosmic nebula wisps in top-left & bottom-right
 * - Delicate twinkling 4-point stars & frosted winter snowflakes
 */
export const CosmicFiveStarOrbits: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      viewBox="0 0 560 720"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`nebulaTL-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.46" />
          <stop offset="48%" stopColor="#818cf8" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#312e81" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`nebulaBR-${uid}`} x1="100%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#a5b4fc" stopOpacity="0.42" />
          <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`tailGold-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`tailPurple-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d8b4fe" stopOpacity="0" />
          <stop offset="100%" stopColor="#e9d5ff" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`tailRose-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fda4af" stopOpacity="0" />
          <stop offset="100%" stopColor="#fecdd3" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`tailMint-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#86efac" stopOpacity="0" />
          <stop offset="100%" stopColor="#bbf7d0" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`tailCyan-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0" />
          <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Painterly cosmic nebula clouds sweeping top-left & bottom-right (inspired directly by 5ss-logo.jpg) */}
      <path
        d="M-20,-10 C40,-10 140,2 155,44 C168,78 96,92 64,128 C34,162 12,190 -20,210 Z"
        fill={`url(#nebulaTL-${uid})`}
      />
      <path
        d="M-10,36 C36,36 92,48 96,76 C100,104 42,118 14,158 L-10,168 Z"
        fill="#e0f2fe"
        opacity="0.12"
      />
      <path
        d="M580,730 C490,730 398,708 386,662 C376,626 446,608 486,568 C518,536 552,494 580,478 Z"
        fill={`url(#nebulaBR-${uid})`}
      />
      <path
        d="M570,694 C512,690 450,676 444,644 C438,616 496,598 534,552 L570,542 Z"
        fill="#fde68a"
        opacity="0.1"
      />

      {/* Luminous elliptical cosmic orbits framing the 5SS emblem above the letter body */}
      <ellipse
        cx="280"
        cy="176"
        rx="242"
        ry="114"
        fill="none"
        stroke="#bae6fd"
        strokeOpacity="0.24"
        strokeWidth="1.15"
      />
      <ellipse
        cx="280"
        cy="176"
        rx="212"
        ry="92"
        fill="none"
        stroke="#e9d5ff"
        strokeOpacity="0.16"
        strokeWidth="0.9"
        strokeDasharray="4 6"
      />

      {/* 5 Iconic Colorful Shooting Stars orbiting cleanly around "Sinh viên 5 Tốt" */}
      {/* 1. Gold Shooting Star (Top-Left) */}
      <path
        d="M158,76 Q104,90 66,126"
        fill="none"
        stroke={`url(#tailGold-${uid})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <polygon
        points="66,116 69,123 76,124 70.5,128.5 72,135.5 66,131.8 60,135.5 61.5,128.5 56,124 63,123"
        fill="#fde047"
      />

      {/* 2. Lavender-Purple Shooting Star (Top-Right) */}
      <path
        d="M404,78 Q458,94 494,128"
        fill="none"
        stroke={`url(#tailPurple-${uid})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <polygon
        points="494,118 497,125 504,126 498.5,130.5 500,137.5 494,133.8 488,137.5 489.5,130.5 484,126 491,125"
        fill="#d8b4fe"
      />

      {/* 3. Rose-Pink Shooting Star (Mid-Left) */}
      <path
        d="M42,174 Q48,208 72,236"
        fill="none"
        stroke={`url(#tailRose-${uid})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <polygon
        points="72,227 74.6,233 81,234 76,238 77.4,244 72,240.6 66.6,244 68,238 63,234 69.4,233"
        fill="#fda4af"
      />

      {/* 4. Emerald-Mint Shooting Star (Mid-Right) */}
      <path
        d="M518,176 Q510,210 488,236"
        fill="none"
        stroke={`url(#tailMint-${uid})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <polygon
        points="488,227 490.6,233 497,234 492,238 493.4,244 488,240.6 482.6,244 484,238 479,234 485.4,233"
        fill="#86efac"
      />

      {/* 5. Sky-Cyan Shooting Star (Lower-Left Header Arc — completely clear of body prose!) */}
      <path
        d="M96,262 Q126,274 162,280"
        fill="none"
        stroke={`url(#tailCyan-${uid})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <polygon
        points="164,271 166.8,277.4 173.5,278.2 168.4,282.6 169.8,289 164,285.5 158.2,289 159.6,282.6 154.5,278.2 161.2,277.4"
        fill="#7dd3fc"
      />

      {/* Crisp 4-point celestial diamond stars scattered through the night sky */}
      {[
        { x: 46, y: 78, s: 9, c: '#fef9c3', o: 0.9 },
        { x: 504, y: 84, s: 8, c: '#e0f2fe', o: 0.85 },
        { x: 34, y: 422, s: 7, c: '#fde68a', o: 0.72 },
        { x: 522, y: 410, s: 9, c: '#f3e8ff', o: 0.78 },
        { x: 500, y: 632, s: 12, c: '#fef08a', o: 0.9 },
        { x: 56, y: 620, s: 8, c: '#bae6fd', o: 0.72 },
      ].map((st, idx) => (
        <path
          key={idx}
          d={`M${st.x},${st.y - st.s} L${st.x + st.s * 0.24},${st.y - st.s * 0.24} L${st.x + st.s},${st.y} L${st.x + st.s * 0.24},${st.y + st.s * 0.24} L${st.x},${st.y + st.s} L${st.x - st.s * 0.24},${st.y + st.s * 0.24} L${st.x - st.s},${st.y} L${st.x - st.s * 0.24},${st.y - st.s * 0.24} Z`}
          fill={st.c}
          opacity={st.o}
        />
      ))}

      {/* Twinkling micro-starfield dust */}
      {[
        [118, 42, 1.5],
        [434, 46, 1.6],
        [28, 174, 1.4],
        [534, 186, 1.5],
        [24, 344, 1.6],
        [536, 336, 1.4],
        [42, 520, 1.6],
        [518, 528, 1.7],
        [134, 676, 1.4],
        [426, 684, 1.6],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#fffbeb" opacity="0.65" />
      ))}
    </svg>
  );
};
