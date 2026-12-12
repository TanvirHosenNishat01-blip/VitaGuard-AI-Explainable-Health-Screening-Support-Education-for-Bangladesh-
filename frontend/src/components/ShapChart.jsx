import { useLanguage } from '../context/LanguageContext';
import EvidenceDetails from './ui/EvidenceDetails';
import React from 'react';

function ShapChart({ shapPayload, title, localContribution = false }) {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  // Support both direct array and nested object with features or feature_importance property
  const features = Array.isArray(shapPayload)
    ? shapPayload
    : shapPayload?.features ||
      shapPayload?.feature_importance ||
      shapPayload?.shap_values ||
      shapPayload?.shap ||
      shapPayload?.importance ||
      [];

  const rows = (Array.isArray(features) ? features : []).flatMap((item, index) => {
    const value = item?.shap ?? item?.importance ?? item?.score ?? item?.value;
    if (value == null || String(value).trim() === '' || !Number.isFinite(Number(value))) return [];
    const name = item.feature || item.name || item.label || `${isBn ? 'ইনপুট' : 'Feature'} ${index + 1}`;
    return [{ name, value: Number(value) }];
  });
  if (!rows.length) {
    return (
      <p className="text-xs text-[#64748B]">
        {isBn ? 'এই ফলের জন্য ইনপুটের অবদানের তথ্য পাওয়া যায়নি।' : 'Feature weights are unavailable for this result.'}
      </p>
    );
  }

  const signed = localContribution;
  const maxValue = Math.max(...rows.map((row) => Math.abs(row.value)), 0.0001);
  const sourceLabel = signed ? 'TreeSHAP' : (isBn ? 'মডেলে ইনপুটের গুরুত্ব' : 'Model feature importance');

  return (
    <div className="space-y-3" role="region" aria-label={title || sourceLabel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#12304A] uppercase tracking-wider">
          {title || sourceLabel}
        </p>
        {signed && (
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-[#B91C1C]">
              <span aria-hidden="true">▲</span> {isBn ? 'সূচক বাড়ায়' : 'Raises index'}
            </span>
            <span className="inline-flex items-center gap-1 text-[#0F766E]">
              <span aria-hidden="true">▼</span> {isBn ? 'সূচক কমায়' : 'Lowers index'}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        {rows.map(({ name: featureName, value: raw }, idx) => {
          const width = Math.abs(raw) / maxValue * 100;
          const isPositive = raw >= 0;
          const barClass = signed
            ? isPositive
              ? 'bg-[#DC2626]'
              : 'bg-[#0D9488]'
            : 'bg-[#12304A]';
          const directionSymbol = signed && raw !== 0 ? (isPositive ? '▲ +' : '▼ ') : '';

          return (
            <div key={featureName + idx}>
              <div className="flex justify-between items-baseline text-xs text-[#12304A] mb-1 gap-2">
                <span className="font-semibold break-words">{featureName}</span>
                <span
                  className={`font-mono tabular-nums font-semibold shrink-0 ${
                    signed
                      ? isPositive
                        ? 'text-[#B91C1C]'
                        : 'text-[#0F766E]'
                      : 'text-[#64748B]'
                  }`}
                >
                  {directionSymbol}
                  {raw}
                </span>
              </div>
              <div
                className="h-2.5 bg-slate-100 border border-[#E2E8F0] rounded-full overflow-hidden"
                aria-hidden="true"
              >
                <div
                  className={`h-full rounded-full transition-all duration-200 ${barClass}`}
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <EvidenceDetails label={isBn ? 'সারণিতে মানগুলো দেখুন' : 'Read the values in a table'}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{title || sourceLabel}</caption>
            <thead><tr>
              <th scope="col" className="pr-3">{isBn ? 'ইনপুট' : 'Feature'}</th>
              <th scope="col">{isBn ? 'মান' : 'Value'}</th>
            </tr></thead>
            <tbody>{rows.map(({ name, value }, index) => (
              <tr key={index} className="border-t border-slate-200">
                <th scope="row" className="py-2 pr-3 font-medium">{name}</th>
                <td>{value}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </EvidenceDetails>
    </div>
  );
}

export default ShapChart;
