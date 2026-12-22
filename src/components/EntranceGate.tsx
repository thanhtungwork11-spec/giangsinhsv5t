import React, { useState } from 'react';
import { ArrowRight, Check, Link2, Sparkles } from 'lucide-react';
import { DEPARTMENTS, DEPARTMENT_LIST } from '../data/clubData';
import { DepartmentId, MemberProfile } from '../types';

interface EntranceGateProps {
  initialProfile: MemberProfile;
  wishCount: number;
  onUnwrap: (profile: MemberProfile) => void;
  onExploreDirectly?: () => void;
}

/**
 * Bespoke 24K Gold Foil Celestial 5SS Astrolabe Crest (replaces cartoon SVG)
 */
const CelestialCrest: React.FC = () => (
  <div className="relative w-16 h-16 flex items-center justify-center">
    <div
      className="absolute inset-0 rounded-full blur-xl opacity-55"
      style={{
        background: 'radial-gradient(circle, rgba(245,208,138,0.45) 0%, rgba(216,155,55,0) 72%)',
      }}
      aria-hidden="true"
    />
    <svg viewBox="0 0 80 80" className="w-16 h-16 relative z-10" aria-hidden="true">
      <defs>
        <linearGradient id="crestGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff8e7" />
          <stop offset="45%" stopColor="#f5d08a" />
          <stop offset="100%" stopColor="#c68a2c" />
        </linearGradient>
      </defs>
      {/* Outer & tilted astrolabe orbital rings */}
      <circle
        cx="40"
        cy="40"
        r="33"
        fill="none"
        stroke="url(#crestGold)"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />
      <ellipse
        cx="40"
        cy="40"
        rx="30"
        ry="15"
        transform="rotate(-28 40 40)"
        fill="none"
        stroke="url(#crestGold)"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <ellipse
        cx="40"
        cy="40"
        rx="30"
        ry="15"
        transform="rotate(28 40 40)"
        fill="none"
        stroke="url(#crestGold)"
        strokeOpacity="0.28"
        strokeWidth="0.8"
      />
      {/* 4 cardinal diamond sparks */}
      <circle cx="40" cy="7" r="1.4" fill="#fef3c7" />
      <circle cx="40" cy="73" r="1.4" fill="#fef3c7" />
      <circle cx="7" cy="40" r="1.4" fill="#fef3c7" />
      <circle cx="73" cy="40" r="1.4" fill="#fef3c7" />
      {/* Faceted 5-pointed 5SS Bethlehem Star */}
      <polygon
        points="40,15 45.8,31.2 63,32.4 49.5,42.8 53.8,59.5 40,50.2 26.2,59.5 30.5,42.8 17,32.4 34.2,31.2"
        fill="url(#crestGold)"
      />
      <polygon
        points="40,23 43.4,33.2 54,34 45.8,40.4 48.4,50.5 40,44.8 31.6,50.5 34.2,40.4 26,34 36.6,33.2"
        fill="none"
        stroke="#fffbeb"
        strokeOpacity="0.7"
        strokeWidth="0.8"
      />
      <circle cx="40" cy="38.5" r="2.6" fill="#ffffff" />
    </svg>
  </div>
);

