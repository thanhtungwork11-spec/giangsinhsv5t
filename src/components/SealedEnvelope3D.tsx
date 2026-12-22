import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';
import {
  ChibiStarSantaMascot,
  ChristmasPostageStamp,
  HollyCornerSprig,
  PineGarlandCorner,
  SnowflakeFiligree,
  TwinJingleBells,
  WaxSeal5SS,
} from './ChristmasLetterDecor';

interface SealedEnvelope3DProps {
  onOpened: () => void;
}

type EnvelopePhase = 'sealed' | 'aligning' | 'opening' | 'emerging';

/**
 * Interactive 360-degree 3D Ultra-Festive Christmas Sealed Envelope for CLB Sinh Viên 5 Tốt UET.
 * - Starts naturally tilted in 3D (rotateX 11deg, rotateY -19deg, rotateZ -3.2deg)
 * - Full 360° pointer drag rotation with silky Apple-style inertia to inspect both front & back
 * - Adorned with candy-cane festive airmail trim, snow-frosted velvet, emerald-gold gift cross-ribbons,
 *   lush pine garlands with miniature baubles & fairy lights, twin golden jingle bells, and 5SS wax seal
 * - Tapping breaks the wax seal, opens the gold-lined 3D flap, and physically slides the Cosmic UET × 5SS
 *   Christmas Letter UP out of the envelope pocket!
 */
