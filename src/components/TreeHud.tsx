import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  MailOpen,
  Search,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { COLOR_THEMES } from '../data/clubData';
import { soundEngine } from '../lib/soundEngine';
import { DepartmentId, WishItem } from '../types';
import {
  ChristmasPostageStamp,
  HollyCornerSprig,
  SantaHatBadge,
} from './ChristmasLetterDecor';

interface TreeHudProps {
  wishes: WishItem[];
  selectedWish: WishItem | null;
  filterDepartment: DepartmentId | 'all';
  searchQuery: string;
  highQualityEffects: boolean;
  onChangeFilter: (dept: DepartmentId | 'all') => void;
  onChangeSearch: (q: string) => void;
  onToggleEffects: () => void;
  onOpenGreetingCard: () => void;
  onOpenCreateWish: () => void;
  onSelectWish: (wish: WishItem | null) => void;
  onHeartWish: (wishId: string) => void;
}

export const TreeHud: React.FC<TreeHudProps> = ({
  wishes,
  selectedWish,
  searchQuery,
  highQualityEffects,
  onChangeSearch,
  onToggleEffects,
  onOpenGreetingCard,
  onOpenCreateWish,
  onSelectWish,
  onHeartWish,
}) => {
  const [isPlaying, setIsPlaying] = useState(soundEngine.isPlaying);
  const [volume, setVolume] = useState(soundEngine.volume);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [heartedIds, setHeartedIds] = useState<Set<string>>(new Set());
  const [isFlippingLetter, setIsFlippingLetter] = useState(false);
  const swipeStartXRef = React.useRef<number | null>(null);

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setIsPlaying(soundEngine.isPlaying);
      setVolume(soundEngine.volume);
    });
  }, []);

  const filteredWishes = wishes.filter((w) => {
    const q = searchQuery.trim().toLowerCase();
    return !q || w.author_name.toLowerCase().includes(q) || w.message.toLowerCase().includes(q);
  });

  const hasActiveSearch = searchQuery.trim().length > 0;
  const isAudioActive = isPlaying && volume > 0.02;

  const handleToggleSound = () => {
    if (!soundEngine.isPlaying) {
      if (soundEngine.volume <= 0.02) soundEngine.setVolume(0.55);
      soundEngine.startHolidayMusic();
    } else if (soundEngine.volume <= 0.02) {
      soundEngine.setVolume(0.55);
    } else {
      soundEngine.togglePlay();
    }
  };

  const handleStepWish = (dir: -1 | 1) => {
    if (!selectedWish || wishes.length === 0) return;
    soundEngine.playOrnamentSelectSfx();
    const pool = filteredWishes.length > 0 ? filteredWishes : wishes;
    const idx = pool.findIndex((w) => w.id === selectedWish.id);
    const baseIdx = idx === -1 ? 0 : idx;
    const nextIdx = (baseIdx + dir + pool.length) % pool.length;

    setIsFlippingLetter(true);
    window.setTimeout(() => {
      onSelectWish(pool[nextIdx]);
      setIsFlippingLetter(false);
    }, 120);
  };

  // Instant keyboard arrow navigation between Christmas letters
  useEffect(() => {
    if (!selectedWish) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') handleStepWish(-1);
      else if (e.key === 'ArrowRight') handleStepWish(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleHeartClick = (id: string) => {
    soundEngine.playHeartSfx();
    setHeartedIds((prev) => new Set(prev).add(id));
    onHeartWish(id);
  };

  const selectedIndex = selectedWish
    ? wishes.findIndex((w) => w.id === selectedWish.id) + 1
    : 0;
  const selectedTheme = selectedWish
    ? COLOR_THEMES[selectedWish.color_theme] || COLOR_THEMES.gold
    : COLOR_THEMES.gold;

  return (
    <>
      {/* VINTAGE CHRISTMAS LETTER POPUP WHEN OPENING ANY BAUBLE / ORNAMENT ON THE TREE */}
      {selectedWish && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-3.5 sm:p-5 bg-slate-950/50 backdrop-blur-[2px]"
          style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectWish(null);
          }}
        >
          <article
            onTouchStart={(e) => {
              swipeStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (swipeStartXRef.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
              const dx = endX - swipeStartXRef.current;
              swipeStartXRef.current = null;
              if (Math.abs(dx) > 48) {
                handleStepWish(dx < 0 ? 1 : -1);
              }
            }}
            className="relative w-full max-w-[440px] rounded-[22px] sm:rounded-[24px] xmas-letter-paper overflow-hidden animate-letter-unfold max-h-[86dvh]"
          >
            {/* Top Festive Airmail Ribbon Trim */}
            <div className="h-[5px] w-full xmas-airmail-stripe" aria-hidden="true" />

            {/* Subtle Inner Antique-Gold Stationery Frame */}
            <div
              className="pointer-events-none absolute inset-3 top-[16px] bottom-[16px] rounded-[16px] border border-amber-800/15"
              aria-hidden="true"
            />

            {/* Botanical Holly Corner Flourish */}
            <HollyCornerSprig className="absolute top-3 left-2.5 w-20 h-14 opacity-95" />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => onSelectWish(null)}
              aria-label="Đóng lá thư"
              className="tactile-press absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-amber-950/[0.07] hover:bg-amber-950/[0.14] text-amber-950/75 hover:text-amber-950 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div
              className="relative z-10 px-5 pt-5 pb-5 sm:px-8 sm:pt-7 sm:pb-6"
              style={{
                opacity: isFlippingLetter ? 0.35 : 1,
                filter: isFlippingLetter ? 'blur(2.5px)' : 'blur(0px)',
                transition: 'opacity 120ms var(--ease-out), filter 120ms var(--ease-out)',
              }}
            >
              {/* Letter Header + Ornament Postage Stamp */}
              <div className="flex items-start justify-between gap-2 sm:gap-3 pr-8 sm:pr-7 mb-3.5 sm:mb-4">
                <div className="pt-2.5 pl-4 sm:pt-3 sm:pl-5">
                  <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.2em] sm:tracking-[0.22em] text-red-800/75">
                    Thư Treo Trên Cành Thông
                  </div>
                  <div className="display-editorial italic text-[20px] sm:text-[24px] font-semibold text-[#3b1c12] leading-snug mt-0.5">
                    Gửi mùa Giáng sinh an lành,
                  </div>
                </div>

                <div className="scale-[0.86] sm:scale-100 origin-top-right shrink-0">
                  <ChristmasPostageStamp
                    type={selectedWish.ornament_type}
                    hex={selectedTheme.hex}
                    label="NOEL 2026"
                  />
                </div>
              </div>

              {/* Wish Message on Ruled Cream Parchment */}
              <div className="min-h-[92px] sm:min-h-[108px] px-1 py-1 xmas-ruled-lines">
                <p className="text-[14.5px] sm:text-[15px] text-[#2b1a12] leading-[27px] sm:leading-[31px] whitespace-pre-wrap">
                  “{selectedWish.message}”
                </p>
              </div>

              {/* Handwritten-Style Sender Signature */}
              <div className="mt-2.5 mb-4 sm:mt-3 sm:mb-5 text-right pr-1">
                <div className="display-editorial italic text-[13.5px] sm:text-[14px] text-amber-950/60">
                  Thân mến,
                </div>
                <div className="display-editorial italic text-[20px] sm:text-[22px] font-bold text-red-900 leading-tight">
                  — {selectedWish.is_anonymous ? 'Ngôi sao ẩn danh' : selectedWish.author_name}
                </div>
              </div>

              {/* Wax-Seal Heart Reaction & Prev/Next Letter Controls */}
              <div className="pt-3 border-t border-amber-900/15 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleHeartClick(selectedWish.id)}
                  className={`tactile-press min-h-[40px] px-4 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                    heartedIds.has(selectedWish.id)
                      ? 'bg-red-700 text-amber-50 border-red-800 shadow-[0_4px_14px_rgba(185,28,28,0.3)]'
                      : 'bg-red-800/[0.08] hover:bg-red-800/[0.15] border-red-900/20 text-red-900'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      heartedIds.has(selectedWish.id)
                        ? 'text-amber-200 fill-amber-200 scale-110'
                        : 'text-red-700'
                    }`}
                  />
                  <span>Thả tim</span>
                  <span className="opacity-75 font-medium ml-0.5">{selectedWish.hearts || 0}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-amber-950/55 tabular-nums mr-1">
                    {selectedIndex} / {wishes.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStepWish(-1)}
                    aria-label="Lá thư trước"
                    className="tactile-press w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-amber-950/[0.07] hover:bg-amber-950/[0.15] border border-amber-900/15 flex items-center justify-center text-amber-950 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepWish(1)}
                    aria-label="Lá thư tiếp theo"
                    className="tactile-press w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-amber-950/[0.07] hover:bg-amber-950/[0.15] border border-amber-900/15 flex items-center justify-center text-amber-950 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Festive Airmail Ribbon Trim */}
            <div className="h-[5px] w-full xmas-airmail-stripe" aria-hidden="true" />
          </article>
        </div>
      )}

      {/* MATCHING IPHONE LIQUID GLASS SEARCH & EFFECTS POPOVER */}
      {isSearchOpen && (
        <div className="fixed bottom-[90px] left-1/2 -translate-x-1/2 z-30 w-[min(92vw,332px)] rounded-[26px] iphone-xmas-glass-dock p-4 popover-from-dock">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fcd34d]" />
              <span className="text-[12.5px] font-semibold text-amber-50 drop-shadow-sm">
                Tìm lá thư ({filteredWishes.length}/{wishes.length})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              aria-label="Đóng tìm kiếm"
              className="iphone-xmas-glass-btn w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative flex items-center rounded-2xl bg-slate-950/35 border border-white/20 px-3 h-10 mb-3 shadow-inner">
            <Search className="w-3.5 h-3.5 text-amber-100/80 shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Tìm tên người gửi hoặc lời chúc..."
              className="bg-transparent text-[16px] sm:text-[12.5px] text-white placeholder-amber-50/55 focus:outline-none flex-1"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Xóa từ khóa"
                className="text-amber-100/75 hover:text-white cursor-pointer ml-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="pt-2.5 border-t border-white/15 flex items-center justify-between">
            <span className="text-[11.5px] text-amber-50/90 inline-flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              Hiệu ứng ánh sáng &amp; bụi sao
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={highQualityEffects}
              onClick={onToggleEffects}
              className={`tactile-press w-10 h-5.5 p-0.5 rounded-full border transition-colors duration-150 cursor-pointer flex items-center ${
                highQualityEffects
                  ? 'bg-red-600/75 border-amber-200/60 justify-end'
                  : 'bg-black/25 border-white/25 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-amber-50 shadow-sm" />
            </button>
          </div>
        </div>
      )}

      {/* IPHONE LIQUID GLASS FLOATING BOTTOM DOCK — SAFE-AREA & 44PX MOBILE TOUCH ERGONOMICS */}
      <div
        className="fixed inset-x-0 z-20 px-3 pointer-events-none flex flex-col items-center"
        style={{ bottom: 'max(14px, env(safe-area-inset-bottom))' }}
      >
        <nav
          aria-label="Thanh điều khiển Cây thông Điều ước"
          className="pointer-events-auto iphone-xmas-glass-dock rounded-full px-2 py-1.5 flex items-center gap-1.5 sm:gap-2 overflow-visible max-w-[96vw]"
        >
          {/* Re-open Special Club Christmas Letter */}
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false);
              onOpenGreetingCard();
            }}
            title="Đọc lại Thư chúc mừng Giáng sinh của CLB 5SS"
            aria-label="Đọc lại Thư chúc mừng CLB 5SS"
            className="iphone-xmas-glass-btn w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer shrink-0"
          >
            <MailOpen className="w-[18px] h-[18px] text-amber-100" />
          </button>

          {/* Search & Effects Liquid Glass Popover Trigger */}
          <button
            type="button"
            onClick={() => setIsSearchOpen((v) => !v)}
            title="Tìm kiếm lá thư trên cây thông"
            aria-label="Tìm kiếm lá thư"
            aria-expanded={isSearchOpen}
            className={`iphone-xmas-glass-btn relative w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer shrink-0 ${
              isSearchOpen || hasActiveSearch ? 'ring-1 ring-amber-200/75 bg-white/25' : ''
            }`}
          >
            <Search className="w-[18px] h-[18px] text-amber-100" />
            {hasActiveSearch && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_6px_#fcd34d]" />
            )}
          </button>

          {/* Synchronized Cranberry-Ruby Liquid Glass "Treo Điều Ước" Button with Plush Santa Hat */}
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen(false);
              onOpenCreateWish();
            }}
            className="santa-hat-trigger iphone-xmas-ruby-cta relative h-11 sm:h-10 pl-4 pr-4 sm:pl-6 sm:pr-6 rounded-full font-semibold text-[13px] sm:text-[13.5px] inline-flex items-center gap-1.5 cursor-pointer overflow-visible mx-0.5 whitespace-nowrap"
          >
            <SantaHatBadge className="absolute -top-[18px] -left-[12px] w-[40px] h-[32px] sm:w-[42px] sm:h-[34px] z-20" />
            <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            <span className="tracking-[0.01em] text-amber-50 drop-shadow-[0_1px_2px_rgba(69,10,10,0.45)]">
              Treo Điều Ước
            </span>
          </button>

          {/* Minimal Holiday Sound Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            title={isAudioActive ? 'Tắt nhạc nền' : 'Bật nhạc nền Giáng sinh'}
            aria-label={isAudioActive ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            className="iphone-xmas-glass-btn w-11 h-11 sm:w-10 sm:h-10 rounded-full flex items-center justify-center cursor-pointer shrink-0"
          >
            {isAudioActive ? (
              <Volume2 className="w-[18px] h-[18px] text-amber-100" />
            ) : (
              <VolumeX className="w-[18px] h-[18px] text-amber-100/60" />
            )}
          </button>
        </nav>
      </div>
    </>
  );
};
