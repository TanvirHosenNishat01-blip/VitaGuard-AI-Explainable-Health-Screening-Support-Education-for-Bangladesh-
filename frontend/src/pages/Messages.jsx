import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, MessageSquare, Send, ShieldCheck, UserCheck } from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import MedicalButton from '../components/ui/MedicalButton';
import AlertBanner from '../components/ui/AlertBanner';
import EmptyState from '../components/ui/EmptyState';
import StatusBadge from '../components/ui/StatusBadge';
import UserAvatar from '../components/ui/UserAvatar';
import { formatSpecialtyLabel } from '../constants/specialties';

const NOTICE_EN =
  'Messages are for simulated platform coordination only. They are not monitored for emergencies and must not be used for urgent medical assistance. Do not include phone numbers.';
const NOTICE_BN =
  'এই বার্তা ব্যবস্থা কেবল প্ল্যাটফর্মের সিমুলেটেড ফলো-আপ সমন্বয়ের জন্য। এটি জরুরি চিকিৎসার জন্য পর্যবেক্ষণ করা হয় না—জরুরি অবস্থায় নিকটস্থ হাসপাতালে যান। বার্তায় ফোন নম্বর লিখবেন না।';

function Messages() {
  const { lang } = useLanguage();
  const { user, avatarVersion } = useAuth();
  const isBn = lang === 'bn';
  const role = String(user?.role || localStorage.getItem('userRole') || '').toLowerCase();
  const [params, setParams] = useSearchParams();

  const [threads, setThreads] = useState([]);
  const [eligiblePartners, setEligiblePartners] = useState([]);
  const [phase2Ready, setPhase2Ready] = useState(true);
  const [activeId, setActiveId] = useState(params.get('thread') || '');
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [startingId, setStartingId] = useState(null);

  const loadThreads = async () => {
    const res = await API.get('/api/messages/threads');
    const nextThreads = res.data.threads || [];
    const nextPartners = res.data.eligible_partners || [];
    setThreads(nextThreads);
    setEligiblePartners(nextPartners);
    setPhase2Ready(res.data.phase2_ready !== false);
    return { threads: nextThreads, partners: nextPartners, ready: res.data.phase2_ready !== false };
  };

  const openThread = async (id) => {
    if (!id) return;
    setError('');
    setActiveId(String(id));
    try {
      const res = await API.get(`/api/messages/threads/${id}`);
      setMessages(res.data.messages || []);
      await API.post(`/api/messages/threads/${id}/read`);
    } catch (err) {
      setMessages([]);
      setError(
        getApiError(
          err,
          isBn
            ? 'এই থ্রেডটি বর্তমানে সক্রিয় নেই (নিশ্চিত অ্যাপয়েন্টমেন্ট বা ডাক্তারের গাইডলাইন প্রয়োজন)।'
            : 'This conversation requires an active care relationship (confirmed appointment or doctor guideline).'
        )
      );
    }
  };

  const startConversationWithPartner = async (partnerId, partnerRole) => {
    setError('');
    setStartingId(partnerId);
    try {
      const res =
        partnerRole === 'doctor' || role === 'patient'
          ? await API.post('/api/messages/threads', { doctor_id: Number(partnerId) })
          : await API.post('/api/doctor/messages/threads', { patient_id: Number(partnerId) });
      const threadId = res.data.id;
      await loadThreads();
      setParams({ thread: String(threadId) }, { replace: true });
      await openThread(threadId);
    } catch (err) {
      setError(
        getApiError(
          err,
          isBn
            ? 'সমন্বয় বার্তা খোলা যায়নি। আগে অ্যাপয়েন্টমেন্ট নিশ্চিত হতে হবে।'
            : 'Could not open coordination thread. A confirmed appointment or doctor guideline is required.'
        )
      );
    } finally {
      setStartingId(null);
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadThreads()
      .then(async ({ threads: rows, ready }) => {
        if (!active || !ready) return;
        const requestedThread = params.get('thread');
        const requestedDoctor = params.get('doctor');
        const requestedPatient = params.get('patient');

        if (requestedThread) {
          await openThread(requestedThread);
          return;
        }
        if (requestedDoctor && role === 'patient') {
          await startConversationWithPartner(Number(requestedDoctor), 'doctor');
          return;
        }
        if (requestedPatient && role === 'doctor') {
          await startConversationWithPartner(Number(requestedPatient), 'patient');
          return;
        }
        const firstActive = rows.find((item) => item.active_access !== false) || rows[0];
        if (firstActive) {
          await openThread(firstActive.id);
        }
      })
      .catch((err) => {
        if (active) setError(getApiError(err, 'Messages could not be loaded.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const send = async (event) => {
    event.preventDefault();
    if (!activeId || !body.trim()) return;
    setError('');
    try {
      await API.post(`/api/messages/threads/${activeId}`, { body: body.trim() });
      setBody('');
      await openThread(activeId);
      await loadThreads();
    } catch (err) {
      setError(getApiError(err, 'The message was not sent.'));
    }
  };

  const activeThread = threads.find((item) => String(item.id) === String(activeId));
  const unthreadedPartners = eligiblePartners.filter((partner) => !partner.thread_id);

  return (
    <PageContainer className="py-6 sm:py-8 space-y-6">
      <ClinicalCard
        headingAs="h1"
        title={isBn ? 'রোগী–ডাক্তার সমন্বয় বার্তা' : 'Patient–Doctor Care Coordination'}
        subtitle={
          isBn
            ? 'কেবল নিশ্চিত অ্যাপয়েন্টমেন্ট বা যুক্ত গাইডলাইন থাকা অনুমোদিত কেয়ার রিলেশনশিপের মধ্যে সীমাবদ্ধ (অ্যাডমিন বার্তার মূল লেখা দেখতে পান না)'
            : 'Scoped strictly to confirmed appointments or authored guidelines. Private message bodies are never exposed to administrators.'
        }
        icon={MessageSquare}
      >
        <div className="space-y-5">
          <AlertBanner tone="warning">
            <p>{isBn ? NOTICE_BN : NOTICE_EN}</p>
          </AlertBanner>

          {error && (
            <AlertBanner tone="critical">
              <p>{error}</p>
            </AlertBanner>
          )}

          {!phase2Ready && !loading && (
            <AlertBanner tone="info">
              <p>
                {isBn
                  ? 'এই ডেটাবেসে সমন্বয় বার্তার টেবিল এখনো সক্রিয় করা হয়নি।'
                  : 'Coordination message tables are not enabled on this database environment.'}
              </p>
            </AlertBanner>
          )}

          {/* Eligible Care Partners Ready to Start Thread */}
          {!loading && unthreadedPartners.length > 0 && (
            <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {role === 'patient'
                    ? isBn
                      ? 'বার্তা শুরু করার জন্য অনুমোদিত ডাক্তার'
                      : 'Authorized Doctors Ready for Coordination'
                    : isBn
                    ? 'বার্তা শুরু করার জন্য অনুমোদিত রোগী'
                    : 'Authorized Patients Ready for Coordination'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {unthreadedPartners.map((partner) => (
                  <div
                    key={`${partner.role}-${partner.id}`}
                    className="flex items-center justify-between gap-3 bg-white rounded-xl border border-[#CCFBF1] p-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar
                        userId={partner.id}
                        name={partner.name}
                        hasAvatar={Boolean(partner.has_avatar)}
                        version={avatarVersion}
                        size="sm"
                        rounded
                        tone={partner.role === 'doctor' ? 'teal' : 'navy'}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#12304A] truncate">{partner.name}</p>
                        <p className="text-xs text-[#64748B] truncate">
                          {partner.role === 'doctor'
                            ? `${formatSpecialtyLabel(partner.specialty, isBn)}${
                                partner.workplace ? ` · ${partner.workplace}` : ''
                              }`
                            : `${isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}: ${partner.blood_group || '—'}`}
                        </p>
                      </div>
                    </div>
                    <MedicalButton
                      type="button"
                      variant="primary"
                      size="sm"
                      loading={startingId === partner.id}
                      onClick={() => startConversationWithPartner(partner.id, partner.role)}
                    >
                      {isBn ? 'বার্তা খুলুন' : 'Start Chat'}
                    </MedicalButton>
                  </div>
                ))}
              </div>
            </div>
          )}

          {loading ? (
            <p className="text-sm text-[#64748B]">{isBn ? 'লোড হচ্ছে...' : 'Loading conversations...'}</p>
          ) : threads.length === 0 && unthreadedPartners.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title={isBn ? 'কোনো সক্রিয় সমন্বয় থ্রেড নেই' : 'No Active Coordination Threads Yet'}
              description={
                role === 'patient'
                  ? isBn
                    ? 'ডাক্তার আপনার অ্যাপয়েন্টমেন্ট নিশ্চিত করলে অথবা আপনার স্ক্রিনিংয়ে গাইডলাইন যুক্ত করলে এখানে সরাসরি বার্তা পাঠাতে পারবেন।'
                    : 'Once an admin-approved doctor confirms your appointment or attaches a clinical guideline to your screening, you can coordinate here.'
                  : isBn
                  ? 'অ্যাপয়েন্টমেন্ট ট্যাব থেকে রোগীর অনুরোধ নিশ্চিত (Confirm) করলে অথবা গাইডলাইন যুক্ত করলে এখানে সমন্বয় বার্তা চালু হবে।'
                  : 'Confirm a patient appointment or attach a clinical guideline to unlock care coordination messaging.'
              }
            >
              <div className="pt-2">
                <Link
                  to={role === 'doctor' ? '/doctor/dashboard?tab=appointments' : '/dashboard?section=appointments'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#12304A] text-white text-xs font-bold hover:bg-[#1E4668]"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    {role === 'doctor'
                      ? isBn
                        ? 'অ্যাপয়েন্টমেন্ট কিউ দেখুন'
                        : 'Open Appointment Queue'
                      : isBn
                      ? 'ডাক্তারের সময় নিন'
                      : 'Book an Appointment'}
                  </span>
                </Link>
              </div>
            </EmptyState>
          ) : threads.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4">
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  {isBn ? `কথোপকথন তালিকা (${threads.length})` : `Conversations (${threads.length})`}
                </p>
                <ul className="space-y-2">
                  {threads.map((thread) => {
                    const selected = String(activeId) === String(thread.id);
                    return (
                      <li key={thread.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setParams({ thread: String(thread.id) }, { replace: true });
                            openThread(thread.id);
                          }}
                          className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                            selected
                              ? 'border-[#0D9488] bg-[#F0FDFA] shadow-clinical-xs'
                              : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <UserAvatar
                                userId={thread.other_id}
                                name={thread.other_name}
                                hasAvatar={Boolean(thread.other_has_avatar)}
                                version={avatarVersion}
                                size="xs"
                                rounded
                                tone={thread.other_role === 'doctor' ? 'teal' : 'navy'}
                              />
                              <span className="text-sm font-bold text-[#12304A] truncate">
                                {thread.other_name}
                              </span>
                            </div>
                            {thread.unread > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-[#0D9488] text-white text-[11px] font-bold shrink-0">
                                {thread.unread}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[11px] text-[#64748B]">
                            <span className="truncate">
                              {thread.other_role === 'doctor' && thread.other_specialty
                                ? formatSpecialtyLabel(thread.other_specialty, isBn)
                                : thread.other_role}
                            </span>
                            <span>
                              {thread.active_access === false
                                ? isBn
                                  ? 'সম্পন্ন'
                                  : 'Closed'
                                : isBn
                                ? 'সক্রিয় কেয়ার'
                                : 'Active care'}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between min-h-[340px]">
                {activeThread ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E2E8F0]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          userId={activeThread.other_id}
                          name={activeThread.other_name}
                          hasAvatar={Boolean(activeThread.other_has_avatar)}
                          version={avatarVersion}
                          size="sm"
                          rounded
                          tone={activeThread.other_role === 'doctor' ? 'teal' : 'navy'}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#12304A] truncate">
                            {activeThread.other_name}
                            {activeThread.other_role === 'doctor' && activeThread.other_specialty
                              ? ` · ${formatSpecialtyLabel(activeThread.other_specialty, isBn)}`
                              : ''}
                          </p>
                          <p className="text-xs text-[#64748B] flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                            <span>
                              {isBn
                                ? 'এন্ড-টু-এন্ড রোল অ্যাক্সেস যাচাইকৃত · অ্যাডমিনের কাছে গোপন'
                                : 'Care-relationship verified · Message text hidden from admin'}
                            </span>
                          </p>
                        </div>
                      </div>
                      <StatusBadge
                        tone={activeThread.active_access === false ? 'neutral' : 'low'}
                        size="sm"
                        label={
                          activeThread.active_access === false
                            ? isBn
                              ? 'সেশন সমাপ্ত'
                              : 'Care Window Closed'
                            : isBn
                            ? 'সক্রিয় সংযোগ'
                            : 'Active Care Link'
                        }
                      />
                    </div>

                    <ul className="space-y-2.5 max-h-80 overflow-y-auto pr-1 flex-1">
                      {messages.length === 0 ? (
                        <li className="text-xs text-[#64748B] py-8 text-center">
                          {isBn
                            ? 'এখনো কোনো বার্তা পাঠানো হয়নি। নিচে আপনার ফলো-আপ সমন্বয় নোট লিখুন।'
                            : 'No messages yet. Write a short follow-up coordination note below.'}
                        </li>
                      ) : (
                        messages.map((item) => (
                          <li
                            key={item.id}
                            className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${
                              item.mine
                                ? 'ml-auto bg-[#12304A] text-white'
                                : 'mr-auto bg-white border border-[#E2E8F0] text-[#1E293B]'
                            }`}
                          >
                            <p className="leading-relaxed">{item.body}</p>
                            <p className="text-[10px] opacity-75 mt-1 font-mono">
                              {item.created_at ? String(item.created_at).slice(0, 16).replace('T', ' ') : ''} ·{' '}
                              {item.read ? (isBn ? 'পড়া হয়েছে' : 'read') : isBn ? 'অপঠিত' : 'unread'}
                            </p>
                          </li>
                        ))
                      )}
                    </ul>

                    {activeThread.active_access !== false ? (
                      <form onSubmit={send} className="mt-4 pt-3 border-t border-[#E2E8F0] flex gap-2">
                        <label className="sr-only" htmlFor="coord-body">
                          {isBn ? 'বার্তা' : 'Message'}
                        </label>
                        <input
                          id="coord-body"
                          value={body}
                          onChange={(e) => setBody(e.target.value)}
                          maxLength={500}
                          className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                          placeholder={
                            isBn
                              ? 'সংক্ষিপ্ত সমন্বয় বার্তা লিখুন (ফোন নম্বর ছাড়া)...'
                              : 'Write a coordination note (no phone numbers)...'
                          }
                        />
                        <MedicalButton type="submit" leftIcon={<Send className="w-3.5 h-3.5" />}>
                          {isBn ? 'পাঠান' : 'Send'}
                        </MedicalButton>
                      </form>
                    ) : (
                      <p className="mt-3 pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B]">
                        {isBn
                          ? 'এই অ্যাপয়েন্টমেন্টটি সম্পন্ন হয়েছে। নতুন সমন্বয় বার্তার জন্য নতুন ফলো-আপ সময় নিশ্চিত করুন।'
                          : 'This appointment has been completed. Confirm a new follow-up slot to resume messaging.'}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-[#64748B] m-auto">
                    {isBn ? 'বাম দিক থেকে একটি কথোপকথন নির্বাচন করুন।' : 'Select a conversation on the left.'}
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </ClinicalCard>
    </PageContainer>
  );
}

export default Messages;
