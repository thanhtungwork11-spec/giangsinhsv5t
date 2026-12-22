import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { CLUB_COMMON_MESSAGE } from '../data/clubData';
import { soundEngine } from '../lib/soundEngine';
import {
  ChibiStarSantaMascot,
  CosmicFiveStarOrbits,
  PineGarlandCorner,
  SantaHatBadge,
  SnowflakeFiligree,
} from './ChristmasLetterDecor';

interface ClubWelcomeLetterProps {
  recipientName?: string;
  isFirstVisit: boolean;
  onEnterTree: () => void;
}

const FIVE_GOOD_PILLARS = [
  { label: 'Đạo đức', color: '#fde047' },
  { label: 'Học tập', color: '#7dd3fc' },
  { label: 'Thể lực', color: '#86efac' },
  { label: 'Tình nguyện', color: '#fda4af' },
  { label: 'Hội nhập', color: '#d8b4fe' },
] as const;

/**
 * Collector's Edition Cosmic UET × CLB Sinh Viên 5 Tốt × Christmas Letter.
 * Harmonizes the official cosmic starlight identity of CLB Sinh viên 5 Tốt VNU-UET
 * (midnight cobalt-violet nebula, 5 colorful orbiting shooting stars, luminous "Sinh viên 5 Tốt"
 * typography & blushing golden chibi star mascot wearing a Santa hat, official UET & 5SS crests)
 * with lush Christmas pine garlands, hanging baubles, fairy lights & candy-cane holiday trim.
 */
