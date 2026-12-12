import ArchivedPima from '../components/ArchivedPima';
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Camera, FileCheck2, MessageSquare, ShieldCheck, Upload } from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Appointments from '../components/Appointments';
import NotificationCenter from '../components/NotificationCenter';
import UserAvatar from '../components/ui/UserAvatar';
import DocumentPreviewModal from '../components/ui/DocumentPreviewModal';
import { DOCTOR_SPECIALTIES, formatSpecialtyLabel } from '../constants/specialties';
import { AVATAR_ACCEPT, DOCUMENT_ACCEPT, uploadUserMedia, validateSelectedFile } from '../utils/mediaUpload';

function DoctorDashboard() {
  const { logout, user, avatarVersion, updateUserProfile, bumpAvatarVersion } = useAuth();
  const { t, lang } = useLanguage();
  const isBn = lang === 'bn';
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('cases');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [doctorName, setDoctorName] = useState('Doctor');
  const [doctorHasAvatar, setDoctorHasAvatar] = useState(Boolean(user?.has_avatar));
  const [doctorDocs, setDoctorDocs] = useState({});
  const [mediaBusy, setMediaBusy] = useState('');
  const [mediaNotice, setMediaNotice] = useState('');
  const [docPreview, setDocPreview] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [doctorAdvice, setDoctorAdvice] = useState('');
  const [savingAdvice, setSavingAdvice] = useState(false);
  const [caseBanner, setCaseBanner] = useState('');
  const [caseError, setCaseError] = useState('');

  // Verification Resubmission State
  const [latestReviewNote, setLatestReviewNote] = useState('');
  const [resubmitForm, setResubmitForm] = useState({
    bmdc_number: user?.bmdc_number || '',
    specialty: user?.specialty || '',
    workplace: user?.workplace || '',
  });
  const [resubmitMsg, setResubmitMsg] = useState('');
  const [resubmitting, setResubmitting] = useState(false);

  // Article form state
  const [articleTitle, setArticleTitle] = useState('');
  const [articleCategory, setArticleCategory] = useState('Cardiovascular Health');
  const [articleContent, setArticleContent] = useState('');
  const [articles, setArticles] = useState([]);
  const [patientCases, setPatientCases] = useState([]);
  const [verificationStatus, setVerificationStatus] = useState(user?.verification_status || '');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [myId, setMyId] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [reviewRequests, setReviewRequests] = useState([]);

  useEffect(() => {
    let displayName = 'Doctor';
    if (user?.full_name && user.full_name.trim() !== '') {
      displayName = user.full_name;
    } else if (user?.name && user.name.trim() !== '') {
      displayName = user.name;
    } else if (user?.username) {
      displayName = user.username.replace(/[0-9_]/g, ' ');
    }

    if (!displayName.toLowerCase().startsWith('dr.')) {
      displayName = `Dr. ${displayName.charAt(0).toUpperCase() + displayName.slice(1)}`;
    }
    setDoctorName(displayName);

    fetchDashboardRecords();
    API.get('/api/auth/me')
      .then((res) => {
        setVerificationStatus(res.data.verification_status || 'pending');
        setMyId(res.data.id);
        setDoctorHasAvatar(Boolean(res.data.has_avatar));
        setDoctorDocs(res.data.documents || {});
        setResubmitForm({
          bmdc_number: res.data.bmdc_number || '',
          specialty: res.data.specialty || '',
          workplace: res.data.workplace || '',
        });
      })
      .catch(() => {});
    loadNotices();
  }, [user]);

  const handleDoctorMediaUpload = async (kind, file) => {
    if (!file) return;
    const errText = validateSelectedFile(file, kind, isBn);
    if (errText) {
      setMediaNotice(errText);
      return;
    }
    setMediaBusy(kind);
    setMediaNotice('');
    try {
      const res = await uploadUserMedia(kind, file);
      const summary = res.summary || {};
      setDoctorHasAvatar(Boolean(summary.has_avatar));
      setDoctorDocs(summary.documents || {});
      if (kind === 'profile_picture') {
        updateUserProfile({ has_avatar: true });
        bumpAvatarVersion(myId || user?.id);
        setMediaNotice(isBn ? 'প্রোফাইল ছবি আপডেট হয়েছে।' : 'Profile picture updated.');
      } else if (kind === 'bmdc_certificate') {
        setMediaNotice(
          isBn
            ? 'বিএমডিসি সার্টিফিকেট আপলোড হয়েছে। অ্যাডমিন এখন এটি যাচাই করতে পারবেন।'
            : 'BMDC certificate uploaded. Administrators can now inspect it during verification.'
        );
      }
    } catch (err) {
      setMediaNotice(getApiError(err, isBn ? 'ফাইল আপলোড করা যায়নি।' : 'Could not upload file.'));
    } finally {
      setMediaBusy('');
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab === 'articles') {
      setActiveTab('articles');
    } else if (tab === 'reviews' || tab === 'appointments' || tab === 'cases' || tab === 'profile') {
      setActiveTab('cases');
      setTimeout(() => {
        const el = document.getElementById(`doctor-section-${tab}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [location.search]);

  const mapNotices = (rows) =>
    (rows || []).map((item) => ({
      id: item.id,
      doctorId: item.doctor_id,
      badge: item.category,
      title: item.title,
      content: item.content,
      date: item.date,
      author: item.doctor_name,
      replies: item.replies || [],
      canReply: item.can_reply,
    }));

  const loadNotices = () => {
    API.get('/api/notices')
      .then((res) => {
        setArticles(mapNotices(res.data.notices));
      })
      .catch(() => {});
  };

  const fetchDashboardRecords = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/doctor/records');
      setPatientCases(response.data.patients || []);
      if (response.data.verification_status) {
        setVerificationStatus(response.data.verification_status);
      }
      setLatestReviewNote(response.data.latest_review_note || '');
      if ((response.data.verification_status || verificationStatus) === 'approved') {
        try {
          const reviews = await API.get('/api/doctor/reviews');
          setReviewRequests(reviews.data.reviews || []);
        } catch (err) {
          if (err.response?.status === 401 || err.response?.status === 403) {
            logout();
            navigate('/login', { state: { sessionExpired: true } });
            return;
          }
          setReviewRequests([]);
        }
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
        return;
      }
      setPatientCases([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResubmitVerification = async (event) => {
    event.preventDefault();
    setResubmitMsg('');
    setResubmitting(true);
    try {
      const res = await API.post('/api/doctor/resubmit-verification', resubmitForm);
      setVerificationStatus(res.data.verification_status || 'pending');
      setResubmitMsg(
        isBn
          ? 'আপডেট করা বিএমডিসি ও কর্মস্থলের তথ্য অ্যাডমিন যাচাইয়ের জন্য পুনরায় পাঠানো হয়েছে।'
          : 'Updated BMDC and workplace details sent to admin for review.'
      );
      fetchDashboardRecords();
    } catch (err) {
      setResubmitMsg(getApiError(err, 'Could not resubmit verification details.'));
    } finally {
      setResubmitting(false);
    }
  };

  const handlePublishArticle = async (e) => {
    e.preventDefault();
    setNoticeMessage('');
    if (verificationStatus !== 'approved') {
      setNoticeMessage('This account is still waiting for admin review, so the notice cannot be published.');
      return;
    }
    if (articleTitle.trim().length < 8 || articleContent.trim().length < 30) {
      setNoticeMessage('Use a title of at least 8 characters and a notice of at least 30 characters. Do not include a drug dose.');
      return;
    }
    try {
      await API.post('/api/notices', {
        title: articleTitle.trim(),
        category: articleCategory,
        content: articleContent.trim(),
      });
      setArticleTitle('');
      setArticleContent('');
      setNoticeMessage('Published. Patients can reply on the Health Notice page.');
      loadNotices();
    } catch (err) {
      setNoticeMessage(err.response?.data?.detail || 'Notice was not published.');
    }
  };

  const handleNoticeReply = async (noticeId) => {
    const content = (replyDrafts[noticeId] || '').trim();
    if (content.length < 8) {
      setNoticeMessage('A doctor reply needs at least 8 characters and must not include a drug dose.');
      return;
    }
    try {
      await API.post(`/api/notices/${noticeId}/replies`, { content });
      setReplyDrafts((current) => ({ ...current, [noticeId]: '' }));
      setNoticeMessage('Reply published under your notice.');
      loadNotices();
    } catch (err) {
      setNoticeMessage(err.response?.data?.detail || 'Reply was not published.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const openModal = (patient, assessment) => {
    setSelectedCase({ patient, assessment });
    setDoctorAdvice(assessment?.existing_advice || '');
    setCaseError('');
    setIsModalOpen(true);
  };

  const openFromReviewQueue = (reviewItem) => {
    const foundPatient = patientCases.find((p) => Number(p.id) === Number(reviewItem.patient_id));
    if (!foundPatient) return;
    const foundAssessment = (foundPatient.assessments || []).find(
      (a) => a.id === reviewItem.assessment_id
    );
    if (foundAssessment) {
      openModal(foundPatient, foundAssessment);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCase(null);
  };

  const handleSaveAdvice = async () => {
    if (!selectedCase || doctorAdvice.trim() === '') return;
    setSavingAdvice(true);
    setCaseError('');
    try {
      await API.post('/api/doctor/assign-guideline', {
        patient_id: selectedCase.patient.id,
        assessment_type: selectedCase.assessment.type,
        assessment_id: selectedCase.assessment.id,
        guideline: doctorAdvice.trim(),
      });
      setCaseBanner(
        isBn
          ? `${selectedCase.patient.name}-এর ড্যাশবোর্ডে ক্লিনিক্যাল গাইডলাইন ও নোটিফিকেশন পাঠানো হয়েছে।`
          : `Clinical guideline attached and sent to ${selectedCase.patient.name}'s dashboard.`
      );
      await fetchDashboardRecords();
      closeModal();
    } catch (err) {
      setCaseError(getApiError(err, 'Failed to send guideline to patient.'));
    } finally {
      setSavingAdvice(false);
    }
  };

  const filteredCases = patientCases.filter((p) => {
    if (severityFilter === 'ALL') return true;
    return p.riskLevel.toLowerCase() === severityFilter.toLowerCase();
  });

  const verificationBadge =
    verificationStatus === 'approved'
      ? {
          label: isBn ? 'অ্যাডমিন অনুমোদিত' : 'Admin reviewed',
          cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        }
      : verificationStatus === 'information_requested'
      ? {
          label: isBn ? 'অতিরিক্ত তথ্য প্রয়োজন' : 'More information requested',
          cls: 'bg-sky-50 text-sky-700 border border-sky-200',
        }
      : verificationStatus === 'rejected'
      ? {
          label: isBn ? 'অনুমোদিত নয়' : 'Rejected by admin',
          cls: 'bg-rose-50 text-rose-700 border border-rose-200',
        }
      : {
          label: isBn ? 'অ্যাডমিন যাচাইয়ের অপেক্ষায়' : 'Waiting for admin review',
          cls: 'bg-amber-50 text-amber-700 border border-amber-200',
        };

  return (
    <div className="min-h-screen bg-clinical-bg flex flex-col lg:flex-row relative pb-20 lg:pb-0">
      {/* Left Sidebar (Desktop lg+) */}
      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col justify-between p-6 shrink-0 min-h-[calc(100vh-4rem)] sticky top-16">
        <div className="space-y-6">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              {isBn ? 'ডাক্তার পোর্টাল' : 'Doctor Portal'}
            </h1>
            <p className="text-xs font-semibold text-clinical-navy mt-0.5">
              {isBn ? 'ক্লিনিক্যাল ডিসিশন সাপোর্ট' : 'Clinical Decision Support'}
            </p>
          </div>

          <nav className="space-y-2" aria-label="Doctor sidebar navigation">
            <button
              aria-pressed={activeTab === 'cases'}
              onClick={() => setActiveTab('cases')}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === 'cases'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-bold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {isBn ? 'রোগীর কেস ও রিভিউ' : 'Patient Cases & Reviews'}
            </button>
            <button
              aria-pressed={activeTab === 'articles'}
              onClick={() => setActiveTab('articles')}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === 'articles'
                  ? 'bg-clinical-navy-50 text-clinical-navy font-bold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {isBn ? 'হেলথ নোটিশ ও প্রশ্নোত্তর' : 'Health Notices & Q&A'}
            </button>
            <button
              onClick={() => navigate('/messages')}
              className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer flex items-center gap-2"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>{isBn ? 'সমন্বয় বার্তা' : 'Coordination Messages'}</span>
            </button>
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-xl border border-rose-200 transition cursor-pointer"
        >
          {t('signOut')}
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Mobile/Tablet Section Switcher */}
          <div className="lg:hidden flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200 overflow-x-auto">
            <button
              type="button"
              aria-pressed={activeTab === 'cases'}
              onClick={() => setActiveTab('cases')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                activeTab === 'cases'
                  ? 'bg-clinical-navy text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'রোগীর কেস ও রিভিউ' : 'Patient Cases & Reviews'}
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'articles'}
              onClick={() => setActiveTab('articles')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                activeTab === 'articles'
                  ? 'bg-clinical-navy text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBn ? 'হেলথ নোটিশ' : 'Health Notices'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              className="px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4]"
            >
              {isBn ? 'বার্তা' : 'Messages'}
            </button>
          </div>

          {/* Header Banner */}
          <div
            id="doctor-section-profile"
            className="scroll-mt-20 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <div className="relative shrink-0">
                  <UserAvatar
                    userId={myId || user?.id}
                    name={doctorName}
                    hasAvatar={Boolean(doctorHasAvatar || user?.has_avatar)}
                    version={avatarVersion}
                    size="lg"
                    rounded
                    tone="teal"
                  />
                  <label
                    htmlFor="doctor-avatar-upload"
                    title={isBn ? 'প্রোফাইল ছবি পরিবর্তন করুন' : 'Upload or change profile picture'}
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#12304A] hover:bg-[#0D9488] text-white flex items-center justify-center shadow-sm border-2 border-white cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                  </label>
                  <input
                    id="doctor-avatar-upload"
                    type="file"
                    accept={AVATAR_ACCEPT}
                    disabled={Boolean(mediaBusy)}
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleDoctorMediaUpload('profile_picture', e.target.files[0]);
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-md uppercase tracking-wider ${verificationBadge.cls}`}>
                      {verificationBadge.label}
                    </span>
                    {(resubmitForm.specialty || user?.specialty) && (
                      <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold rounded-md bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]">
                        {formatSpecialtyLabel(resubmitForm.specialty || user?.specialty, isBn)}
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight break-words">
                    {isBn ? `স্বাগতম, ${doctorName}!` : `Welcome, ${doctorName}!`}
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    {verificationStatus === 'approved'
                      ? isBn
                        ? 'নিশ্চিত অ্যাপয়েন্টমেন্ট থাকা রোগীদের স্ক্রিনিং রেকর্ড পর্যালোচনা করুন এবং জনস্বাস্থ্য নোটিশ প্রকাশ করুন।'
                        : 'Review authorized patient screening records and publish public health notices. Advice is a clinical opinion, not an automatic diagnosis.'
                      : isBn
                      ? 'অ্যাডমিন আপনার বিএমডিসি ও কর্মস্থলের তথ্য যাচাই না করা পর্যন্ত ক্লিনিক্যাল গাইডলাইন ও পাবলিক নোটিশ লক থাকবে।'
                      : 'Clinical advice and public notices stay locked until an admin reviews your BMDC details.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/messages')}
                  className="px-3.5 py-2 bg-[#F0FDFA] hover:bg-[#CCFBF1] text-[#0F766E] text-xs font-bold rounded-lg border border-[#99F6E4] transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{isBn ? 'সমন্বয় বার্তা' : 'Coordination Messages'}</span>
                </button>
                <button
                  onClick={fetchDashboardRecords}
                  disabled={loading}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition cursor-pointer disabled:opacity-50"
                >
                  {loading ? (isBn ? 'লোড হচ্ছে...' : 'Refreshing...') : isBn ? 'রিফ্রেশ' : 'Refresh Records'}
                </button>
              </div>
            </div>

            {/* BMDC Certificate & Credential Row */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-600">
                  {isBn ? 'বিএমডিসি সার্টিফিকেট:' : 'BMDC Certificate:'}
                </span>
                {doctorDocs.bmdc_certificate ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
                    <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{doctorDocs.bmdc_certificate.original_name || (isBn ? 'আপলোড করা হয়েছে' : 'Uploaded')}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDocPreview({
                          userId: myId || user?.id,
                          docKind: 'bmdc_certificate',
                          title: isBn ? 'বিএমডিসি রেজিস্ট্রেশন সার্টিফিকেট' : 'BMDC Registration Certificate',
                          subtitle: doctorDocs.bmdc_certificate.original_name || '',
                        })
                      }
                      className="text-[#0F766E] underline font-bold ml-1 cursor-pointer"
                    >
                      {isBn ? 'দেখুন' : 'View'}
                    </button>
                  </span>
                ) : (
                  <span className="text-amber-700 font-semibold">
                    {isBn ? 'এখনো আপলোড করা হয়নি' : 'Not uploaded yet'}
                  </span>
                )}
                <label
                  htmlFor="doctor-bmdc-upload"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold cursor-pointer transition"
                >
                  <Upload className="w-3.5 h-3.5 text-[#0D9488]" aria-hidden="true" />
                  <span>
                    {mediaBusy === 'bmdc_certificate'
                      ? isBn ? 'আপলোড হচ্ছে...' : 'Uploading...'
                      : doctorDocs.bmdc_certificate
                      ? isBn ? 'সার্টিফিকেট পরিবর্তন' : 'Replace Certificate'
                      : isBn ? 'বিএমডিসি সার্টিফিকেট আপলোড' : 'Upload BMDC Certificate'}
                  </span>
                </label>
                <input
                  id="doctor-bmdc-upload"
                  type="file"
                  accept={DOCUMENT_ACCEPT}
                  disabled={Boolean(mediaBusy)}
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleDoctorMediaUpload('bmdc_certificate', e.target.files[0]);
                    e.target.value = '';
                  }}
                  className="sr-only"
                />
              </div>
              {mediaNotice && <span className="font-semibold text-[#0F766E]">{mediaNotice}</span>}
            </div>
          </div>

          {caseBanner && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-2">
              <span>{caseBanner}</span>
              <button type="button" onClick={() => setCaseBanner('')} className="font-bold text-emerald-700">
                ✕
              </button>
            </div>
          )}

          {/* Two-way Doctor <-> Admin Verification Feedback & Resubmission Card */}
          {verificationStatus !== 'approved' && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800">
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {isBn ? 'অ্যাডমিন ক্রেডেনশিয়াল রিভিউ ও তথ্য হালনাগাদ' : 'Admin Credential Review & Resubmission'}
                  </span>
                </div>
                {latestReviewNote ? (
                  <p className="text-xs text-slate-800 bg-white border border-amber-200 rounded-lg p-3 font-medium">
                    <strong>{isBn ? 'অ্যাডমিনের নোট:' : 'Admin review note:'}</strong> {latestReviewNote}
                  </p>
                ) : (
                  <p className="text-xs text-amber-900">
                    {isBn
                      ? 'আপনার নিবন্ধন তথ্য অ্যাডমিন প্যানেলে পর্যালোচনার অপেক্ষায় আছে। তথ্য সংশোধন করতে চাইলে নিচে হালনাগাদ করে পুনরায় জমা দিন।'
                      : 'Your registration text is queued for administrator review. If any field needs correction, update and resubmit below.'}
                  </p>
                )}
              </div>

              <form onSubmit={handleResubmitVerification} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? 'বিএমডিসি নম্বর (দাবিকৃত টেক্সট)' : 'BMDC Registration Text'}
                  </label>
                  <input
                    type="text"
                    required
                    value={resubmitForm.bmdc_number}
                    onChange={(e) => setResubmitForm({ ...resubmitForm, bmdc_number: e.target.value })}
                    placeholder="e.g. A-45210"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? 'বিশেষজ্ঞতা (Specialty)' : 'Specialty'}
                  </label>
                  <input
                    type="text"
                    list="doctor-specialty-options"
                    required
                    value={resubmitForm.specialty}
                    onChange={(e) => setResubmitForm({ ...resubmitForm, specialty: e.target.value })}
                    placeholder="e.g. Internal Medicine / Cardiology"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <datalist id="doctor-specialty-options">
                    {DOCTOR_SPECIALTIES.map((s) => (
                      <option key={s.value} value={s.value} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {isBn ? 'কর্মস্থল (Workplace)' : 'Claimed Workplace'}
                  </label>
                  <input
                    type="text"
                    required
                    value={resubmitForm.workplace}
                    onChange={(e) => setResubmitForm({ ...resubmitForm, workplace: e.target.value })}
                    placeholder="e.g. Dhaka Medical College Hospital"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-2">
                  {resubmitMsg ? (
                    <span className="text-xs font-semibold text-teal-800">{resubmitMsg}</span>
                  ) : (
                    <span className="text-[11px] text-slate-500">
                      {isBn
                        ? 'জমা দিলে স্ট্যাটাস পুনরায় পেন্ডিং হবে এবং অ্যাডমিন নোটিফিকেশন পাবেন।'
                        : 'Submitting sets status to pending and notifies administrators (never auto-approved).'}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={resubmitting}
                    className="px-4 py-2 rounded-lg bg-clinical-navy text-white text-xs font-bold hover:bg-clinical-navy-light disabled:opacity-50 cursor-pointer"
                  >
                    {resubmitting
                      ? isBn
                        ? 'পাঠানো হচ্ছে...'
                        : 'Submitting...'
                      : isBn
                      ? 'তথ্য আপডেট ও পুনরায় জমা দিন'
                      : 'Update & Resubmit for Review'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <NotificationCenter compact />

          <p className="text-xs text-slate-500">
            BMDC {resubmitForm.bmdc_number || user?.bmdc_number || '—'} ·{' '}
            {resubmitForm.specialty || user?.specialty || 'specialty not set'} ·{' '}
            {resubmitForm.workplace || user?.workplace || 'workplace not set'}. Admin review of typed registration is not a government seal.
          </p>

          {activeTab === 'cases' ? (
            <>
              {verificationStatus === 'approved' && (
                <div
                  id="doctor-section-reviews"
                  className="scroll-mt-20 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
                >
                  <h3 className="text-sm font-bold text-slate-900">{t('reviewQueue')}</h3>
                  <p className="text-xs text-slate-500">{t('reviewNote')}</p>
                  {reviewRequests.length === 0 && <p className="text-xs text-slate-500">{t('reviewEmpty')}</p>}
                  {reviewRequests.map((item) => item.historical_only ? (
                    <div key={item.id} className="rounded-xl border p-3">
                      <p>{item.patient_name} · {item.pathway === "cleveland" ? "Cleveland" : "Pima"} · {item.created_at}</p>
                      <ArchivedPima record={item} isBn={isBn} />
                    </div>
                  ) : (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 border border-slate-100 rounded-xl p-3 bg-slate-50/50"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {item.patient_name} · {item.kind === 'heart' ? 'Cardiovascular' : 'Diabetes'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.risk_level} · {item.probability}% · {item.status} · {item.created_at}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openFromReviewQueue(item)}
                          className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          {isBn ? 'পরীক্ষা ও গাইডলাইন' : 'Inspect & Advise'}
                        </button>
                        {item.status !== 'seen' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await API.post(`/api/doctor/reviews/${item.id}/seen`);
                              fetchDashboardRecords();
                            }}
                            className="px-3 py-1.5 bg-clinical-navy text-white text-xs font-bold rounded-lg cursor-pointer"
                          >
                            {t('markSeen')}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {verificationStatus === 'approved' && (
                <div id="doctor-section-appointments" className="scroll-mt-20">
                  <Appointments mode="doctor" onChanged={fetchDashboardRecords} />
                </div>
              )}

              {/* Metric Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {isBn ? 'অনুমোদিত রোগী' : 'AUTHORIZED PATIENTS'}
                  </p>
                  <p className="text-3xl font-extrabold text-slate-900">{patientCases.length}</p>
                  <p className="text-xs text-clinical-navy font-medium">
                    {isBn ? 'নিশ্চিত অ্যাপয়েন্টমেন্ট বা গাইডলাইন সূত্রে যুক্ত' : 'Active care relationship'}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {isBn ? 'উচ্চ ঝুঁকির সতর্কতা' : 'CRITICAL RISK ALERTS'}
                  </p>
                  <p className="text-3xl font-extrabold text-rose-600">
                    {patientCases.filter((p) => p.riskLevel === 'Critical').length}
                  </p>
                  <p className="text-xs text-rose-600 font-medium">
                    {isBn ? 'অগ্রাধিকার ভিত্তিতে পর্যালোচনা প্রয়োজন' : 'Priority clinical review recommended'}
                  </p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {isBn ? 'গাইডলাইন প্রদানকৃত রেকর্ড' : 'REVIEWED ASSESSMENTS'}
                  </p>
                  <p className="text-3xl font-extrabold text-emerald-600">
                    {patientCases.reduce(
                      (total, p) => total + p.assessments.filter((a) => a.status === 'Reviewed').length,
                      0
                    )}
                  </p>
                  <p className="text-xs text-emerald-600 font-medium">
                    {isBn ? 'রোগীর ড্যাশবোর্ডে যুক্ত' : 'Doctor follow-up attached'}
                  </p>
                </div>
              </div>

              {/* Severity Filter Tabs */}
              <div
                id="doctor-section-cases"
                className="scroll-mt-20 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-2 sm:gap-3 text-xs"
              >
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[11px]">
                  {isBn ? 'ঝুঁকির স্তর ফিল্টার:' : 'FILTER SEVERITY:'}
                </span>
                {['ALL', 'Critical', 'Moderate', 'Stable'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setSeverityFilter(filter)}
                    className={`px-3 py-1 rounded-md font-semibold transition cursor-pointer ${
                      severityFilter === filter
                        ? 'bg-clinical-navy text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              {/* Patient Cases */}
              <div className="space-y-4 pb-10">
                {filteredCases.length === 0 ? (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 text-xs text-slate-500">
                    {isBn
                      ? 'এই ফিল্টারে কোনো অনুমোদিত রোগীর কেস নেই। অ্যাপয়েন্টমেন্ট কিউ থেকে রোগীর সময় নিশ্চিত (Confirm) করলে এখানে রেকর্ড দেখা যাবে।'
                      : 'No authorized patient cases match this filter. Confirming a pending appointment above unlocks that patient’s saved screening history here.'}
                  </div>
                ) : (
                  filteredCases.map((patient) => (
                    <div
                      key={patient.id}
                      className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4"
                    >
                      <div className="flex flex-wrap justify-between items-start gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <UserAvatar
                            userId={patient.id}
                            name={patient.name}
                            hasAvatar={Boolean(patient.has_avatar)}
                            version={avatarVersion}
                            size="sm"
                            rounded
                            tone="navy"
                          />
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 truncate">{patient.name}</h4>
                            <p className="text-xs font-mono text-slate-500 mt-0.5">
                              {isBn ? 'রক্তের গ্রুপ:' : 'Blood Group:'} {patient.blood_group || '—'} ·{' '}
                              {patient.has_confirmed_appointment
                                ? isBn
                                  ? 'সক্রিয় অ্যাপয়েন্টমেন্ট'
                                  : 'Confirmed Appointment'
                                : isBn
                                ? 'পূর্ববর্তী গাইডলাইন সংযোগ'
                                : 'Guideline Care Link'}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/messages?patient=${patient.id}`)}
                            className="px-2.5 py-1 rounded-lg bg-[#F0FDFA] hover:bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>{isBn ? 'বার্তা পাঠান' : 'Message Patient'}</span>
                          </button>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              patient.riskLevel === 'Critical'
                                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                                : patient.riskLevel === 'Moderate'
                                ? 'bg-amber-50 text-amber-600 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                            }`}
                          >
                            {patient.riskLevel === 'Unassessed' && isBn ? 'ব্যবহারযোগ্য স্ক্রিনিং নেই' : patient.riskBadge}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium border border-slate-200">
                            {patient.totalRecords} records
                          </span>
                        </div>
                      </div>

                      {/* Assessments */}
                      {patient.assessments && patient.assessments.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                          {patient.assessments.map((item) => item.historical_only ? (
                            <div className="rounded-xl border p-4" key={item.id}>
                              <p className="text-xs font-semibold">{item.pathway === "cleveland" ? "Cleveland" : "Pima"} · {item.date}</p>
                              <ArchivedPima record={item} isBn={isBn} />
                              {item.existing_advice && <p className="text-xs">{isBn ? 'পুরোনো নোট' : 'Archived note'} · {item.existing_advice}</p>}
                            </div>
                          ) : (
                            <div
                              key={item.id}
                              className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-3 flex flex-col justify-between"
                            >
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-bold text-slate-800 text-[11px]">{item.type}</span>
                                <span className="text-slate-400 font-mono text-[10px]">{item.date}</span>
                              </div>

                              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center my-2">
                                {item.metrics.map((metric, idx) => (
                                  <div key={idx} className="bg-white p-2 rounded-lg border border-slate-100 shadow-2xs">
                                    <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-tighter truncate">
                                      {metric.label}
                                    </p>
                                    <p className="text-xs font-extrabold text-slate-800 mt-0.5">{metric.value}</p>
                                  </div>
                                ))}
                              </div>

                              {item.existing_advice && (
                                <p className="text-xs text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg p-2 line-clamp-2">
                                  “{item.existing_advice}”
                                </p>
                              )}

                              <div className="flex justify-between items-center pt-2 border-t border-slate-100 mt-auto">
                                <span
                                  className={`font-semibold text-[11px] ${
                                    item.status === 'Pending Review' ? 'text-amber-600' : 'text-emerald-600'
                                  }`}
                                >
                                  {item.status}
                                </span>
                                <button
                                  onClick={() => openModal(patient, item)}
                                  className="px-3 py-1 bg-clinical-navy hover:bg-clinical-navy-light text-white rounded-md text-[11px] font-bold shadow-xs transition cursor-pointer"
                                >
                                  {item.existing_advice
                                    ? isBn
                                      ? 'দেখুন / সম্পাদনা'
                                      : 'View / Update Advice'
                                    : isBn
                                    ? 'পরীক্ষা ও পরামর্শ'
                                    : 'Inspect & Advise'}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Publish Article */}
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {isBn ? 'জনস্বাস্থ্য নোটিশ প্রকাশ করুন' : 'Publish Health Insight'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    This publishes a public health notice. It is not a private note to one patient, and it is not a prescription.
                  </p>
                </div>

                <form onSubmit={handlePublishArticle} className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Title</label>
                    <input
                      type="text"
                      value={articleTitle}
                      onChange={(e) => setArticleTitle(e.target.value)}
                      placeholder="e.g. Managing Hypertension at Home"
                      required
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-clinical-teal"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
                    <select
                      value={articleCategory}
                      onChange={(e) => setArticleCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-clinical-teal bg-white"
                    >
                      <option value="Cardiovascular Health">Cardiovascular Health</option>
                      <option value="Diabetes Management">Diabetes Management</option>
                      <option value="Nutrition & Diet">Nutrition & Diet</option>
                      <option value="Mental Wellness">Mental Wellness</option>
                      <option value="General Health">General Health</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Content</label>
                    <textarea
                      rows={4}
                      value={articleContent}
                      onChange={(e) => setArticleContent(e.target.value)}
                      placeholder="Enter evidence-based guidelines (no drug dosages)..."
                      required
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-clinical-teal"
                    />
                  </div>

                  {noticeMessage && <p className="text-xs font-semibold text-slate-700">{noticeMessage}</p>}
                  <button
                    type="submit"
                    disabled={verificationStatus !== 'approved'}
                    className="w-full py-2.5 bg-clinical-navy hover:bg-clinical-navy-light text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer disabled:opacity-50"
                  >
                    {verificationStatus === 'approved' ? 'Publish health notice' : 'Waiting for admin review'}
                  </button>
                </form>
              </div>

              {/* Published Articles List */}
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Your health notices ({articles.filter((item) => item.doctorId === myId).length})
                </h3>
                <p className="text-[11px] text-slate-500">
                  Patient replies show here. Answer on the same notice. This is public, so do not discuss one person’s report.
                </p>

                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {articles
                    .filter((item) => item.doctorId === myId)
                    .map((item) => (
                      <div key={item.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 space-y-2">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-clinical-navy-50 text-clinical-navy font-bold uppercase tracking-wider">
                            {item.badge}
                          </span>
                          <span className="text-slate-400 font-mono">{item.date}</span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.content}</p>
                        {(item.replies || []).map((reply) => (
                          <div key={reply.id} className="bg-white border border-slate-100 rounded-lg p-2">
                            <p className="text-[10px] font-bold text-slate-500">
                              {reply.author_name} · {reply.author_role}
                            </p>
                            <p className="text-xs text-slate-700">{reply.content}</p>
                          </div>
                        ))}
                        {item.canReply && (
                          <div className="space-y-2">
                            <textarea
                              rows={2}
                              value={replyDrafts[item.id] || ''}
                              onChange={(e) =>
                                setReplyDrafts((current) => ({ ...current, [item.id]: e.target.value }))
                              }
                              placeholder="Reply to patients on this notice"
                              className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => handleNoticeReply(item.id)}
                              className="px-3 py-1.5 bg-clinical-navy text-white text-[11px] font-bold rounded-lg"
                            >
                              Publish reply
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SHAP + Clinical Guideline Modal */}
      {isModalOpen && selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={closeModal}></div>
          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl p-6 m-4 flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-slate-900">Case Review: {selectedCase.patient.name}</h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                ✕
              </button>
            </div>

            <div className="overflow-y-auto pr-2 flex-1 space-y-6">
              <div className="flex flex-wrap justify-between gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                  <span className="font-semibold text-slate-500">Type:</span>{' '}
                  <span className="font-bold text-slate-700">{selectedCase.assessment.type}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Date:</span>{' '}
                  <span className="font-mono text-slate-700">{selectedCase.assessment.date}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Band:</span>{' '}
                  <span
                    className={`font-bold ${
                      selectedCase.patient.riskLevel === 'Critical'
                        ? 'text-rose-600'
                        : selectedCase.patient.riskLevel === 'Moderate'
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    {selectedCase.patient.riskBadge}
                  </span>
                </div>
              </div>

              <div>
                <div className="mb-3">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {String(selectedCase.assessment.type || '').toLowerCase().includes('cardio') ||
                    String(selectedCase.assessment.type || '').toLowerCase().includes('heart')
                      ? 'Model Feature Importance (Global Coefficients)'
                      : 'Explainable AI (TreeSHAP) Biomarker Attribution'}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {String(selectedCase.assessment.type || '').toLowerCase().includes('cardio') ||
                    String(selectedCase.assessment.type || '').toLowerCase().includes('heart')
                      ? 'Logistic regression global model weights; not patient-specific local TreeSHAP.'
                      : 'Local TreeSHAP attributions relative to baseline screening risk.'}
                  </p>
                </div>
                <div className="space-y-2.5">
                  {selectedCase.assessment.shapData && selectedCase.assessment.shapData.length > 0 ? (
                    selectedCase.assessment.shapData.map((data, idx) => (
                      <div key={idx} className="flex items-center text-xs">
                        <div className="w-2/5 truncate text-slate-600 font-medium">
                          {data.feature || data.label}
                        </div>
                        <div className="w-3/5 flex items-center">
                          <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden mr-3">
                            <div
                              className={`h-full ${Number(data.value ?? data.shap ?? 0) > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                              style={{
                                width: `${Math.min(Math.abs(Number(data.value ?? data.shap ?? 0)) * 180, 100)}%`,
                                marginLeft: Number(data.value ?? data.shap ?? 0) < 0 ? 'auto' : '0',
                              }}
                            ></div>
                          </div>
                          <span
                            className={`w-14 text-right font-mono font-bold ${
                              Number(data.value ?? data.shap ?? 0) > 0 ? 'text-rose-600' : 'text-emerald-600'
                            }`}
                          >
                            {Number(data.value ?? data.shap ?? 0) > 0 ? '+' : ''}
                            {Number(data.value ?? data.shap ?? 0).toFixed(3)}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">
                      Detailed feature analysis not available for this record.
                    </p>
                  )}
                </div>
              </div>

              <hr className="border-slate-100" />

              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {isBn
                    ? 'ক্লিনিক্যাল ফলো-আপ গাইডলাইন (প্রেসক্রিপশন নয়)'
                    : 'Clinical Follow-Up Guideline (Non-Prescription)'}
                </h3>
                <p className="text-[11px] text-slate-500 mb-2">
                  {isBn
                    ? 'ওষুধের নাম বা মাত্রা না লিখে লাইফস্টাইল, ফলো-আপ পরীক্ষা বা ক্লিনিক্যাল মূল্যায়নের পরামর্শ লিখুন।'
                    : 'Record follow-up lab/clinic recommendations and lifestyle guidance without specific drug dosages.'}
                </p>
                <textarea
                  className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-clinical-teal focus:outline-none bg-slate-50 text-slate-800"
                  rows={4}
                  placeholder="e.g. Recommend confirmatory fasting blood glucose / HbA1c lab check, home blood pressure log, reduced dietary sodium, and in-person follow-up within 2 weeks."
                  value={doctorAdvice}
                  onChange={(e) => setDoctorAdvice(e.target.value)}
                ></textarea>
                {caseError && <p className="text-xs font-semibold text-rose-600 mt-1.5">{caseError}</p>}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end space-x-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
              <button
                onClick={handleSaveAdvice}
                disabled={savingAdvice || !doctorAdvice.trim()}
                className="px-4 py-2 bg-clinical-navy text-white rounded-lg text-xs font-bold hover:bg-clinical-navy-light shadow-md transition cursor-pointer disabled:opacity-50"
              >
                {savingAdvice
                  ? isBn
                    ? 'সংরক্ষণ হচ্ছে...'
                    : 'Saving...'
                  : isBn
                  ? 'গাইডলাইন সংরক্ষণ ও পাঠান'
                  : 'Save & Attach Guideline'}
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

export default DoctorDashboard;