export const EntranceGate: React.FC<EntranceGateProps> = ({
  initialProfile,
  wishCount,
  onUnwrap,
  onExploreDirectly,
}) => {
  const [name, setName] = useState(initialProfile.name);
  const [department, setDepartment] = useState<DepartmentId>(initialProfile.department);
  const [isExiting, setIsExiting] = useState(false);
  const [copiedPersonalLink, setCopiedPersonalLink] = useState(false);

  const activeDept = DEPARTMENTS[department] || DEPARTMENTS['doi-ngoai'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isExiting) return;
    setIsExiting(true);
    const finalName = name.trim() || 'Ngôi sao 5SS';
    window.setTimeout(() => {
      onUnwrap({ name: finalName, department });
    }, 340);
  };

  const handleCopyShareLink = () => {
    const targetName = name.trim() || 'Bạn';
    const url = new URL(window.location.href);
    url.searchParams.set('ten', targetName);
    url.searchParams.set('ban', department);
    navigator.clipboard?.writeText(url.toString()).then(() => {
      setCopiedPersonalLink(true);
      window.setTimeout(() => setCopiedPersonalLink(false), 2200);
    });
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 overflow-y-auto"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, rgba(4, 8, 22, 0.24) 0%, rgba(3, 6, 18, 0.72) 100%)',
        opacity: isExiting ? 0 : 1,
        transition: 'opacity 340ms var(--ease-drawer)',
      }}
    >
      <div
        className="relative w-full max-w-[440px] rounded-[28px] liquid-glass-monolith px-6 py-7 sm:px-8 sm:py-8 animate-materialize"
        style={{
          transform: isExiting ? 'scale(0.96) translateY(-8px)' : undefined,
          filter: isExiting ? 'blur(6px)' : undefined,
          opacity: isExiting ? 0 : undefined,
          transition:
            'transform 340ms var(--ease-drawer), opacity 320ms var(--ease-drawer), filter 320ms var(--ease-drawer)',
        }}
      >
        {/* Inner fine gold-foil stationery frame */}
        <div
          className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-amber-200/[0.11]"
          aria-hidden="true"
        />

        {/* Editorial Crest & Headline */}
        <div className="flex flex-col items-center text-center animate-stagger-1">
          <CelestialCrest />

          <div className="mt-2.5 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-amber-200/75">
            UET • CLB Sinh Viên 5 Tốt
          </div>

          <h1 className="display-editorial mt-2 text-[34px] sm:text-[40px] text-white">
            <span className="italic font-medium text-amber-50/95">Mùa Giáng Sinh</span>
            <span className="block font-bold champagne-foil-text mt-0.5">Diệu Kỳ 2026</span>
          </h1>

          <p className="mt-2.5 text-[13px] text-slate-300/90 max-w-[330px] leading-relaxed">
            Thiệp chúc mừng cá nhân hóa &amp; Cây thông Điều ước 3D dành tặng đại gia đình{' '}
            <span className="text-amber-100 font-medium">5SS UET</span>.
          </p>
        </div>

        {/* Sleek Personalization Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Name Field with Inline Share-Link Micro-Action */}
          <div className="animate-stagger-2">
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <label
                htmlFor="member-name"
                className="text-[11px] font-medium tracking-wide text-slate-300/90"
              >
                Tên hoặc biệt danh của bạn
              </label>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="tactile-press inline-flex items-center gap-1 text-[11px] text-amber-200/80 hover:text-amber-100 cursor-pointer"
                title="Sao chép đường dẫn thiệp điền sẵn tên & ban này để gửi tặng bạn bè"
              >
                {copiedPersonalLink ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-300" />
                    <span className="text-emerald-300 font-medium">Đã lưu link riêng</span>
                  </>
                ) : (
                  <>
                    <Link2 className="w-3 h-3" />
                    <span>Tạo link gửi riêng</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <input
                id="member-name"
                type="text"
                maxLength={48}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nhập tên của bạn (VD: Minh Khôi)..."
                className="w-full h-11 px-4 rounded-2xl liquid-glass-well text-[13.5px] text-white placeholder-slate-400/75 focus:outline-none focus:border-amber-300/55 focus:ring-2 focus:ring-amber-300/15 transition-colors duration-150"
              />
            </div>
          </div>

          {/* Segmented Pill Selector for 5SS Department */}
          <div className="animate-stagger-3">
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-[11px] font-medium tracking-wide text-slate-300/90">
                Ban chuyên môn tại 5SS
              </span>
              <span
                className="text-[11px] font-medium transition-colors duration-150 truncate max-w-[195px]"
                style={{ color: activeDept.accentHex }}
              >
                {activeDept.name}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Chọn Ban chuyên môn tại 5SS"
              className="grid grid-cols-5 gap-1 p-1 rounded-2xl liquid-glass-well"
            >
              {DEPARTMENT_LIST.map((dept) => {
                const active = department === dept.id;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setDepartment(dept.id)}
                    className={`tactile-press h-9 rounded-xl text-[11.5px] font-semibold cursor-pointer flex items-center justify-center px-1 ${
                      active
                        ? 'bg-white/[0.14] text-amber-100 border border-amber-200/35 shadow-[0_4px_14px_rgba(0,0,0,0.35)]'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    <span className="truncate">{dept.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Champagne-Gold Invitation Unwrap CTA */}
          <div className="pt-1.5 animate-stagger-4">
            <button
              type="submit"
              className="btn-champagne-gold w-full h-12 rounded-2xl font-semibold text-[14px] flex items-center justify-center gap-2 cursor-pointer group"
            >
              <Sparkles className="w-4 h-4 text-amber-950/80" />
              <span>Mở Thiệp Giáng Sinh</span>
              <ArrowRight className="w-4 h-4 text-amber-950/80 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>

            {onExploreDirectly && (
              <div className="mt-3.5 flex items-center justify-center">
                <button
                  type="button"
                  onClick={onExploreDirectly}
                  className="tactile-press text-[12px] text-slate-400 hover:text-slate-200 inline-flex items-center gap-1.5 py-1 px-2 rounded-lg cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/90" />
                  <span>Khám phá thẳng Cây thông ({wishCount} điều ước)</span>
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
