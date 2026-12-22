import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';
import {
  ChristmasPostageStamp,
  HollyCornerSprig,
  WaxSeal5SS,
} from './ChristmasLetterDecor';

interface SealedEnvelope3DProps {
  onOpened: () => void;
}

type EnvelopePhase = 'sealed' | 'unsealing' | 'rising';

/**
 * Interactive 3D Sealed Vintage Christmas Envelope floating over the 3D snowy winter world.
 * Features real CSS preserve-3d perspective, spring-damped pointer tilt + foil light sheen,
 * an embossed crimson-gold 5SS wax seal, hinged 3D crimson-lined top flap, and a choreographed
 * letter-rise handoff directly into ClubWelcomeLetter!
 */
export const SealedEnvelope3D: React.FC<SealedEnvelope3DProps> = ({ onOpened }) => {
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(false);

  // Subtle physical spring 3D pointer tilt & warm specular sheen on desktop fine pointers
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
    let spotY = 30;
    let curSpotX = 50;
    let curSpotY = 30;
    let rafId: number | null = null;

    const tick = () => {
      curX += (targetX - curX) * 0.11;
      curY += (targetY - curY) * 0.11;
      curSpotX += (spotX - curSpotX) * 0.13;
      curSpotY += (spotY - curSpotY) * 0.13;

      if (tiltRef.current && phase === 'sealed') {
        tiltRef.current.style.transform = `rotateX(${curX.toFixed(2)}deg) rotateY(${curY.toFixed(2)}deg)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(380px circle at ${curSpotX.toFixed(
          1
        )}% ${curSpotY.toFixed(1)}%, rgba(255, 255, 255, 0.45), rgba(255, 248, 225, 0) 64%)`;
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

    const onMove = (e: PointerEvent) => {
      if (phase !== 'sealed') return;
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = e.clientY / Math.max(1, window.innerHeight);
      targetY = (nx - 0.5) * 14;
      targetX = (0.5 - ny) * 10;
      spotX = nx * 100;
      spotY = ny * 100;
      startTick();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      spotX = 50;
      spotY = 30;
      startTick();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [phase]);

  const handleOpenEnvelope = () => {
    if (openedRef.current) return;
    openedRef.current = true;

    // Start music & festive wax-unseal chime synchronously inside user tap gesture!
    soundEngine.playGiftUnwrapSfx();
    void soundEngine.startHolidayMusic();

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      onOpened();
      return;
    }

    // Straighten envelope cleanly before swinging open the 3D top flap
    if (tiltRef.current) {
      tiltRef.current.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
      tiltRef.current.style.transform = 'rotateX(6deg) rotateY(0deg)';
    }

    setPhase('unsealing');

    // Slide the real Christmas letter UP out of the open envelope pocket
    window.setTimeout(() => {
      setPhase('rising');
    }, 340);

    // Seamless handoff to the full Collector's Edition ClubWelcomeLetter!
    window.setTimeout(() => {
      onOpened();
    }, 820);
  };

  const isFlapOpen = phase === 'unsealing' || phase === 'rising';
  const isRising = phase === 'rising';

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col items-center justify-center p-4 sm:p-6 select-none overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(4, 8, 22, 0.24) 0%, rgba(2, 5, 16, 0.72) 100%)',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
        paddingBottom: 'max(20px, env(safe-area-inset-bottom))',
        paddingTop: 'max(20px, env(safe-area-inset-top))',
      }}
    >
      {/* Subtle top greeting whisper */}
      <div
        className="mb-7 sm:mb-9 text-center transition-all duration-300"
        style={{
          opacity: phase === 'sealed' ? 1 : 0,
          transform: phase === 'sealed' ? 'translateY(0)' : 'translateY(-10px)',
        }}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full iphone-xmas-glass-dock text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-100/95">
          <Sparkles className="w-3 h-3 text-amber-300" />
          <span>CLB Sinh Viên 5 Tốt UET • Noel 2026</span>
        </div>
        <h1 className="display-editorial mt-2.5 text-[28px] sm:text-[36px] text-white drop-shadow-[0_4px_20px_rgba(2,6,23,0.85)]">
          <span className="italic font-normal text-amber-50/95">Bạn có một </span>
          <span className="font-bold champagne-foil-text">Thư Giáng Sinh</span>
        </h1>
      </div>

      {/* 3D PERSPECTIVE ENVELOPE STAGE */}
      <div
        className={`envelope-3d-scene relative w-[min(90vw,440px)] aspect-[1.48/1] ${
          phase === 'sealed' ? 'animate-envelope-float' : ''
        }`}
      >
        {/* Warm golden aura glowing softly behind the floating envelope */}
        <div
          className="pointer-events-none absolute -inset-6 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(245, 208, 138, 0.28) 0%, rgba(185, 28, 28, 0.14) 48%, rgba(0,0,0,0) 74%)',
            opacity: isRising ? 0.12 : 0.9,
          }}
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={handleOpenEnvelope}
          aria-label="Mở phong bì thư chúc mừng Giáng sinh CLB 5SS UET"
          className="relative w-full h-full block text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-[20px]"
          style={{
            transform: isRising ? 'translateY(34px) scale(0.95)' : 'translateY(0) scale(1)',
            opacity: isRising ? 0 : 1,
            transition:
              'transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div ref={tiltRef} className="envelope-3d-body w-full h-full rounded-[18px] sm:rounded-[22px]">
            {/* 1. ENVELOPE INTERIOR BACK LINING (Deep Festive Crimson-Gold Starlight Lining!) */}
            <div
              className="absolute inset-[5px] rounded-[14px] sm:rounded-[17px] overflow-hidden"
              style={{
                background:
                  'radial-gradient(100% 90% at 50% 20%, #991b1b 0%, #5c1010 72%, #3b0808 100%)',
              }}
              aria-hidden="true"
            >
              {/* Subtle golden star filigree dots inside the lining */}
              <div
                className="w-full h-full opacity-25"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, #fde68a 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              />
            </div>

            {/* 2. INNER CHRISTMAS LETTER CARD TUCKED INSIDE & SLIDING UP OUT OF THE ENVELOPE! */}
            <div
              className="left-[5.5%] right-[5.5%] top-[10%] bottom-[8%] rounded-[14px] xmas-club-letter-paper overflow-hidden pointer-events-none"
              style={{
                position: 'absolute',
                zIndex: isFlapOpen ? 18 : 6,
                opacity: isFlapOpen ? 1 : 0,
                transform: isRising
                  ? 'translateY(-64%) scale(1.06)'
                  : isFlapOpen
                  ? 'translateY(-14%) scale(1.01)'
                  : 'translateY(4%) scale(0.98)',
                transition:
                  'transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out',
                boxShadow: '0 -6px 24px rgba(15, 6, 6, 0.25)',
              }}
              aria-hidden="true"
            >
              <div className="h-[4px] w-full xmas-airmail-stripe" />
              <div className="px-4 py-3 sm:px-5 sm:py-4 flex items-start justify-between gap-2">
                <div>
                  <div className="text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.22em] text-red-800/80">
                    CLB Sinh Viên 5 Tốt UET • 5SS
                  </div>
                  <div className="display-editorial text-[20px] sm:text-[24px] font-bold text-[#3b1c12] leading-tight mt-0.5">
                    Thư Chúc Mừng{' '}
                    <span className="italic font-semibold text-red-800">Giáng Sinh 2026</span>
                  </div>
                  <div className="mt-2 space-y-2 opacity-45">
                    <div className="h-[1.5px] w-44 bg-amber-900/35 rounded-full" />
                    <div className="h-[1.5px] w-36 bg-amber-900/35 rounded-full" />
                  </div>
                </div>
                <div className="scale-75 origin-top-right">
                  <ChristmasPostageStamp type="star" hex="#F59E0B" label="5SS • 2026" />
                </div>
              </div>
            </div>

            {/* 3. FRONT ENVELOPE POCKET (Left, Right & Bottom Folded Cotton Stationery Flaps!) */}
            <div
              className="absolute inset-0 rounded-[18px] sm:rounded-[22px] overflow-hidden pointer-events-none"
              style={{ zIndex: 20 }}
              aria-hidden="true"
            >
              {/* Festive Airmail Ribbon Frame along all 4 outer edges */}
              <div className="absolute inset-0 p-[5px] xmas-airmail-stripe opacity-95">
                <div className="w-full h-full rounded-[14px] sm:rounded-[17px] bg-transparent" />
              </div>

              {/* Sculpted SVG Envelope Pocket Folds (left, right, bottom overlapping triangle with real paper crease shadows!) */}
              <svg
                viewBox="0 0 440 296"
                preserveAspectRatio="none"
                className="absolute inset-[5px] w-[calc(100%-10px)] h-[calc(100%-10px)] rounded-[13px] sm:rounded-[16px]"
              >
                <defs>
                  <linearGradient id="envLeft" x1="0%" y1="0%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#fdf6e7" />
                    <stop offset="100%" stopColor="#efe0c2" />
                  </linearGradient>
                  <linearGradient id="envRight" x1="100%" y1="0%" x2="0%" y2="50%">
                    <stop offset="0%" stopColor="#fdf6e7" />
                    <stop offset="100%" stopColor="#ebd8b6" />
                  </linearGradient>
                  <linearGradient id="envBottom" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#fffcf4" />
                    <stop offset="55%" stopColor="#f8ebd2" />
                    <stop offset="100%" stopColor="#ead5af" />
                  </linearGradient>
                </defs>

                {/* Left side fold */}
                <polygon points="0,0 218,150 0,296" fill="url(#envLeft)" />
                {/* Right side fold */}
                <polygon points="440,0 222,150 440,296" fill="url(#envRight)" />

                {/* Subtle crease shadow under bottom overlapping flap */}
                <polygon
                  points="0,296 220,126 440,296"
                  fill="rgba(92, 52, 20, 0.14)"
                  transform="translate(0, -3)"
                />
                {/* Bottom overlapping triangular pocket flap */}
                <polygon
                  points="0,296 220,132 440,296"
                  fill="url(#envBottom)"
                  stroke="rgba(180, 128, 60, 0.35)"
                  strokeWidth="1.2"
                />

                {/* Inner antique-gold foil framing hairline along bottom envelope pocket */}
                <path
                  d="M16,282 L220,148 L424,282"
                  fill="none"
                  stroke="rgba(180, 128, 60, 0.22)"
                  strokeWidth="1"
                />
              </svg>

              {/* Botanical Holly Sprig tucked gracefully at Bottom-Left Corner */}
              <HollyCornerSprig className="absolute bottom-2.5 left-3 w-20 h-14 sm:w-24 sm:h-16 opacity-95 -rotate-6" />

              {/* Subtle Golden-Brown Calligraphy Address on Lower Flap */}
              <div className="absolute bottom-3.5 sm:bottom-4 inset-x-0 text-center px-6">
                <div className="display-editorial italic text-[14px] sm:text-[16px] font-semibold text-red-900/85">
                  Gửi các ngôi sao Đại gia đình 5SS
                </div>
                <div className="text-[9px] sm:text-[9.5px] font-bold uppercase tracking-[0.22em] text-amber-900/55 mt-0.5">
                  Xuân Thủy • Hòa Lạc • 25.12.2026
                </div>
              </div>

              {/* Dynamic foil specular sheen sweeping smoothly on pointer tilt */}
              <div ref={sheenRef} className="absolute inset-0 rounded-[18px] sm:rounded-[22px]" />
            </div>

            {/* 4. HINGED 3D TOP TRIANGULAR FLAP + EMBOSSED CRIMSON-GOLD 5SS WAX SEAL */}
            <div
              className={`envelope-flap-pivot absolute left-[5px] right-[5px] top-[5px] h-[59%] pointer-events-none ${
                isFlapOpen ? 'envelope-flap-open' : ''
              }`}
              style={{
                zIndex: isFlapOpen ? 12 : 30,
              }}
              aria-hidden="true"
            >
              {/* Front exterior ivory face of top flap */}
              <div className="envelope-flap-face absolute inset-0">
                <svg
                  viewBox="0 0 430 175"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_8px_14px_rgba(72,34,14,0.22)]"
                >
                  <defs>
                    <linearGradient id="topFlapFront" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#fffef9" />
                      <stop offset="68%" stopColor="#f9edd5" />
                      <stop offset="100%" stopColor="#ecd8b5" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,12 Q0,0 12,0 L418,0 Q430,0 430,12 L231,164 Q215,175 199,164 Z"
                    fill="url(#topFlapFront)"
                    stroke="rgba(180, 128, 60, 0.42)"
                    strokeWidth="1.2"
                  />
                  {/* Antique-gold decorative V-stitch border along flap edges */}
                  <path
                    d="M16,10 L215,156 L414,10"
                    fill="none"
                    stroke="rgba(180, 128, 60, 0.34)"
                    strokeWidth="1.1"
                    strokeDasharray="3.5 3"
                  />
                </svg>

                {/* EMBOSSED 3D CRIMSON-GOLD 5SS WAX SEAL AT THE V-TIP CENTER! */}
                <div
                  className="absolute left-1/2 -bottom-[24px] sm:-bottom-[28px] -translate-x-1/2 flex items-center justify-center"
                  style={{
                    transform: isFlapOpen
                      ? 'translateX(-50%) scale(0.75) translateY(-10px)'
                      : 'translateX(-50%) scale(1)',
                    opacity: isFlapOpen ? 0 : 1,
                    transition: 'transform 220ms var(--ease-out), opacity 180ms var(--ease-out)',
                  }}
                >
                  {/* Warm inviting candlelight halo behind wax seal */}
                  <div
                    className="absolute w-[84px] h-[84px] sm:w-[96px] sm:h-[96px] rounded-full blur-md animate-wax-halo"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(251, 191, 36, 0.65) 0%, rgba(220, 38, 38, 0.35) 55%, rgba(0,0,0,0) 75%)',
                    }}
                  />
                  <WaxSeal5SS className="relative w-[74px] h-[74px] sm:w-[86px] sm:h-[86px]" />
                </div>
              </div>

              {/* Back interior festive crimson-gold lining (visible as the 3D flap swings upward!) */}
              <div className="envelope-flap-lining absolute inset-0">
                <svg viewBox="0 0 430 175" preserveAspectRatio="none" className="w-full h-full">
                  <defs>
                    <linearGradient id="topFlapBack" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#7f1d1d" />
                      <stop offset="100%" stopColor="#b91c1c" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,12 Q0,0 12,0 L418,0 Q430,0 430,12 L231,164 Q215,175 199,164 Z"
                    fill="url(#topFlapBack)"
                    stroke="rgba(253, 224, 71, 0.55)"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M18,12 L215,152 L412,12"
                    fill="none"
                    stroke="rgba(254, 240, 138, 0.4)"
                    strokeWidth="1"
                  />
                </svg>
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Tactile iPhone Liquid Glass Open Prompt Pill Below Envelope */}
      <div
        className="mt-9 sm:mt-11 transition-all duration-300"
        style={{
          opacity: phase === 'sealed' ? 1 : 0,
          transform: phase === 'sealed' ? 'translateY(0)' : 'translateY(10px)',
        }}
      >
        <button
          type="button"
          onClick={handleOpenEnvelope}
          className="iphone-xmas-glass-dock tactile-press min-h-[44px] px-5 py-2.5 rounded-full inline-flex items-center gap-2 text-[13px] sm:text-[13.5px] font-medium text-amber-50 cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
          <span>Chạm vào dấu sáp 5SS để mở thư</span>
        </button>
      </div>
    </div>
  );
};
