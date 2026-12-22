import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';
import {
  ChibiStarSantaMascot,
  ChristmasPostageStamp,
  SnowflakeFiligree,
  WaxSeal5SSBlue,
  WinterPineGarlandCorner,
} from './ChristmasLetterDecor';

interface SealedEnvelope3DProps {
  onOpened: () => void;
}

type EnvelopePhase = 'sealed' | 'aligning' | 'opening' | 'emerging';

const FIVE_STAR_COLORS = ['#fde047', '#7dd3fc', '#86efac', '#fda4af', '#d8b4fe'] as const;

/**
 * Interactive 360-degree 3D White & Blue (Trắng – Xanh) UET × CLB Sinh Viên 5 Tốt × Christmas Envelope.
 * - Starts sculpted & tilted in 3D (rotateX 11deg, rotateY -19deg, rotateZ -3.2deg)
 * - Full 360° drag rotation with silky Apple inertia to inspect both front & back
 * - Combines UET Royal Blue (#004b87), Pearl Snow-White, cosmic 5SS starlight & 5 shooting stars,
 *   adorable Santa-hat 5SS Chibi Star mascot, official UET + 5SS logos, snow-frosted pine garlands,
 *   hanging ice-blue & silver baubles, and a sapphire-blue 5SS wax seal
 * - Tapping breaks the wax seal, opens the starry ice-blue lined 3D flap, and physically slides the
 *   classic warm vintage Christmas Letter UP out of the envelope pocket!
 */
