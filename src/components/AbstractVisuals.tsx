import React from 'react';

/**
 * Minimalist abstract header artwork for Auth / SSO view
 */
export const AuthAbstractHeader: React.FC = () => (
  <div className="relative w-full h-24 rounded-2xl bg-[#091426] overflow-hidden flex items-center px-6">
    <svg
      viewBox="0 0 460 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <circle cx="380" cy="25" r="72" fill="#1d4ed8" fillOpacity="0.35" />
      <circle cx="415" cy="95" r="46" fill="#6ffbbe" fillOpacity="0.22" />
      <circle cx="320" cy="85" r="56" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="1.2" />
      <path
        d="M0 92C95 62 175 104 285 52C340 26 405 32 460 12"
        stroke="#6ffbbe"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
    </svg>
    <div className="relative z-10 flex items-center gap-3 text-white">
      <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
        <span className="material-symbols-outlined text-[20px] text-[#6ffbbe]">shield_person</span>
      </div>
      <div>
        <h1 className="text-[18px] font-bold tracking-tight leading-tight">Masuk Portal</h1>
        <p className="text-[12px] text-[#b7c4ff]">Akses akun sesuai peran Anda</p>
      </div>
    </div>
  </div>
);

/**
 * Subtle geometric corner motif for banners
 */
export const BannerAbstractBackdrop: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <svg
    viewBox="0 0 320 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="absolute right-0 top-0 h-full w-auto pointer-events-none select-none opacity-80"
    aria-hidden="true"
  >
    <circle
      cx="245"
      cy="55"
      r="92"
      stroke={dark ? '#6ffbbe' : '#1d4ed8'}
      strokeOpacity={dark ? '0.16' : '0.12'}
      strokeWidth="1.5"
    />
    <circle
      cx="275"
      cy="135"
      r="64"
      fill={dark ? '#1d4ed8' : '#dce1ff'}
      fillOpacity={dark ? '0.28' : '0.45'}
    />
    <circle
      cx="185"
      cy="155"
      r="36"
      fill={dark ? '#6ffbbe' : '#6ffbbe'}
      fillOpacity={dark ? '0.16' : '0.32'}
    />
  </svg>
);

/**
 * Proportional visual bar chart for category counts
 */
export const CategoryDistributionBar: React.FC<{
  entries: [string, number][];
}> = ({ entries }) => {
  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  if (entries.length === 0 || total === 0) return null;

  const paletteHex = ['#091426', '#1d4ed8', '#00a472', '#4069f2', '#64748b', '#94a3b8'];
  const paletteBg = [
    'bg-[#091426]',
    'bg-[#1d4ed8]',
    'bg-[#00a472]',
    'bg-[#4069f2]',
    'bg-[#64748b]',
    'bg-[#94a3b8]',
  ];

  let currentX = 0;
  const barWidth = 600;
  const segments = entries.map(([label, count], idx) => {
    const w = (count / total) * barWidth;
    const x = currentX;
    currentX += w;
    return { label, count, x, w: Math.max(0, w - 2), color: paletteHex[idx % paletteHex.length], dotClass: paletteBg[idx % paletteBg.length] };
  });

  return (
    <div className="bg-white p-5 rounded-2xl border border-[#eaedff] space-y-3">
      <div className="flex items-center justify-between text-[12px]">
        <span className="font-bold text-[#091426]">Sebaran Kategori</span>
        <span className="text-[#45474c] tabular-nums">{total} Total</span>
      </div>

      <svg
        viewBox="0 0 600 10"
        className="w-full h-2.5 rounded-full overflow-hidden bg-[#f2f3ff]"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {segments.map((seg) => (
          <rect
            key={seg.label}
            x={seg.x}
            y="0"
            width={seg.w}
            height="10"
            rx="3"
            fill={seg.color}
          />
        ))}
      </svg>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12px] text-[#45474c]">
        {segments.map((seg) => (
          <div key={seg.label} className="inline-flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full shrink-0 ${seg.dotClass}`} />
            <span>{seg.label}</span>
            <span className="font-bold text-[#091426] tabular-nums">{seg.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Minimalist abstract empty state visual
 */
export const EmptyStateAbstract: React.FC<{ icon?: string }> = ({ icon = 'search_off' }) => (
  <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="42" fill="#f2f3ff" stroke="#dae2fd" strokeWidth="1.5" />
      <circle cx="62" cy="30" r="14" fill="#6ffbbe" fillOpacity="0.35" />
    </svg>
    <span className="material-symbols-outlined relative z-10 text-[28px] text-[#1d4ed8]">
      {icon}
    </span>
  </div>
);
