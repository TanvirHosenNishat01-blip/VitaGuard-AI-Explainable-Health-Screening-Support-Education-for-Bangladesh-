import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import UserAvatar from '../components/ui/UserAvatar';
 
function HealthNotice() {
  const { t, lang } = useLanguage();
  const isBn = lang === 'bn';
  const { token, user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [reports, setReports] = useState({});
  const [message, setMessage] = useState('');

  const [status, setStatus] = useState('loading');
  const [refresh, setRefresh] = useState(0);
  const loadNotices = () => setRefresh((value) => value + 1);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    API.get('/api/notices', { signal: controller.signal })
      .then(({ data }) => {
        if (!Array.isArray(data.notices)) throw new Error();
        setNotices(data.notices);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [token, refresh]);

  const sendReport = async (noticeId) => {
    const reason = (reports[noticeId] || '').trim();
    setMessage('');
    try {
      await API.post(`/api/notices/${noticeId}/report`, { reason });
      setReports((current) => ({ ...current, [noticeId]: '' }));
      setMessage(t('reportSent'));
    } catch (err) {
      const detail = err.response?.data?.detail;
      setMessage(typeof detail === 'string' ? detail : (isBn ? 'রিপোর্ট পাঠানো যায়নি।' : 'Report was not sent.'));
    }
  };

  const sendReply = async (noticeId) => {
    const content = (drafts[noticeId] || '').trim();
    setMessage('');
    if (content.length < 8) {
      setMessage((isBn ? 'অন্তত ৮টি অক্ষর লিখুন। ফোন নম্বর, রিপোর্ট বা উপসর্গের তালিকা দেবেন না।' : 'Write at least 8 characters. Do not include a phone number, report, or symptom list.'));
      return;
    }
    try {
      await API.post(`/api/notices/${noticeId}/replies`, { content });
      setDrafts((current) => ({ ...current, [noticeId]: '' }));
      setMessage((isBn ? 'উত্তর প্রকাশিত হয়েছে।' : 'Reply published on this notice.'));
      loadNotices();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setMessage(typeof detail === 'string' ? detail : (isBn ? 'উত্তর প্রকাশ করা যায়নি।' : 'Reply was not published.'));
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <h1 className="text-2xl font-extrabold text-slate-900">{t('notice')}</h1>
        <p className="text-sm text-slate-500 mt-2">{t('replyPublic')}</p>
      </div>
      {message && <p role="status" className="text-sm font-semibold text-slate-700">{message}</p>}
      {status === 'loading' && <p role="status">{isBn ? 'নোটিশ লোড হচ্ছে…' : 'Loading notices…'}</p>}
      {status === 'error' && <div className="space-y-2 rounded-xl bg-white p-4">
        <p role="alert">{isBn ? 'নোটিশ আনা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Notices could not be loaded. Check your connection and try again.'}</p>
        <button type="button" onClick={loadNotices} className="rounded-lg border px-4 py-2">{isBn ? 'আবার চেষ্টা করুন' : 'Retry'}</button>
      </div>}
      {status === 'ready' && notices.length === 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 text-sm text-slate-500">
          {t('noNoticeYet')}
        </div>
      )}
      {status === 'ready' && notices.map((item) => (
        <article key={item.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex justify-between text-xs">
            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-bold rounded">{item.category}</span>
            <span className="text-slate-400">{item.date}</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{item.content}</p>
          <div className="flex items-center gap-2.5 pt-1">
            <UserAvatar
              userId={item.doctor_id}
              name={item.doctor_name}
              hasAvatar={Boolean(item.doctor_has_avatar)}
              isPublicDoctor
              size="xs"
              rounded
              tone="teal"
            />
            <p className="text-xs font-semibold text-emerald-700">
              {item.doctor_name} · {t('doctorBadge')}
            </p>
          </div>
          <div className="space-y-2 border-t border-slate-100 pt-3">
            {(item.replies || []).map((reply) => (
              <div key={reply.id} className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                <p className="text-[11px] font-bold text-slate-500">
                  {reply.author_name} · {reply.author_role === 'doctor' ? (isBn ? 'চিকিৎসকের উত্তর' : 'Doctor reply') : (isBn ? 'রোগীর উত্তর' : 'Patient reply')} · {reply.date}
                </p>
                <p className="text-sm text-slate-700 mt-1">{reply.content}</p>
              </div>
            ))}
            {item.can_reply ? (
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={drafts[item.id] || ''}
                  onChange={(e) => setDrafts((current) => ({ ...current, [item.id]: e.target.value }))}
                  aria-label={t('replyButton')}
                  placeholder={isBn ? 'নোটিশের উত্তর লিখুন' : user?.role === 'doctor' ? 'Answer this patient reply' : 'Reply to this notice'}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <button type="button" onClick={() => sendReply(item.id)} className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg">
                  {t('replyButton')}
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                {token ? (isBn ? 'রোগী বা নোটিশ প্রকাশকারী চিকিৎসক উত্তর দিতে পারেন।' : 'Only a patient, or the doctor who published this notice, can reply.') : (
                  <Link to="/login" className="text-blue-600 font-semibold">{t('signInToReply')}</Link>
                )}
              </p>
            )}
            {token ? (
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <textarea
                  rows={2}
                  value={reports[item.id] || ''}
                  onChange={(e) => setReports((current) => ({ ...current, [item.id]: e.target.value }))}
                  aria-label={t('reportNotice')}
                  placeholder={t('reportPlaceholder')}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <button type="button" onClick={() => sendReport(item.id)} className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg">
                  {t('reportNotice')}
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500 border-t border-slate-100 pt-3">
                <Link to="/login" className="text-blue-600 font-semibold">{t('reportSignIn')}</Link>
              </p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export default HealthNotice;
