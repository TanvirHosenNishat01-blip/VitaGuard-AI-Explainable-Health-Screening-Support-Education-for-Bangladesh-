import ArchivedPima from '../components/ArchivedPima';
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Stethoscope,
  Trash2,
  Eye,
  PlusCircle,
  FileText,
  Camera,
  Upload,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StoryModal from '../components/StoryModal';
import { useLanguage } from '../context/LanguageContext';
import Appointments from '../components/Appointments';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import StatusBadge from '../components/ui/StatusBadge';
import MedicalButton from '../components/ui/MedicalButton';
import AlertBanner from '../components/ui/AlertBanner';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import AccessibleModal from '../components/ui/AccessibleModal';
import NotificationCenter from '../components/NotificationCenter';
import JourneyTimeline from '../components/JourneyTimeline';
import UserAvatar from '../components/ui/UserAvatar';
import DocumentPreviewModal from '../components/ui/DocumentPreviewModal';
import { AVATAR_ACCEPT, DOCUMENT_ACCEPT, uploadUserMedia, validateSelectedFile } from '../utils/mediaUpload';
import { formatSpecialtyLabel } from '../constants/specialties';

const VALID_SECTIONS = new Set(['overview', 'records', 'appointments', 'profile']);

function Dashboard() {
  const [userData, setUserData] = useState(null);
  const [measurements, setMeasurements] = useState([]);
  const [doctorGuidelines, setDoctorGuidelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [historyFilter, setHistoryFilter] = useState('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmUsername, setConfirmUsername] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteScope, setDeleteScope] = useState('screening');
  const [deleteReceipt, setDeleteReceipt] = useState(null);
  const [withdrawNote, setWithdrawNote] = useState('');
  const [mediaNotice, setMediaNotice] = useState('');
  const [mediaBusy, setMediaBusy] = useState('');
  const [docPreview, setDocPreview] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user, avatarVersion, updateUserProfile, bumpAvatarVersion } = useAuth();
  const { lang, t } = useLanguage();
  const isBn = lang === 'bn';

  const rawSection = new URLSearchParams(location.search).get('section') || 'overview';
  const activeSection = VALID_SECTIONS.has(rawSection) ? rawSection : 'overview';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await API.get('/api/patient/dashboard');
      if (res.data) {
        setUserData(res.data.user_profile || res.data.user || null);
        setMeasurements(res.data.measurements || []);
        setDoctorGuidelines(res.data.doctor_guidelines || []);
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        navigate('/login', { state: { sessionExpired: true } });
        return;
      }
      setError(getApiError(err, 'Could not load your health records.'));
    } finally {
      setLoading(false);
    }
  };

  const handleUploadMedia = async (kind, file) => {
    if (!file) return;
    const validationErr = validateSelectedFile(file, kind, isBn);
    if (validationErr) {
      setMediaNotice(validationErr);
      return;
    }
    setMediaBusy(kind);
    setMediaNotice('');
    try {
      const res = await uploadUserMedia(kind, file);
      const summary = res.summary || {};
      setUserData((prev) =>
        prev
          ? {
              ...prev,
              has_avatar: Boolean(summary.has_avatar),
              documents: summary.documents || prev.documents || {},
            }
          : prev
      );
      if (kind === 'profile_picture') {
        updateUserProfile({ has_avatar: true });
        bumpAvatarVersion(userData?.id || user?.id);
        setMediaNotice(isBn ? 'প্রোফাইল ছবি আপডেট হয়েছে।' : 'Profile picture updated.');
      } else if (kind === 'nid_certificate') {
        setMediaNotice(isBn ? 'এনআইডি ডকুমেন্ট নিরাপদে যুক্ত হয়েছে।' : 'NID document uploaded safely.');
      } else if (kind === 'dob_certificate') {
        setMediaNotice(isBn ? 'জন্ম সনদ নিরাপদে যুক্ত হয়েছে।' : 'DOB / Birth certificate uploaded safely.');
      }
    } catch (err) {
      setMediaNotice(getApiError(err, isBn ? 'ফাইল আপলোড করা যায়নি।' : 'Could not upload file.'));
    } finally {
      setMediaBusy('');
    }
  };

  const handleConfirmDeleteData = async () => {
    setDeleting(true);
    setError(null);
    try {
      const res = await API.post('/api/patient/deletion-request', {
        confirm_username: confirmUsername,
        password: deletePassword,
        scope: deleteScope,
      });
      setMeasurements([]);
      setDoctorGuidelines([]);
      setDeleteReceipt(res.data);
    } catch (err) {
      setError(getApiError(err, 'Could not delete records.'));
    } finally {
      setDeleting(false);
    }
  };

  const closeDeleteModal = () => {
    const cleared = Boolean(deleteReceipt?.account_cleared);
    setDeleteModalOpen(false);
    setDeleteReceipt(null);
    setWithdrawNote('');
    setConfirmUsername('');
    setDeletePassword('');
    if (cleared) {
      logout();
      navigate('/login');
    }
  };

  const handleOpenStory = (record) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
  };

  const handleCloseStory = () => {
    setIsModalOpen(false);
    setSelectedRecord(null);
  };

  const displayName =
    userData?.full_name ||
    userData?.name ||
    user?.full_name ||
    user?.name ||
    userData?.username ||
    user?.username ||
    (isBn ? 'রোগী' : 'Patient');

  const userIdentifier = userData?.username || user?.username || 'user';

  const bangladeshRecords = useMemo(
    () =>
      measurements.filter(
        (m) => !m.historical_only && (m.pathway === 'diabd' || m.pathway === 'who_chart')
      ),
    [measurements]
  );

  const diabetesRecords = useMemo(
    () =>
      measurements.filter(
        (m) => m.historical_only && (m.pathway === 'pima' || String(m.type || '').toLowerCase().includes('diabetes'))
      ),
    [measurements]
  );

  const cardioRecords = useMemo(
    () =>
      measurements.filter(
        (m) => m.historical_only && (m.pathway === 'cleveland' || String(m.type || '').toLowerCase().includes('cardio'))
      ),
    [measurements]
  );

  const filteredMeasurements = useMemo(() => {
    if (historyFilter === 'BANGLADESH') return bangladeshRecords;
    if (historyFilter === 'DIABETES') return diabetesRecords;
    if (historyFilter === 'CARDIO') return cardioRecords;
    return measurements;
  }, [measurements, bangladeshRecords, diabetesRecords, cardioRecords, historyFilter]);

  const latestOverall = measurements.find((record) => !record.historical_only) || null;
  const latestDiaBD = bangladeshRecords.find((m) => m.pathway === 'diabd') || null;
  const latestWho = bangladeshRecords.find((m) => m.pathway === 'who_chart') || null;
  const latestDiabetes = diabetesRecords[0] || null;
  const latestCardio = cardioRecords[0] || null;

  return (
    <PageContainer className="space-y-6 py-6 sm:py-8">
      {/* Administrative Compliance Warning (shown if active) */}
      {userData?.active_warning && (
        <AlertBanner
          tone="warning"
          title={isBn ? 'অ্যাডমিনিস্ট্রেটিভ নোটিশ' : 'Administrative Compliance Notice'}
        >
          <p>{userData.active_warning}</p>
        </AlertBanner>
      )}

      {/* Error State */}
      {error && (
        <ErrorState
          title={isBn ? 'ড্যাশবোর্ডের তথ্য লোড করা যায়নি' : 'Could not load dashboard data'}
          message={error}
          onRetry={fetchDashboardData}
        />
      )}

      {/* ================================================================= */}
      {/* VIEW 1: OVERVIEW (/dashboard)                                     */}
      {/* ================================================================= */}
      {activeSection === 'overview' && (
        <>
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E2E8F0] shadow-clinical-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <UserAvatar
                userId={userData?.id || user?.id}
                name={displayName}
                hasAvatar={Boolean(userData?.has_avatar || user?.has_avatar)}
                version={avatarVersion}
                size="lg"
                rounded
                tone="navy"
              />
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[#12304A] break-words">
                    {isBn ? `স্বাগতম, ${displayName}` : `Welcome, ${displayName}`}
                  </h1>
                  <StatusBadge
                    tone="info"
                    size="sm"
                    label={isBn ? 'পেশেন্ট পোর্টাল' : 'Patient Portal'}
                  />
                </div>
                <p className="text-xs text-[#64748B]">
                  ID: <span className="font-mono font-semibold text-[#12304A]">{userIdentifier}</span>
                  {(userData?.sex || userData?.age) && (
                    <span>
                      {' · '}
                      {userData.sex === 'male'
                        ? t('genderMale')
                        : userData.sex === 'female'
                        ? t('genderFemale')
                        : userData.sex === 'other'
                        ? t('genderOthers')
                        : userData.sex}
                      {userData.age ? ` · ${userData.age} ${isBn ? 'বছর' : 'yrs'}` : ''}
                    </span>
                  )}
                  {userData?.blood_group && (
                    <span>
                      {' · '}
                      {isBn ? 'রক্তের গ্রুপ:' : 'Blood:'}{' '}
                      <strong className="text-[#DC2626]">{userData.blood_group}</strong>
                    </span>
                  )}
                  {userData?.district && <span>{` · ${userData.district}`}</span>}
                </p>
              </div>
            </div>

            <MedicalButton
              variant="primary"
              size="sm"
              onClick={() => navigate('/assessment')}
              leftIcon={<PlusCircle className="w-4 h-4" />}
            >
              {isBn ? 'নতুন স্বাস্থ্য পরীক্ষা' : 'Start Assessment'}
            </MedicalButton>
          </div>

          {loading ? (
            <LoadingSkeleton variant="cards" count={3} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                {latestOverall ? (
                  <ClinicalCard accent="navy" className="h-full flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                            {isBn ? 'সর্বশেষ স্ক্রিনিং সারাংশ' : 'Latest Screening Summary'}
                          </span>
                          <h2 className="text-lg font-bold text-[#12304A] mt-0.5">
                            {latestOverall.type}
                          </h2>
                        </div>
                        <StatusBadge
                          status={latestOverall.risk_level || latestOverall.risk_classification}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-[#F6F9FC] border border-[#E2E8F0]">
                          <p className="text-xs font-semibold text-[#64748B]">
                            {latestDiaBD
                              ? isBn ? 'বাংলাদেশ DiaBD স্ক্রিনিং' : 'Bangladesh DiaBD Screening'
                              : isBn ? 'সংরক্ষিত পিমা রেকর্ড' : 'Archived Pima record'}
                          </p>
                          {latestDiaBD ? (
                            <div className="mt-1 space-y-1">
                              <p className="text-sm font-bold text-[#12304A]">
                                {latestDiaBD.risk_level} ({latestDiaBD.probability ?? '—'}/100)
                              </p>
                              <p className="text-[11px] font-mono text-[#64748B]">
                                {latestDiaBD.created_at || latestDiaBD.date}
                              </p>
                            </div>
                          ) : latestDiabetes ? (
                            <div className="mt-1 space-y-1">
                              <ArchivedPima record={latestDiabetes} isBn={isBn} />
                              <p className="text-[11px] font-mono text-[#64748B]">
                                {latestDiabetes.created_at || latestDiabetes.date}
                              </p>
                            </div>
                          ) : (
                            <p className="text-xs text-[#64748B] mt-1">
                              {isBn ? 'এখনো কোনো ডায়াবেটিস রেকর্ড নেই' : 'No saved diabetes record yet'}
                            </p>
                          )}
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#F6F9FC] border border-[#E2E8F0]">
                          <p className="text-xs font-semibold text-[#64748B]">
                            {latestWho
                              ? isBn ? 'WHO দক্ষিণ এশিয়া CVD চার্ট' : 'WHO South Asia CVD Chart'
                              : isBn ? 'হৃদরোগ স্ক্রিনিং' : 'Latest Cardiovascular Screening'}
                          </p>
                          {latestWho ? (
                            <div className="mt-1 space-y-1">
                              <p className="text-sm font-bold text-[#12304A]">
                                {latestWho.risk_level}
                              </p>
                              <p className="text-[11px] font-mono text-[#64748B]">
                                {latestWho.created_at || latestWho.date}
                              </p>
                            </div>
                          ) : latestCardio ? (
                            <div className="mt-1 space-y-1">
                              <ArchivedPima record={latestCardio} isBn={isBn} />
                              <p className="text-[11px] font-mono text-[#64748B]">
                                {latestCardio.created_at || latestCardio.date}
                              </p>
                            </div>
                          ) : (
                            <p className="text-xs text-[#64748B] mt-1">
                              {isBn ? 'এখনো কোনো হৃদরোগ রেকর্ড নেই' : 'No saved cardiac record yet'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-[#E2E8F0]">
                      <span className="text-xs text-[#64748B]">
                        {isBn
                          ? `সর্বশেষ তারিখ: ${latestOverall.date || latestOverall.created_at}`
                          : `Recorded on ${latestOverall.date || latestOverall.created_at}`}
                      </span>
                      <MedicalButton
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenStory(latestOverall)}
                        leftIcon={<Eye className="w-4 h-4" />}
                      >
                        {isBn ? 'বিস্তারিত রিপোর্ট দেখুন' : 'Inspect Latest Report'}
                      </MedicalButton>
                    </div>
                  </ClinicalCard>
                ) : (
                  <ClinicalCard accent="teal" className="h-full flex flex-col justify-between">
                    <div className="space-y-3">
                      <StatusBadge
                        tone="info"
                        size="sm"
                        label={isBn ? 'প্রথমবার স্ক্রিনিং গাইড' : 'First-Time Patient Guide'}
                      />
                      <h2 className="text-xl font-bold text-[#12304A]">
                        {isBn
                          ? 'আপনার ব্যক্তিগত স্বাস্থ্য স্পেস প্রস্তুত'
                          : 'Your Personal Health Space Is Ready'}
                      </h2>
                      <p className="text-sm text-[#475569] leading-relaxed">
                        {isBn
                          ? 'বাংলাদেশ DiaBD বা WHO দক্ষিণ এশিয়া স্ক্রিনিং সম্পন্ন করলে ফলাফল স্বয়ংক্রিয়ভাবে আপনার রেকর্ডস ট্যাবে সংরক্ষিত হবে।'
                          : 'Run a Bangladesh DiaBD or WHO South Asia CVD check from Assessment — results save automatically to your Records tab.'}
                      </p>
                    </div>
                  </ClinicalCard>
                )}
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard?section=records')}
                  className="text-left group bg-white p-5 rounded-2xl border border-[#DCE7E5] hover:border-[#0D9488] hover:shadow-sm shadow-clinical-xs flex flex-col justify-between transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                      {isBn ? 'সংরক্ষিত রেকর্ড' : 'Stored Records'}
                    </p>
                    <span className="text-xs font-bold text-[#0F766E] group-hover:translate-x-0.5 transition">→</span>
                  </div>
                  <p className="text-3xl font-extrabold font-mono text-[#12304A] group-hover:text-[#0F766E] transition mt-2">
                    {measurements.length}
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">
                    {isBn
                      ? `বাংলাদেশ: ${bangladeshRecords.length} · আর্কাইভ: ${diabetesRecords.length + cardioRecords.length}`
                      : `Bangladesh: ${bangladeshRecords.length} · Archived: ${diabetesRecords.length + cardioRecords.length}`}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard?section=records')}
                  className="text-left group bg-white p-5 rounded-2xl border border-[#DCE7E5] hover:border-[#0D9488] hover:shadow-sm shadow-clinical-xs flex flex-col justify-between transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                      {isBn ? 'ডাক্তারের পরামর্শ' : 'Doctor Guidelines'}
                    </p>
                    <span className="text-xs font-bold text-[#0F766E] group-hover:translate-x-0.5 transition">→</span>
                  </div>
                  <p className="text-3xl font-extrabold font-mono text-[#0D9488] mt-2">
                    {doctorGuidelines.length}
                  </p>
                  <p className="text-xs text-[#0F766E] font-medium mt-1">
                    {doctorGuidelines.length > 0
                      ? isBn ? 'সংরক্ষিত চিকিৎসকের নোট' : 'Saved clinician notes'
                      : isBn ? 'এখনো কোনো গাইডলাইন নেই' : 'No guidelines yet'}
                  </p>
                </button>

                <div className="col-span-2 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/bangladesh')}
                    className="px-3 py-2.5 rounded-xl bg-[#E6F6F4] hover:bg-[#CCFBF1] border border-[#B2E5DD] text-[#0F766E] text-xs font-bold transition cursor-pointer text-center"
                  >
                    {isBn ? 'নতুন স্ক্রিনিং →' : 'New Check →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard?section=appointments')}
                    className="px-3 py-2.5 rounded-xl bg-white hover:bg-[#F0FDFA] border border-[#DCE7E5] text-[#102A43] text-xs font-bold transition cursor-pointer text-center"
                  >
                    {isBn ? 'অ্যাপয়েন্টমেন্ট →' : 'Book Visit →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/doctors')}
                    className="px-3 py-2.5 rounded-xl bg-white hover:bg-[#F0FDFA] border border-[#DCE7E5] text-[#102A43] text-xs font-bold transition cursor-pointer text-center"
                  >
                    {isBn ? 'ডাক্তার খুঁজুন →' : 'Find Doctor →'}
                  </button>
                </div>

                <div className="col-span-2">
                  <NotificationCenter compact />
                </div>
              </div>
            </div>
          )}

          <JourneyTimeline />
        </>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: APPOINTMENTS ONLY (/dashboard?section=appointments)       */}
      {/* ================================================================= */}
      {activeSection === 'appointments' && <Appointments mode="patient" />}

      {/* ================================================================= */}
      {/* VIEW 3: RECORDS & GUIDELINES ONLY (/dashboard?section=records)    */}
      {/* ================================================================= */}
      {activeSection === 'records' && (
        loading ? (
          <LoadingSkeleton variant="table" rows={4} />
        ) : (
          <div className="space-y-6">
            {/* Saved Screening History */}
            <ClinicalCard accent="navy">
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                  <div>
                    <h1 className="text-base sm:text-lg font-bold text-[#12304A]">
                      {isBn
                        ? 'সংরক্ষিত স্বাস্থ্য স্ক্রিনিং ইতিহাস'
                        : 'Saved Health Screening History'}
                    </h1>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      {isBn
                        ? 'আপনার বাংলাদেশ স্ক্রিনিং ও পুরোনো আর্কাইভ রেকর্ডের কালানুক্রমিক তালিকা।'
                        : 'Chronological list of your saved Bangladesh screenings and archived historical records.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'ALL', label: isBn ? `সব (${measurements.length})` : `All (${measurements.length})` },
                      {
                        id: 'BANGLADESH',
                        label: isBn
                          ? `বাংলাদেশ স্ক্রিনিং (${bangladeshRecords.length})`
                          : `Bangladesh (${bangladeshRecords.length})`,
                      },
                      {
                        id: 'DIABETES',
                        label: isBn
                          ? `পিমা আর্কাইভ (${diabetesRecords.length})`
                          : `Archived Pima (${diabetesRecords.length})`,
                      },
                      {
                        id: 'CARDIO',
                        label: isBn
                          ? `ক্লিভল্যান্ড আর্কাইভ (${cardioRecords.length})`
                          : `Archived Cleveland (${cardioRecords.length})`,
                      },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={historyFilter === tab.id}
                        onClick={() => setHistoryFilter(tab.id)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                          historyFilter === tab.id
                            ? 'bg-[#12304A] text-white'
                            : 'bg-[#F6F9FC] text-[#475569] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredMeasurements.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title={isBn ? 'কোনো স্বাস্থ্য রেকর্ড পাওয়া যায়নি' : 'No Assessment Records Found'}
                    description={
                      isBn
                        ? 'বাংলাদেশ DiaBD বা WHO স্ক্রিনিং চালালে এখানে রেকর্ড সংরক্ষিত হবে।'
                        : 'Completed Bangladesh DiaBD and WHO chart screenings will appear here automatically.'
                    }
                    actionLabel={isBn ? 'মূল্যায়ন শুরু করুন' : 'Start Assessment'}
                    onAction={() => navigate('/assessment')}
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] text-[#64748B] font-bold text-[11px] uppercase bg-[#F6F9FC]">
                          <th className="py-3 px-3.5">{isBn ? 'আইডি' : 'ID'}</th>
                          <th className="py-3 px-3.5">{isBn ? 'ধরন' : 'Type'}</th>
                          <th className="py-3 px-3.5">{isBn ? 'তারিখ' : 'Date'}</th>
                          <th className="py-3 px-3.5">{isBn ? 'ঝুঁকির স্তর' : 'Status'}</th>
                          <th className="py-3 px-3.5">{isBn ? 'স্কোর / ব্যান্ড' : 'Score / Band'}</th>
                          <th className="py-3 px-3.5 text-right">{isBn ? 'রিপোর্ট' : 'Report'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {filteredMeasurements.map((record, idx) =>
                          record.historical_only ? (
                            <tr key={`${record.pathway}-${record.id}`}>
                              <td className="p-3">#{record.id}</td>
                              <td className="p-3">{record.pathway === 'cleveland' ? 'Cleveland' : 'Pima'}</td>
                              <td className="p-3">{record.date}</td>
                              <td className="p-3" colSpan={3}>
                                <ArchivedPima record={record} isBn={isBn} />
                              </td>
                            </tr>
                          ) : (
                            <tr key={`${record.type}-${record.id || idx}`} className="hover:bg-[#F6F9FC] transition">
                              <td className="py-3.5 px-3.5 font-mono text-xs text-[#64748B]">
                                #{record.id || idx + 1}
                              </td>
                              <td className="py-3.5 px-3.5 font-bold text-[#12304A]">
                                {record.type || 'Assessment'}
                              </td>
                              <td className="py-3.5 px-3.5 text-[#475569] font-mono text-xs whitespace-nowrap">
                                {record.date || record.created_at}
                              </td>
                              <td className="py-3.5 px-3.5">
                                <StatusBadge
                                  status={record.risk_level || record.risk_classification || 'Low Risk'}
                                  size="sm"
                                />
                              </td>
                              <td className="py-3.5 px-3.5 font-mono font-bold tabular-nums text-[#12304A]">
                                {record.probability !== undefined && record.probability !== null
                                  ? `${record.probability}${record.pathway === 'diabd' ? ' / 100' : '%'}`
                                  : record.risk_probability_percentage !== undefined
                                  ? `${record.risk_probability_percentage}%`
                                  : record.risk_band
                                  ? record.risk_level
                                  : '—'}
                              </td>
                              <td className="py-3.5 px-3.5 text-right whitespace-nowrap">
                                <MedicalButton
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleOpenStory(record)}
                                  leftIcon={<Eye className="w-3.5 h-3.5" />}
                                >
                                  {isBn ? 'রিপোর্ট দেখুন' : 'View Report'}
                                </MedicalButton>
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </ClinicalCard>

            {/* Doctor Clinical Guidelines */}
            <ClinicalCard accent="teal">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2.5">
                    <Stethoscope className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#12304A]">
                        {isBn
                          ? `ডাক্তারের ক্লিনিক্যাল গাইডলাইন (${doctorGuidelines.length})`
                          : `Doctor Clinical Guidelines (${doctorGuidelines.length})`}
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        {isBn
                          ? 'আপনার সেভ করা স্ক্রিনিংয়ের ওপর অনুমোদিত ডাক্তারদের লিখিত পরামর্শ।'
                          : 'Follow-up recommendations attached to your saved screenings by admin-reviewed doctors.'}
                      </p>
                    </div>
                  </div>
                </div>

                {doctorGuidelines.length === 0 ? (
                  <p className="text-xs text-[#64748B] py-2 leading-relaxed">
                    {isBn
                      ? 'এখনো কোনো ডাক্তার গাইডলাইন যুক্ত করেননি। অ্যাপয়েন্টমেন্ট নিশ্চিত হলে ডাক্তার আপনার স্ক্রিনিং দেখে এখানে পরামর্শ যুক্ত করতে পারবেন।'
                      : 'No doctor guidelines attached yet. Once a doctor confirms your appointment, they can review your saved screenings and attach guidance here.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {doctorGuidelines.map((g) => (
                      <div
                        key={g.id}
                        className="bg-[#F0FDFA] p-4 rounded-xl border border-[#99F6E4] space-y-2"
                      >
                        <div className="flex justify-between items-center gap-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <UserAvatar
                              userId={g.doctor_id}
                              name={g.doctor_name}
                              hasAvatar={Boolean(g.doctor_has_avatar)}
                              version={avatarVersion}
                              size="xs"
                              rounded
                              tone="teal"
                            />
                            <div className="min-w-0">
                              <span className="font-bold text-[#0F766E] block truncate">{g.doctor_name}</span>
                              {g.doctor_specialty && (
                                <span className="text-[10px] text-[#475569] block truncate">
                                  {formatSpecialtyLabel(g.doctor_specialty, isBn)}
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-[#64748B] font-mono text-[11px] shrink-0">{g.date}</span>
                        </div>
                        <p className="text-sm text-[#12304A] font-medium leading-relaxed">
                          “{g.guideline}”
                        </p>
                        <p className="text-[11px] font-bold text-[#12304A] uppercase tracking-wider">
                          {isBn ? 'সংশ্লিষ্ট মূল্যায়ন:' : 'Related to:'} {g.assessment_type}
                        </p>
                        {g.historical_only && <ArchivedPima record={g} isBn={isBn} />}
                        {g.doctor_id && !g.historical_only && (
                          <div className="pt-2 flex flex-wrap gap-2">
                            <MedicalButton
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => navigate(`/messages?doctor=${g.doctor_id}`)}
                            >
                              {isBn ? 'ডাক্তারকে বার্তা পাঠান' : 'Message Doctor'}
                            </MedicalButton>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </ClinicalCard>
          </div>
        )
      )}

      {/* ================================================================= */}
      {/* VIEW 4: PROFILE, DOCUMENTS & PRIVACY (/dashboard?section=profile) */}
      {/* ================================================================= */}
      {activeSection === 'profile' && (
        <div className="space-y-6">
          <ClinicalCard accent="navy">
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative shrink-0">
                    <UserAvatar
                      userId={userData?.id || user?.id}
                      name={displayName}
                      hasAvatar={Boolean(userData?.has_avatar || user?.has_avatar)}
                      version={avatarVersion}
                      size="xl"
                      rounded
                      tone="navy"
                    />
                    <label
                      htmlFor="patient-avatar-upload"
                      title={isBn ? 'প্রোফাইল ছবি পরিবর্তন করুন' : 'Upload or change profile picture'}
                      className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white flex items-center justify-center shadow-sm border-2 border-white cursor-pointer"
                    >
                      <Camera className="w-4 h-4" aria-hidden="true" />
                    </label>
                    <input
                      id="patient-avatar-upload"
                      type="file"
                      accept={AVATAR_ACCEPT}
                      disabled={Boolean(mediaBusy)}
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleUploadMedia('profile_picture', e.target.files[0]);
                        e.target.value = '';
                      }}
                      className="sr-only"
                    />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h1 className="text-xl font-extrabold text-[#12304A] break-words">{displayName}</h1>
                    <p className="text-xs text-[#64748B]">
                      {userData?.email || '—'} · ID: <span className="font-mono font-semibold text-[#12304A]">{userIdentifier}</span>
                    </p>
                    <p className="text-xs text-[#475569]">
                      {userData?.age ? `${userData.age} ${isBn ? 'বছর' : 'yrs'}` : '—'}
                      {userData?.sex ? ` · ${userData.sex}` : ''}
                      {userData?.blood_group ? ` · ${isBn ? 'রক্তের গ্রুপ' : 'Blood'}: ${userData.blood_group}` : ''}
                      {userData?.district ? ` · ${userData.district}` : ''}
                    </p>
                  </div>
                </div>
                {mediaNotice && (
                  <span className="text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] px-3 py-1.5 rounded-lg">
                    {mediaNotice}
                  </span>
                )}
              </div>

              {/* NID & DOB Certificates */}
              <div className="space-y-3">
                <div>
                  <h2 className="text-sm font-bold text-[#12304A]">
                    {isBn ? 'ব্যক্তিগত ডকুমেন্ট (NID ও জন্ম সনদ)' : 'Personal Identity Documents (NID & DOB Certificate)'}
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {isBn
                      ? 'এই ডকুমেন্টগুলো কেবল আপনি ও অ্যাডমিন দেখতে পারবেন—কোনো ডাক্তার বা সাধারণ ব্যবহারকারী দেখতে পারবেন না।'
                      : 'Private to you and platform administrators only — never exposed to doctors or public pages.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { kind: 'nid_certificate', labelEn: 'NID Document', labelBn: 'জাতীয় পরিচয়পত্র (NID)' },
                    { kind: 'dob_certificate', labelEn: 'Birth / DOB Certificate', labelBn: 'জন্ম নিবন্ধন সনদ (DOB)' },
                  ].map((docItem) => {
                    const meta = userData?.documents?.[docItem.kind];
                    const inputId = `patient-doc-${docItem.kind}`;
                    return (
                      <div
                        key={docItem.kind}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#12304A]">
                            {isBn ? docItem.labelBn : docItem.labelEn}
                          </p>
                          {meta ? (
                            <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5 truncate">
                              <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{meta.original_name || (isBn ? 'আপলোড করা হয়েছে' : 'Uploaded')}</span>
                            </p>
                          ) : (
                            <p className="text-[11px] text-[#64748B] mt-0.5">
                              {isBn ? 'এখনো আপলোড করা হয়নি' : 'Not uploaded yet'}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {meta && (
                            <button
                              type="button"
                              onClick={() =>
                                setDocPreview({
                                  userId: userData?.id || user?.id,
                                  docKind: docItem.kind,
                                  title: isBn ? docItem.labelBn : docItem.labelEn,
                                  subtitle: meta.original_name || '',
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[#0F766E] text-xs font-bold hover:bg-[#F0FDFA] cursor-pointer"
                            >
                              {isBn ? 'দেখুন' : 'View'}
                            </button>
                          )}
                          <label
                            htmlFor={inputId}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#12304A] hover:bg-[#1E4668] text-white text-xs font-bold cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {mediaBusy === docItem.kind
                                ? isBn ? 'আপলোড হচ্ছে...' : 'Uploading...'
                                : meta
                                ? isBn ? 'আপডেট' : 'Replace'
                                : isBn ? 'আপলোড' : 'Upload'}
                            </span>
                          </label>
                          <input
                            id={inputId}
                            type="file"
                            accept={DOCUMENT_ACCEPT}
                            disabled={Boolean(mediaBusy)}
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleUploadMedia(docItem.kind, e.target.files[0]);
                              e.target.value = '';
                            }}
                            className="sr-only"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </ClinicalCard>

          {/* Privacy & Data Deletion Card */}
          <ClinicalCard accent="teal">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{isBn ? 'গোপনীয়তা ও ডেটা নিয়ন্ত্রণ' : 'Privacy & Data Controls'}</span>
                </div>
                <p className="text-xs text-[#475569] max-w-2xl leading-relaxed">
                  {isBn
                    ? 'আপনি যেকোনো সময় স্ক্রিনিং সম্মতি প্রত্যাহার করতে পারেন, সংরক্ষিত স্ক্রিনিং ডেটা মুছে ফেলতে পারেন, অথবা আপনার সম্পূর্ণ অ্যাকাউন্ট ও আপলোডকৃত ফাইল মুছে ফেলতে পারেন।'
                    : 'Withdraw screening consent, erase your saved screening records, or permanently clear your account and uploaded files at any time.'}
                </p>
              </div>
              <MedicalButton
                variant="danger"
                size="sm"
                onClick={() => setDeleteModalOpen(true)}
                leftIcon={<Trash2 className="w-4 h-4" />}
              >
                {t('deleteData')}
              </MedicalButton>
            </div>
          </ClinicalCard>
        </div>
      )}

      {/* STORY / REPORT MODAL */}
      {isModalOpen && selectedRecord && (
        <StoryModal
          isOpen={isModalOpen}
          record={selectedRecord}
          onClose={handleCloseStory}
        />
      )}

      {/* DELETE DATA CONFIRMATION MODAL */}
      <AccessibleModal
        isOpen={deleteModalOpen}
        onClose={closeDeleteModal}
        title={isBn ? 'ব্যক্তিগত রেকর্ড মুছুন' : 'Delete personal records'}
        footer={
          deleteReceipt ? (
            <MedicalButton variant="primary" size="sm" onClick={closeDeleteModal}>
              {isBn ? 'বন্ধ করুন' : 'Close'}
            </MedicalButton>
          ) : (
            <>
              <MedicalButton
                variant="outline"
                size="sm"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                {isBn ? 'বাতিল করুন' : 'Cancel'}
              </MedicalButton>
              <MedicalButton
                variant="danger"
                size="sm"
                loading={deleting}
                onClick={handleConfirmDeleteData}
                disabled={!confirmUsername.trim()}
              >
                {isBn ? 'হ্যাঁ, মুছে ফেলুন' : 'Yes, Delete Records'}
              </MedicalButton>
            </>
          )
        }
      >
        {deleteReceipt ? (
          <div className="space-y-3 text-sm text-[#334155]">
            <p className="font-semibold text-[#12304A]">
              {isBn ? 'মুছে ফেলার রসিদ' : 'Deletion receipt'}
            </p>
            <ul className="list-disc pl-5 text-xs space-y-1">
              {Object.entries(deleteReceipt.deleted || {}).map(([key, value]) => (
                <li key={key}>{key.replaceAll('_', ' ')}: {value}</li>
              ))}
            </ul>
            <p className="font-semibold text-[#12304A]">
              {isBn ? 'যা থেকে গেছে' : 'What remains'}
            </p>
            <ul className="list-disc pl-5 text-xs space-y-1">
              {(deleteReceipt.retained || []).map((item) => (
                <li key={item.code}>{isBn ? item.bn : item.en}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-[#334155]">
            <p className="leading-relaxed">
              {isBn
                ? 'কী মুছবেন তা বেছে নিন। নিশ্চিত করতে আপনার ইউজারনেম লিখুন।'
                : 'Choose what to delete. Type your username to confirm.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={deleteScope === 'screening'}
                onClick={() => setDeleteScope('screening')}
                className={`px-3 py-2 rounded-lg text-xs font-bold border ${deleteScope === 'screening' ? 'bg-[#12304A] text-white border-[#12304A]' : 'border-[#E2E8F0]'}`}
              >
                {isBn ? 'স্ক্রিনিং ও রেকর্ড মুছুন' : 'Delete screening & care records'}
              </button>
              <button
                type="button"
                aria-pressed={deleteScope === 'account'}
                onClick={() => setDeleteScope('account')}
                className={`px-3 py-2 rounded-lg text-xs font-bold border ${deleteScope === 'account' ? 'bg-[#B91C1C] text-white border-[#B91C1C]' : 'border-[#E2E8F0]'}`}
              >
                {isBn ? 'অ্যাকাউন্টসহ সব মুছুন' : 'Delete records and account'}
              </button>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">{isBn ? 'ইউজারনেম' : 'Username'}</span>
              <input
                value={confirmUsername}
                onChange={(e) => setConfirmUsername(e.target.value)}
                autoComplete="username"
                placeholder={userIdentifier}
                className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] px-3"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">{isBn ? 'পাসওয়ার্ড (Google অ্যাকাউন্টে খালি রাখুন)' : 'Password (leave blank for a Google account)'}</span>
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                autoComplete="current-password"
                className="w-full min-h-[44px] rounded-xl border border-[#E2E8F0] px-3"
              />
            </label>
            <MedicalButton
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  await API.post('/api/patient/consent/withdraw');
                  setWithdrawNote(
                    isBn
                      ? 'সম্মতি প্রত্যাহার হয়েছে। নতুন স্ক্রিনিং চালাতে আবার সম্মতি দিতে হবে।'
                      : 'Consent is withdrawn. A new screening needs a new agreement.'
                  );
                } catch (err) {
                  setError(getApiError(err, 'Could not withdraw consent.'));
                }
              }}
            >
              {isBn ? 'শুধু সম্মতি প্রত্যাহার' : 'Withdraw consent only'}
            </MedicalButton>
            {withdrawNote && <p className="text-sm text-[#0F766E]">{withdrawNote}</p>}
          </div>
        )}
      </AccessibleModal>

      <DocumentPreviewModal
        open={Boolean(docPreview)}
        onClose={() => setDocPreview(null)}
        userId={docPreview?.userId}
        docKind={docPreview?.docKind}
        title={docPreview?.title || ''}
        subtitle={docPreview?.subtitle || ''}
        isBn={isBn}
      />
    </PageContainer>
  );
}

export default Dashboard;