export const ClubWelcomeLetter: React.FC<ClubWelcomeLetterProps> = ({
  recipientName,
  isFirstVisit,
  onEnterTree,
}) => {
  const [isClosing, setIsClosing] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  // Subtle physical spring tilt & starlight sheen on desktop pointers
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let spotX = 50;
    let spotY = 18;
    let curSpotX = 50;
    let curSpotY = 18;
    let rafId: number | null = null;

    const tick = () => {
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;
      curSpotX += (spotX - curSpotX) * 0.12;
      curSpotY += (spotY - curSpotY) * 0.12;

      if (cardRef.current && !isClosing) {
        cardRef.current.style.transform = `perspective(1300px) rotateX(${curX.toFixed(
          2
        )}deg) rotateY(${curY.toFixed(2)}deg)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(460px circle at ${curSpotX.toFixed(
          1
        )}% ${curSpotY.toFixed(1)}%, rgba(224, 242, 254, 0.16), rgba(253, 224, 138, 0) 62%)`;
      }

      if (
        Math.abs(targetX - curX) > 0.01 ||
        Math.abs(targetY - curY) > 0.01 ||
        Math.abs(spotX - curSpotX) > 0.1
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startTick = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };

    const el = cardRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      targetY = (nx - 0.5) * 4.0;
      targetX = (0.5 - ny) * 3.2;
      spotX = nx * 100;
      spotY = ny * 100;
      startTick();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      spotX = 50;
      spotY = 18;
      startTick();
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isClosing]);

  const handleTriggerClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    if (isFirstVisit) {
      void soundEngine.startHolidayMusic();
    }
    onEnterTree();
  };

  const cleanName = recipientName?.trim();
  const salutation = cleanName
    ? `Thân gửi ${cleanName} & đại gia đình 5SS,`
    : 'Thân gửi các ngôi sao đại gia đình 5SS,';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(4, 10, 28, 0.36) 0%, rgba(2, 5, 16, 0.78) 100%)',
        backdropFilter: 'blur(3px)',
        WebkitBackdropFilter: 'blur(3px)',
        paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
        paddingTop: 'max(12px, env(safe-area-inset-top))',
        opacity: isClosing ? 0 : 1,
        transition: 'opacity 460ms var(--ease-drawer) 120ms',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleTriggerClose();
      }}
    >
      <article
        ref={cardRef}
        className="relative w-full max-w-[556px] rounded-[22px] sm:rounded-[28px] uet-5ss-xmas-letter overflow-hidden animate-club-letter-in max-h-[89dvh] sm:max-h-[93vh] flex flex-col"
        style={{
          transform: isClosing ? 'translateX(44px) scale(0.95) rotate(1.2deg)' : undefined,
          filter: isClosing ? 'blur(7px)' : undefined,
          opacity: isClosing ? 0 : undefined,
          transition: isClosing
            ? 'transform 460ms var(--ease-drawer) 100ms, opacity 400ms var(--ease-drawer) 120ms, filter 400ms var(--ease-drawer) 100ms'
            : undefined,
        }}
      >
        {/* Cosmic 5SS Orbits, 5 Colorful Shooting Stars & Painterly Nebulae Backdrop */}
        <CosmicFiveStarOrbits className="absolute inset-0 w-full h-full opacity-95" />

        {/* Subtle frosted winter snowflake accents in lower corners */}
        <SnowflakeFiligree className="absolute bottom-6 left-4 w-14 h-14 text-sky-100/15" />
        <SnowflakeFiligree className="absolute bottom-14 right-5 w-11 h-11 text-amber-100/18" />

        {/* Interactive cosmic starlight sheen */}
        <div
          ref={sheenRef}
          className="pointer-events-none absolute inset-0 z-10 rounded-[28px]"
          aria-hidden="true"
        />

        {/* Top Festive Christmas Airmail Trim */}
        <div className="h-[6px] w-full xmas-airmail-stripe shrink-0 relative z-20" aria-hidden="true" />

        {/* Double Starlight-Gold Inner Stationery Frame */}
        <div
          className="pointer-events-none absolute inset-2.5 sm:inset-3 top-[16px] bottom-[16px] rounded-[16px] sm:rounded-[20px] border border-amber-200/30 z-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-[15px] sm:inset-[18px] top-[21px] bottom-[21px] rounded-[12px] sm:rounded-[16px] border border-sky-200/15 z-10"
          aria-hidden="true"
        />

        {/* Symmetrical Lush Christmas Pine Garlands + Hanging Gold/Ruby Mini Baubles + Fairy Lights */}
        <PineGarlandCorner className="absolute top-[6px] left-0 w-[108px] h-[82px] sm:w-[146px] sm:h-[110px] z-20 drop-shadow-[0_4px_10px_rgba(2,6,23,0.65)]" />
        <PineGarlandCorner
          flip
          className="absolute top-[6px] right-0 w-[108px] h-[82px] sm:w-[146px] sm:h-[110px] z-20 drop-shadow-[0_4px_10px_rgba(2,6,23,0.65)]"
        />

        {/* Clean Close Button perched crisply above the top-right corner */}
        <button
          type="button"
          onClick={handleTriggerClose}
          aria-label="Đóng lá thư chúc mừng"
          className="tactile-press absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-[#061233]/92 hover:bg-[#0d245c] border border-amber-200/70 text-amber-50 flex items-center justify-center cursor-pointer shadow-[0_4px_16px_rgba(2,6,23,0.75)] ring-2 ring-[#061233]/75"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scrollable Inner Letter Content */}
        <div className="relative z-20 px-4 pt-5 pb-5 sm:px-8 sm:pt-6 sm:pb-7 overflow-y-auto cosmic-scroll">
          {/* OFFICIAL CO-BRANDED UET × 5SS CREST BAR */}
          <div className="flex flex-col items-center text-center animate-stagger-1">
            <div className="inline-flex items-center gap-2.5 sm:gap-3 px-3.5 py-1.5 rounded-full bg-[#061233]/70 border border-sky-200/25 shadow-[0_6px_22px_rgba(2,6,23,0.5)]">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white p-[2px] shadow-[0_0_16px_rgba(56,189,248,0.45)] ring-1 ring-amber-300/80">
                <img
                  src="/images/uet-logo.png"
                  alt="Logo Trường Đại học Công nghệ - ĐHQGHN (UET)"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full p-[1.5px] bg-gradient-to-br from-amber-200 via-amber-400 to-sky-400 shadow-[0_0_16px_rgba(253,224,71,0.38)]">
                <img
                  src="/images/5ss-logo.jpg"
                  alt="Logo CLB Sinh viên 5 Tốt UET"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
            </div>

            {/* Spaced Cosmic Overline matching the official 5SS Poster */}
            <div className="mt-2.5 text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.34em] text-sky-100/90 drop-shadow-[0_0_10px_rgba(125,211,252,0.55)]">
              CÂU LẠC BỘ
            </div>

            {/* HERO SIGNATURE TYPOGRAPHY: "Sinh viên" + breathing gap + Chibi Santa Star resting right on "T" in "5 Tốt"! */}
            <h1 className="mt-0.5 flex flex-col items-center leading-none">
              <span className="display-editorial italic font-semibold text-[27px] sm:text-[34px] cosmic-5ss-title tracking-normal">
                Sinh viên
              </span>
              <span className="relative inline-flex items-baseline gap-2 sm:gap-2.5 mt-6 sm:mt-8">
                <span className="display-editorial italic font-bold text-[48px] sm:text-[62px] cosmic-5ss-title leading-[0.86]">
                  5
                </span>
                <span className="relative inline-block">
                  {/* Adorable 5SS Golden Chibi Star wearing a Santa Hat resting its tiny paws right on top of "T"! */}
                  <ChibiStarSantaMascot className="absolute -top-[33px] sm:-top-[40px] left-[1px] sm:left-[3px] w-[48px] h-[38px] sm:w-[58px] sm:h-[46px] z-20" />
                  <span className="display-editorial italic font-bold text-[48px] sm:text-[62px] cosmic-5ss-title leading-[0.86]">
                    Tốt
                  </span>
                </span>
              </span>
            </h1>

            {/* Glowing Holiday × UET Subtitle Pill */}
            <div className="mt-2.5 inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-amber-300/12 border border-amber-200/35 text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.26em] text-amber-100">
              <span>Giáng Sinh 2026</span>
              <span className="text-amber-300/80">•</span>
              <span className="text-sky-200">VNU – UET</span>
            </div>
          </div>

          {/* HIGH-CONTRAST FROSTED STARLIGHT LETTER BODY */}
          <div className="mt-3.5 sm:mt-4 rounded-[18px] bg-[#060f2b]/84 backdrop-blur-[6px] border border-sky-200/22 px-4 py-3.5 sm:px-6 sm:py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_28px_rgba(2,6,23,0.52)] animate-stagger-2">
            <p className="display-editorial italic text-[18px] sm:text-[22px] font-semibold champagne-foil-text mb-1.5 sm:mb-2">
              {salutation}
            </p>

            <div className="cosmic-ruled-lines space-y-1.5 sm:space-y-2">
              <p className="text-[13.5px] sm:text-[14.5px] text-[#fffdf8]/95 leading-[27px] sm:leading-[30px]">
                {CLUB_COMMON_MESSAGE}
              </p>
              <p className="text-[13px] sm:text-[14px] text-sky-100/90 leading-[27px] sm:leading-[30px] italic">
                Chúc bạn một mùa Noel ấm áp rực rỡ ánh sao, kỳ thi cuối kỳ thật trọn vẹn điểm cao
                và đừng quên treo một quả châu điều ước lên Cây thông 5SS UET đêm nay nhé!
              </p>
            </div>

            {/* 5 Glowing Shooting-Star Pillars of Sinh Viên 5 Tốt */}
            <div className="mt-3.5 pt-2.5 border-t border-sky-200/15 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              {FIVE_GOOD_PILLARS.map((pillar) => (
                <span
                  key={pillar.label}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/15 text-[10px] sm:text-[10.5px] font-medium text-sky-50/95"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: pillar.color,
                      boxShadow: `0 0 8px ${pillar.color}`,
                    }}
                  />
                  {pillar.label}
                </span>
              ))}
            </div>
          </div>

          {/* CO-BRANDED UET × 5SS SIGNATURE FOOTER */}
          <div className="mt-4 mb-5 sm:mt-5 sm:mb-6 flex items-end justify-between gap-2.5 sm:gap-4 px-0.5 animate-stagger-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-white p-[2px] shadow-[0_6px_16px_rgba(2,6,23,0.45)] ring-1 ring-amber-300/75">
                <img
                  src="/images/uet-logo.png"
                  alt="UET"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="text-[9.5px] sm:text-[10.5px] leading-snug text-sky-100/85 uppercase tracking-[0.12em] font-semibold min-w-0">
                <span className="block truncate">Xuân Thủy • Hòa Lạc</span>
                <span className="block text-amber-200/90 mt-0.5 normal-case tracking-normal italic font-medium text-[10.5px] sm:text-[11.5px] truncate">
                  Find your light, become the star
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="display-editorial italic text-[12.5px] sm:text-[13.5px] text-sky-200/75">
                Thương mến,
              </div>
              <div className="display-editorial italic text-[17px] sm:text-[21px] font-bold champagne-foil-text leading-tight">
                Đại gia đình 5SS UET
              </div>
            </div>
          </div>

          {/* Festive Crimson-Gold CTA Button with Plush Santa Hat */}
          <div className="pt-0.5 flex justify-center animate-stagger-4">
            <button
              type="button"
              onClick={handleTriggerClose}
              className="santa-hat-trigger btn-xmas-crimson relative w-full sm:w-auto sm:min-w-[300px] min-h-[48px] px-5 sm:px-7 rounded-full font-semibold text-[13px] sm:text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer overflow-visible whitespace-nowrap group"
            >
              <SantaHatBadge className="absolute -top-[18px] -left-[10px] w-[42px] h-[34px] z-20" />
              <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
              <span>
                {isFirstVisit
                  ? 'Mở Quà & Ngắm Cây Thông 3D'
                  : 'Quay Lại Cây Thông Điều Ước'}
              </span>
              <ArrowRight className="w-4 h-4 text-amber-200 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Bottom Festive Christmas Airmail Trim */}
        <div className="h-[6px] w-full xmas-airmail-stripe shrink-0 relative z-20" aria-hidden="true" />
      </article>
    </div>
  );
};
