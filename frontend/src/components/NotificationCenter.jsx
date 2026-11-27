import LoadFeedback from './ui/LoadFeedback';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import API from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import ClinicalCard from './ui/ClinicalCard';
import EmptyState from './ui/EmptyState';
import MedicalButton from './ui/MedicalButton';

function NotificationCenter({ compact = false }) {
  const { lang, t } = useLanguage();
  const isBn = lang === 'bn';
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const [kind, setKind] = useState('');

  const [state, setState] = useState('loading');
  const [attempt, setAttempt] = useState(0);
  const [writeFailed, setWriteFailed] = useState(false);
  const refresh = () => setAttempt((n) => n + 1);

  useEffect(() => {
    const controller = new AbortController();
    setState('loading');
    API.get('/api/notifications', {
      params: { lang, kind: kind || undefined, limit: 20, offset: 0 },
      signal: controller.signal,
    }).then(({ data }) => {
      setItems(data.notifications || []);
      setUnread(data.unread || 0);
      setState('ready');
    }).catch(() => { if (!controller.signal.aborted) setState('error'); });
    return () => controller.abort();
  }, [lang, kind, attempt]);

  const markRead = async (id) => {
    setWriteFailed(false);
    try {
      await API.post(id == null ? '/api/notifications/read-all' : `/api/notifications/${id}/read`);
      refresh();
    } catch {
      setWriteFailed(true);
    }
  };

  return (
    <ClinicalCard
      id="section-notifications"
      title={isBn ? 'নোটিফিকেশন' : 'Notifications'}
      subtitle={state === 'ready' && (isBn ? `${unread}টি অপঠিত` : `${unread} unread`)}
      icon={Bell}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="text-xs font-semibold text-slate-500" htmlFor="notice-kind">{isBn ? 'ধরন' : 'Category'}</label>
        <select id="notice-kind" value={kind} onChange={(e) => setKind(e.target.value)} className="rounded-lg border border-slate-200 px-2 py-1 text-xs">
          <option value="">{isBn ? 'সব' : 'All'}</option>
          <option value="appointment">{isBn ? 'অ্যাপয়েন্টমেন্ট' : 'Appointment'}</option>
          <option value="guideline">{isBn ? 'ক্লিনিক্যাল গাইডলাইন' : 'Doctor Guideline'}</option>
          <option value="review">{isBn ? 'স্ক্রিনিং রিভিউ' : 'Screening Review'}</option>
          <option value="message">{isBn ? 'সমন্বয় বার্তা' : 'Coordination Message'}</option>
          <option value="verification">{isBn ? 'ডাক্তার যাচাই' : 'Doctor Verification'}</option>
          <option value="blood">{isBn ? 'ব্লাড নেটওয়ার্ক' : 'Blood Network'}</option>
          <option value="admin">{isBn ? 'অ্যাডমিন ও মডারেশন' : 'Admin & Moderation'}</option>
        </select>
        <MedicalButton variant="ghost" size="sm" onClick={() => markRead()}>
          {isBn ? 'সব পড়া হয়েছে' : 'Mark all read'}
        </MedicalButton>
      </div>
      {writeFailed && <p role="alert">{isBn ? 'পড়া হয়েছে চিহ্নিত করা যায়নি। আবার চেষ্টা করুন।' : 'Unable to mark as read. Please try again.'}</p>}
      {state !== 'ready' ? <LoadFeedback failed={state === 'error'} retry={refresh} /> : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={isBn ? 'নতুন নোটিশ নেই' : 'No notices yet'}
          description={isBn ? 'অ্যাপয়েন্টমেন্ট, যাচাই ও স্ক্রিনিং আপডেট এখানে আসবে।' : 'Appointment, verification, and screening updates will appear here.'}
        />
      ) : (
        <ul className="space-y-3">
          {items.slice(0, compact ? 5 : 20).map((item) => (
            <li key={item.id} className={`rounded-xl border p-3 ${item.is_read ? 'border-[#E2E8F0]' : 'border-[#99F6E4] bg-[#F0FDFA]'}`}>
              <p className="text-sm font-semibold text-[#12304A]">{item.title}</p>
              <p className="text-xs text-[#475569] mt-1">{item.body}</p>
              <p className="text-[11px] text-slate-400 mt-1">{item.kind} · {item.created_at}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {item.link && (
                  <Link to={item.link} className="text-xs font-semibold text-[#0F766E]">
                    {isBn ? 'খুলুন' : 'Open'}
                  </Link>
                )}
                {!item.is_read && (
                  <MedicalButton variant="ghost" size="sm" onClick={() => markRead(item.id)}>
                    {isBn ? 'পড়া হয়েছে' : 'Mark read'}
                  </MedicalButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </ClinicalCard>
  );
}

export default NotificationCenter;
