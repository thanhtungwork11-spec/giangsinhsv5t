import React, { useState } from 'react';
import { EyeOff, Send, X } from 'lucide-react';
import { COLOR_THEME_LIST, COLOR_THEMES, ORNAMENT_TYPES } from '../data/clubData';
import { CreateWishPayload } from '../lib/supabase';
import { soundEngine } from '../lib/soundEngine';
import { ColorThemeId, MemberProfile, OrnamentType } from '../types';
import { ChristmasPostageStamp, HollyCornerSprig } from './ChristmasLetterDecor';

interface CreateWishModalProps {
  profile: MemberProfile;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmitWish: (payload: CreateWishPayload) => Promise<void>;
}

export const OrnamentPreviewIcon: React.FC<{ type: OrnamentType; hex: string; size?: number }> = ({
  type,
  hex,
  size = 48,
}) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{ filter: `drop-shadow(0 2px 8px ${hex}66)` }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`shine-${uid}`} cx="34%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="38%" stopColor={hex} stopOpacity="1" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.92" />
        </radialGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
      </defs>
      {type === 'star' && (
        <g>
          {/* Plush Hand-Stitched 5SS Star Buddy wearing mini Santa Hat */}
          <circle cx="32" cy="7.5" r="2.8" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2" />
          <path
            d="M32,12 C35,12 37.5,21.5 40,23 C42.5,24.5 52,25.5 53,29 C54,32.5 46,38 44.5,41 C43,44 45.5,52.5 42,54 C38.5,55.5 34.5,48.5 32,48.5 C29.5,48.5 25.5,55.5 22,54 C18.5,52.5 21,44 19.5,41 C18,38 10,32.5 11,29 C12,25.5 21.5,24.5 24,23 C26.5,21.5 29,12 32,12 Z"
            fill={`url(#shine-${uid})`}
            stroke="#fff7ed"
            strokeWidth="1.6"
            strokeDasharray="3.2 2.2"
          />
          {/* Cute blushing storybook face */}
          <circle cx="26.5" cy="33" r="2.1" fill="#1e1b4b" />
          <circle cx="37.5" cy="33" r="2.1" fill="#1e1b4b" />
          <ellipse cx="22.5" cy="36" rx="2.8" ry="1.7" fill="#fda4af" opacity="0.85" />
          <ellipse cx="41.5" cy="36" rx="2.8" ry="1.7" fill="#fda4af" opacity="0.85" />
          <path d="M29,36 Q32,39 35,36" fill="none" stroke="#1e1b4b" strokeWidth="1.6" strokeLinecap="round" />
          {/* Tiny tilted Santa Hat on right star point */}
          <path d="M35,19 C38,11 45,9 51,14 L46,22 Z" fill="#dc2626" />
          <ellipse cx="41" cy="21" rx="7" ry="2.6" transform="rotate(24 41 21)" fill="#fffdf7" />
          <circle cx="51.5" cy="14.5" r="2.6" fill="#fffdf7" />
        </g>
      )}
      {type === 'bauble' && (
        <g>
          {/* Hand-Painted Ceramic Bauble wearing cozy Knitted Beanie */}
          <circle cx="32" cy="7.5" r="2.8" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2" />
          <circle cx="32" cy="39" r="18.5" fill={`url(#shine-${uid})`} stroke="#fef3c7" strokeWidth="1.5" />
          {/* Folk ceramic scallop band */}
          <path d="M15,44 Q23,49 32,44 Q41,49 49,44" fill="none" stroke="#fffbeb" strokeOpacity="0.85" strokeWidth="1.8" />
          {/* Smiling storybook face */}
          <circle cx="26" cy="37" r="2" fill="#1e1b4b" />
          <circle cx="38" cy="37" r="2" fill="#1e1b4b" />
          <ellipse cx="21.5" cy="40" rx="2.8" ry="1.7" fill="#fda4af" opacity="0.82" />
          <ellipse cx="42.5" cy="40" rx="2.8" ry="1.7" fill="#fda4af" opacity="0.82" />
          <path d="M29,40.5 Q32,43.2 35,40.5" fill="none" stroke="#1e1b4b" strokeWidth="1.6" strokeLinecap="round" />
          {/* Knitted crimson winter beanie with fluffy cream cuff & pom-pom */}
          <path d="M18,26 C20,14 44,14 46,26 Z" fill="#dc2626" />
          <rect x="16" y="23" width="32" height="6.5" rx="3.2" fill="#fffaf0" stroke="#e2d9c8" strokeWidth="1" />
          <circle cx="32" cy="13.5" r="4" fill="#fffaf0" />
        </g>
      )}
      {type === 'bell' && (
        <g>
          {/* Carved Folk-Wood Bell + Iced Gingerbread Man charm */}
          <circle cx="27" cy="8.5" r="2.8" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2" />
          <path
            d="M12,46 C16,42 18,35 19,25 C20,18 34,18 35,25 C36,35 38,42 42,46 Z"
            fill={`url(#shine-${uid})`}
            stroke="#fff7ed"
            strokeWidth="1.6"
          />
          <ellipse cx="27" cy="46.5" rx="15" ry="3.4" fill="#fffaf0" />
          <circle cx="27" cy="50.5" r="3.6" fill="#d49c62" stroke="#78350f" strokeWidth="1" />
          {/* Crimson felt bow */}
          <ellipse cx="22.5" cy="17" rx="5" ry="2.8" transform="rotate(-18 22.5 17)" fill="#dc2626" />
          <ellipse cx="31.5" cy="17" rx="5" ry="2.8" transform="rotate(18 31.5 17)" fill="#dc2626" />
          <circle cx="27" cy="17" r="2.3" fill="#fda4af" />
          {/* Tiny Gingerbread Man cookie charm */}
          <circle cx="48" cy="34" r="5" fill="#c27835" stroke="#fffdf7" strokeWidth="0.9" />
          <rect x="43.5" y="39" width="9" height="10" rx="3.5" fill="#c27835" stroke="#fffdf7" strokeWidth="0.9" />
          <circle cx="46.3" cy="33.5" r="0.9" fill="#ffffff" />
          <circle cx="49.7" cy="33.5" r="0.9" fill="#ffffff" />
          <circle cx="48" cy="42.5" r="1.1" fill="#dc2626" />
          <circle cx="48" cy="46" r="1.1" fill="#16a34a" />
        </g>
      )}
      {type === 'gift' && (
        <g>
          {/* Knitted Wool Christmas Stocking with Candy Cane peeking out */}
          <path d="M27,19 L27,11 C27,7 34,7 34,12" fill="none" stroke="#fffdf7" strokeWidth="4" strokeLinecap="round" />
          <path d="M27,19 L27,11 C27,7 34,7 34,12" fill="none" stroke="#dc2626" strokeWidth="4" strokeDasharray="3 3" strokeLinecap="round" />
          <path
            d="M23,21 L43,21 L43,39 C43,49 36,54 27,54 L19,54 C12,54 10,48 13,43 C15.5,39 21,39 23,37 Z"
            fill={`url(#shine-${uid})`}
            stroke="#fff7ed"
            strokeWidth="1.6"
          />
          <circle cx="17" cy="48" r="5" fill="#fffaf0" opacity="0.85" />
          <rect x="20" y="17" width="26" height="8" rx="4" fill="#fffaf0" stroke="#e2d9c8" strokeWidth="1.1" />
          <circle cx="41" cy="21" r="2.2" fill="#dc2626" />
        </g>
      )}
    </svg>
  );
};

