import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

export default function LoadFeedback({ failed, retry }) {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  if (!failed) return <p role="status">{isBn ? 'তথ্য লোড হচ্ছে…' : 'Loading…'}</p>;
  return (
    <div className="space-y-2 rounded-xl border border-slate-200 p-3 text-sm">
      <p role="alert">{isBn ? 'তথ্য আনা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Unable to load this information. Check your connection and try again.'}</p>
      <button type="button" onClick={retry} className="rounded-lg border px-3 py-2 font-semibold">
        {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
      </button>
    </div>
  );
}
