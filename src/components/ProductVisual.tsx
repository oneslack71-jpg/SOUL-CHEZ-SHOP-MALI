import { useState } from 'react';
import type { CategorySlug } from '../types/store';

interface ProductVisualProps {
  src?: string;
  alt: string;
  categorySlug: CategorySlug;
  subcategory?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Renders real product photography with graceful fallback to bespoke
 * architectural SVG studio illustrations so no card ever shows a broken frame.
 */
export function ProductVisual({
  src,
  alt,
  categorySlug,
  subcategory = '',
  tone = 'light',
  className = '',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const sub = subcategory.toLowerCase();
  const isDark = tone === 'dark' || categorySlug === 'solaire';
  const bg = isDark
    ? 'bg-gradient-to-br from-[#161918] via-[#111312] to-[#0B0C0C]'
    : 'bg-gradient-to-br from-[#F4F2EC] via-[#ECE9E1] to-[#E5E1D8]';
  const strokePrimary = isDark ? '#E2C882' : '#1A1A1D';
  const strokeMuted = isDark ? 'rgba(226,200,130,0.32)' : 'rgba(26,26,29,0.22)';
  const accentFill = categorySlug === 'solaire' ? '#1B6B4A' : '#C9A24D';

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center p-6 select-none ${bg} ${className}`}
      role="img"
      aria-label={alt}
    >
      {categorySlug === 'solaire' && sub.includes('panneau') ? (
        <svg viewBox="0 0 220 150" className="w-4/5 max-w-[230px] h-auto" fill="none">
          <rect x="24" y="18" width="172" height="114" rx="2" stroke={strokePrimary} strokeWidth="2" />
          <rect x="30" y="24" width="160" height="102" fill="#0F1412" stroke={strokeMuted} strokeWidth="1" />
          {[56, 83, 110, 137, 164].map((x) => (
            <line key={x} x1={x} y1="24" x2={x} y2="126" stroke={strokeMuted} strokeWidth="1" />
          ))}
          {[49, 75, 101].map((y) => (
            <line key={y} x1="30" y1={y} x2="190" y2={y} stroke={strokeMuted} strokeWidth="1" />
          ))}
          <path d="M30 24 L190 126" stroke={accentFill} strokeWidth="1.2" strokeOpacity="0.55" />
          <rect x="150" y="114" width="28" height="4" fill={accentFill} />
        </svg>
      ) : categorySlug === 'solaire' ? (
        <svg viewBox="0 0 220 150" className="w-4/5 max-w-[220px] h-auto" fill="none">
          <rect x="64" y="16" width="92" height="118" rx="4" stroke={strokePrimary} strokeWidth="2" />
          <rect x="74" y="28" width="72" height="32" rx="2" fill="#0E1412" stroke={strokeMuted} strokeWidth="1" />
          <path d="M108 35 L98 46 H106 L104 54 L116 42 H108 L111 35Z" fill={strokePrimary} />
          <line x1="78" y1="82" x2="142" y2="82" stroke={strokeMuted} strokeWidth="1.5" />
          <line x1="78" y1="92" x2="124" y2="92" stroke={strokeMuted} strokeWidth="1.5" />
          <rect x="78" y="110" width="44" height="6" rx="1" fill={accentFill} />
          <line x1="90" y1="134" x2="90" y2="144" stroke={strokePrimary} strokeWidth="2" />
          <line x1="130" y1="134" x2="130" y2="144" stroke={strokePrimary} strokeWidth="2" />
        </svg>
      ) : categorySlug === 'electromenager' && sub.includes('cong') ? (
        <svg viewBox="0 0 220 150" className="w-4/5 max-w-[230px] h-auto" fill="none">
          <rect x="28" y="34" width="164" height="86" rx="3" stroke={strokePrimary} strokeWidth="2" />
          <line x1="28" y1="54" x2="192" y2="54" stroke={strokePrimary} strokeWidth="1.5" />
          <rect x="92" y="42" width="36" height="5" rx="1" fill={accentFill} />
          <line x1="42" y1="120" x2="42" y2="128" stroke={strokePrimary} strokeWidth="3" />
          <line x1="178" y1="120" x2="178" y2="128" stroke={strokePrimary} strokeWidth="3" />
          <line x1="42" y1="74" x2="178" y2="74" stroke={strokeMuted} strokeWidth="1" strokeDasharray="4 4" />
        </svg>
      ) : categorySlug === 'electromenager' ? (
        <svg viewBox="0 0 220 150" className="w-4/5 max-w-[220px] h-auto" fill="none">
          <rect x="72" y="12" width="76" height="126" rx="3" stroke={strokePrimary} strokeWidth="2" />
          <line x1="72" y1="84" x2="148" y2="84" stroke={strokePrimary} strokeWidth="1.5" />
          <line x1="132" y1="36" x2="132" y2="72" stroke={accentFill} strokeWidth="3" strokeLinecap="round" />
          <line x1="132" y1="96" x2="132" y2="122" stroke={accentFill} strokeWidth="3" strokeLinecap="round" />
          <rect x="86" y="36" width="22" height="12" rx="1" stroke={strokeMuted} strokeWidth="1" />
        </svg>
      ) : (
        <svg viewBox="0 0 220 150" className="w-4/5 max-w-[220px] h-auto" fill="none">
          <polygon points="110,20 165,52 165,112 110,136 55,112 55,52" stroke={strokePrimary} strokeWidth="1.5" />
          <line x1="110" y1="20" x2="110" y2="136" stroke={strokeMuted} strokeWidth="1" />
          <line x1="55" y1="52" x2="165" y2="52" stroke={strokeMuted} strokeWidth="1" />
          <circle cx="110" cy="78" r="10" stroke={accentFill} strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
}