export const SealedEnvelope3D: React.FC<SealedEnvelope3DProps> = ({ onOpened }) => {
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');
  const [isDragging, setIsDragging] = useState(false);

  const rigRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(false);

  // Physics rotation state (degrees) — starts naturally angled in 3D!
  const rotState = useRef({
    rx: 11,
    ry: -19,
    rz: -3.2,
    targetRx: 11,
    targetRy: -19,
    targetRz: -3.2,
    velX: 0,
    velY: 0,
    dragging: false,
    hasUserDragged: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    totalMove: 0,
    lockedForOpen: false,
  });

  // Continuous 60fps spring & inertia animation loop for silky 3D rotation
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const st = rotState.current;
      const elapsed = (now - startTime) * 0.001;

      if (!st.lockedForOpen && !st.dragging) {
        if (Math.abs(st.velY) > 0.02 || Math.abs(st.velX) > 0.02) {
          st.targetRy += st.velY;
          st.targetRx = Math.max(-55, Math.min(55, st.targetRx + st.velX));
          st.velY *= 0.92;
          st.velX *= 0.92;
        } else if (!st.hasUserDragged && !reducedMotion) {
          st.targetRx = 11 + Math.sin(elapsed * 0.85) * 3.0;
          st.targetRy = -19 + Math.sin(elapsed * 0.58) * 6.5;
          st.targetRz = -3.2 + Math.cos(elapsed * 0.72) * 1.1;
        }
      }

      const lerpFactor = st.lockedForOpen ? 0.16 : st.dragging ? 0.34 : 0.12;
      st.rx += (st.targetRx - st.rx) * lerpFactor;
      st.ry += (st.targetRy - st.ry) * lerpFactor;
      st.rz += (st.targetRz - st.rz) * lerpFactor;

      if (rigRef.current) {
        rigRef.current.style.transform = `rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(
          2
        )}deg) rotateZ(${st.rz.toFixed(2)}deg)`;
      }

      if (sheenRef.current) {
        const spotX = 50 + Math.sin((st.ry * Math.PI) / 180) * 48;
        const spotY = 38 - Math.sin((st.rx * Math.PI) / 180) * 42;
        sheenRef.current.style.background = `radial-gradient(360px circle at ${spotX.toFixed(
          1
        )}% ${spotY.toFixed(1)}%, rgba(255, 244, 212, 0.3), rgba(255, 240, 198, 0) 64%)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const triggerOpenSequence = () => {
    if (openedRef.current) return;
    openedRef.current = true;

    // Start uploaded MP3 & festive chime immediately inside user gesture!
    soundEngine.playGiftUnwrapSfx();
    void soundEngine.startHolidayMusic();

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      onOpened();
      return;
    }

    const st = rotState.current;
    st.lockedForOpen = true;
    st.velX = 0;
    st.velY = 0;
    const nearestFrontY = Math.round(st.ry / 360) * 360;
    st.targetRx = 7;
    st.targetRy = nearestFrontY;
    st.targetRz = 0;

    setPhase('aligning');

    window.setTimeout(() => {
      setPhase('opening');
    }, 210);

    window.setTimeout(() => {
      setPhase('emerging');
    }, 560);

    window.setTimeout(() => {
      onOpened();
    }, 1180);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (openedRef.current) return;
    const st = rotState.current;
    st.dragging = true;
    st.pointerId = e.pointerId;
    st.startX = e.clientX;
    st.startY = e.clientY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.totalMove = 0;
    st.velX = 0;
    st.velY = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = rotState.current;
    if (!st.dragging || e.pointerId !== st.pointerId || st.lockedForOpen) return;

    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.totalMove += Math.hypot(dx, dy);

    if (st.totalMove > 6) {
      st.hasUserDragged = true;
      st.targetRz = 0;
    }

    const rotDeltaY = dx * 0.55;
    const rotDeltaX = -dy * 0.45;
    st.targetRy += rotDeltaY;
    st.targetRx = Math.max(-55, Math.min(55, st.targetRx + rotDeltaX));
    st.velY = rotDeltaY * 0.72;
    st.velX = rotDeltaX * 0.72;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = rotState.current;
    if (!st.dragging || e.pointerId !== st.pointerId) return;
    st.dragging = false;
    setIsDragging(false);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (st.totalMove <= 9) {
      triggerOpenSequence();
    }
  };

  const isSealBroken = phase !== 'sealed';
  const isFlapOpen = phase === 'opening' || phase === 'emerging';
  const isEmerging = phase === 'emerging';

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col items-center justify-center p-4 sm:p-6 select-none overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(4, 10, 26, 0.22) 0%, rgba(2, 5, 16, 0.72) 100%)',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
        paddingBottom: 'max(20px, env(safe-area-inset-bottom))',
        paddingTop: 'max(20px, env(safe-area-inset-top))',
      }}
    >
      {/* Subtle festive ceremonial title above the floating 3D Christmas envelope */}
      <div
        className="mb-8 sm:mb-10 text-center transition-all duration-300 pointer-events-none"
        style={{
          opacity: phase === 'sealed' ? 1 : 0,
          transform: phase === 'sealed' ? 'translateY(0)' : 'translateY(-12px)',
        }}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full iphone-xmas-glass-dock text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-100/95">
          <Sparkles className="w-3 h-3 text-amber-300" />
          <span>VNU – UET • CLB Sinh Viên 5 Tốt</span>
        </div>
        <h1 className="display-editorial mt-2.5 text-[28px] sm:text-[38px] text-white drop-shadow-[0_4px_22px_rgba(2,6,23,0.9)]">
          <span className="italic font-normal text-amber-50/95">Thiệp Giáng Sinh </span>
          <span className="font-bold champagne-foil-text">Niêm Phong</span>
        </h1>
      </div>

      {/* 360° INTERACTIVE 3D CHRISTMAS ENVELOPE STAGE */}
      <div
        className={`envelope-3d-scene relative w-[min(88vw,456px)] aspect-[1.48/1] ${
          phase === 'sealed' && !isDragging ? 'animate-envelope-float' : ''
        }`}
      >
        {/* Warm festive crimson, evergreen & candlelight halo behind the 3D envelope */}
        <div
          className="pointer-events-none absolute -inset-10 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(251, 200, 110, 0.36) 0%, rgba(200, 32, 48, 0.25) 45%, rgba(22, 101, 52, 0.16) 68%, rgba(0,0,0,0) 80%)',
            opacity: isEmerging ? 0.1 : 0.94,
          }}
          aria-hidden="true"
        />

        {/* Interactive Drag & Tap 3D Container */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Phong bì thư Giáng sinh 3D CLB 5SS UET — Kéo để xoay 3D hoặc chạm để mở thư"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerOpenSequence();
            }
          }}
          className={`relative w-full h-full touch-none focus:outline-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            transformStyle: 'preserve-3d',
            transform: isEmerging ? 'translateY(84px) scale(0.95)' : 'translateY(0) scale(1)',
            opacity: isEmerging ? 0 : 1,
            transition: isEmerging
              ? 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1) 180ms, opacity 480ms ease-out 260ms'
              : 'none',
          }}
        >
          <div ref={rigRef} className="envelope-3d-rig w-full h-full">
            {/* ==================== PHYSICAL 3D GILDED GOLD PAPER THICKNESS EDGES (6px) ==================== */}
            <div
              className="envelope-gilded-edge pointer-events-none absolute left-[14px] right-[14px] top-0 h-[6px]"
              style={{ transform: 'translateY(-3px) rotateX(90deg)' }}
              aria-hidden="true"
            />
            <div
              className="envelope-gilded-edge pointer-events-none absolute left-[14px] right-[14px] bottom-0 h-[6px]"
              style={{ transform: 'translateY(3px) rotateX(-90deg)' }}
              aria-hidden="true"
            />
            <div
              className="envelope-gilded-edge pointer-events-none absolute top-[14px] bottom-[14px] left-0 w-[6px]"
              style={{ transform: 'translateX(-3px) rotateY(-90deg)' }}
              aria-hidden="true"
            />
            <div
              className="envelope-gilded-edge pointer-events-none absolute top-[14px] bottom-[14px] right-0 w-[6px]"
              style={{ transform: 'translateX(3px) rotateY(90deg)' }}
              aria-hidden="true"
            />

            {/* ==================== REVERSE SIDE (FESTIVE UET × 5SS ADDRESS & STAMP FACE — VISIBLE ON 180° SPIN!) ==================== */}
            <div
              className="envelope-face-hidden envelope-3d-velvet pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[22px] p-[5px] overflow-hidden"
              style={{ transform: 'rotateY(180deg) translateZ(3.2px)' }}
              aria-hidden="true"
            >
              {/* Festive candy-cane outer holiday ribbon rim */}
              <div className="absolute inset-0 xmas-candy-border opacity-90" />

              {/* Inner crimson velvet address panel */}
              <div className="relative w-full h-full rounded-[15px] sm:rounded-[17px] envelope-3d-velvet p-3 sm:p-4 flex flex-col justify-between overflow-hidden">
                {/* Embossed frosted winter snowflakes in corners */}
                <SnowflakeFiligree className="absolute -bottom-3 -left-3 w-16 h-16 text-amber-100/20" />
                <SnowflakeFiligree className="absolute -bottom-2 -right-2 w-14 h-14 text-sky-100/20" />
                <SnowflakeFiligree className="absolute top-12 right-16 w-8 h-8 text-amber-200/18" />

                {/* Inner antique-gold border */}
                <div className="pointer-events-none absolute inset-2 rounded-[12px] border border-amber-200/35" />

                {/* Top row: Official UET + 5SS Dual Crest + Christmas Gold Star Postage Stamp */}
                <div className="relative z-10 flex items-start justify-between gap-2 px-1 pt-0.5">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full p-[2px] bg-white shadow-[0_4px_12px_rgba(2,6,23,0.45)] ring-1 ring-amber-300/80">
                      <img
                        src="/images/uet-logo.png"
                        alt=""
                        className="w-full h-full object-contain rounded-full"
                      />
                    </div>
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full p-[1.5px] bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 shadow-md">
                      <img
                        src="/images/5ss-logo.jpg"
                        alt=""
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                    <div className="text-[8.5px] sm:text-[9.5px] font-semibold uppercase tracking-[0.16em] text-amber-100/90 leading-snug">
                      CLB Sinh Viên 5 Tốt
                      <span className="block text-amber-200/70 tracking-[0.14em]">
                        VNU • UET
                      </span>
                    </div>
                  </div>

                  <div className="scale-[0.78] sm:scale-[0.9] origin-top-right">
                    <ChristmasPostageStamp type="star" hex="#F59E0B" label="NOEL 2026" />
                  </div>
                </div>

                {/* Center snow-frosted holiday address plaque */}
                <div className="relative z-10 mx-auto w-[86%] rounded-xl px-4 py-2.5 sm:py-3 text-center bg-[#fffdf7]/95 border border-amber-500/70 shadow-[0_8px_20px_rgba(24,4,8,0.5)]">
                  <HollyCornerSprig className="absolute -top-2 -left-2 w-12 h-9 opacity-90" />
                  <div className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-emerald-800/85">
                    Thư Giáng Sinh Đặc Biệt • Kính Gửi
                  </div>
                  <div className="display-editorial italic text-[17px] sm:text-[21px] font-bold text-[#3b1c12] leading-snug mt-0.5">
                    Các Ngôi Sao 5SS • VNU-UET
                  </div>
                  <div className="text-[9px] text-amber-900/75 font-medium mt-0.5">
                    ĐH Công Nghệ • Xuân Thủy – Hòa Lạc • 25.12.2026
                  </div>
                </div>

                {/* Bottom festive gold ornament line */}
                <div className="relative z-10 flex items-center justify-center gap-2 opacity-80 pb-0.5">
                  <div className="h-px w-12 bg-gradient-to-r from-transparent to-amber-300/70" />
                  <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-amber-100/85">
                    Merry Christmas
                  </span>
                  <div className="h-px w-12 bg-gradient-to-l from-transparent to-amber-300/70" />
                </div>
              </div>
            </div>

            {/* ==================== SEAL SIDE: BACK INTERIOR LINING (GOLD-STARRY SILK INSIDE ENVELOPE!) ==================== */}
            <div
              className="envelope-face-hidden envelope-3d-velvet pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[22px] overflow-hidden"
              style={{ transform: 'translateZ(2.8px)' }}
              aria-hidden="true"
            >
              {/* Luminous champagne-gold starry silk lining revealed as soon as the top flap opens! */}
              <div
                className="absolute inset-[6px] rounded-[15px]"
                style={{
                  background:
                    'radial-gradient(100% 90% at 50% 25%, #f5d08a 0%, #c88b32 55%, #7c4912 100%)',
                }}
              >
                <div
                  className="w-full h-full opacity-35"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle, #fffbeb 1.2px, transparent 1.2px)',
                    backgroundSize: '18px 18px',
                  }}
                />
              </div>
            </div>

            {/* ==================== COSMIC UET × 5SS CHRISTMAS LETTER CHUI TỪ TRONG PHONG BÌ RA! ==================== */}
            <div
              className="envelope-face-hidden pointer-events-none left-[6%] right-[6%] top-[9%] bottom-[8%] rounded-[14px] uet-5ss-xmas-letter overflow-hidden"
              style={{
                position: 'absolute',
                transform: isEmerging
                  ? 'translateZ(3.25px) translateY(-88%) scale(1.1)'
                  : isFlapOpen
                  ? 'translateZ(3.25px) translateY(-20%) scale(1.01)'
                  : 'translateZ(3.25px) translateY(3%) scale(0.97)',
                opacity: isFlapOpen ? 1 : 0,
                transition:
                  'transform 660ms cubic-bezier(0.19, 1, 0.22, 1), opacity 220ms ease-out',
                boxShadow: '0 -12px 32px rgba(4, 10, 32, 0.52)',
              }}
              aria-hidden="true"
            >
              <div className="h-[5px] w-full xmas-airmail-stripe" />
              <div className="px-4 py-3 sm:px-5 sm:py-3.5 text-center relative">
                <div className="flex items-center justify-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-white p-[1.5px] ring-1 ring-amber-300/70">
                    <img
                      src="/images/uet-logo.png"
                      alt=""
                      className="w-full h-full object-contain rounded-full"
                    />
                  </div>
                  <div className="w-6 h-6 rounded-full p-[1px] bg-amber-300/80">
                    <img
                      src="/images/5ss-logo.jpg"
                      alt=""
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                </div>
                <div className="text-[7.5px] font-bold uppercase tracking-[0.26em] text-sky-200/85 mt-1.5">
                  CÂU LẠC BỘ • VNU – UET
                </div>
                <div className="relative inline-block mt-0.5">
                  <ChibiStarSantaMascot className="w-11 h-9 mx-auto -mb-2.5 relative z-10" />
                  <div className="display-editorial italic font-bold text-[22px] sm:text-[26px] cosmic-5ss-title leading-none">
                    Sinh viên 5 Tốt
                  </div>
                </div>
                <div className="text-[8.5px] font-semibold uppercase tracking-[0.22em] text-amber-200/90 mt-1.5">
                  Merry Christmas 2026
                </div>
              </div>
            </div>

            {/* ==================== FRONT ULTRA-FESTIVE CHRISTMAS POCKET FLAPS (SITS IN FRONT OF RISING LETTER!) ==================== */}
            <div
              className="envelope-face-hidden pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[22px] overflow-hidden"
              style={{ transform: 'translateZ(3.65px)' }}
              aria-hidden="true"
            >
              {/* Festive candy-cane outer trim peeking along all 4 sides */}
              <div className="absolute inset-0 xmas-candy-border" />

              {/* Inset velvet crimson pocket body */}
              <div className="absolute inset-[5px] rounded-[15px] sm:rounded-[17px] overflow-hidden">
                <svg
                  viewBox="0 0 450 304"
                  preserveAspectRatio="none"
                  className="w-full h-full"
                >
                  <defs>
                    <linearGradient id="xmasVelvetLeft" x1="0%" y1="0%" x2="100%" y2="55%">
                      <stop offset="0%" stopColor="#a31b2c" />
                      <stop offset="100%" stopColor="#630c18" />
                    </linearGradient>
                    <linearGradient id="xmasVelvetRight" x1="100%" y1="0%" x2="0%" y2="55%">
                      <stop offset="0%" stopColor="#9c1828" />
                      <stop offset="100%" stopColor="#5a0a15" />
                    </linearGradient>
                    <linearGradient id="xmasVelvetBottom" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#b51f31" />
                      <stop offset="52%" stopColor="#821322" />
                      <stop offset="100%" stopColor="#4f0914" />
                    </linearGradient>
                    <linearGradient id="xmasGoldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fef9c3" />
                      <stop offset="48%" stopColor="#f5c96a" />
                      <stop offset="100%" stopColor="#b87d28" />
                    </linearGradient>
                    {/* Festive Evergreen-Pine & 24K Gold Christmas Gift Ribbon */}
                    <linearGradient id="pineRibbonH" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#15803d" />
                      <stop offset="50%" stopColor="#166534" />
                      <stop offset="100%" stopColor="#0f4c29" />
                    </linearGradient>
                    <linearGradient id="pineRibbonV" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#15803d" />
                      <stop offset="50%" stopColor="#166534" />
                      <stop offset="100%" stopColor="#0f4c29" />
                    </linearGradient>
                  </defs>

                  {/* Left & Right velvet triangular side flaps */}
                  <polygon points="0,0 222,154 0,304" fill="url(#xmasVelvetLeft)" />
                  <polygon points="450,0 228,154 450,304" fill="url(#xmasVelvetRight)" />

                  {/* Shadow & Bottom overlapping velvet pocket flap */}
                  <polygon
                    points="0,304 225,126 450,304"
                    fill="rgba(22, 2, 6, 0.44)"
                    transform="translate(0, -4)"
                  />
                  <polygon
                    points="0,304 225,134 450,304"
                    fill="url(#xmasVelvetBottom)"
                    stroke="url(#xmasGoldFoil)"
                    strokeOpacity="0.82"
                    strokeWidth="1.6"
                  />

                  {/* VERTICAL EMERALD-PINE & GOLD CHRISTMAS GIFT RIBBON */}
                  <rect x="213" y="138" width="24" height="166" fill="url(#pineRibbonV)" opacity="0.95" />
                  <line x1="215.5" y1="138" x2="215.5" y2="304" stroke="#fde68a" strokeWidth="1.4" opacity="0.9" />
                  <line x1="234.5" y1="138" x2="234.5" y2="304" stroke="#fde68a" strokeWidth="1.4" opacity="0.9" />

                  {/* HORIZONTAL EMERALD-PINE & GOLD CHRISTMAS GIFT RIBBON */}
                  <rect x="0" y="150" width="450" height="24" fill="url(#pineRibbonH)" opacity="0.96" />
                  <line x1="0" y1="152.5" x2="450" y2="152.5" stroke="#fde68a" strokeWidth="1.4" opacity="0.92" />
                  <line x1="0" y1="171.5" x2="450" y2="171.5" stroke="#fde68a" strokeWidth="1.4" opacity="0.92" />
                  {/* Subtle champagne gold stitch down ribbon center */}
                  <line
                    x1="0"
                    y1="162"
                    x2="450"
                    y2="162"
                    stroke="#fef08a"
                    strokeOpacity="0.45"
                    strokeWidth="0.9"
                    strokeDasharray="6 5"
                  />

                  {/* Inner 24K gold ornamental border */}
                  <rect
                    x="9"
                    y="9"
                    width="432"
                    height="286"
                    rx="11"
                    fill="none"
                    stroke="url(#xmasGoldFoil)"
                    strokeOpacity="0.52"
                    strokeWidth="1.2"
                  />
                  {/* Fine gold V-stitching along lower pocket seam */}
                  <path
                    d="M22,292 L225,152 L428,292"
                    fill="none"
                    stroke="url(#xmasGoldFoil)"
                    strokeOpacity="0.42"
                    strokeWidth="1.05"
                    strokeDasharray="4 3"
                  />
                </svg>

                {/* Embossed Frosted White-Gold Snowflakes scattered across the velvet */}
                <SnowflakeFiligree className="absolute top-[42%] left-4 w-11 h-11 text-amber-100/24" />
                <SnowflakeFiligree className="absolute top-[40%] right-4 w-12 h-12 text-sky-100/24" />
                <SnowflakeFiligree className="absolute bottom-7 right-11 w-9 h-9 text-amber-100/22" />
                <SnowflakeFiligree className="absolute bottom-14 left-16 w-7 h-7 text-amber-100/18" />

                {/* Botanical Holly & Crimson Berries tucked into Bottom-Left & Bottom-Right */}
                <HollyCornerSprig className="absolute bottom-2 left-2.5 w-20 h-14 sm:w-24 sm:h-16 opacity-95 -rotate-6 drop-shadow-[0_3px_6px_rgba(20,2,6,0.5)]" />
                <HollyCornerSprig className="absolute bottom-2 right-2.5 w-16 h-12 sm:w-20 sm:h-14 opacity-90 scale-x-[-1] rotate-6 drop-shadow-[0_3px_6px_rgba(20,2,6,0.5)]" />

                {/* Festive Holiday Gold Plaque on Bottom Ribbon */}
                <div className="absolute bottom-3.5 sm:bottom-4 inset-x-0 flex justify-center px-6">
                  <div className="px-3.5 py-1 rounded-full bg-[#4a0812]/90 border border-amber-300/65 shadow-[0_4px_14px_rgba(18,2,6,0.65)] text-center">
                    <div className="display-editorial italic text-[13.5px] sm:text-[15.5px] font-semibold text-amber-100 leading-tight">
                      Merry Christmas • 5SS UET
                    </div>
                  </div>
                </div>

                {/* Dynamic 3D specular golden sheen */}
                <div ref={sheenRef} className="absolute inset-0" />
              </div>
            </div>

            {/* ==================== HINGED 3D TOP VELVET FLAP + PINE GARLAND + JINGLE BELLS + 5SS WAX SEAL ==================== */}
            <div
              className={`envelope-flap-pivot pointer-events-none absolute left-[5px] right-[5px] top-[5px] h-[58%] ${
                isFlapOpen ? 'envelope-flap-open' : ''
              }`}
              style={{
                transform: isFlapOpen ? undefined : 'translateZ(4.2px) rotateX(0deg)',
              }}
              aria-hidden="true"
            >
              {/* Exterior Velvet-Crimson Top Flap with Frosted Snowflakes & Pine Garlands */}
              <div className="envelope-face-hidden absolute inset-0">
                <svg
                  viewBox="0 0 440 176"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_12px_20px_rgba(22,3,8,0.58)]"
                >
                  <defs>
                    <linearGradient id="xmasTopFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#b82032" />
                      <stop offset="56%" stopColor="#851322" />
                      <stop offset="100%" stopColor="#580a16" />
                    </linearGradient>
                    <linearGradient id="xmasTopGold" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fef9c3" />
                      <stop offset="50%" stopColor="#f5c96a" />
                      <stop offset="100%" stopColor="#b87d28" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,15 Q0,0 15,0 L425,0 Q440,0 440,15 L237,163 Q220,176 203,163 Z"
                    fill="url(#xmasTopFlap)"
                    stroke="url(#xmasTopGold)"
                    strokeWidth="1.9"
                  />
                  {/* Vertical evergreen ribbon continuation on top flap */}
                  <path
                    d="M208,0 L232,0 L232,166 L220,175 L208,166 Z"
                    fill="#166534"
                    opacity="0.92"
                  />
                  <line x1="210.5" y1="0" x2="210.5" y2="167" stroke="#fde68a" strokeWidth="1.3" opacity="0.88" />
                  <line x1="229.5" y1="0" x2="229.5" y2="167" stroke="#fde68a" strokeWidth="1.3" opacity="0.88" />

                  {/* Gold-foil inner chevron trim */}
                  <path
                    d="M16,11 L220,155 L424,11"
                    fill="none"
                    stroke="url(#xmasTopGold)"
                    strokeOpacity="0.65"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                </svg>

                {/* Lush Nordic Pine Boughs + Hanging Gold/Ruby Mini Baubles + Fairy Lights framing top corners! */}
                <PineGarlandCorner className="absolute -top-1 -left-1 w-[112px] h-[84px] sm:w-[136px] sm:h-[102px] drop-shadow-[0_4px_8px_rgba(12,4,8,0.5)]" />
                <PineGarlandCorner
                  flip
                  className="absolute -top-1 -right-1 w-[112px] h-[84px] sm:w-[136px] sm:h-[102px] drop-shadow-[0_4px_8px_rgba(12,4,8,0.5)]"
                />

                {/* Subtle frosted snowflakes gleaming on upper velvet flap */}
                <SnowflakeFiligree className="absolute top-6 left-[34%] w-7 h-7 text-amber-100/32" />
                <SnowflakeFiligree className="absolute top-6 right-[34%] w-7 h-7 text-amber-100/32" />

                {/* TWIN GOLDEN JINGLE BELLS + EMBOSSED 3D 5SS WAX SEAL AT THE FLAP V-TIP */}
                <div
                  className="absolute left-1/2 -bottom-[26px] sm:-bottom-[30px] -translate-x-1/2 flex flex-col items-center justify-center"
                  style={{
                    transform: isSealBroken
                      ? 'translateX(-50%) translateZ(14px) scale(1.16)'
                      : 'translateX(-50%) translateZ(4px) scale(1)',
                    opacity: isSealBroken ? 0 : 1,
                    transition:
                      'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out',
                  }}
                >
                  {/* Golden Jingle Bells & Crimson Ribbon Bow crowning the wax seal */}
                  <TwinJingleBells className="w-[82px] h-[54px] sm:w-[94px] sm:h-[60px] -mb-[26px] sm:-mb-[30px] relative z-10" />

                  <div className="relative flex items-center justify-center">
                    <div
                      className="absolute w-[92px] h-[92px] sm:w-[106px] sm:h-[106px] rounded-full blur-md animate-wax-halo"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(253, 224, 128, 0.78) 0%, rgba(220, 38, 38, 0.34) 55%, rgba(0,0,0,0) 76%)',
                      }}
                    />
                    <WaxSeal5SS className="relative z-10 w-[74px] h-[74px] sm:w-[86px] sm:h-[86px]" />
                  </div>
                </div>
              </div>

              {/* Interior 24K Champagne-Gold Foil Lining (revealed as the 3D flap swings upward!) */}
              <div className="envelope-flap-lining absolute inset-0">
                <svg viewBox="0 0 440 176" preserveAspectRatio="none" className="w-full h-full">
                  <defs>
                    <linearGradient id="xmasGoldSilkLining" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#d4983a" />
                      <stop offset="55%" stopColor="#f5d08a" />
                      <stop offset="100%" stopColor="#fef3c7" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,15 Q0,0 15,0 L425,0 Q440,0 440,15 L237,163 Q220,176 203,163 Z"
                    fill="url(#xmasGoldSilkLining)"
                    stroke="#fef08a"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M20,12 L220,152 L420,12"
                    fill="none"
                    stroke="#92400e"
                    strokeOpacity="0.34"
                    strokeWidth="1"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
