import React, { useEffect, useState } from 'react';
import { Download, FileText, ShieldAlert, X } from 'lucide-react';
import API, { getApiError } from '../../services/api';

function DocumentPreviewModal({
  open,
  onClose,
  userId,
  docKind,
  title,
  subtitle = '',
  isBn = false,
}) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [mimeType, setMimeType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !userId || !docKind) {
      return undefined;
    }
    let active = true;
    let createdUrl = null;
    setLoading(true);
    setError('');
    setBlobUrl(null);
    setMimeType('');

    API.get(`/api/media/users/${userId}/documents/${docKind}`, {
      responseType: 'blob',
    })
      .then((res) => {
        if (!active) return;
        const type = res.headers?.['content-type'] || res.data?.type || 'application/octet-stream';
        createdUrl = URL.createObjectURL(res.data);
        setMimeType(type);
        setBlobUrl(createdUrl);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          getApiError(
            err,
            isBn
              ? 'ডকুমেন্টটি লোড করা যায়নি বা এটি এখনো আপলোড হয়নি।'
              : 'Document could not be loaded or has not been uploaded.'
          )
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [open, userId, docKind, isBn]);

  if (!open) return null;

  const isPdf = mimeType.toLowerCase().includes('pdf');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#12304A] truncate">{title}</h3>
            </div>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {blobUrl && (
              <a
                href={blobUrl}
                download={`${docKind}-${userId}${isPdf ? '.pdf' : ''}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] text-xs font-bold hover:bg-[#CCFBF1]"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isBn ? 'ডাউনলোড' : 'Download'}</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200 flex items-start gap-2 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {isBn
              ? 'এটি কেবল প্ল্যাটফর্মের অভ্যন্তরীণ অ্যাডমিন পর্যালোচনার জন্য আপলোডকৃত ফাইল; কোনো স্বয়ংক্রিয় সরকারি বা বিএমডিসি রেজিস্ট্রি যাচাই নয়।'
              : 'Uploaded file for internal platform review only. This is not an automated government NID, birth registry, or official BMDC registry verification.'}
          </span>
        </div>

        <div className="flex-1 overflow-auto p-4 bg-slate-50 flex items-center justify-center min-h-[280px]">
          {loading ? (
            <p className="text-sm font-medium text-slate-600">
              {isBn ? 'নিরাপদে ডকুমেন্ট লোড হচ্ছে...' : 'Loading document securely...'}
            </p>
          ) : error ? (
            <p className="text-sm font-semibold text-rose-700 text-center max-w-md">{error}</p>
          ) : blobUrl ? (
            isPdf ? (
              <iframe
                src={blobUrl}
                title={title}
                className="w-full h-[60vh] rounded-xl border border-slate-200 bg-white"
              />
            ) : (
              <img
                src={blobUrl}
                alt={title}
                className="max-h-[65vh] max-w-full rounded-xl border border-slate-200 shadow-xs bg-white object-contain"
              />
            )
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default DocumentPreviewModal;
