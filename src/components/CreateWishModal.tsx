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
          <circle cx="32" cy="8" r="3" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2" />
          <polygon
            points="32,10 38.5,24 54,26 42,36.5 45.5,52 32,43.5 18.5,52 22,36.5 10,26 25.5,24"
            fill={`url(#shine-${uid})`}
            stroke={`url(#gold-${uid})`}
            strokeWidth="1.8"
          />
          <polygon
            points="32,19 35.5,27 44,28 37.5,34 39.5,42 32,37.5 24.5,42 26.5,34 20,28 28.5,27"
            fill="none"
            stroke="#fef08a"
            strokeOpacity="0.7"
            strokeWidth="1.1"
          />
          <circle cx="32" cy="32" r="3.8" fill="#fef9c3" />
        </g>
      )}
      {type === 'bauble' && (
        <g>
          <circle cx="32" cy="8" r="3" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2" />
          <rect x="27" y="11" width="10" height="6" rx="2" fill={`url(#gold-${uid})`} />
          <circle cx="32" cy="36" r="19.5" fill={`url(#shine-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.6" />
          <path d="M13,36 Q32,42 51,36" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2.2" />
          <path d="M13,36 Q32,30 51,36" fill="none" stroke="#fef08a" strokeOpacity="0.5" strokeWidth="1.2" />
          <ellipse cx="25" cy="27" rx="4.5" ry="2.6" transform="rotate(-28 25 27)" fill="rgba(255,255,255,0.65)" />
        </g>
      )}
      {type === 'bell' && (
        <g>
          <circle cx="32" cy="9" r="3" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2" />
          <path
            d="M15,47 C19,43 21,36 22,26 C22.8,18.5 41.2,18.5 42,26 C43,36 45,43 49,47 Z"
            fill={`url(#shine-${uid})`}
            stroke={`url(#gold-${uid})`}
            strokeWidth="1.8"
          />
          <ellipse cx="32" cy="47.5" rx="17.5" ry="3.8" fill={`url(#gold-${uid})`} />
          <circle cx="32" cy="51.5" r="4.2" fill="#fef08a" stroke="#b45309" strokeWidth="1" />
          <ellipse cx="26.5" cy="17" rx="5.5" ry="3.2" transform="rotate(-18 26.5 17)" fill="#e11d48" />
          <ellipse cx="37.5" cy="17" rx="5.5" ry="3.2" transform="rotate(18 37.5 17)" fill="#e11d48" />
          <circle cx="32" cy="17" r="2.6" fill="#fda4af" />
        </g>
      )}
      {type === 'gift' && (
        <g>
          <rect x="15" y="25" width="34" height="28" rx="4.5" fill={`url(#shine-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.6" />
          <rect x="12.5" y="19" width="39" height="8" rx="3" fill={`url(#shine-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.6" />
          <rect x="29" y="19" width="6" height="34" fill={`url(#gold-${uid})`} />
          <rect x="15" y="36" width="34" height="5.5" fill={`url(#gold-${uid})`} />
          <ellipse cx="26.5" cy="15.5" rx="6" ry="3.5" transform="rotate(-22 26.5 15.5)" fill={`url(#gold-${uid})`} />
          <ellipse cx="37.5" cy="15.5" rx="6" ry="3.5" transform="rotate(22 37.5 15.5)" fill={`url(#gold-${uid})`} />
          <circle cx="32" cy="16.5" r="2.8" fill="#fef9c3" />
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
