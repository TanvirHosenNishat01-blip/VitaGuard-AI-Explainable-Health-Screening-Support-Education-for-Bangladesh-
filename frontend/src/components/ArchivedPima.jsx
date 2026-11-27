import React from 'react';

export default function ArchivedPima({ record, isBn }) {
  const result = record.archived_result;
  return (
    <div className="space-y-1 text-xs leading-relaxed text-amber-900">
      <p>{isBn ? record.warning_bn : record.warning_en}</p>
      {result && (
        <details>
          <summary className="cursor-pointer font-semibold">{isBn ? 'পুরোনো মডেলের সংরক্ষিত আউটপুট' : 'Original archived model output'}</summary>
          <p>{isBn ? 'পুরোনো শ্রেণি' : 'Original label'}: {result.risk_level ?? '—'} · {isBn ? 'পুরোনো স্কোর' : 'Original score'}: {result.score ?? '—'}</p>
          {record.metrics?.length > 0 && (
            <ul>
              {record.metrics.map(({ label, value }) => <li key={label}>{label}: {value ?? '—'}</li>)}
            </ul>
          )}
        </details>
      )}
    </div>
  );
}
