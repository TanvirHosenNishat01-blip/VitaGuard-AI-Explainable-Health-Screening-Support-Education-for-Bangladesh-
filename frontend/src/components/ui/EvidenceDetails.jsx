import React from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function EvidenceDetails({
  label,
  badge,
  defaultOpen = false,
  tone = 'default',
  className = '',
  children,
}) {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';

  const toneClasses =
    tone === 'teal'
      ? 'border-[#99F6E4] bg-[#F0FDFA]/40'
      : tone === 'amber'
      ? 'border-amber-200 bg-amber-50/40'
      : 'border-[#CBD5E1] bg-[#F8FAFC]';

  const badgeText = badge || (isBn ? 'বিস্তারিত তথ্য' : 'Action · Details');

  return (
    <details
      open={defaultOpen || undefined}
      className={`group rounded-2xl border transition-all duration-150 ${toneClasses} open:bg-white open:shadow-clinical-xs ${className}`}
    >
      <summary className="cursor-pointer select-none rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold text-[#12304A] hover:bg-white/80 transition-colors flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]">
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-white border border-[#CBD5E1] text-[#0D9488] flex items-center justify-center shrink-0 shadow-2xs group-open:bg-[#12304A] group-open:text-white group-open:border-[#12304A] transition-colors">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="leading-snug">{label}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 shrink-0">
          <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-[#CBD5E1] text-[#0F766E] group-open:bg-[#F0FDFA] group-open:border-[#99F6E4]">
            {badgeText}
          </span>
          <ChevronDown
            className="w-4 h-4 text-[#64748B] transition-transform duration-200 group-open:rotate-180 group-open:text-[#0D9488]"
            aria-hidden="true"
          />
        </span>
      </summary>
      <div className="min-w-0 space-y-3 border-t border-[#E2E8F0] p-4 sm:p-5 text-xs sm:text-sm text-[#334155] leading-relaxed bg-white rounded-b-2xl">
        {children}
      </div>
    </details>
  );
}
