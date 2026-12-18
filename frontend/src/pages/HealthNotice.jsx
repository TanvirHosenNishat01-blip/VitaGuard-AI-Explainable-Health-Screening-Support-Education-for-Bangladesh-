import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Building2, MessageSquare, Search, ShieldCheck, Stethoscope } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import UserAvatar from '../components/ui/UserAvatar';
import PageContainer from '../components/ui/PageContainer';
import AlertBanner from '../components/ui/AlertBanner';
import { formatSpecialtyLabel } from '../constants/specialties';

function HealthNotice() {
  const { t, lang } = useLanguage();
  const isBn = lang === 'bn';
  const { token, user } = useAuth();
  const [notices, setNotices] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [reports, setReports] = useState({});
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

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

  const categories = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const item of notices) {
      const cat = (item.category || '').trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [notices]);

  const filteredNotices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notices.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (!q) return true;
      const hay = `${item.title || ''} ${item.content || ''} ${item.category || ''} ${item.doctor_name || ''} ${item.doctor_specialty || ''} ${item.doctor_workplace || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [notices, selectedCategory, searchQuery]);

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
      setMessage(
        isBn
          ? 'অন্তত ৮টি অক্ষর লিখুন। ফোন নম্বর, রিপোর্ট বা উপসর্গের তালিকা দেবেন না।'
          : 'Write at least 8 characters. Do not include a phone number, report, or symptom list.'
      );
      return;
    }
    try {
      await API.post(`/api/notices/${noticeId}/replies`, { content });
      setDrafts((current) => ({ ...current, [noticeId]: '' }));
      setMessage(isBn ? 'উত্তর প্রকাশিত হয়েছে।' : 'Reply published on this notice.');
      loadNotices();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setMessage(typeof detail === 'string' ? detail : (isBn ? 'উত্তর প্রকাশ করা যায়নি।' : 'Reply was not published.'));
    }
  };

  return (
    <div className="bg-[#F6FAF9] text-[#102A43] min-h-full">
      <PageContainer className="max-w-4xl py-8 space-y-5">
        {/* Public Header Banner */}
        <div className="bg-white p-6 rounded-2xl border border-[#D5E8E4] shadow-clinical-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F6F4] border border-[#B2E5DD] text-[#0F766E] text-xs font-bold">
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isBn ? 'লগইন ছাড়াই সবার জন্য উন্মুক্ত' : 'Open to Everyone · No Login Required'}
              </span>
            </span>
            {status === 'ready' && (
              <span className="text-xs font-semibold text-[#486581]">
                {isBn ? `মোট ${notices.length}টি প্রকাশিত নোটিশ` : `${notices.length} published ${notices.length === 1 ? 'notice' : 'notices'}`}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102A43] tracking-tight">
            {t('notice')}
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">{t('replyPublic')}</p>
        </div>

        <AlertBanner
          tone="info"
          title={isBn ? 'জনস্বাস্থ্য শিক্ষা নোটিশ — প্রেসক্রিপশন বা ব্যক্তিগত চিকিৎসা নয়' : 'Public Health Education Notices — Not a Prescription or Diagnosis'}
        >
          <p className="text-xs sm:text-sm">
            {isBn
              ? 'অ্যাডমিন-পর্যালোচিত চিকিৎসকদের প্রকাশিত সকল স্বাস্থ্য নিবন্ধ এখানে লগইন ছাড়াই পড়া যাবে। ব্যক্তিগত রোগ নির্ণয় বা ওষুধের ডোজের জন্য সরাসরি চিকিৎসকের পরামর্শ নিন।'
              : 'All health articles published by admin-reviewed doctors are freely readable here without signing in. For personal diagnosis or prescriptions, consult a qualified clinician in person.'}
          </p>
        </AlertBanner>

        {/* Search & Category Filter */}
        {status === 'ready' && notices.length > 0 && (
          <div className="bg-white p-4 rounded-2xl border border-[#DCE7E5] shadow-clinical-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isBn
                    ? 'শিরোনাম, বিষয় বা ডাক্তারের নাম দিয়ে খুঁজুন...'
                    : 'Search notices by title, topic, or doctor name...'
                }
                aria-label={isBn ? 'স্বাস্থ্য নোটিশ খুঁজুন' : 'Search health notices'}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#F8FBFA] border border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:bg-white"
              />
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={isBn ? 'বিভাগ ফিল্টার' : 'Category filter'}>
                <button
                  type="button"
                  aria-pressed={selectedCategory === 'ALL'}
                  onClick={() => setSelectedCategory('ALL')}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                    selectedCategory === 'ALL'
                      ? 'bg-[#0F766E] text-white border-[#0F766E]'
                      : 'bg-white text-[#334E68] border-[#CBD5E1] hover:border-[#0D9488] hover:text-[#0F766E]'
                  }`}
                >
                  {isBn ? `সব বিভাগ (${notices.length})` : `All Topics (${notices.length})`}
                </button>
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                        active
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-white text-[#334E68] border-[#CBD5E1] hover:border-[#0D9488] hover:text-[#0F766E]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {message && (
          <p role="status" className="px-4 py-3 rounded-xl bg-[#E6F6F4] border border-[#99E2D8] text-sm font-semibold text-[#0F766E]">
            {message}
          </p>
        )}

        {status === 'loading' && (
          <p role="status" className="text-sm text-[#486581] bg-white p-6 rounded-2xl border border-[#DCE7E5]">
            {isBn ? 'নোটিশ লোড হচ্ছে…' : 'Loading notices…'}
          </p>
        )}

        {status === 'error' && (
          <div className="space-y-3 rounded-2xl bg-white border border-rose-200 p-6">
            <p role="alert" className="text-sm font-semibold text-rose-700">
              {isBn ? 'নোটিশ আনা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Notices could not be loaded. Check your connection and try again.'}
            </p>
            <button
              type="button"
              onClick={loadNotices}
              className="rounded-xl border border-[#CBD5E1] px-4 py-2 text-xs font-bold text-[#102A43] hover:bg-slate-50 cursor-pointer"
            >
              {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
            </button>
          </div>
        )}

        {status === 'ready' && notices.length === 0 && (
          <div className="bg-white p-6 rounded-2xl border border-[#DCE7E5] text-sm text-[#486581]">
            {t('noNoticeYet')}
          </div>
        )}

        {status === 'ready' && notices.length > 0 && filteredNotices.length === 0 && (
          <div className="bg-white p-6 rounded-2xl border border-[#DCE7E5] flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#486581]">
              {isBn ? 'এই অনুসন্ধানে কোনো নোটিশ পাওয়া যায়নি।' : 'No health notices match your current search or topic filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
            >
              {isBn ? 'সব নোটিশ দেখুন' : 'Show All Notices'}
            </button>
          </div>
        )}

        {status === 'ready' && filteredNotices.map((item) => (
          <article key={item.id} className="bg-white p-5 sm:p-6 rounded-2xl border border-[#DCE7E5] shadow-clinical-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="px-2.5 py-0.5 bg-[#E6F6F4] text-[#0F766E] border border-[#B2E5DD] font-bold rounded-full">
                {item.category}
              </span>
              <span className="text-[#64748B] font-mono">{item.date}</span>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#102A43] leading-snug">{item.title}</h2>
              <p className="text-sm text-[#334E68] leading-relaxed whitespace-pre-line">{item.content}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E2ECEA]">
              <UserAvatar
                userId={item.doctor_id}
                name={item.doctor_name}
                hasAvatar={Boolean(item.doctor_has_avatar)}
                isPublicDoctor
                size="sm"
                rounded
                tone="teal"
              />
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs sm:text-sm font-bold text-[#102A43]">{item.doctor_name}</p>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    <span>{t('doctorBadge')}</span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#486581]">
                  {item.doctor_specialty && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F766E]">
                      <Stethoscope className="w-3 h-3" aria-hidden="true" />
                      <span>{formatSpecialtyLabel(item.doctor_specialty, isBn)}</span>
                    </span>
                  )}
                  {item.doctor_workplace && (
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3 h-3" aria-hidden="true" />
                      <span>{item.doctor_workplace}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Public Replies & Signed-In Actions */}
            <div className="space-y-2.5 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#486581]">
                <MessageSquare className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                <span>
                  {isBn
                    ? `পাবলিক উত্তর (${(item.replies || []).length})`
                    : `Public replies (${(item.replies || []).length})`}
                </span>
              </div>

              {(item.replies || []).map((reply) => (
                <div key={reply.id} className="bg-[#F8FBFA] border border-[#E2ECEA] rounded-xl p-3">
                  <p className="text-[11px] font-bold text-[#486581]">
                    {reply.author_name} · {reply.author_role === 'doctor' ? (isBn ? 'চিকিৎসকের উত্তর' : 'Doctor reply') : (isBn ? 'রোগীর উত্তর' : 'Patient reply')} · {reply.date}
                  </p>
                  <p className="text-sm text-[#102A43] mt-1">{reply.content}</p>
                </div>
              ))}

              {item.can_reply ? (
                <div className="space-y-2 pt-1">
                  <textarea
                    rows={2}
                    value={drafts[item.id] || ''}
                    onChange={(e) => setDrafts((current) => ({ ...current, [item.id]: e.target.value }))}
                    aria-label={t('replyButton')}
                    placeholder={isBn ? 'নোটিশের উত্তর লিখুন' : user?.role === 'doctor' ? 'Answer this patient reply' : 'Reply to this notice'}
                    className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                  <button
                    type="button"
                    onClick={() => sendReply(item.id)}
                    className="px-4 py-2 bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    {t('replyButton')}
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#64748B]">
                  {token ? (
                    isBn ? 'রোগী বা নোটিশ প্রকাশকারী চিকিৎসক উত্তর দিতে পারেন।' : 'Only a patient, or the doctor who published this notice, can reply.'
                  ) : (
                    <Link to="/login" className="text-[#0F766E] font-semibold hover:underline">
                      {t('signInToReply')}
                    </Link>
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
                    className="w-full px-3 py-2 text-sm border border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                  <button
                    type="button"
                    onClick={() => sendReport(item.id)}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    {t('reportNotice')}
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#64748B] border-t border-slate-100 pt-3">
                  <Link to="/login" className="text-[#0F766E] font-semibold hover:underline">
                    {t('reportSignIn')}
                  </Link>
                </p>
              )}
            </div>
          </article>
        ))}
      </PageContainer>
    </div>
  );
}

export default HealthNotice;
