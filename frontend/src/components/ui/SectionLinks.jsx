import React from 'react';
import { Compass } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function SectionLinks({ items }) {
  const { lang } = useLanguage();
  const label = lang === 'bn' ? 'এই পাতায়' : 'On this page';
  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs sm:text-sm shadow-clinical-xs"
    >
      <span className="inline-flex items-center gap-1.5 font-bold text-[#12304A] mr-1">
        <Compass className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
        <span>{label}:</span>
      </span>
      {items.map(([id, en, bn]) => (
        <a
          key={id}
          href={`#${id}`}
          className="px-3 py-1.5 rounded-xl bg-[#F6F9FC] hover:bg-[#F0FDFA] text-[#0F766E] hover:text-[#12304A] border border-[#E2E8F0] hover:border-[#99F6E4] font-semibold transition-colors"
        >
          {lang === 'bn' ? bn : en}
        </a>
      ))}
    </nav>
  );
}
