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

type EnvelopePhase = 'sealed' | 'aligning' | 'opening' | 'emerging';

/**
 * Interactive 360-degree 3D Royal Velvet-Crimson & 24K Gold-Foil Sealed Christmas Envelope.
 * - Starts tilted at an artistic sculptural 3D angle (rotateX 11deg, rotateY -18deg, rotateZ -3deg)
 * - Users can grab & freely spin/inspect BOTH front & back in full 3D with smooth inertial damping
 * - Clicking/tapping smoothly aligns the envelope, breaks the 5SS wax seal, swings open the 3D
 *   gold-lined top flap, and physically slides the bright cream Christmas Letter UP out of the pocket!
 */
export const SealedEnvelope3D: React.FC<SealedEnvelope3DProps> = ({ onOpened }) => {
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');
  const [isDragging, setIsDragging] = useState(false);

  const rigRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const openedRef = useRef(false);

  // Physics rotation state (degrees) — starts naturally angled in 3D!
  const rotState = useRef({
    // Current presentation rotation
    rx: 11,
    ry: -19,
    rz: -3.2,
    // Target rotation driven by drag / idle sway / open-alignment
    targetRx: 11,
    targetRy: -19,
    targetRz: -3.2,
    // Drag angular velocity for smooth Apple-style inertia after release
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
        // Apply silky momentum decay after user flicks the envelope
        if (Math.abs(st.velY) > 0.02 || Math.abs(st.velX) > 0.02) {
          st.targetRy += st.velY;
          st.targetRx = Math.max(-55, Math.min(55, st.targetRx + st.velX));
          st.velY *= 0.92;
          st.velX *= 0.92;
        } else if (!st.hasUserDragged && !reducedMotion) {
          // Gentle alive sculptural 3D showcase breathing at the tilted entrance pose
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

      // Reactive golden light reflection sweeping across the velvet foil as you rotate in 3D!
      if (sheenRef.current) {
        const spotX = 50 + Math.sin((st.ry * Math.PI) / 180) * 48;
        const spotY = 38 - Math.sin((st.rx * Math.PI) / 180) * 42;
        sheenRef.current.style.background = `radial-gradient(360px circle at ${spotX.toFixed(
          1
        )}% ${spotY.toFixed(1)}%, rgba(255, 240, 198, 0.28), rgba(255, 240, 198, 0) 64%)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const triggerOpenSequence = () => {
    if (openedRef.current) return;
    openedRef.current = true;

    // Start uploaded MP3 & festive chime immediately inside user click gesture!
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
    // Rotate smoothly to the nearest front-facing multiple of 360deg so the flap faces the viewer cleanly!
    const nearestFrontY = Math.round(st.ry / 360) * 360;
    st.targetRx = 7;
    st.targetRy = nearestFrontY;
    st.targetRz = 0;

    // Phase 1: Straighten to face viewer & lift wax seal
    setPhase('aligning');

    // Phase 2: Swing open 3D gold-lined top flap
    window.setTimeout(() => {
      setPhase('opening');
    }, 210);

    // Phase 3: Physically pull the bright cream Christmas letter UP & OUT of the burgundy envelope pocket!
    window.setTimeout(() => {
      setPhase('emerging');
    }, 560);

    // Phase 4: Seamless handoff into the full readable ClubWelcomeLetter
    window.setTimeout(() => {
      onOpened();
    }, 1180);
  };

  // Pointer drag-to-rotate 360° in 3D + crisp tap-to-open disambiguation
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

    // Crisp tap (<= 9px pointer travel) -> break the 5SS wax seal & open the envelope!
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
          'radial-gradient(circle at 50% 48%, rgba(4, 8, 22, 0.22) 0%, rgba(2, 5, 16, 0.72) 100%)',
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
        paddingBottom: 'max(20px, env(safe-area-inset-bottom))',
        paddingTop: 'max(20px, env(safe-area-inset-top))',
      }}
    >
      {/* Subtle ceremonial title above the floating 3D envelope */}
      <div
        className="mb-8 sm:mb-10 text-center transition-all duration-300 pointer-events-none"
        style={{
          opacity: phase === 'sealed' ? 1 : 0,
          transform: phase === 'sealed' ? 'translateY(0)' : 'translateY(-12px)',
        }}
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full iphone-xmas-glass-dock text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-amber-100/95">
          <Sparkles className="w-3 h-3 text-amber-300" />
          <span>CLB Sinh Viên 5 Tốt UET • Noel 2026</span>
        </div>
        <h1 className="display-editorial mt-2.5 text-[28px] sm:text-[38px] text-white drop-shadow-[0_4px_22px_rgba(2,6,23,0.9)]">
          <span className="italic font-normal text-amber-50/95">Thư Giáng Sinh </span>
          <span className="font-bold champagne-foil-text">Niêm Phong</span>
        </h1>
      </div>

      {/* 360° INTERACTIVE 3D ENVELOPE STAGE */}
      <div
        className={`envelope-3d-scene relative w-[min(88vw,450px)] aspect-[1.48/1] ${
          phase === 'sealed' && !isDragging ? 'animate-envelope-float' : ''
        }`}
      >
        {/* Warm candlelight & crimson luxury halo behind the envelope */}
        <div
          className="pointer-events-none absolute -inset-8 rounded-full blur-3xl transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(251, 198, 108, 0.32) 0%, rgba(185, 28, 44, 0.22) 48%, rgba(0,0,0,0) 74%)',
            opacity: isEmerging ? 0.1 : 0.92,
          }}
          aria-hidden="true"
        />

        {/* Interactive Drag & Tap 3D Container */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Phong bì thư Giáng sinh 3D CLB 5SS — Kéo để xoay 3D hoặc chạm để mở thư"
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
            transform: isEmerging ? 'translateY(82px) scale(0.95)' : 'translateY(0) scale(1)',
            opacity: isEmerging ? 0 : 1,
            transition: isEmerging
              ? 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1) 180ms, opacity 480ms ease-out 260ms'
              : 'none',
          }}
        >
          <div ref={rigRef} className="envelope-3d-rig w-full h-full">
            {/* ==================== PHYSICAL 3D GILDED GOLD PAPER THICKNESS EDGES (6px) ==================== */}
            {/* Top gilded edge */}
            <div
              className="envelope-gilded-edge pointer-events-none absolute left-[14px] right-[14px] top-0 h-[6px]"
              style={{ transform: 'translateY(-3px) rotateX(90deg)' }}
              aria-hidden="true"
            />
            {/* Bottom gilded edge */}
            <div
              className="envelope-gilded-edge pointer-events-none absolute left-[14px] right-[14px] bottom-0 h-[6px]"
              style={{ transform: 'translateY(3px) rotateX(-90deg)' }}
              aria-hidden="true"
            />
            {/* Left gilded edge */}
            <div
              className="envelope-gilded-edge pointer-events-none absolute top-[14px] bottom-[14px] left-0 w-[6px]"
              style={{ transform: 'translateX(-3px) rotateY(-90deg)' }}
              aria-hidden="true"
            />
            {/* Right gilded edge */}
            <div
              className="envelope-gilded-edge pointer-events-none absolute top-[14px] bottom-[14px] right-0 w-[6px]"
              style={{ transform: 'translateX(3px) rotateY(90deg)' }}
              aria-hidden="true"
            />

            {/* ==================== REVERSE SIDE (ADDRESS & POSTAGE STAMP FACE — VISIBLE ON 180° SPIN!) ==================== */}
            <div
              className="envelope-face-hidden envelope-3d-velvet pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[22px] p-3.5 sm:p-5 flex flex-col justify-between"
              style={{ transform: 'rotateY(180deg) translateZ(3.2px)' }}
              aria-hidden="true"
            >
              {/* Double 24K antique-gold inner filigree frame */}
              <div className="pointer-events-none absolute inset-2.5 rounded-[14px] border border-amber-200/35" />
              <div className="pointer-events-none absolute inset-3.5 rounded-[11px] border border-amber-200/15" />

              {/* Top row: Official 5SS Logo Medallion + Vintage Gold Star Postage Stamp */}
              <div className="relative z-10 flex items-start justify-between gap-2 px-1 pt-0.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl p-[1.5px] bg-gradient-to-br from-amber-200 via-amber-400 to-amber-700 shadow-md">
                    <img
                      src="/images/5ss-logo.jpg"
                      alt=""
                      className="w-full h-full object-cover rounded-[10px]"
                    />
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-100/80 leading-snug">
                    CLB Sinh Viên 5 Tốt
                    <span className="block text-amber-200/60 tracking-[0.14em]">VNU • UET</span>
                  </div>
                </div>

                <div className="scale-[0.82] sm:scale-95 origin-top-right">
                  <ChristmasPostageStamp type="star" hex="#F59E0B" label="5SS • 2026" />
                </div>
              </div>

              {/* Center cream-ivory gold-bordered address plaque */}
              <div className="relative z-10 mx-auto w-[84%] rounded-xl px-4 py-2.5 sm:py-3 text-center bg-[#fffbf0]/95 border border-amber-500/65 shadow-[0_6px_18px_rgba(24,4,8,0.45)]">
                <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-red-900/70">
                  Kính gửi
                </div>
                <div className="display-editorial italic text-[18px] sm:text-[21px] font-bold text-[#3b1c12] leading-snug mt-0.5">
                  Đại Gia Đình 5SS UET
                </div>
                <div className="text-[9.5px] text-amber-900/70 font-medium mt-0.5">
                  Xuân Thủy • Hòa Lạc — Giáng Sinh 2026
                </div>
              </div>

              {/* Subtle bottom golden ornament flourish */}
              <div className="relative z-10 flex items-center justify-center gap-2 opacity-75 pb-0.5">
                <div className="h-px w-12 bg-gradient-to-r from-transparent to-amber-300/60" />
                <Sparkles className="w-3 h-3 text-amber-200" />
                <div className="h-px w-12 bg-gradient-to-l from-transparent to-amber-300/60" />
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

            {/* ==================== REAL CREAM CHRISTMAS LETTER CHUI TỪ TRONG PHONG BÌ RA! ==================== */}
            <div
              className="envelope-face-hidden pointer-events-none left-[6%] right-[6%] top-[9%] bottom-[8%] rounded-[14px] xmas-club-letter-paper overflow-hidden"
              style={{
                position: 'absolute',
                transform: isEmerging
                  ? 'translateZ(3.25px) translateY(-86%) scale(1.09)'
                  : isFlapOpen
                  ? 'translateZ(3.25px) translateY(-18%) scale(1.01)'
                  : 'translateZ(3.25px) translateY(3%) scale(0.97)',
                opacity: isFlapOpen ? 1 : 0,
                transition:
                  'transform 660ms cubic-bezier(0.19, 1, 0.22, 1), opacity 220ms ease-out',
                boxShadow: '0 -10px 30px rgba(15, 6, 6, 0.35)',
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

            {/* ==================== FRONT VELVET-CRIMSON POCKET FLAPS (SITS IN FRONT OF RISING LETTER!) ==================== */}
            <div
              className="envelope-face-hidden pointer-events-none absolute inset-0 rounded-[20px] sm:rounded-[22px] overflow-hidden"
              style={{ transform: 'translateZ(3.65px)' }}
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 450 304"
                preserveAspectRatio="none"
                className="w-full h-full"
              >
                <defs>
                  <linearGradient id="velvetLeft" x1="0%" y1="0%" x2="100%" y2="55%">
                    <stop offset="0%" stopColor="#8f1827" />
                    <stop offset="100%" stopColor="#580a14" />
                  </linearGradient>
                  <linearGradient id="velvetRight" x1="100%" y1="0%" x2="0%" y2="55%">
                    <stop offset="0%" stopColor="#881624" />
                    <stop offset="100%" stopColor="#500912" />
                  </linearGradient>
                  <linearGradient id="velvetBottom" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#a01c2c" />
                    <stop offset="52%" stopColor="#771220" />
                    <stop offset="100%" stopColor="#4c0913" />
                  </linearGradient>
                  <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fef3c7" />
                    <stop offset="48%" stopColor="#f5c96a" />
                    <stop offset="100%" stopColor="#b87d28" />
                  </linearGradient>
                  <linearGradient id="silkRibbon" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#fef08a" stopOpacity="0.92" />
                    <stop offset="50%" stopColor="#eab959" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#a36818" stopOpacity="0.92" />
                  </linearGradient>
                </defs>

                {/* Left & Right velvet triangular side flaps */}
                <polygon points="0,0 222,154 0,304" fill="url(#velvetLeft)" />
                <polygon points="450,0 228,154 450,304" fill="url(#velvetRight)" />

                {/* Deep shadow cast along bottom overlapping flap crease */}
                <polygon
                  points="0,304 225,126 450,304"
                  fill="rgba(22, 2, 6, 0.42)"
                  transform="translate(0, -4)"
                />
                {/* Bottom overlapping velvet pocket flap */}
                <polygon
                  points="0,304 225,134 450,304"
                  fill="url(#velvetBottom)"
                  stroke="url(#goldFoil)"
                  strokeOpacity="0.72"
                  strokeWidth="1.5"
                />

                {/* Horizontal luxury satin champagne-gold silk ribbon band across the envelope */}
                <rect x="0" y="154" width="450" height="16" fill="url(#silkRibbon)" opacity="0.9" />
                <line x1="0" y1="156.5" x2="450" y2="156.5" stroke="#fffbeb" strokeOpacity="0.55" strokeWidth="0.9" />
                <line x1="0" y1="167.5" x2="450" y2="167.5" stroke="#78350f" strokeOpacity="0.45" strokeWidth="0.9" />

                {/* Inner 24K gold-foil ornamental border & corner celestial filigree stars */}
                <rect
                  x="11"
                  y="11"
                  width="428"
                  height="282"
                  rx="13"
                  fill="none"
                  stroke="url(#goldFoil)"
                  strokeOpacity="0.42"
                  strokeWidth="1.1"
                />
                {/* Fine gold V-piping echoing the lower flap fold */}
                <path
                  d="M22,291 L225,152 L428,291"
                  fill="none"
                  stroke="url(#goldFoil)"
                  strokeOpacity="0.34"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                {/* Tiny corner gold star ornaments */}
                <circle cx="24" cy="24" r="2" fill="#fde68a" opacity="0.7" />
                <circle cx="426" cy="24" r="2" fill="#fde68a" opacity="0.7" />
                <circle cx="426" cy="280" r="2" fill="#fde68a" opacity="0.7" />
              </svg>

              {/* Botanical Holly & Crimson Berries tucked at Bottom-Left */}
              <HollyCornerSprig className="absolute bottom-2.5 left-3 w-20 h-14 sm:w-24 sm:h-16 opacity-95 -rotate-6 drop-shadow-[0_3px_6px_rgba(20,2,6,0.45)]" />

              {/* Embossed 24K Gold Foil Calligraphy on Lower Velvet Flap */}
              <div className="absolute bottom-4 sm:bottom-5 inset-x-0 text-center px-6">
                <div className="display-editorial italic text-[14.5px] sm:text-[17px] font-semibold text-amber-100 drop-shadow-[0_1px_4px_rgba(30,4,10,0.75)]">
                  Thư Giáng Sinh Đặc Biệt • 5SS UET
                </div>
                <div className="text-[8.5px] sm:text-[9.5px] font-semibold uppercase tracking-[0.24em] text-amber-200/70 mt-0.5">
                  Xuân Thủy • Hòa Lạc • 25.12.2026
                </div>
              </div>

              {/* Dynamic gold specular sheen driven smoothly by 3D rotation angle */}
              <div ref={sheenRef} className="absolute inset-0 rounded-[20px] sm:rounded-[22px]" />
            </div>

            {/* ==================== HINGED 3D TOP VELVET FLAP + 24K GOLD LINING + 5SS WAX SEAL ==================== */}
            <div
              className={`envelope-flap-pivot pointer-events-none absolute left-0 right-0 top-0 h-[59%] ${
                isFlapOpen ? 'envelope-flap-open' : ''
              }`}
              style={{
                transform: isFlapOpen ? undefined : 'translateZ(4.2px) rotateX(0deg)',
              }}
              aria-hidden="true"
            >
              {/* Exterior Velvet-Crimson Top Flap with 24K Gold Foil Piping */}
              <div className="envelope-face-hidden absolute inset-0">
                <svg
                  viewBox="0 0 450 180"
                  preserveAspectRatio="none"
                  className="w-full h-full drop-shadow-[0_10px_18px_rgba(24,3,8,0.52)]"
                >
                  <defs>
                    <linearGradient id="velvetTopFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#a81f30" />
                      <stop offset="58%" stopColor="#7c1220" />
                      <stop offset="100%" stopColor="#560a15" />
                    </linearGradient>
                    <linearGradient id="topGoldEdge" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fef9c3" />
                      <stop offset="50%" stopColor="#f5c96a" />
                      <stop offset="100%" stopColor="#b87d28" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,18 Q0,0 18,0 L432,0 Q450,0 450,18 L242,167 Q225,180 208,167 Z"
                    fill="url(#velvetTopFlap)"
                    stroke="url(#topGoldEdge)"
                    strokeWidth="1.8"
                  />
                  {/* Delicate gold-foil inner chevron trim */}
                  <path
                    d="M18,12 L225,158 L432,12"
                    fill="none"
                    stroke="url(#topGoldEdge)"
                    strokeOpacity="0.58"
                    strokeWidth="1.15"
                    strokeDasharray="4 3"
                  />
                  {/* Tiny engraved gold 4-point star above seal */}
                  <path
                    d="M225,44 L228,52 L236,55 L228,58 L225,66 L222,58 L214,55 L222,52 Z"
                    fill="#fde68a"
                    opacity="0.72"
                  />
                </svg>

                {/* EMBOSSED 3D 5SS WAX SEAL AT THE FLAP V-TIP */}
                <div
                  className="absolute left-1/2 -bottom-[26px] sm:-bottom-[30px] -translate-x-1/2 flex items-center justify-center"
                  style={{
                    transform: isSealBroken
                      ? 'translateX(-50%) translateZ(14px) scale(1.16)'
                      : 'translateX(-50%) translateZ(4px) scale(1)',
                    opacity: isSealBroken ? 0 : 1,
                    transition:
                      'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out',
                  }}
                >
                  <div
                    className="absolute w-[92px] h-[92px] sm:w-[106px] sm:h-[106px] rounded-full blur-md animate-wax-halo"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(253, 224, 128, 0.72) 0%, rgba(220, 38, 38, 0.32) 55%, rgba(0,0,0,0) 76%)',
                    }}
                  />
                  <WaxSeal5SS className="relative w-[78px] h-[78px] sm:w-[90px] sm:h-[90px]" />
                </div>
              </div>

              {/* Interior 24K Champagne-Gold Foil Lining (revealed as the 3D flap swings upward!) */}
              <div className="envelope-flap-lining absolute inset-0">
                <svg viewBox="0 0 450 180" preserveAspectRatio="none" className="w-full h-full">
                  <defs>
                    <linearGradient id="goldSilkLining" x1="50%" y1="0%" x2="50%" y2="100%">
                      <stop offset="0%" stopColor="#d4983a" />
                      <stop offset="55%" stopColor="#f5d08a" />
                      <stop offset="100%" stopColor="#fef3c7" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,18 Q0,0 18,0 L432,0 Q450,0 450,18 L242,167 Q225,180 208,167 Z"
                    fill="url(#goldSilkLining)"
                    stroke="#fef08a"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M22,14 L225,156 L428,14"
                    fill="none"
                    stroke="#92400e"
                    strokeOpacity="0.32"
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