export const CreateWishModal: React.FC<CreateWishModalProps> = ({
  profile,
  isSubmitting,
  onClose,
  onSubmitWish,
}) => {
  const [authorName, setAuthorName] = useState(profile.name);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [ornamentType, setOrnamentType] = useState<OrnamentType>('bauble');
  const [colorTheme, setColorTheme] = useState<ColorThemeId>('ruby');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const activeTheme = COLOR_THEMES[colorTheme];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 4) {
      setErrorMsg('Hãy viết lời chúc hoặc điều ước dài ít nhất 4 ký tự nhé!');
      return;
    }
    setErrorMsg('');
    await onSubmitWish({
      author_name: authorName.trim() || 'Thành viên 5SS',
      department: profile.department,
      is_anonymous: isAnonymous,
      message: trimmed,
      ornament_type: ornamentType,
      color_theme: colorTheme,
    });
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-2.5 sm:p-5 overflow-y-auto bg-slate-950/60 backdrop-blur-[3px]"
      style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[480px] rounded-[22px] sm:rounded-[24px] xmas-letter-paper overflow-hidden animate-letter-unfold max-h-[88dvh] sm:max-h-[92vh] flex flex-col">
        {/* Top Festive Airmail Trim */}
        <div className="h-[5px] w-full xmas-airmail-stripe shrink-0" aria-hidden="true" />

        {/* Subtle Inner Antique-Gold Stationery Frame */}
        <div
          className="pointer-events-none absolute inset-3 top-[16px] bottom-[16px] rounded-[16px] border border-amber-800/15"
          aria-hidden="true"
        />

        {/* Botanical Holly Sprig at Top-Left Corner */}
        <HollyCornerSprig className="absolute top-3 left-2.5 w-20 h-14 opacity-95" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng lá thư"
          className="tactile-press absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-amber-950/[0.07] hover:bg-amber-950/[0.14] text-amber-950/75 hover:text-amber-950 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Scrollable Letter Content */}
        <form
          onSubmit={handleSubmit}
          className="relative z-10 px-4 pt-5 pb-5 sm:px-8 sm:pt-7 sm:pb-6 overflow-y-auto cosmic-scroll space-y-3.5 sm:space-y-4"
        >
          {/* Letter Header + Live Perforated Christmas Stamp */}
          <div className="flex items-start justify-between gap-2 sm:gap-3 pr-8 sm:pr-7">
            <div className="pt-2.5 pl-4 sm:pt-3 sm:pl-5">
              <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.2em] sm:tracking-[0.24em] text-red-800/75">
                Thư Gửi Cây Thông Noel
              </div>
              <h3 className="display-editorial text-[25px] sm:text-[31px] font-bold text-[#3b1c12] leading-[1.08] mt-0.5">
                Viết Điều Ước
              </h3>
            </div>

            <div className="scale-[0.86] sm:scale-100 origin-top-right shrink-0">
              <ChristmasPostageStamp type={ornamentType} hex={activeTheme.hex} label="NOEL 2026" />
            </div>
          </div>

          {/* 1. Minimal Ornament & Jewel Color Selector (mobile thumb-friendly 44px targets!) */}
          <div className="rounded-2xl bg-amber-950/[0.045] border border-amber-900/[0.12] px-3 py-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              {/* 4 Ornament Shapes */}
              <div className="flex items-center justify-center sm:justify-start gap-2" role="radiogroup" aria-label="Chọn quả châu">
                {ORNAMENT_TYPES.map((item) => {
                  const active = ornamentType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      title={item.label}
                      onClick={() => {
                        soundEngine.playOrnamentSelectSfx();
                        setOrnamentType(item.id);
                      }}
                      className={`tactile-press w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer border ${
                        active
                          ? 'bg-[#1a223d] border-amber-500/80 shadow-[0_4px_12px_rgba(26,34,61,0.3)]'
                          : 'bg-white/65 border-amber-900/12 hover:bg-white'
                      }`}
                    >
                      <OrnamentPreviewIcon type={item.id} hex={activeTheme.hex} size={28} />
                    </button>
                  );
                })}
              </div>

              <div className="hidden sm:block w-px h-7 bg-amber-900/15" aria-hidden="true" />

              {/* 5 Jewel Color Dots */}
              <div className="flex items-center justify-center sm:justify-end gap-3 sm:gap-2" role="radiogroup" aria-label="Chọn màu quả châu">
                {COLOR_THEME_LIST.map((theme) => {
                  const selected = colorTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      title={theme.label}
                      aria-label={theme.label}
                      onClick={() => {
                        soundEngine.playOrnamentSelectSfx();
                        setColorTheme(theme.id);
                      }}
                      className={`tactile-press w-7 h-7 sm:w-6 sm:h-6 rounded-full cursor-pointer flex items-center justify-center ${
                        selected
                          ? 'ring-2 ring-offset-2 ring-offset-[#fbf3e2] ring-red-700 scale-110'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: theme.hex,
                        boxShadow: `inset 0 2px 4px rgba(255,255,255,0.55), 0 2px 6px ${theme.hex}66`,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2. Vintage Lined Christmas Letter Body (16px on mobile prevents iOS Safari auto-zoom!) */}
          <div>
            <div className="flex items-baseline justify-between mb-1">
              <label
                htmlFor="wish-msg"
                className="display-editorial italic text-[17px] sm:text-[18px] font-semibold text-red-900/85"
              >
                Gửi mùa Giáng sinh an lành,
              </label>
              <span className="text-[10.5px] font-medium text-amber-900/50 tabular-nums">
                {message.length}/240
              </span>
            </div>

            <textarea
              id="wish-msg"
              rows={4}
              maxLength={240}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Viết điều ước hoặc lời chúc ấm áp của bạn để treo lên cành thông đêm nay..."
              className="w-full px-1 py-0.5 bg-transparent xmas-ruled-lines text-[16px] sm:text-[14.5px] text-[#2b1a12] placeholder-amber-950/35 focus:outline-none resize-none"
            />
          </div>

          {/* 3. Signature Line & Anonymous Switch */}
          <div className="pt-2 border-t border-amber-900/12 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={isAnonymous}
              onClick={() => setIsAnonymous((v) => !v)}
              className={`tactile-press min-h-[40px] px-3.5 rounded-full border inline-flex items-center gap-2 text-[12px] font-semibold cursor-pointer ${
                isAnonymous
                  ? 'bg-red-800 text-amber-50 border-red-900 shadow-sm'
                  : 'bg-amber-950/[0.06] text-amber-950/80 border-amber-900/15 hover:bg-amber-950/[0.11]'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Ẩn danh</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  isAnonymous ? 'bg-amber-300' : 'bg-amber-900/25'
                }`}
              />
            </button>

            <div className="flex items-center gap-1.5 min-w-0 flex-1 justify-end">
              <span className="display-editorial italic text-[15px] sm:text-[16px] text-amber-950/65 shrink-0">
                Thân mến,
              </span>
              {isAnonymous ? (
                <span className="display-editorial italic text-[16px] sm:text-[17px] font-semibold text-red-900 truncate">
                  Ngôi sao ẩn danh
                </span>
              ) : (
                <input
                  type="text"
                  maxLength={40}
                  aria-label="Tên ký cuối thư"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Tên của bạn..."
                  className="w-32 sm:w-40 px-1 py-0.5 bg-transparent border-b border-dashed border-amber-900/35 focus:border-red-800 text-[16px] sm:text-[14px] font-semibold text-[#3b1c12] placeholder-amber-950/35 focus:outline-none text-right"
                />
              )}
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="text-[12px] font-medium text-red-800 bg-red-100/80 border border-red-300 rounded-xl px-3 py-2"
            >
              {errorMsg}
            </div>
          )}

          {/* Crimson Wax-Seal Launch Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-xmas-crimson w-full min-h-[46px] rounded-full font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>{isSubmitting ? 'Đang niêm phong & gửi lên cây...' : 'Niêm Phong & Treo Lên Cây Thông'}</span>
            <Send className="w-3.5 h-3.5 text-amber-200" />
          </button>
        </form>

        {/* Bottom Festive Airmail Trim */}
        <div className="h-[5px] w-full xmas-airmail-stripe shrink-0" aria-hidden="true" />
      </div>
    </div>
  );
};
