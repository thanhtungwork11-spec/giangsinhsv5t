import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, RefreshCw, Share2, Sparkles, Star, X } from 'lucide-react';
import { CLUB_COMMON_MESSAGE, COLOR_THEMES, DEPARTMENTS, pickFortuneForName } from '../data/clubData';
import { soundEngine } from '../lib/soundEngine';
import { MemberProfile } from '../types';

interface GreetingCardModalProps {
  profile: MemberProfile;
  onProceedToTree: () => void;
  onClose?: () => void;
}

export const GreetingCardModal: React.FC<GreetingCardModalProps> = ({
  profile,
  onProceedToTree,
  onClose,
}) => {
  const [fortuneOffset, setFortuneOffset] = useState(0);
  const [isMorphingFortune, setIsMorphingFortune] = useState(false);
  const [copied, setCopied] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const dept = DEPARTMENTS[profile.department] || DEPARTMENTS['doi-ngoai'];
  const displayName = profile.name.trim() || 'Ngôi sao 5SS';
  const fortune = pickFortuneForName(displayName, fortuneOffset);
  const fortuneTheme = COLOR_THEMES[fortune.colorTheme];

  // Spring-damped 3D cursor parallax + specular foil sheen (Emil Kowalski & Apple fluid motion)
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
    let spotY = 20;
    let curSpotX = 50;
    let curSpotY = 20;
    let rafId: number | null = null;

    const tick = () => {
      curX += (targetX - curX) * 0.12;
      curY += (targetY - curY) * 0.12;
      curSpotX += (spotX - curSpotX) * 0.14;
      curSpotY += (spotY - curSpotY) * 0.14;

      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(1200px) rotateX(${curX.toFixed(
          2
        )}deg) rotateY(${curY.toFixed(2)}deg)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.background = `radial-gradient(480px circle at ${curSpotX.toFixed(
          1
        )}% ${curSpotY.toFixed(1)}%, rgba(255, 244, 214, 0.11), rgba(255, 255, 255, 0) 65%)`;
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
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const el = cardRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width; // 0..1
      const ny = (e.clientY - rect.top) / rect.height; // 0..1
      targetY = (nx - 0.5) * 6.5;
      targetX = (0.5 - ny) * 5.2;
      spotX = nx * 100;
      spotY = ny * 100;
      startTick();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      spotX = 50;
      spotY = 15;
      startTick();
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Blur-masked crossfade when drawing a new 2027 Star Oracle
  const handleRedrawFortune = () => {
    if (isMorphingFortune) return;
    soundEngine.playOrnamentSelectSfx();
    setIsMorphingFortune(true);
    window.setTimeout(() => {
      setFortuneOffset((prev) => prev + 1);
      setIsMorphingFortune(false);
    }, 150);
  };

  const handleShareCard = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('ten', displayName);
    url.searchParams.set('ban', profile.department);
    navigator.clipboard?.writeText(url.toString()).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    });
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(4, 8, 22, 0.38) 0%, rgba(2, 5, 16, 0.78) 100%)',
      }}
    >
      <div
        ref={cardRef}
        className="relative w-full max-w-[580px] rounded-[30px] liquid-glass-monolith px-6 py-6 sm:px-9 sm:py-8 animate-materialize max-h-[92vh] overflow-y-auto cosmic-scroll"
      >
        {/* Dynamic foil specular sheen following pointer */}
        <div
          ref={sheenRef}
          className="pointer-events-none absolute inset-0 rounded-[30px] transition-opacity duration-300"
          aria-hidden="true"
        />

        {/* Double-hairline inner gold stationery border */}
        <div
          className="pointer-events-none absolute inset-2.5 rounded-[22px] border border-amber-200/[0.12]"
          aria-hidden="true"
        />

        {/* Top Bar: Department Crest Pill & Close Button */}
        <div className="relative flex items-center justify-between gap-3 mb-5 animate-stagger-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.12]">
            <Star
              className="w-3.5 h-3.5 shrink-0"
              style={{ color: dept.accentHex, fill: dept.accentHex }}
            />
            <span className="text-[11.5px] font-medium text-slate-200">
              {dept.name} <span className="text-slate-500 mx-1">•</span>{' '}
              <span className="text-amber-200/90">{dept.criterionTag}</span>
            </span>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng thiệp"
              className="tactile-press w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Editorial Serif Salutation */}
        <div className="relative animate-stagger-1">
          <div className="text-[11px] uppercase tracking-[0.22em] text-amber-200/70 font-medium">
            Thiệp Giáng Sinh &amp; Chào Xuân 2027
          </div>
          <h2 className="display-editorial mt-1.5 text-[32px] sm:text-[38px] text-white">
            <span className="italic font-normal text-amber-50/90">Thân gửi </span>
            <span className="font-bold champagne-foil-text">{displayName},</span>
          </h2>
        </div>

        {/* Main Letter Body — Clean Editorial Prose on Translucent Obsidian */}
        <div className="relative mt-4 space-y-3.5 animate-stagger-2">
          <p className="text-[14px] sm:text-[14.5px] text-slate-100/95 leading-[1.72]">
            {dept.personalGreeting(displayName)}
          </p>

          <blockquote
            className="pl-3.5 py-0.5 border-l-2 text-[12.5px] italic text-slate-300/90 leading-relaxed"
            style={{ borderColor: `${dept.accentHex}88` }}
          >
            “{dept.rolePraise}”
          </blockquote>

          <p className="text-[12.5px] text-slate-300/80 leading-relaxed pt-1">
            {CLUB_COMMON_MESSAGE}
          </p>
        </div>

        {/* Perforated Gold-Foil Ticket Divider */}
        <div className="relative my-5 flex items-center gap-3" aria-hidden="true">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-200/25 to-amber-200/25" />
          <Sparkles className="w-3.5 h-3.5 text-amber-300/60" />
          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-200/25 to-amber-200/25" />
        </div>

        {/* Interactive 2027 5-Tot Star Oracle Foil Stub */}
        <div
          className="relative rounded-2xl px-4 py-3.5 border animate-stagger-3"
          style={{
            background: `linear-gradient(135deg, rgba(8, 12, 28, 0.72) 0%, rgba(16, 21, 46, 0.56) 100%)`,
            borderColor: `${fortuneTheme.hex}45`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), 0 8px 28px -8px ${fortuneTheme.glowRgba}`,
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: fortuneTheme.hex,
                  boxShadow: `0 0 8px ${fortuneTheme.hex}`,
                }}
              />
              <span
                className="text-[10.5px] font-bold uppercase tracking-[0.16em]"
                style={{ color: fortuneTheme.hex }}
              >
                Quẻ Sao 2027 • {fortune.criterion}
              </span>
            </div>

            <button
              type="button"
              onClick={handleRedrawFortune}
              className="tactile-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-medium text-slate-200 cursor-pointer"
            >
              <RefreshCw
                className={`w-3 h-3 text-amber-300 transition-transform duration-200 ${
                  isMorphingFortune ? 'rotate-180' : ''
                }`}
              />
              <span>Gieo quẻ khác</span>
            </button>
          </div>

          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
            style={{
              opacity: isMorphingFortune ? 0.25 : 1,
              filter: isMorphingFortune ? 'blur(3px)' : 'blur(0px)',
              transform: isMorphingFortune ? 'scale(0.985)' : 'scale(1)',
              transition:
                'opacity 150ms var(--ease-out), filter 150ms var(--ease-out), transform 150ms var(--ease-out)',
            }}
          >
            <div>
              <div className="display-editorial text-[20px] font-bold text-white leading-tight">
                {fortune.title}
              </div>
              <p className="text-[12px] text-slate-300/90 mt-1 leading-relaxed">
                {fortune.prediction}
              </p>
            </div>

            <div
              className="shrink-0 self-start sm:self-center px-3 py-1.5 rounded-xl text-[11.5px] font-semibold border whitespace-nowrap"
              style={{
                color: fortuneTheme.hex,
                borderColor: `${fortuneTheme.hex}44`,
                backgroundColor: 'rgba(4, 7, 19, 0.65)',
              }}
            >
              {fortune.luckyMetric}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="relative mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 animate-stagger-4">
          <button
            type="button"
            onClick={handleShareCard}
            className="tactile-press h-11 px-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] text-[12.5px] font-medium text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span className="text-emerald-300">Đã chép link thiệp</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-amber-200/85" />
                <span>Chép link thiệp</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onProceedToTree}
            className="btn-champagne-gold flex-1 h-11 px-6 rounded-2xl font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 cursor-pointer group"
          >
            <span>Bước Vào Cây Thông Điều Ước</span>
            <ArrowRight className="w-4 h-4 text-amber-950/85 transition-transform duration-150 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
