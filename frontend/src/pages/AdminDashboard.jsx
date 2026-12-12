import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Camera, Eye, FileCheck2, Stethoscope } from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import CoordinationPanel from '../components/CoordinationPanel';
import NotificationCenter from '../components/NotificationCenter';
import UserAvatar from '../components/ui/UserAvatar';
import DocumentPreviewModal from '../components/ui/DocumentPreviewModal';
import { formatSpecialtyLabel } from '../constants/specialties';
import { AVATAR_ACCEPT, uploadUserMedia, validateSelectedFile } from '../utils/mediaUpload';

function AdminDashboard() {
  const { logout, user, avatarVersion, updateUserProfile, bumpAvatarVersion } = useAuth();
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('overview');
  const [doctorFilter, setDoctorFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [warningModalOpen, setWarningModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [warningText, setWarningText] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [noticeRows, setNoticeRows] = useState([]);
  const [reviewNotes, setReviewNotes] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [verificationDetail, setVerificationDetail] = useState(null);
  const [privacyRows, setPrivacyRows] = useState([]);
  const [security, setSecurity] = useState(null);
  const [auditRows, setAuditRows] = useState([]);
  const [aiGovernance, setAiGovernance] = useState(null);
  const [docPreview, setDocPreview] = useState(null);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const [dashboardData, setDashboardData] = useState({
    admin_id: null,
    admin_has_avatar: false,
    admin_name: 'Administrator',
    active_patients: 0,
    disabled_patients: 0,
    current_health_records: 0,
    archived_pima_records: 0,
    archived_cleveland_records: 0,
    pending_doctors_count: 0,
    approved_doctors_count: 0,
    info_requested_doctors_count: 0,
    active_appointments_count: 0,
    reported_notices_count: 0,
    open_blood_requests_count: 0,
    patient_accounts: [],
    audit_history: [],
    pending_doctors: [],
  });

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    const validTabs = [
      'overview',
      'patients',
      'doctors',
      'audits',
      'notices',
      'privacy',
      'security',
      'coordination',
      'governance',
    ];
    if (tab && validTabs.includes(tab)) {
      setActiveTab(tab);
      if (tab === 'notices') {
        loadNotices();
      }
      if (tab === 'privacy' || tab === 'security' || tab === 'audits') {
        loadGovernance();
      }
      if (tab === 'governance') {
        loadAiGovernance();
      }
    }
  }, [location.search]);

  function loadAiGovernance() {
    API.get('/api/admin/ai-governance')
      .then((response) => setAiGovernance(response.data))
      .catch(() => setActionNotice(isBn ? 'এআই তদারকির তথ্য আনা যায়নি।' : 'AI governance did not load.'));
  }

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/dashboard');
      const data = response.data;
      setDashboardData({
        admin_id: data.admin_id ?? user?.id ?? null,
        admin_has_avatar: Boolean(data.admin_has_avatar),
        admin_name: data.admin_name || 'Administrator',
        active_patients: data.active_patients ?? 0,
        disabled_patients: data.disabled_patients ?? 0,
        current_health_records: data.current_health_records ?? 0,
        archived_pima_records: data.archived_pima_records ?? 0,
        archived_cleveland_records: data.archived_cleveland_records ?? 0,
        pending_doctors_count: data.pending_doctors_count ?? 0,
        approved_doctors_count: data.approved_doctors_count ?? 0,
        info_requested_doctors_count: data.info_requested_doctors_count ?? 0,
        active_appointments_count: data.active_appointments_count ?? 0,
        reported_notices_count: data.reported_notices_count ?? 0,
        open_blood_requests_count: data.open_blood_requests_count ?? 0,
        patient_accounts: data.patient_accounts || [],
        audit_history: data.audit_history || [],
        pending_doctors: data.pending_doctors || [],
      });
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
        return;
      }
      console.warn('Fallback loading admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminAvatarUpload = async (file) => {
    if (!file) return;
    const errText = validateSelectedFile(file, 'profile_picture', isBn);
    if (errText) {
      setActionNotice(errText);
      return;
    }
    setAvatarBusy(true);
    try {
      await uploadUserMedia('profile_picture', file);
      setDashboardData((prev) => ({ ...prev, admin_has_avatar: true }));
      updateUserProfile({ has_avatar: true });
      bumpAvatarVersion(dashboardData.admin_id || user?.id);
      setActionNotice(isBn ? 'অ্যাডমিন প্রোফাইল ছবি আপডেট হয়েছে।' : 'Administrator profile picture updated.');
    } catch (err) {
      setActionNotice(getApiError(err, isBn ? 'ছবি আপলোড করা যায়নি।' : 'Could not upload profile picture.'));
    } finally {
      setAvatarBusy(false);
    }
  };

  const loadNotices = async () => {
    try {
      const response = await API.get('/api/admin/notices');
      setNoticeRows(response.data.notices || []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
      }
    }
  };

  const moderate = async (path) => {
    try {
      await API.post(path);
      setActionNotice('Notice moderation saved.');
      loadNotices();
      fetchDashboard();
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
      }
    }
  };

  const loadDoctorDetail = async (doctorId) => {
    if (selectedDoctorId === doctorId) {
      setSelectedDoctorId(null);
      return;
    }
    setSelectedDoctorId(doctorId);
    try {
      const res = await API.get(`/api/admin/doctors/${doctorId}/verification`);
      setVerificationDetail(res.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
      }
    }
  };

  const loadGovernance = async () => {
    try {
      const [privacy, sec, audits] = await Promise.all([
        API.get('/api/admin/privacy-requests'),
        API.get('/api/admin/security'),
        API.get('/api/admin/audit-logs'),
      ]);
      setPrivacyRows(privacy.data.requests || []);
      setSecurity(sec.data);
      setAuditRows(audits.data.logs || []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
      }
    }
  };

  const reviewDoctor = async (doctorId, decision) => {
    try {
      await API.post(`/api/admin/doctors/${doctorId}/review`, {
        decision,
        notes: reviewNotes,
        checklist: { independent_registry_check: false, documents_uploaded: false },
      });
      setActionNotice(`Doctor marked ${decision.replace('_', ' ')}. Credentials are not independently verified.`);
      fetchDashboard();
      if (selectedDoctorId === doctorId) {
        const res = await API.get(`/api/admin/doctors/${doctorId}/verification`);
        setVerificationDetail(res.data);
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
      }
    }
  };

  const handleToggleStatus = async (patientId) => {
    try {
      await API.post(`/api/admin/users/${patientId}/toggle-status`);
      setActionNotice('Account status updated successfully.');
      fetchDashboard();
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
      }
    }
  };

  const handleOpenWarning = (patient) => {
    setSelectedPatient(patient);
    setWarningText(
      patient.warning || 'Please review your submission frequency and ensure medical report precision.'
    );
    setWarningModalOpen(true);
  };

  const handleSendWarning = async () => {
    if (!selectedPatient) return;
    try {
      await API.post(`/api/admin/users/${selectedPatient.id}/send-warning`, { warning: warningText });
      setWarningModalOpen(false);
      setActionNotice(`Warning sent to ${selectedPatient.name}.`);
      fetchDashboard();
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
      }
    }
  };

  const handleClearWarning = async (patient) => {
    try {
      await API.post(`/api/admin/users/${patient.id}/clear-warning`);
      setActionNotice(`Cleared warning from ${patient.name}'s account.`);
      fetchDashboard();
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
      }
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  const doctorStatusPill = (statusText) => {
    const key = String(statusText || 'pending').toLowerCase();
    if (key === 'approved') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (key === 'information_requested') {
      return 'bg-sky-50 text-sky-700 border-sky-200';
    }
    if (key === 'rejected') {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const filteredDoctors = (dashboardData.pending_doctors || []).filter((doc) => {
    if (doctorFilter === 'ALL') return true;
    return String(doc.verification_status || 'pending').toLowerCase() === doctorFilter;
  });

  return (
    <div className="min-h-screen bg-clinical-bg flex flex-col lg:flex-row pb-20 lg:pb-0">
      {/* Sidebar (Desktop lg+) */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 p-6 flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)] sticky top-16">
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">{isBn ? 'প্রশাসন' : 'Administration'}</h2>
            <div className="flex items-center gap-1.5 mt-1 text-emerald-600 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Secure 2FA Verified
            </div>
          </div>

          <nav className="space-y-1.5" aria-label="Admin sidebar navigation">
            <button
              aria-pressed={activeTab === 'overview'}
              onClick={() => {
                setActiveTab('overview');
                setActionNotice('');
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'overview'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'প্রশাসনের সারাংশ' : 'Admin dashboard'}
            </button>
            <button
              aria-pressed={activeTab === 'patients'}
              onClick={() => {
                setActiveTab('patients');
                setActionNotice('');
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'patients'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'রোগীর অ্যাকাউন্ট' : 'Patient accounts'}
            </button>
            <button
              onClick={() => {
                setActiveTab('doctors');
                setActionNotice('');
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-between ${
                activeTab === 'doctors'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{isBn ? 'চিকিৎসক যাচাই' : 'Doctor review'}</span>
              {dashboardData.pending_doctors_count > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                  {dashboardData.pending_doctors_count}
                </span>
              )}
            </button>
            <button
              aria-pressed={activeTab === 'coordination'}
              onClick={() => {
                setActiveTab('coordination');
                setActionNotice('');
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'coordination'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'সমন্বয়' : 'Coordination'}
            </button>
            <button
              onClick={() => {
                setActiveTab('notices');
                setActionNotice('');
                loadNotices();
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-between ${
                activeTab === 'notices'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{isBn ? 'নোটিশ পর্যালোচনা' : 'Notice moderation'}</span>
              {dashboardData.reported_notices_count > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold">
                  {dashboardData.reported_notices_count}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab('audits');
                setActionNotice('');
                loadGovernance();
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'audits'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'অডিট ইতিহাস' : 'Audit history'}
            </button>
            <button
              onClick={() => {
                setActiveTab('governance');
                setActionNotice('');
                loadAiGovernance();
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'governance'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'এআই তদারকি' : 'AI governance'}
            </button>
            <button
              onClick={() => {
                setActiveTab('privacy');
                setActionNotice('');
                loadGovernance();
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'privacy'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'গোপনীয়তার অনুরোধ' : 'Privacy requests'}
            </button>
            <button
              onClick={() => {
                setActiveTab('security');
                setActionNotice('');
                loadGovernance();
              }}
              className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                activeTab === 'security'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'নিরাপত্তা কেন্দ্র' : 'Security center'}
            </button>
          </nav>
        </div>

        <div>
          <button
            onClick={handleSignOut}
            className="w-full py-2 px-4 rounded-lg bg-rose-50 text-rose-600 font-medium text-sm hover:bg-rose-100 transition border border-rose-100"
          >
            {isBn ? 'সাইন আউট' : 'Sign out'}
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
        {/* Mobile/Tablet Section Switcher */}
        <div className="lg:hidden flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 overflow-x-auto">
          {[
            { id: 'overview', label: isBn ? 'সারাংশ' : 'Overview' },
            { id: 'patients', label: isBn ? 'রোগী' : 'Patients' },
            { id: 'doctors', label: isBn ? 'চিকিৎসক যাচাই' : 'Doctor Review' },
            { id: 'coordination', label: isBn ? 'সমন্বয়' : 'Coordination' },
            { id: 'notices', label: isBn ? 'নোটিশ' : 'Notices' },
            { id: 'audits', label: isBn ? 'অডিট লগ' : 'Audit Logs' },
            { id: 'governance', label: isBn ? 'এআই তদারকি' : 'AI governance' },
            { id: 'privacy', label: isBn ? 'গোপনীয়তা' : 'Privacy' },
            { id: 'security', label: isBn ? 'নিরাপত্তা' : 'Security' },
          ].map((tabItem) => (
            <button
              key={tabItem.id}
              aria-pressed={activeTab === tabItem.id}
              type="button"
              onClick={() => {
                setActiveTab(tabItem.id);
                setActionNotice('');
                if (tabItem.id === 'governance') loadAiGovernance();
                if (tabItem.id === 'notices') loadNotices();
                if (tabItem.id === 'privacy' || tabItem.id === 'security' || tabItem.id === 'audits') {
                  loadGovernance();
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                activeTab === tabItem.id
                  ? 'bg-clinical-navy text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        {/* Header Banner */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <UserAvatar
                userId={dashboardData.admin_id || user?.id}
                name={dashboardData.admin_name}
                hasAvatar={Boolean(dashboardData.admin_has_avatar || user?.has_avatar)}
                version={avatarVersion}
                size="lg"
                rounded
                tone="slate"
              />
              <label
                htmlFor="admin-avatar-upload"
                title={isBn ? 'প্রোফাইল ছবি পরিবর্তন করুন' : 'Upload or change profile picture'}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#12304A] hover:bg-[#0D9488] text-white flex items-center justify-center shadow-sm border-2 border-white cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              </label>
              <input
                id="admin-avatar-upload"
                type="file"
                accept={AVATAR_ACCEPT}
                disabled={avatarBusy}
                onChange={(e) => {
                  if (e.target.files?.[0]) handleAdminAvatarUpload(e.target.files[0]);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-clinical-navy bg-clinical-navy-50 px-2.5 py-0.5 rounded-full">
                  System Administrator
                </span>
                <span className="text-xs text-slate-400">VitaGuard AI Governance</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 break-words">
                Welcome, {dashboardData.admin_name}!
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Oversee patient account safety, doctor credential reviews, public notice moderation, and privacy-preserving coordination metrics.
              </p>
            </div>
          </div>
          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200 transition shrink-0"
          >
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>

        {actionNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-lg flex justify-between items-center">
            <span>{actionNotice}</span>
            <button onClick={() => setActionNotice('')} className="text-emerald-600 font-bold">
              ✕
            </button>
          </div>
        )}

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active patients</p>
                <p className="text-3xl font-extrabold text-slate-900">{dashboardData.active_patients}</p>
                <span className="text-xs text-emerald-600 font-medium">
                  ● Operational ({dashboardData.disabled_patients} disabled)
                </span>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Doctor verification</p>
                <p className="text-3xl font-extrabold text-amber-600">{dashboardData.pending_doctors_count}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    {dashboardData.approved_doctors_count} approved · {dashboardData.info_requested_doctors_count} info requested
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('doctors')}
                    className="font-bold text-clinical-navy hover:underline"
                  >
                    Review →
                  </button>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{isBn ? 'সংরক্ষিত রেকর্ড' : 'Stored records'}</p>
                <p className="text-3xl font-extrabold text-clinical-navy">{dashboardData.current_health_records}</p>
                <span className="text-xs text-slate-500">{isBn ? 'এর মধ্যে পুরোনো পিমা রেকর্ড' : 'Includes historical Pima records'} · {dashboardData.archived_pima_records} · {isBn ? 'ক্লিভল্যান্ড আর্কাইভ' : 'Cleveland archives'} · {dashboardData.archived_cleveland_records}</span>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active appointments</p>
                <p className="text-2xl font-extrabold text-teal-700">{dashboardData.active_appointments_count}</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('coordination')}
                  className="text-xs font-bold text-teal-700 hover:underline"
                >
                  Open coordination health →
                </button>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reported notices</p>
                <p className="text-2xl font-extrabold text-rose-600">{dashboardData.reported_notices_count}</p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('notices');
                    loadNotices();
                  }}
                  className="text-xs font-bold text-rose-700 hover:underline"
                >
                  Moderate notices →
                </button>
              </div>
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Open blood requests</p>
                <p className="text-2xl font-extrabold text-slate-900">{dashboardData.open_blood_requests_count}</p>
                <button
                  type="button"
                  onClick={() => navigate('/blood')}
                  className="text-xs font-bold text-clinical-navy hover:underline"
                >
                  Open blood network →
                </button>
              </div>
            </div>

            <NotificationCenter compact />

            <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-slate-900">Recent Security & System Events</h3>
              <div className="divide-y divide-slate-100">
                {dashboardData.audit_history.slice(0, 6).map((item) => (
                  <div key={item.id} className="py-3 flex flex-wrap justify-between items-center gap-2 text-sm">
                    <div>
                      <p className="font-semibold text-slate-800">{item.action}</p>
                      <p className="text-xs text-slate-400">
                        Actor: {item.actor} {item.details ? `· ${item.details}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700">
                        {item.status}
                      </span>
                      <p className="text-xs text-slate-400 mt-0.5">{item.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Patient Accounts with Action Buttons */}
        {activeTab === 'patients' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Patient Accounts Management</h3>
                <p className="text-xs text-slate-500">
                  Control account status, dispatch compliance notices, or clear resolved warnings.
                </p>
              </div>
              <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-semibold">
                Total Patients: {dashboardData.patient_accounts.length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500 bg-slate-50">
                    <th className="py-3 px-4">Patient Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">NID / DOB Docs</th>
                    <th className="py-3 px-4">Account Status</th>
                    <th className="py-3 px-4">Active Warning</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dashboardData.patient_accounts.map((p) => {
                    const isAct = p.is_active ?? p.status === 'Active';
                    const hasNid = Boolean(p.documents?.nid_certificate);
                    const hasDob = Boolean(p.documents?.dob_certificate);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-semibold text-slate-800">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar
                              userId={p.id}
                              name={p.name}
                              hasAvatar={Boolean(p.has_avatar)}
                              version={avatarVersion}
                              size="xs"
                              rounded
                              tone="navy"
                            />
                            <span>{p.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">{p.email}</td>
                        <td className="py-3.5 px-4 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {hasNid ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setDocPreview({
                                    userId: p.id,
                                    docKind: 'nid_certificate',
                                    title: `${p.name} — NID Document`,
                                    subtitle: p.documents.nid_certificate.original_name || '',
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold hover:bg-emerald-100 cursor-pointer"
                              >
                                <Eye className="w-3 h-3" aria-hidden="true" />
                                <span>NID</span>
                              </button>
                            ) : (
                              <span className="text-slate-400">NID: —</span>
                            )}
                            {hasDob ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setDocPreview({
                                    userId: p.id,
                                    docKind: 'dob_certificate',
                                    title: `${p.name} — DOB Certificate`,
                                    subtitle: p.documents.dob_certificate.original_name || '',
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 font-semibold hover:bg-teal-100 cursor-pointer"
                              >
                                <Eye className="w-3 h-3" aria-hidden="true" />
                                <span>DOB</span>
                              </button>
                            ) : (
                              <span className="text-slate-400">DOB: —</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                              isAct
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-100'
                            }`}
                          >
                            {isAct ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {p.warning ? (
                            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                              {p.warning}
                            </span>
                          ) : (
                            <span className="text-slate-400">None</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => handleOpenWarning(p)}
                            className="px-3 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded text-xs font-semibold transition border border-amber-200"
                          >
                            Warn
                          </button>
                          {p.warning && (
                            <button
                              onClick={() => handleClearWarning(p)}
                              className="px-3 py-1 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded text-xs font-semibold transition border border-sky-200"
                            >
                              {isBn ? 'সতর্কতা সরান' : 'Clear Warning'}
                            </button>
                          )}
                          <button
                            onClick={() => handleToggleStatus(p.id)}
                            className={`px-3 py-1 rounded text-xs font-semibold transition border ${
                              isAct
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
                            }`}
                          >
                            {isAct ? 'Disable' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Doctor Verification Workspace */}
        {activeTab === 'doctors' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Doctor verification workspace</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Approving records that an admin reviewed typed registration text. It is not a government seal and not an independent registry check.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'information_requested', label: 'Info Requested' },
                  { id: 'approved', label: 'Approved' },
                  { id: 'rejected', label: 'Rejected' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDoctorFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      doctorFilter === f.id
                        ? 'bg-clinical-navy text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              rows={2}
              placeholder="Review notes shared with the doctor (e.g. specify missing BMDC prefix or workplace details)..."
              className="w-full text-sm border border-slate-300 rounded-lg p-2.5"
            />

            {filteredDoctors.length === 0 && (
              <p className="text-sm text-slate-500 py-2">No doctor accounts match this filter.</p>
            )}

            {filteredDoctors.map((doctor) => (
              <div key={doctor.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <UserAvatar
                      userId={doctor.id}
                      name={doctor.name}
                      hasAvatar={Boolean(doctor.has_avatar)}
                      version={avatarVersion}
                      size="md"
                      rounded
                      tone="teal"
                    />
                    <div className="text-sm space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900">{doctor.name}</p>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase ${doctorStatusPill(
                            doctor.verification_status
                          )}`}
                        >
                          {String(doctor.verification_status || 'pending').replace('_', ' ')}
                        </span>
                        {doctor.specialty && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] text-[11px] font-bold">
                            <Stethoscope className="w-3 h-3" aria-hidden="true" />
                            <span>{formatSpecialtyLabel(doctor.specialty, isBn)}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        BMDC {doctor.bmdc_number || '—'} · {doctor.workplace || '—'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        {doctor.has_bmdc_certificate ? (
                          <button
                            type="button"
                            onClick={() =>
                              setDocPreview({
                                userId: doctor.id,
                                docKind: 'bmdc_certificate',
                                title: `${doctor.name} — BMDC Certificate`,
                                subtitle: doctor.documents?.bmdc_certificate?.original_name || `BMDC ${doctor.bmdc_number || ''}`,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
                          >
                            <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isBn ? 'বিএমডিসি সার্টিফিকেট দেখুন' : 'View BMDC Certificate'}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-amber-700 font-medium">
                            {isBn ? 'বিএমডিসি সার্টিফিকেট ফাইল আপলোড করা হয়নি' : 'No BMDC certificate file attached yet'}
                          </span>
                        )}
                      </div>
                      {doctor.latest_review_note && (
                        <p className="text-xs text-slate-600 italic">
                          Last review note: “{doctor.latest_review_note}”
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => loadDoctorDetail(doctor.id)}
                      className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      {selectedDoctorId === doctor.id ? 'Close file' : 'Open file'}
                    </button>
                    <button
                      onClick={() => reviewDoctor(doctor.id, 'information_requested')}
                      className="px-3 py-1.5 bg-amber-50 text-amber-800 text-xs font-bold rounded-lg border border-amber-200 cursor-pointer"
                    >
                      Request info
                    </button>
                    <button
                      onClick={() => reviewDoctor(doctor.id, 'approved')}
                      className="px-3 py-1.5 bg-clinical-navy text-white text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => reviewDoctor(doctor.id, 'rejected')}
                      className="px-3 py-1.5 bg-rose-50 text-rose-600 text-xs font-bold rounded-lg border border-rose-200 cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
                {selectedDoctorId === doctor.id && verificationDetail && (
                  <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-2 border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p>
                        BMDC certificate uploaded:{' '}
                        <strong>
                          {(verificationDetail.claimed_documents || []).some((d) => d.file_uploaded) ? 'yes' : 'no'}
                        </strong>
                      </p>
                      {(verificationDetail.claimed_documents || []).some((d) => d.file_uploaded) && (
                        <button
                          type="button"
                          onClick={() =>
                            setDocPreview({
                              userId: doctor.id,
                              docKind: 'bmdc_certificate',
                              title: `${doctor.name} — BMDC Certificate`,
                              subtitle: `BMDC ${doctor.bmdc_number || ''}`,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0F766E] text-white text-xs font-bold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Inspect Certificate</span>
                        </button>
                      )}
                    </div>
                    <p>Independently verified by government registry: no</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {(verificationDetail.checklist || []).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    {(verificationDetail.history || []).map((row) => (
                      <p key={row.id} className="font-mono text-[11px] text-slate-600">
                        {row.decision} · {row.notes || 'no note'} · {row.created_at}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'privacy' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-3">
            <h3 className="text-lg font-bold text-slate-900">Privacy request tracking</h3>
            <p className="text-xs text-slate-500">Counts only. Names and measurements are not stored here.</p>
            {privacyRows.length === 0 && <p className="text-sm text-slate-500">No deletion receipts yet.</p>}
            {privacyRows.map((row) => (
              <div key={row.id} className="border border-slate-200 rounded-lg p-3 text-xs">
                <p className="font-semibold">
                  {row.scope} · {row.created_at}
                </p>
                <p className="font-mono text-slate-500">{row.summary}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'security' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-3">
            <h3 className="text-lg font-bold text-slate-900">Security and AI governance</h3>
            {security ? (
              <ul className="text-sm space-y-1">
                <li>Pending doctors: {security.pending_doctors}</li>
                <li>Open blood requests: {security.open_blood_requests}</li>
                <li>Privacy receipts: {security.unread_privacy_requests}</li>
                <li>Care access: {security.care_access_rule}</li>
                <li>Field encryption: {security.encryption}</li>
                <li>Public deployment: {security.public_deployment}</li>
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Open this tab to load the snapshot.</p>
            )}
          </div>
        )}

        {activeTab === 'notices' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Health notice moderation</h3>
            <p className="text-xs text-slate-500">
              Hide a notice or a public reply that shares a phone number, a private report, or a drug dose. Patients reply, doctors answer, and admin can remove either.
            </p>
            {noticeRows.length === 0 && <p className="text-sm text-slate-500">No notices yet.</p>}
            {noticeRows.map((notice) => (
              <div key={notice.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{notice.title}</p>
                    <p className="text-xs text-slate-500">
                      {notice.doctor_name} {notice.is_hidden ? '· hidden' : ''}
                    </p>
                    {(notice.reports || []).map((report) => (
                      <p key={report.id} className="text-xs font-semibold text-rose-700 mt-1">
                        Community report: {report.reason}
                      </p>
                    ))}
                  </div>
                  <button
                    onClick={() => moderate(`/api/admin/notices/${notice.id}/hide`)}
                    className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg"
                  >
                    {notice.is_hidden ? 'Show' : 'Hide'}
                  </button>
                </div>
                {(notice.replies || []).map((reply) => (
                  <div
                    key={reply.id}
                    className="bg-slate-50 rounded-lg p-3 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-[11px] font-bold text-slate-500">
                        {reply.author_name} · {reply.author_role} {reply.is_hidden ? '· hidden' : ''}
                      </p>
                      <p className="text-xs text-slate-700">{reply.content}</p>
                    </div>
                    <button
                      onClick={() => moderate(`/api/admin/replies/${reply.id}/hide`)}
                      className="px-2 py-1 text-[11px] font-bold text-rose-600"
                    >
                      {reply.is_hidden ? 'Show' : 'Hide'}
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Audit History */}
        {activeTab === 'audits' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">System Security Audit Logs</h3>
            <div className="divide-y divide-slate-100">
              {(auditRows.length ? auditRows : dashboardData.audit_history).map((a) => (
                <div key={a.id} className="py-3.5 flex flex-wrap justify-between items-center gap-2 text-sm">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-slate-800">{a.action}</p>
                    <p className="text-xs text-slate-500 font-mono">{a.details || a.actor}</p>
                  </div>
                  <div className="text-right">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-clinical-navy-50 text-clinical-navy">
                      {a.status || a.action}
                    </span>
                    <p className="text-xs text-slate-400 mt-1">{a.timestamp || a.created_at}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'coordination' && <CoordinationPanel />}

        {activeTab === 'governance' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-3">
            <h3 className="text-lg font-bold text-slate-900">{isBn ? 'এআই তদারকি' : 'AI governance'}</h3>
            <p className="text-sm text-slate-600">
              Admin review is not regulatory approval and not clinical approval.
            </p>
            <p className="text-xs text-slate-500">{aiGovernance?.governance}</p>
            <p className="text-sm">Embedding retrieval: {aiGovernance?.semantic_embeddings || 'Loading'}</p>
            <p className="text-sm">
              Graph edges sourced: {String(aiGovernance?.graph?.every_edge_has_source)}
            </p>
            <p className="text-sm">
              Documents in the educational index: {(aiGovernance?.rag_documents || []).length}
            </p>
          </div>
        )}
      </div>

      {/* Warning Dispatch Modal */}
      {warningModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 border border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Issue Warning to {selectedPatient?.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                This notification will appear directly on the patient’s dashboard.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block mb-1">
                Warning Reason / Message
              </label>
              <textarea
                value={warningText}
                onChange={(e) => setWarningText(e.target.value)}
                rows={3}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-clinical-teal"
                placeholder="Enter warning details..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setWarningModalOpen(false)}
                className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-semibold rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSendWarning}
                className="px-4 py-2 bg-amber-600 text-white text-xs font-semibold rounded-lg hover:bg-amber-700 shadow-xs"
              >
                Send Warning
              </button>
            </div>
          </div>
        </div>
      )}

      <DocumentPreviewModal
        open={Boolean(docPreview)}
        onClose={() => setDocPreview(null)}
        userId={docPreview?.userId}
        docKind={docPreview?.docKind}
        title={docPreview?.title || ''}
        subtitle={docPreview?.subtitle || ''}
        isBn={isBn}
      />
    </div>
  );
}

export default AdminDashboard;
