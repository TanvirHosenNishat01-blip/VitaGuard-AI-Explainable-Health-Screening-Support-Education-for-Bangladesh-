import React, { useEffect, useState } from 'react';
import API, { getApiError } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

function CoordinationPanel() {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [overview, setOverview] = useState(null);
  const [health, setHealth] = useState(null);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [donorName, setDonorName] = useState('Synthetic Donor E');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [district, setDistrict] = useState('Dhaka');

  const load = async () => {
    try {
      const [appointments, messages, blood] = await Promise.all([
        API.get('/api/admin/appointments/overview'),
        API.get('/api/admin/messages/health'),
        API.get('/api/blood/requests'),
      ]);
      setOverview(appointments.data);
      setHealth(messages.data);
      setRequests((blood.data.requests || []).filter((item) => item.suspicious || item.duplicate_of_id));
      setError('');
    } catch (err) {
      setError(getApiError(err, 'Coordination data could not be loaded.'));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addDonor = async () => {
    setError('');
    setSavedNotice('');
    try {
      await API.post('/api/admin/blood/donors', {
        display_name: donorName,
        blood_group: bloodGroup,
        district,
        location_label: `Synthetic Clinic (${district})`,
        availability: 'available',
      });
      setDonorName('Synthetic Donor E');
      setSavedNotice(isBn ? 'সিন্থেটিক দাতা সংরক্ষিত হয়েছে।' : 'Synthetic donor added to simulation pool.');
      load();
    } catch (err) {
      setError(getApiError(err, 'The synthetic donor was not saved.'));
    }
  };

  const counts = overview?.counts || {};

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900">
          {isBn ? 'তিন-রোল সমন্বয় ও গোপনীয়তা নিরীক্ষণ' : 'Cross-Role Coordination & Privacy Health'}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          This is a simulated demonstration. No real blood donation or hospital coordination takes place. Private patient–doctor message bodies are never exposed here.
        </p>
      </div>

      {error && <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">{error}</p>}
      {savedNotice && <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">{savedNotice}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <p className="font-bold text-slate-900">{isBn ? 'অ্যাপয়েন্টমেন্ট সারাংশ' : 'Appointments Lifecycle'}</p>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              Emails hidden
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            {[
              { key: 'pending', label: 'Pending' },
              { key: 'confirmed', label: 'Confirmed' },
              { key: 'reschedule_requested', label: 'Reschedule' },
              { key: 'completed', label: 'Completed' },
              { key: 'cancelled', label: 'Cancelled' },
              { key: 'rejected', label: 'Declined' },
            ].map((item) => (
              <div key={item.key} className="bg-white border border-slate-200 rounded-lg p-2.5">
                <p className="text-[11px] text-slate-500">{item.label}</p>
                <p className="text-base font-extrabold text-slate-900">{counts[item.key] ?? 0}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Unusual pending accounts (3+ pending holds):{' '}
            <strong>{(overview?.unusual_pending || []).length}</strong>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <p className="font-bold text-slate-900">{isBn ? 'সমন্বয় বার্তা মেটাডেটা' : 'Coordination Mailbox Health'}</p>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
              bodies_exposed: false
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <p className="text-[11px] text-slate-500">{isBn ? 'মোট থ্রেড' : 'Active Threads'}</p>
              <p className="text-xl font-extrabold text-slate-900">{health?.threads ?? 0}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <p className="text-[11px] text-slate-500">{isBn ? 'মোট বার্তা সংখ্যা' : 'Total Messages'}</p>
              <p className="text-xl font-extrabold text-slate-900">{health?.messages ?? 0}</p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            {isBn
              ? 'অ্যাডমিন কেবল সংখ্যার মেটাডেটা দেখেন; রোগী ও ডাক্তারের ব্যক্তিগত বার্তার মূল লেখা এখানে প্রদর্শিত হয় না।'
              : 'Administrators inspect aggregate volume only; private message text is never exposed.'}
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4 space-y-2">
        <p className="text-sm font-bold text-slate-900">
          {isBn ? '৪৮ ঘণ্টার ডুপ্লিকেট ব্লাড রিকোয়েস্ট ফ্ল্যাগ' : 'Flagged Duplicate Blood Requests (48h Window)'}
        </p>
        {requests.length === 0 ? (
          <p className="text-xs text-slate-500">{isBn ? 'কোনো ডুপ্লিকেট নেই' : 'No flagged duplicates.'}</p>
        ) : (
          <div className="space-y-1.5">
            {requests.map((item) => (
              <p key={item.id} className="text-xs text-slate-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {item.synthetic_request_id} · {item.blood_group} · {item.status_label} · duplicate of #{item.duplicate_of_id}
              </p>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          addDonor();
        }}
        className="border-t border-slate-100 pt-4 flex flex-wrap gap-2.5 items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="syn-donor">
            {isBn ? 'সিন্থেটিক দাতা (Synthetic দিয়ে শুরু)' : 'Synthetic donor name'}
          </label>
          <input
            id="syn-donor"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="syn-bg">
            {isBn ? 'রক্তের গ্রুপ' : 'Blood group'}
          </label>
          <select
            id="syn-bg"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs bg-white"
          >
            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1" htmlFor="syn-dist">
            {isBn ? 'জেলা' : 'District'}
          </label>
          <input
            id="syn-dist"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs w-28"
          />
        </div>
        <button
          type="submit"
          className="px-3.5 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          {isBn ? 'সংরক্ষণ করুন' : 'Add Synthetic Donor'}
        </button>
      </form>
    </div>
  );
}

export default CoordinationPanel;