export const SealedEnvelope3D: React.FC<SealedEnvelope3DProps> = ({ onOpened }) => {
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');
  const [isDragging, setIsDragging] = useState(false);

  const rigRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(false);

  // Physics rotation state (degrees) — starts artistically tilted & smoothly levitates across multiple 3D angles!
  const rotState = useRef({
    rx: 13,
    ry: -22,
    rz: -3.6,
    targetRx: 13,
    targetRy: -22,
    targetRz: -3.6,
    restRx: 13,
    restRy: -22,
    restRz: -3.6,
    floatY: 0,
    velX: 0,
    velY: 0,
    dragging: false,
    hasUserDragged: false,
    lastInteractTime: 0,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    totalMove: 0,
    lockedForOpen: false,
  });

  // Continuous 60fps levitation + multi-angle 3D showcase sway & inertial drag loop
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
          st.restRy = st.targetRy;
          st.restRx = st.targetRx;
          st.velY *= 0.92;
          st.velX *= 0.92;
        } else if (!reducedMotion) {
          if (!st.hasUserDragged) {
            // Artistic tilted levitation sweeping gracefully across left, front & right 3D angles!
            st.targetRy = Math.sin(elapsed * 0.52 - 0.85) * 28;
            st.targetRx = 12.5 + Math.sin(elapsed * 0.78 + 0.4) * 6.0;
            st.targetRz = -2.2 + Math.cos(elapsed * 0.58) * 3.2;
          } else if (now - st.lastInteractTime > 2200) {
            // After user releases manual spin, gently breathe & sway around their chosen viewing angle!
            const idleSec = (now - st.lastInteractTime - 2200) * 0.001;
            const ramp = Math.min(1, idleSec / 1.4);
            st.targetRy = st.restRy + Math.sin(idleSec * 0.62) * 11 * ramp;
            st.targetRx = Math.max(-55, Math.min(55, st.restRx + Math.sin(idleSec * 0.82) * 3.8 * ramp));
            st.targetRz = Math.cos(idleSec * 0.55) * 2.0 * ramp;
          }
        }
      }

      const targetFloatY =
        st.lockedForOpen || reducedMotion
          ? 0
          : st.dragging
          ? -4
          : Math.sin(elapsed * 1.25) * 10;

      const lerpFactor = st.lockedForOpen ? 0.16 : st.dragging ? 0.34 : 0.085;
      st.rx += (st.targetRx - st.rx) * lerpFactor;
      st.ry += (st.targetRy - st.ry) * lerpFactor;
      st.rz += (st.targetRz - st.rz) * lerpFactor;
      st.floatY += (targetFloatY - st.floatY) * 0.1;

      if (rigRef.current) {
        rigRef.current.style.transform = `translate3d(0, ${st.floatY.toFixed(
          2
        )}px, 0) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(
          2
        )}deg) rotateZ(${st.rz.toFixed(2)}deg)`;
      }

      if (sheenRef.current) {
        const spotX = 50 + Math.sin((st.ry * Math.PI) / 180) * 52;
        const spotY = 38 - Math.sin((st.rx * Math.PI) / 180) * 44;
        sheenRef.current.style.background = `radial-gradient(380px circle at ${spotX.toFixed(
          1
        )}% ${spotY.toFixed(1)}%, rgba(224, 242, 254, 0.38), rgba(186, 230, 253, 0) 64%)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const triggerOpenSequence = () => {
    if (openedRef.current) return;
    openedRef.current = true;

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
    st.restRy = st.targetRy;
    st.restRx = st.targetRx;
    st.lastInteractTime = performance.now();
    st.velY = rotDeltaY * 0.72;
    st.velX = rotDeltaX * 0.72;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = rotState.current;
    if (!st.dragging || e.pointerId !== st.pointerId) return;
    st.dragging = false;
    st.lastInteractTime = performance.now();
    st.restRy = st.targetRy;
    st.restRx = st.targetRx;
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
          'radial-gradient(circle at 50% 48%, rgba(4, 14, 38, 0.24) 0%, rgba(2, 6, 18, 0.74) 100%)',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
        paddingBottom: 'max(20px, env(safe-area-inset-bottom))',
        paddingTop: 'max(20px, env(safe-area-inset-top))',
      }}
    >
      {/* Crisp White & Ice-Blue Ceremonial Title above the 3D UET × 5SS Envelope */}
      <div
        className="mb-8 sm:mb-10 text-center transition-all duration-300 pointer-events-none"
        style={{
          opacity: phase === 'sealed' ? 1 : 0,
          transform: phase === 'sealed' ? 'translateY(0)' : 'translateY(-12px)',
        }}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full iphone-xmas-glass-dock text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-100/95">
          <Sparkles className="w-3 h-3 text-sky-300" />
          <span>VNU – UET • CLB Sinh Viên 5 Tốt</span>
        </div>
        <h1 className="display-editorial mt-2.5 text-[28px] sm:text-[38px] text-white drop-shadow-[0_4px_22px_rgba(2,10,32,0.9)]">
          <span className="italic font-normal text-sky-50/95">Thiệp Giáng Sinh </span>
          <span className="font-bold frost-foil-text">Niêm Phong</span>
        </h1>
      </div>

      {/* 360° INTERACTIVE 3D WHITE & BLUE UET × 5SS CHRISTMAS ENVELOPE STAGE */}
      <div className="envelope-3d-scene relative w-[min(88vw,460px)] aspect-[1.48/1]">
        {/* Cool Arctic Starlight & UET Cobalt Halo behind the floating 3D envelope */}
        <div
          className="pointer-events-none absolute -inset-10 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(186, 230, 253, 0.36) 0%, rgba(2, 132, 199, 0.28) 46%, rgba(0, 75, 135, 0.16) 70%, rgba(0,0,0,0) 82%)',
            opacity: isEmerging ? 0.1 : 0.95,
          }}
          aria-hidden="true"
        />

        {/* Interactive Drag & Tap 3D Container */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Phong bì thư Giáng sinh 3D Trắng Xanh CLB 5SS UET — Kéo để xoay 3D hoặc chạm để mở thư"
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
            {/* ==================== PHYSICAL 3D FROST SILVER-BLUE PAPER THICKNESS EDGES (6px) ==================== */}
            <div
              className="envelope-frost-edge pointer-events-none absolute left-[14px] right-[14px] top-0 h-[6px]"
              style={{ transform: 'translateY(-3px) rotateX(90deg)' }}
              aria-hidden="true"
            />
            <div
              className="envelope-frost-edge pointer-events-none absolute left-[14px] right-[14px] bottom-0 h-[6px]"
              style={{ transform: 'translateY(3px) rotateX(-90deg)' }}
              aria-hidden="true"
            />
            <div
              className="envelope-frost-edge pointer-events-none absolute top-[14px] bottom-[14px] left-0 w-[6px]"
              style={{ transform: 'translateX(-3px) rotateY(-90deg)' }}
              aria-hidden="true"
            />
            <div
              className="envelope-frost-edge pointer-events-none absolute top-[14px] bottom-[14px] right-0 w-[6px]"
              style={{ transform: 'translateX(3px) rotateY(90deg)' }}
              aria-hidden="true"
            />

            {/* ==================== REVERSE SIDE (PEARL-WHITE & UET-BLUE ADDRESS FACE — VISIBLE ON 180° SPIN!) ==================== */}
            <div
              className="envelope-face-hidden envelope-3d-frost pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[22px] p-[5px] overflow-hidden"
              style={{ transform: 'rotateY(180deg) translateZ(3.2px)' }}
              aria-hidden="true"
            >
              {/* White & UET-Blue diagonal winter holiday border */}
              <div className="absolute inset-0 uet-winter-border opacity-95" />

              {/* Inner crisp pearl-white frosted stationery panel */}
              <div className="relative w-full h-full rounded-[15px] sm:rounded-[17px] envelope-3d-frost p-3 sm:p-4 flex flex-col justify-between overflow-hidden">
                {/* Delicate ice-blue snowflakes watermark */}
                <SnowflakeFiligree className="absolute -bottom-3 -left-3 w-16 h-16 text-[#004b87]/15" />
                <SnowflakeFiligree className="absolute -bottom-2 -right-2 w-14 h-14 text-sky-500/20" />
                <SnowflakeFiligree className="absolute top-12 right-16 w-8 h-8 text-[#004b87]/12" />

                {/* Fine UET-blue inner frame */}
                <div className="pointer-events-none absolute inset-2 rounded-[12px] border border-[#004b87]/25" />

                {/* Top row: Official UET + 5SS Dual Crest + Winter-Blue Gold Star Postage Stamp */}
                <div className="relative z-10 flex items-start justify-between gap-2 px-1 pt-0.5">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full p-[2px] bg-white shadow-[0_4px_12px_rgba(0,75,135,0.22)] ring-1 ring-[#004b87]/35">
                      <img
                        src="/images/uet-logo.png"
                        alt=""
                        className="w-full h-full object-contain rounded-full"
                      />
                    </div>
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full p-[1.5px] bg-gradient-to-br from-[#004b87] via-sky-400 to-indigo-600 shadow-md">
                      <img
                        src="/images/5ss-logo.jpg"
                        alt=""
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                    <div className="text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.15em] text-[#004b87] leading-snug">
                      CLB Sinh Viên 5 Tốt
                      <span className="block text-sky-700/80 font-semibold tracking-[0.14em]">
                        ĐH Công Nghệ • VNU-UET
                      </span>
                    </div>
                  </div>

                  <div className="scale-[0.78] sm:scale-[0.9] origin-top-right">
                    <ChristmasPostageStamp type="star" hex="#38BDF8" label="NOEL 2026" />
                  </div>
                </div>

                {/* Center royal UET-blue & pearl-white address card */}
                <div className="relative z-10 mx-auto w-[86%] rounded-xl px-4 py-2.5 sm:py-3 text-center bg-gradient-to-br from-[#061c47] via-[#004b87] to-[#0a2d66] border border-sky-200/65 shadow-[0_8px_22px_rgba(0,52,102,0.34)]">
                  <div className="text-[8.5px] font-bold uppercase tracking-[0.22em] text-sky-200/90">
                    Thư Giáng Sinh Đặc Biệt • Kính Gửi
                  </div>
                  <div className="display-editorial italic text-[17px] sm:text-[21px] font-bold text-white leading-snug mt-0.5 drop-shadow-[0_1px_8px_rgba(125,211,252,0.5)]">
                    Các Ngôi Sao 5SS • VNU – UET
                  </div>
                  {/* 5 glowing shooting-star criterion dots */}
                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    {FIVE_STAR_COLORS.map((hex) => (
                      <span
                        key={hex}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: hex, boxShadow: `0 0 6px ${hex}` }}
                      />
                    ))}
                  </div>
                  <div className="text-[8.5px] text-sky-100/85 font-medium mt-1">
                    Xuân Thủy • Hòa Lạc — Giáng Sinh 2026
                  </div>
                </div>

                {/* Bottom crisp UET-blue ornament line */}
                <div className="relative z-10 flex items-center justify-center gap-2 pb-0.5">
                  <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#004b87]/45" />
                  <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-[#004b87]/80">
                    Find Your Light • Become The Star
                  </span>
                  <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#004b87]/45" />
                </div>
              </div>
            </div>

            {/* ==================== SEAL SIDE: BACK INTERIOR LINING (STARRY ICE-BLUE COSMIC SILK!) ==================== */}
            <div
              className="envelope-face-hidden envelope-3d-frost pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[22px] overflow-hidden"
              style={{ transform: 'translateZ(2.8px)' }}
              aria-hidden="true"
            >
              {/* Luminous cosmic glacier-blue & starry white silk lining revealed when flap swings open! */}
              <div
                className="absolute inset-[6px] rounded-[15px]"
                style={{
                  background:
                    'radial-gradient(100% 90% at 50% 25%, #38bdf8 0%, #004b87 58%, #071b3e 100%)',
                }}
              >
                <div
                  className="w-full h-full opacity-45"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle, #ffffff 1.2px, transparent 1.2px)',
                    backgroundSize: '18px 18px',
                  }}
                />
              </div>
            </div>

            {/* ==================== CLASSIC WARM CREAM CHRISTMAS LETTER CHUI TỪ TRONG PHONG BÌ RA! ==================== */}
            <div
              className="envelope-face-hidden pointer-events-none left-[6%] right-[6%] top-[9%] bottom-[8%] rounded-[14px] xmas-club-letter-paper overflow-hidden"
              style={{
                position: 'absolute',
                transform: isEmerging
                  ? 'translateZ(3.25px) translateY(-88%) scale(1.09)'
                  : isFlapOpen
                  ? 'translateZ(3.25px) translateY(-19%) scale(1.01)'
                  : 'translateZ(3.25px) translateY(3%) scale(0.97)',
                opacity: isFlapOpen ? 1 : 0,
                transition:
                  'transform 660ms cubic-bezier(0.19, 1, 0.22, 1), opacity 220ms ease-out',
                boxShadow: '0 -10px 30px rgba(4, 14, 38, 0.42)',
              }}
              aria-hidden="true"
            >
              <div className="h-[5px] w-full xmas-airmail-stripe" />
              <div className="px-4 py-3.5 sm:px-5 sm:py-4 flex items-start justify-between gap-2">
                <div>
                  <div className="text-[8.5px] sm:text-[9.5px] font-bold uppercase tracking-[0.22em] text-red-800/85">
                    CLB Sinh Viên 5 Tốt UET • 5SS
                  </div>
                  <div className="display-editorial text-[21px] sm:text-[26px] font-bold text-[#3b1c12] leading-[1.08] mt-0.5">
                    Thư Chúc Mừng
                    <span className="block italic font-semibold text-red-800">Giáng Sinh 2026</span>
                  </div>
                  <div className="mt-2.5 space-y-2 opacity-50">
                    <div className="h-[1.5px] w-48 bg-amber-900/40 rounded-full" />
                    <div className="h-[1.5px] w-40 bg-amber-900/35 rounded-full" />
                    <div className="h-[1.5px] w-44 bg-amber-900/30 rounded-full" />
                  </div>
                </div>
                <div className="scale-[0.76] sm:scale-[0.84] origin-top-right shrink-0">
                  <ChristmasPostageStamp type="star" hex="#F59E0B" label="5SS • 2026" />
                </div>
              </div>
            </div>

            {/* ==================== FRONT WHITE & UET-BLUE POCKET FLAPS (SITS IN FRONT OF RISING LETTER!) ==================== */}
            <div
              className="envelope-face-hidden pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[22px] overflow-hidden"
              style={{ transform: 'translateZ(3.65px)' }}
              aria-hidden="true"
            >
              {/* Crisp White – UET Blue – Glacier Cyan festive winter trim */}
              <div className="absolute inset-0 uet-winter-border" />

              {/* Inset White & Royal UET-Blue sculpted pocket body */}
              <div className="absolute inset-[5px] rounded-[15px] sm:rounded-[17px] overflow-hidden">
                <svg
                  viewBox="0 0 450 304"
                  preserveAspectRatio="none"
                  className="w-full h-full"
                >
                  <defs>
                    {/* Pure Snow-Pearl White left & right pocket folds */}
                    <linearGradient id="uetPearlLeft" x1="0%" y1="0%" x2="100%" y2="58%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="56%" stopColor="#f0f9ff" />
                      <stop offset="100%" stopColor="#cfe8fc" />
                    </linearGradient>
                    <linearGradient id="uetPearlRight" x1="100%" y1="0%" x2="0%" y2="58%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="56%" stopColor="#eff8ff" />
                      <stop offset="100%" stopColor="#c7e4fc" />
                    </linearGradient>
                    {/* Deep UET Cosmic Royal-Blue bottom overlapping flap */}
                    <linearGradient id="uetCosmicBottom" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#0260a8" />
                      <stop offset="42%" stopColor="#004b87" />
                      <stop offset="100%" stopColor="#06193e" />
                    </linearGradient>
                    {/* Gleaming frost silver-white border piping */}
                    <linearGradient id="frostSilverPiping" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="50%" stopColor="#bae6fd" />
                      <stop offset="100%" stopColor="#7dd3fc" />
                    </linearGradient>
                    {/* Royal UET-Blue & Glacier Ribbon */}
                    <linearGradient id="uetRibbonH" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#0284c7" />
                      <stop offset="50%" stopColor="#004b87" />
                      <stop offset="100%" stopColor="#082f49" />
                    </linearGradient>
                    <linearGradient id="uetRibbonV" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#0284c7" />
                      <stop offset="50%" stopColor="#004b87" />
                      <stop offset="100%" stopColor="#082f49" />
                    </linearGradient>
                  </defs>

                  {/* Left & Right Snow-White pearl triangular side flaps */}
                  <polygon points="0,0 222,154 0,304" fill="url(#uetPearlLeft)" />
                  <polygon points="450,0 228,154 450,304" fill="url(#uetPearlRight)" />

                  {/* Crisp shadow & Bottom UET Cosmic-Blue overlapping pocket flap */}
                  <polygon
                    points="0,304 225,126 450,304"
                    fill="rgba(4, 24, 62, 0.28)"
                    transform="translate(0, -4)"
                  />
                  <polygon
                    points="0,304 225,134 450,304"
                    fill="url(#uetCosmicBottom)"
                    stroke="url(#frostSilverPiping)"
                    strokeOpacity="0.9"
                    strokeWidth="1.7"
                  />

                  {/* VERTICAL UET-BLUE & FROST-WHITE CHRISTMAS GIFT RIBBON */}
                  <rect x="213" y="138" width="24" height="166" fill="url(#uetRibbonV)" opacity="0.96" />
                  <line x1="215.5" y1="138" x2="215.5" y2="304" stroke="#e0f2fe" strokeWidth="1.4" opacity="0.92" />
                  <line x1="234.5" y1="138" x2="234.5" y2="304" stroke="#e0f2fe" strokeWidth="1.4" opacity="0.92" />

                  {/* HORIZONTAL UET-BLUE & FROST-WHITE CHRISTMAS GIFT RIBBON */}
                  <rect x="0" y="150" width="450" height="24" fill="url(#uetRibbonH)" opacity="0.96" />
                  <line x1="0" y1="152.5" x2="450" y2="152.5" stroke="#ffffff" strokeWidth="1.5" opacity="0.92" />
                  <line x1="0" y1="171.5" x2="450" y2="171.5" stroke="#bae6fd" strokeWidth="1.4" opacity="0.92" />
                  <line
                    x1="0"
                    y1="162"
                    x2="450"
                    y2="162"
                    stroke="#ffffff"
                    strokeOpacity="0.45"
                    strokeWidth="0.9"
                    strokeDasharray="6 5"
                  />

                  {/* Subtle cosmic constellation orbit line sweeping across the lower blue flap */}
                  <path
                    d="M52,294 Q225,176 398,294"
                    fill="none"
                    stroke="#bae6fd"
                    strokeOpacity="0.28"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />

                  {/* Inner silver-blue ornamental frame */}
                  <rect
                    x="9"
                    y="9"
                    width="432"
                    height="286"
                    rx="11"
                    fill="none"
                    stroke="#004b87"
                    strokeOpacity="0.24"
                    strokeWidth="1.15"
                  />
                  {/* Fine snow-white V-stitching along the lower UET-blue flap */}
                  <path
                    d="M22,292 L225,152 L428,292"
                    fill="none"
                    stroke="#e0f2fe"
                    strokeOpacity="0.58"
                    strokeWidth="1.1"
                    strokeDasharray="4 3"
                  />
                </svg>

                {/* Embossed UET-Blue Snowflakes on Snow-White Side Flaps + Frosted Snowflakes on Lower Blue Flap */}
                <SnowflakeFiligree className="absolute top-[41%] left-4 w-11 h-11 text-[#004b87]/28" />
                <SnowflakeFiligree className="absolute top-[39%] right-4 w-12 h-12 text-[#004b87]/26" />
                <SnowflakeFiligree className="absolute bottom-14 left-[20%] w-7 h-7 text-sky-100/24" />
                <SnowflakeFiligree className="absolute bottom-14 right-[20%] w-7 h-7 text-sky-100/24" />

                {/* Co-Branded Official UET & 5SS Mini Medallions nestled cleanly in Bottom-Left & Bottom-Right */}
                <div className="absolute bottom-3 left-3.5 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white p-[2px] shadow-[0_4px_12px_rgba(2,18,48,0.45)] ring-1.5 ring-sky-200/90">
                  <img
                    src="/images/uet-logo.png"
                    alt=""
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <div className="absolute bottom-3 right-3.5 w-9 h-9 sm:w-10 sm:h-10 rounded-full p-[1.5px] bg-gradient-to-br from-white via-sky-300 to-[#004b87] shadow-[0_4px_12px_rgba(2,18,48,0.45)]">
                  <img
                    src="/images/5ss-logo.jpg"
                    alt=""
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>

                {/* Luminous Cosmic UET × 5SS Bottom Badge with 5 Colored Shooting-Star Dots */}
                <div className="absolute bottom-3 sm:bottom-3.5 inset-x-0 flex flex-col items-center px-14">
                  <div className="flex items-center gap-1.5 mb-1">
                    {FIVE_STAR_COLORS.map((hex) => (
                      <span
                        key={hex}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: hex, boxShadow: `0 0 7px ${hex}` }}
                      />
                    ))}
                  </div>
                  <div className="px-3.5 py-1 rounded-full bg-white/95 border border-sky-200 shadow-[0_4px_14px_rgba(2,14,42,0.45)] text-center">
                    <div className="display-editorial italic text-[13px] sm:text-[15px] font-bold text-[#004b87] leading-tight">
                      Sinh Viên 5 Tốt • VNU – UET
                    </div>
                  </div>
                </div>

                {/* Dynamic 3D frost specular sheen */}
                <div ref={sheenRef} className="absolute inset-0" />
              </div>
            </div>

            {/* ==================== HINGED 3D TOP COSMIC UET-BLUE FLAP + SNOWY PINE GARLAND + CHIBI SANTA STAR + BLUE 5SS WAX SEAL ==================== */}
            <div
              className={`envelope-flap-pivot pointer-events-none absolute left-[5px] right-[5px] top-[5px] h-[58%] ${
                isFlapOpen ? 'envelope-flap-open' : ''
              }`}
              style={{
                transform: isFlapOpen ? undefined : 'translateZ(4.2px) rotateX(0deg)',
              }}
              aria-hidden="true"
            >
              {/* Exterior UET Cosmic Night-Blue Flap with Snow-Frosted Garlands & 5SS Starlight */}
              <div className="envelope-face-hidden absolute inset-0">
                <svg
                  viewBox="0 0 440 176"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_12px_20px_rgba(3,18,52,0.52)]"
                >
                  <defs>
                    <linearGradient id="uetTopFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#092963" />
                      <stop offset="52%" stopColor="#004b87" />
                      <stop offset="100%" stopColor="#071d45" />
                    </linearGradient>
                    <linearGradient id="uetTopTrim" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="50%" stopColor="#bae6fd" />
                      <stop offset="100%" stopColor="#38bdf8" />
                    </linearGradient>
                    <radialGradient id="uetFlapNebula" cx="50%" cy="28%" r="58%">
                      <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.24" />
                      <stop offset="55%" stopColor="#818cf8" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#06193e" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <path
                    d="M0,15 Q0,0 15,0 L425,0 Q440,0 440,15 L237,163 Q220,176 203,163 Z"
                    fill="url(#uetTopFlap)"
                    stroke="url(#uetTopTrim)"
                    strokeWidth="2"
                  />
                  {/* Soft cosmic 5SS nebula glow in the upper flap */}
                  <path
                    d="M0,15 Q0,0 15,0 L425,0 Q440,0 440,15 L237,163 Q220,176 203,163 Z"
                    fill="url(#uetFlapNebula)"
                  />

                  {/* Subtle elliptical cosmic star orbit sweeping across the UET-blue flap */}
                  <path
                    d="M72,20 Q220,96 368,20"
                    fill="none"
                    stroke="#bae6fd"
                    strokeOpacity="0.32"
                    strokeWidth="1"
                  />
                  {/* Tiny colorful shooting-star dots flanking the top cosmic arc */}
                  <circle cx="116" cy="40" r="2.6" fill="#fde047" />
                  <circle cx="324" cy="40" r="2.6" fill="#d8b4fe" />
                  <circle cx="148" cy="74" r="2.1" fill="#fda4af" />
                  <circle cx="292" cy="74" r="2.1" fill="#86efac" />
                  <circle cx="220" cy="14" r="2.1" fill="#7dd3fc" />

                  {/* Crisp snow-white inner chevron trim */}
                  <path
                    d="M16,11 L220,155 L424,11"
                    fill="none"
                    stroke="url(#uetTopTrim)"
                    strokeOpacity="0.72"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                  />
                </svg>

                {/* Snow-Frosted Winter Blue-Spruce Pine Garlands + Hanging UET-Blue & Silver Baubles + Ice Fairy Lights! */}
                <WinterPineGarlandCorner className="absolute -top-1 -left-1 w-[112px] h-[84px] sm:w-[136px] sm:h-[102px] drop-shadow-[0_4px_8px_rgba(2,14,40,0.5)]" />
                <WinterPineGarlandCorner
                  flip
                  className="absolute -top-1 -right-1 w-[112px] h-[84px] sm:w-[136px] sm:h-[102px] drop-shadow-[0_4px_8px_rgba(2,14,40,0.5)]"
                />

                {/* Glowing Cosmic 5SS Header on Upper Flap (Directly honoring the 5SS Poster!) */}
                <div className="absolute top-3.5 sm:top-4 inset-x-0 text-center pointer-events-none">
                  <div className="text-[7.5px] sm:text-[8.5px] font-bold uppercase tracking-[0.28em] text-sky-200/90">
                    CÂU LẠC BỘ
                  </div>
                  <div className="display-editorial italic font-bold text-[19px] sm:text-[23px] cosmic-5ss-title leading-none mt-0.5">
                    Sinh viên 5 Tốt
                  </div>
                </div>

                {/* Frosted snowflakes twinkling on upper UET-blue flap */}
                <SnowflakeFiligree className="absolute top-12 left-[26%] w-6 h-6 text-white/30" />
                <SnowflakeFiligree className="absolute top-12 right-[26%] w-6 h-6 text-white/30" />

                {/* ADORABLE 5SS CHIBI GOLDEN STAR WEARING SANTA HAT + ROYAL UET-BLUE 5SS WAX SEAL AT FLAP V-TIP */}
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
                  {/* Blushing Golden 5SS Chibi Star wearing a plush Santa Hat peeking cheerfully atop the seal! */}
                  <ChibiStarSantaMascot className="w-[54px] h-[42px] sm:w-[64px] sm:h-[50px] -mb-[14px] sm:-mb-[16px] relative z-20" />

                  <div className="relative flex items-center justify-center">
                    <div
                      className="absolute w-[92px] h-[92px] sm:w-[106px] sm:h-[106px] rounded-full blur-md animate-wax-halo"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(186, 230, 253, 0.85) 0%, rgba(2, 132, 199, 0.42) 55%, rgba(0,0,0,0) 76%)',
                      }}
                    />
                    <WaxSeal5SSBlue className="relative z-10 w-[74px] h-[74px] sm:w-[86px] sm:h-[86px]" />
                  </div>
                </div>
              </div>

              {/* Interior Starry Glacier-Blue & Silver-White Silk Lining (revealed as 3D flap swings upward!) */}
              <div className="envelope-flap-lining absolute inset-0">
                <svg viewBox="0 0 440 176" preserveAspectRatio="none" className="w-full h-full">
                  <defs>
                    <linearGradient id="uetFrostSilkLining" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#004b87" />
                      <stop offset="52%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#f0f9ff" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,15 Q0,0 15,0 L425,0 Q440,0 440,15 L237,163 Q220,176 203,163 Z"
                    fill="url(#uetFrostSilkLining)"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M20,12 L220,152 L420,12"
                    fill="none"
                    stroke="#004b87"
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
