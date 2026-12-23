import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { CLUB_COMMON_MESSAGE } from '../data/clubData';
import { soundEngine } from '../lib/soundEngine';
import {
  ChristmasPostageStamp,
  HollyCornerSprig,
  SantaHatBadge,
} from './ChristmasLetterDecor';

interface ClubWelcomeLetterProps {
  recipientName?: string;
  isFirstVisit: boolean;
  onEnterTree: () => void;
}

/**
 * Collector's Edition Vintage Christmas Letter from CLB Sinh Viên 5 Tốt UET (5SS).
 * Pops up with a gentle stationery unfold transition when opening the web,
 * replacing the old name form + fortune card with a single warm, memorable club greeting.
 */
export const ClubWelcomeLetter: React.FC<ClubWelcomeLetterProps> = ({
  recipientName,
  isFirstVisit,
  onEnterTree,
}) => {
  const [isClosing, setIsClosing] = useState(false);
  const [ruledLinePositions, setRuledLinePositions] = useState<number[]>([]);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const letterBodyRef = useRef<HTMLDivElement | null>(null);

  /**
   * Auto-align ruled stationery lines to the exact rendered text line boxes
   * across iOS, Android, desktop, mixed fonts, and dynamic zoom/text-scaling.
   */
  const syncRuledLines = useCallback(() => {
    const container = letterBodyRef.current;
    if (!container || typeof document === 'undefined') return;

    const containerRect = container.getBoundingClientRect();
    if (containerRect.height === 0) return;

    // Compensate for any active CSS transform scale (e.g. entrance animation / 3D tilt)
    const scaleY =
      container.offsetHeight > 0 ? containerRect.height / container.offsetHeight : 1;

    const rawBottoms: number[] = [];
    const paragraphs = container.querySelectorAll('p');

    paragraphs.forEach((p) => {
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        const text = node.textContent;
        if (text && text.trim().length > 0) {
          const range = document.createRange();
          range.selectNodeContents(node);
          const rects = range.getClientRects();
          for (let i = 0; i < rects.length; i += 1) {
            const rect = rects[i];
            if (rect.width >= 1 && rect.height >= 1) {
              const relativeBottom = (rect.bottom - containerRect.top) / scaleY;
              rawBottoms.push(relativeBottom);
            }
          }
        }
        node = walker.nextNode();
      }
    });

    if (rawBottoms.length === 0) {
      setRuledLinePositions([]);
      return;
    }

    rawBottoms.sort((a, b) => a - b);

    // Merge rects belonging to the same visual line (within 8px) and add subtle 2px breathing room below baseline
    const merged: number[] = [];
    for (const y of rawBottoms) {
      if (merged.length === 0 || y - merged[merged.length - 1] > 8) {
        merged.push(y);
      } else {
        merged[merged.length - 1] = Math.max(merged[merged.length - 1], y);
      }
    }

    const aligned = merged.map((y) => Math.round((y + 2) * 2) / 2);
    setRuledLinePositions((prev) => {
      if (
        prev.length === aligned.length &&
        prev.every((val, idx) => Math.abs(val - aligned[idx]) < 0.5)
      ) {
        return prev;
      }
      return aligned;
    });
  }, []);

  useLayoutEffect(() => {
    syncRuledLines();

    const container = letterBodyRef.current;
    let resizeObserver: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncRuledLines();
      });
      resizeObserver.observe(container);
    }

    // Re-align once custom webfonts (e.g. Cormorant Garamond) finish loading
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) syncRuledLines();
      });
    }

    // Re-align after entrance animation settles & on viewport orientation/resize
    const settleTimer = window.setTimeout(syncRuledLines, 520);
    window.addEventListener('resize', syncRuledLines);

    return () => {
      cancelled = true;
      window.clearTimeout(settleTimer);
      window.removeEventListener('resize', syncRuledLines);
      resizeObserver?.disconnect();
    };
  }, [syncRuledLines, recipientName]);

  // Subtle physical spring tilt & warm paper light sheen on desktop pointers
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
        )}% ${curSpotY.toFixed(1)}%, rgba(255, 255, 255, 0.42), rgba(255, 248, 225, 0) 64%)`;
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
      targetY = (nx - 0.5) * 4.2;
      targetX = (0.5 - ny) * 3.4;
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
      // Trigger audio synchronously inside user click gesture for desktop & iOS Safari compatibility
      void soundEngine.startHolidayMusic();
    }
    // Launch the horizontal blizzard transition on the very same frame (zero latency!)
    onEnterTree();
  };

  const cleanName = recipientName?.trim();
  const salutation = cleanName
    ? `Thân gửi ${cleanName} & đại gia đình 5SS,`
    : 'Thân gửi các ngôi sao đại gia đình 5SS,';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(4, 8, 22, 0.34) 0%, rgba(2, 5, 16, 0.72) 100%)',
        backdropFilter: 'blur(2.5px)',
        WebkitBackdropFilter: 'blur(2.5px)',
        paddingBottom: 'max(10px, env(safe-area-inset-bottom))',
        paddingTop: 'max(10px, env(safe-area-inset-top))',
        opacity: isClosing ? 0 : 1,
        transition: 'opacity 460ms var(--ease-drawer) 120ms',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleTriggerClose();
      }}
    >
      <article
        ref={cardRef}
        className="relative w-full max-w-[540px] rounded-[20px] sm:rounded-[26px] xmas-club-letter-paper overflow-hidden animate-club-letter-in max-h-[90dvh] sm:max-h-[92vh] flex flex-col"
        style={{
          WebkitTextSizeAdjust: '100%',
          transform: isClosing ? 'translateX(44px) scale(0.95) rotate(1.2deg)' : undefined,
          filter: isClosing ? 'blur(7px)' : undefined,
          opacity: isClosing ? 0 : undefined,
          transition: isClosing
            ? 'transform 460ms var(--ease-drawer) 100ms, opacity 400ms var(--ease-drawer) 120ms, filter 400ms var(--ease-drawer) 100ms'
            : undefined,
        }}
      >
        {/* Warm interactive paper specular sheen */}
        <div
          ref={sheenRef}
          className="pointer-events-none absolute inset-0 z-10 rounded-[20px] sm:rounded-[26px]"
          aria-hidden="true"
        />

        {/* Top Collector's Edition Airmail Ribbon Trim */}
        <div className="h-[6px] w-full xmas-airmail-stripe shrink-0" aria-hidden="true" />

        {/* Double Antique-Gold Inner Stationery Frame with Subtle Corner Filigree Dots */}
        <div
          className="pointer-events-none absolute inset-2.5 sm:inset-3 top-[15px] bottom-[15px] sm:top-[17px] sm:bottom-[17px] rounded-[16px] sm:rounded-[18px] border border-amber-800/20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-[14px] sm:inset-[17px] top-[19px] bottom-[19px] sm:top-[22px] sm:bottom-[22px] rounded-[12px] sm:rounded-[14px] border border-amber-700/10"
          aria-hidden="true"
        />

        {/* Subtle Close Button (36px tap target on mobile, stays reachable while scrolling) */}
        <button
          type="button"
          onClick={handleTriggerClose}
          aria-label="Đóng lá thư chúc mừng"
          className="tactile-press absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-[#fdf6e7]/90 sm:bg-amber-950/[0.08] hover:bg-amber-950/[0.15] text-amber-950/75 hover:text-amber-950 border border-amber-900/10 sm:border-transparent shadow-sm sm:shadow-none flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scrollable Inner Letter Content */}
        <div className="relative z-10 px-4 pt-5 pb-6 sm:px-9 sm:pt-8 sm:pb-7 overflow-y-auto overscroll-contain cosmic-scroll">
          {/* Botanical Holly & Pine Sprig in Top-Left Corner (scrolls naturally with letter on mobile) */}
          <HollyCornerSprig className="pointer-events-none absolute top-1.5 left-2 sm:top-2 sm:left-3 w-[56px] h-[38px] sm:w-24 sm:h-16 opacity-90 sm:opacity-95" />

          {/* Header: Official 5SS Crest Title + Special Gold Star Stamp */}
          <div className="flex items-start justify-between gap-2 sm:gap-3 pr-9 sm:pr-7 animate-stagger-1">
            <div className="pt-4 pl-5 sm:pt-3.5 sm:pl-6 min-w-0">
              <div className="text-[9px] sm:text-[10.5px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.24em] text-red-800/80">
                CLB Sinh Viên 5 Tốt UET • 5SS
              </div>
              <h1 className="display-editorial text-[24px] sm:text-[36px] font-bold text-[#3b1c12] leading-[1.08] mt-1">
                Thư Chúc Mừng
                <span className="block italic font-semibold text-red-800">Giáng Sinh 2026</span>
              </h1>
            </div>

            <div className="scale-[0.78] sm:scale-100 origin-top-right shrink-0 mt-0.5 sm:mt-0">
              <ChristmasPostageStamp type="star" hex="#F59E0B" label="5SS • 2026" />
            </div>
          </div>

          {/* Delicate Ornamental Gold Divider */}
          <div className="my-2.5 sm:my-4 flex items-center gap-3 animate-stagger-1" aria-hidden="true">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-800/25 to-amber-800/25" />
            <Sparkles className="w-3.5 h-3.5 text-amber-700/60" />
            <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-800/25 to-amber-800/25" />
          </div>

          {/* Warm Salutation & Heartfelt Club Holiday Letter with Auto-Aligned Ruled Lines */}
          <div className="animate-stagger-2">
            <p className="display-editorial italic text-[17px] sm:text-[22px] font-semibold text-red-900/90 mb-1.5 sm:mb-2">
              {salutation}
            </p>

            <div ref={letterBodyRef} className="relative px-0.5 sm:px-1 py-0.5 space-y-3 sm:space-y-3.5">
              {/* Auto-measured golden ruled lines synced to every rendered line of text */}
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {ruledLinePositions.map((top, idx) => (
                  <span
                    key={`${idx}-${top}`}
                    className="block absolute left-0 right-0 h-px bg-[#a17234]/[0.18]"
                    style={{ top: `${top}px` }}
                  />
                ))}
              </div>

              <p className="relative text-[13.5px] sm:text-[15px] text-[#2b1a12] !leading-[27px] sm:!leading-[31px]">
                {CLUB_COMMON_MESSAGE}
              </p>
              <p className="relative display-editorial italic text-[13px] sm:text-[14px] tracking-normal text-[#43291b] !leading-[27px] sm:!leading-[31px]">
                Chúc bạn một đêm Noel thật nhiều niềm vui, kỳ thi cuối kỳ rực rỡ điểm cao và đừng quên
                treo một quả châu điều ước lên Cây thông 5SS nhé!
              </p>
            </div>
          </div>

          {/* Signature Row with Official 5SS Cosmic Logo Badge */}
          <div className="mt-4 mb-5 sm:mt-5 sm:mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-4 animate-stagger-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              <div className="relative w-[50px] h-[50px] sm:w-[76px] sm:h-[76px] shrink-0 rounded-xl sm:rounded-2xl p-[2px] bg-gradient-to-br from-amber-300 via-amber-500 to-amber-800 shadow-[0_8px_20px_rgba(69,26,12,0.3)]">
                <img
                  src="/images/5ss-logo.jpg"
                  alt="Logo CLB Sinh viên 5 Tốt UET"
                  className="w-full h-full object-cover rounded-[10px] sm:rounded-[14px]"
                />
              </div>
              <div className="text-[9.5px] sm:text-[10.5px] leading-snug text-amber-950/65 uppercase tracking-[0.11em] sm:tracking-[0.14em] font-semibold min-w-0">
                CLB Sinh viên 5 tốt
                <span className="block text-red-900/75 mt-0.5 normal-case tracking-normal italic font-medium text-[11px] sm:text-[11.5px] leading-snug break-words">
                  Hợp tác - Dẫn dắt - Tài năng - Toả sáng
                </span>
              </div>
            </div>

            <div className="text-right shrink-0 self-end sm:self-auto">
              <div className="display-editorial italic text-[13px] sm:text-[14px] text-amber-950/60">
                Thương mến,
              </div>
              <div className="display-editorial italic text-[18px] sm:text-[22px] font-bold text-red-900 leading-tight">
                Đại gia đình 5SS UET
              </div>
            </div>
          </div>

          {/* Festive Crimson-Gold CTA Button with Mini Santa Hat */}
          <div className="pt-1 pb-1 flex justify-center animate-stagger-4">
            <button
              type="button"
              onClick={handleTriggerClose}
              className="santa-hat-trigger btn-xmas-crimson relative w-full sm:w-auto sm:min-w-[300px] min-h-[46px] sm:min-h-[48px] px-4 sm:px-7 rounded-full font-semibold text-[13px] sm:text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer overflow-visible whitespace-nowrap group"
            >
              <SantaHatBadge className="absolute -top-[16px] -left-[4px] sm:-top-[18px] sm:-left-[10px] w-[38px] h-[30px] sm:w-[42px] sm:h-[34px] z-20" />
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

        {/* Bottom Collector's Edition Airmail Ribbon Trim */}
        <div className="h-[6px] w-full xmas-airmail-stripe shrink-0" aria-hidden="true" />
      </article>
    </div>
  );
};
