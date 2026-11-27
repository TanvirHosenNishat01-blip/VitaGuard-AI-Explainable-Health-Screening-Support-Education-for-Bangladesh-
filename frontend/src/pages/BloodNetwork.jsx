import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  Filter,
  HeartHandshake,
  Info,
  PlusCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import API from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import AlertBanner from '../components/ui/AlertBanner';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DISTRICTS = [
  { id: 'ALL', en: 'All Divisions / Cities', bn: 'সব বিভাগ / শহর' },
  { id: 'Dhaka', en: 'Dhaka', bn: 'ঢাকা' },
  { id: 'Chittagong', en: 'Chattogram', bn: 'চট্টগ্রাম' },
  { id: 'Sylhet', en: 'Sylhet', bn: 'সিলেট' },
  { id: 'Rajshahi', en: 'Rajshahi', bn: 'রাজশাহী' },
  { id: 'Khulna', en: 'Khulna', bn: 'খুলনা' },
  { id: 'Barishal', en: 'Barishal', bn: 'বরিশাল' },
  { id: 'Rangpur', en: 'Rangpur', bn: 'রংপুর' },
  { id: 'Mymensingh', en: 'Mymensingh', bn: 'ময়মনসিংহ' },
];

// Educational packed-RBC theoretical ABO/Rh compatibility (always requires hospital cross-match)
const RBC_COMPATIBILITY = {
  'O-': {
    receiveFrom: ['O-'],
    donateTo: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    tagEn: 'Universal Packed-RBC Donor (Emergency Type)',
    tagBn: 'সর্বজনীন লোহিত কণিকা (RBC) দাতা গ্রুপ',
  },
  'O+': {
    receiveFrom: ['O-', 'O+'],
    donateTo: ['O+', 'A+', 'B+', 'AB+'],
    tagEn: 'High-demand Rh-positive donor group',
    tagBn: 'সবচেয়ে বেশি চাহিদাসম্পন্ন Rh-পজিটিভ গ্রুপ',
  },
  'A-': {
    receiveFrom: ['O-', 'A-'],
    donateTo: ['A-', 'A+', 'AB-', 'AB+'],
    tagEn: 'Rh-negative A group (scarcer supply)',
    tagBn: 'Rh-নেগেটিভ A গ্রুপ (তুলনামূলক দুর্লভ)',
  },
  'A+': {
    receiveFrom: ['O-', 'O+', 'A-', 'A+'],
    donateTo: ['A+', 'AB+'],
    tagEn: 'Common ABO Rh-positive group',
    tagBn: 'প্রচলিত Rh-পজিটিভ A গ্রুপ',
  },
  'B-': {
    receiveFrom: ['O-', 'B-'],
    donateTo: ['B-', 'B+', 'AB-', 'AB+'],
    tagEn: 'Rh-negative B group (scarcer supply)',
    tagBn: 'Rh-নেগেটিভ B গ্রুপ (তুলনামূলক দুর্লভ)',
  },
  'B+': {
    receiveFrom: ['O-', 'O+', 'B-', 'B+'],
    donateTo: ['B+', 'AB+'],
    tagEn: 'Widely prevalent in South Asia / Bangladesh',
    tagBn: 'বাংলাদেশ ও দক্ষিণ এশিয়ায় অত্যন্ত প্রচলিত গ্রুপ',
  },
  'AB-': {
    receiveFrom: ['O-', 'A-', 'B-', 'AB-'],
    donateTo: ['AB-', 'AB+'],
    tagEn: 'Rarest ABO/Rh group in many populations',
    tagBn: 'অন্যতম দুর্লভ রক্তের গ্রুপ',
  },
  'AB+': {
    receiveFrom: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    donateTo: ['AB+'],
    tagEn: 'Universal Packed-RBC Recipient',
    tagBn: 'সর্বজনীন লোহিত কণিকা (RBC) গ্রহীতা গ্রুপ',
  },
};

function districtMatches(rowDist, selectedDist) {
  if (!selectedDist || selectedDist === 'ALL') return true;
  const r = String(rowDist || '').trim().toLowerCase();
  const s = String(selectedDist || '').trim().toLowerCase();
  if (s === 'chittagong' || s === 'chattogram') return r === 'chittagong' || r === 'chattogram';
  if (s === 'barisal' || s === 'barishal') return r === 'barisal' || r === 'barishal';
  return r === s;
}

function BloodNetwork() {
  const { t, lang } = useLanguage();
  const isBn = lang === 'bn';
  const { user } = useAuth();
  const role = String(user?.role || localStorage.getItem('userRole') || '').toLowerCase();
  const staff = ['admin', 'doctor'].includes(role);

  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'donors' | 'guide' | 'create'
  const [requests, setRequests] = useState([]);
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);

  const [filterGroup, setFilterGroup] = useState('ALL');
  const [filterDistrict, setFilterDistrict] = useState('ALL');
  const [filterUrgency, setFilterUrgency] = useState('ALL');
  const [selectedGuideGroup, setSelectedGuideGroup] = useState('B+');

  const [bloodGroup, setBloodGroup] = useState('O+');
  const [units, setUnits] = useState(1);
  const [hospital, setHospital] = useState('Synthetic Clinic A');
  const [locations, setLocations] = useState([
    { label: 'Synthetic Clinic A', district: 'Dhaka' },
    { label: 'Synthetic Clinic B', district: 'Chittagong' },
    { label: 'Synthetic Ward C', district: 'Sylhet' },
    { label: 'Synthetic Ward D', district: 'Rajshahi' },
    { label: 'Synthetic Center E', district: 'Khulna' },
    { label: 'Synthetic Center F', district: 'Barishal' },
    { label: 'Synthetic Unit G', district: 'Rangpur' },
    { label: 'Synthetic Unit H', district: 'Mymensingh' },
  ]);
  const [urgency, setUrgency] = useState('routine');
  const [mine, setMine] = useState([]);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const [donorGroup, setDonorGroup] = useState('O+');
  const [donorDistrict, setDonorDistrict] = useState('Dhaka');
  const [donorOptIn, setDonorOptIn] = useState(false);
  const [donorShare, setDonorShare] = useState(false);
  const [matches, setMatches] = useState({});

  const urgencyLabel = (value) => {
    const key = String(value || '').toLowerCase();
    const labels = isBn
      ? { routine: 'সাধারণ', priority: 'জরুরি', urgent: 'জরুরি', critical: 'অতি জরুরি' }
      : { routine: 'Routine', priority: 'Priority', urgent: 'Urgent', critical: 'Critical' };
    return labels[key] || value;
  };

  const urgencyBadgeClass = (value) => {
    const key = String(value || '').toLowerCase();
    if (key === 'critical') return 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]';
    if (key === 'urgent' || key === 'priority') return 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]';
    return 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]';
  };

  const statusLabel = (row) => {
    const key = String(row.status || '').toLowerCase();
    const labels = isBn
      ? {
        draft: 'খসড়া',
        submitted: 'জমা (সিমুলেশন)',
        under_review: 'পর্যালোচনায়',
        matched: 'মিল পাওয়া গেছে (সিমুলেশন)',
        closed: 'সম্পন্ন / বন্ধ',
        cancelled: 'বাতিল',
      }
      : {
        draft: 'Draft',
        submitted: 'Submitted (Simulated)',
        under_review: 'Under Review',
        matched: 'Matched (Simulated)',
        closed: 'Closed',
        cancelled: 'Cancelled',
      };
    return labels[key] || row.status_label || row.status;
  };

  const districtDisplay = (dist) => {
    const found = DISTRICTS.find((d) => districtMatches(dist, d.id) && d.id !== 'ALL');
    if (!found) return dist;
    return isBn ? found.bn : found.en;
  };

  const fetchRequests = async () => {
    try {
      const res = await API.get('/api/blood/requests');
      setRequests(res.data.requests || []);
    } catch {
      // ignore transient error
    }
  };

  const fetchDonors = async () => {
    try {
      const res = await API.get('/api/blood/donors');
      setDonors(res.data.donors || []);
    } catch {
      // ignore transient error
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchDonors();
    API.get('/api/blood/locations')
      .then((res) => {
        if (res.data.locations?.length) setLocations(res.data.locations);
      })
      .catch(() => {});

    if (localStorage.getItem('token') || localStorage.getItem('access_token')) {
      API.get('/api/blood/requests/mine')
        .then((res) => setMine(res.data.requests || []))
        .catch(() => setMine([]));
      if (role === 'patient') {
        API.get('/api/blood/donor-profile')
          .then((res) => {
            setDonorOptIn(Boolean(res.data.opt_in));
            setDonorShare(Boolean(res.data.share_contact));
            if (res.data.blood_group) setDonorGroup(res.data.blood_group);
            if (res.data.district) setDonorDistrict(res.data.district);
          })
          .catch(() => {});
      }
    }
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');
    try {
      await API.post('/api/blood/requests', {
        blood_group: bloodGroup,
        units_needed: parseInt(units, 10),
        location_label: hospital,
        urgency,
        synthetic_only: true,
      });
      setNotice(
        isBn
          ? 'সিমুলেটেড রক্তের অনুরোধ সফলভাবে সংরক্ষিত হয়েছে (কোনো হাসপাতালে বার্তা পাঠানো হয়নি)।'
          : 'Simulated blood request saved cleanly (no real hospital was contacted).',
      );
      setActiveTab('requests');
      fetchRequests();
      if (localStorage.getItem('token') || localStorage.getItem('access_token')) {
        const mineRes = await API.get('/api/blood/requests/mine');
        setMine(mineRes.data.requests || []);
      }
    } catch (err) {
      setFormError(err.response?.data?.detail || (isBn ? 'অনুরোধটি সেভ হয়নি।' : 'The simulated request was not saved.'));
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = useMemo(
    () =>
      requests.filter((r) => {
        if (filterGroup !== 'ALL' && r.blood_group !== filterGroup) return false;
        if (!districtMatches(r.district, filterDistrict)) return false;
        if (filterUrgency !== 'ALL') {
          const u = String(r.urgency || '').toLowerCase();
          if (filterUrgency === 'urgent' && !['urgent', 'priority'].includes(u)) return false;
          if (filterUrgency !== 'urgent' && u !== filterUrgency) return false;
        }
        return true;
      }),
    [requests, filterGroup, filterDistrict, filterUrgency],
  );

  const activeDonors = useMemo(
    () => donors.filter((item) => item.availability !== 'unavailable'),
    [donors],
  );

  const filteredDonors = useMemo(
    () =>
      donors.filter((d) => {
        if (filterGroup !== 'ALL' && d.blood_group !== filterGroup) return false;
        if (!districtMatches(d.district, filterDistrict)) return false;
        return true;
      }),
    [donors, filterGroup, filterDistrict],
  );

  const criticalCount = useMemo(
    () => requests.filter((r) => ['critical', 'urgent', 'priority'].includes(String(r.urgency || '').toLowerCase())).length,
    [requests],
  );

  const compatInfo = RBC_COMPATIBILITY[selectedGuideGroup] || RBC_COMPATIBILITY['O+'];
  const createCompat = RBC_COMPATIBILITY[bloodGroup] || RBC_COMPATIBILITY['O+'];

  const resetFilters = () => {
    setFilterGroup('ALL');
    setFilterDistrict('ALL');
    setFilterUrgency('ALL');
  };

  return (
    <PageContainer className="space-y-6 py-8">
      {/* 1. HERO & SIMULATION GOVERNANCE CARD */}
      <ClinicalCard
        headingAs="h1"
        tone="critical"
        icon={Droplets}
        title={isBn ? 'ব্লাড নেটওয়ার্ক ও ট্রান্সফিউশন সচেতনতা (সিমুলেশন)' : 'Simulated Blood Coordination & Transfusion Literacy'}
        subtitle={
          isBn
            ? 'নিরাপদ রক্তদান প্রক্রিয়া, রক্তের গ্রুপ সামঞ্জস্যতা এবং গোপনীয়তা-সুরক্ষিত সমন্বয় ডেমো। কোনো আসল রক্তদাতা নিয়োগ বা হাসপাতাল সংযোগ নয়।'
            : 'Privacy-preserving blood request workflow simulation, ABO/Rh compatibility literacy, and safe donation preparation. Not a live blood bank.'
        }
        headerAction={
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            {isBn ? '+ সিমুলেটেড অনুরোধ তৈরি করুন' : '+ New Simulated Request'}
          </button>
        }
      >
        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#12304A] tabular-nums">{requests.length}</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'সিমুলেটেড রক্তের অনুরোধ' : 'Simulated Blood Requests'}</p>
          </div>
          <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#DC2626] tabular-nums">{criticalCount}</p>
            <p className="text-xs text-[#991B1B]">{isBn ? 'জরুরি / অতি জরুরি ট্যাগ' : 'Priority / Critical Tagged'}</p>
          </div>
          <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#15803D] tabular-nums">{activeDonors.length}</p>
            <p className="text-xs text-[#166534]">{isBn ? 'সক্রিয় সিন্থেটিক দাতা (৮ বিভাগ)' : 'Active Synthetic Donors (8 Divs)'}</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#0F766E]">{isBn ? 'ফোন গোপন' : 'PII Masked'}</p>
            <p className="text-xs text-[#64748B]">{isBn ? '৪৮ ঘণ্টা ডুপ্লিকেট অডিট' : '48h Duplicate Audit Guard'}</p>
          </div>
        </div>

        <AlertBanner
          tone="warning"
          title={
            isBn
              ? 'সিমুলেশন সতর্কতা — প্রকৃত জরুরি অবস্থায় সরাসরি হাসপাতালের ব্লাড ব্যাংকে যোগাযোগ করুন'
              : 'Simulated Demonstration — Contact Licensed Hospital Blood Banks in Real Emergencies'
          }
        >
          {isBn
            ? 'এই পাতাটি সফটওয়্যার প্রাইভেসি ও অডিট ওয়ার্কফ্লো প্রদর্শনের জন্য তৈরি। এখানে কোনো আসল রক্তদান বা হাসপাতাল সমন্বয় ঘটে না। বাস্তব প্রয়োজনে সংশ্লিষ্ট হাসপাতালের ট্রান্সফিউশন বিভাগ, বাংলাদেশ রেড ক্রিসেন্ট ব্লাড সেন্টার, সন্ধানী, বাঁধন বা কোয়ান্টাম ল্যাবে যোগাযোগ করুন।'
            : 'This workspace demonstrates privacy-safe workflow governance (contact masking, 48-hour deterministic duplicate flagging, and role moderation). No real blood donation or hospital dispatch occurs here.'}
        </AlertBanner>

        {(notice || formError) && (
          <div
            className={`mt-3 rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center justify-between ${
              formError
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
            }`}
          >
            <span>{formError || notice}</span>
            <button
              type="button"
              onClick={() => {
                setNotice('');
                setFormError('');
              }}
              className="underline ml-3"
            >
              {isBn ? 'বন্ধ করুন' : 'Dismiss'}
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-2">
          {[
            { id: 'requests', icon: Activity, en: `Requests (${requests.length})`, bn: `অনুরোধ তালিকা (${requests.length})` },
            { id: 'donors', icon: Users, en: `Synthetic Donors (${donors.length})`, bn: `সিন্থেটিক দাতা (${donors.length})` },
            { id: 'guide', icon: HeartHandshake, en: 'ABO Compatibility & Safety Guide', bn: 'রক্তের গ্রুপ সামঞ্জস্যতা ও নিরাপত্তা গাইড' },
            { id: 'create', icon: PlusCircle, en: 'New Simulated Request', bn: 'নতুন সিমুলেটেড অনুরোধ' },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-[#12304A] text-white border-[#12304A] shadow-xs'
                    : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#12304A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {isBn ? tab.bn : tab.en}
              </button>
            );
          })}
        </div>
      </ClinicalCard>

      {/* PATIENT DONOR PREFERENCE PANEL (SIGNED-IN PATIENT ONLY) */}
      {role === 'patient' && (
        <ClinicalCard
          padding="sm"
          title={isBn ? 'আপনার সিমুলেটেড রক্তদাতা সম্মতি সেটিংস' : 'Your Simulated Donor Privacy & Opt-In Preference'}
          subtitle={
            isBn
              ? 'ফোন নম্বর কখনোই প্রকাশ করা হয় না এবং পাবলিক সিন্থেটিক তালিকায় আপনার আসল অ্যাকাউন্ট যোগ হয় না।'
              : 'Phone numbers stay strictly hidden and real patient accounts are never exposed on the public donor directory.'
          }
        >
          <form
            className="flex flex-wrap items-end gap-4 text-xs"
            onSubmit={async (event) => {
              event.preventDefault();
              try {
                await API.put('/api/blood/donor-profile', {
                  opt_in: donorOptIn,
                  blood_group: donorGroup,
                  district: donorDistrict,
                  share_contact: donorShare,
                });
                setNotice(isBn ? 'দাতার পছন্দ সেভ হয়েছে (এটি ব্লাড ব্যাংক নিবন্ধন নয়)।' : 'Preference saved. This is not a real blood-bank registration.');
                setFormError('');
              } catch (err) {
                setFormError(err.response?.data?.detail || 'Donor preference was not saved.');
              }
            }}
          >
            <label className="inline-flex items-center gap-2 font-medium text-[#12304A]">
              <input type="checkbox" checked={donorOptIn} onChange={(e) => setDonorOptIn(e.target.checked)} className="rounded" />
              {isBn ? 'সিমুলেটেড দাতা হতে সম্মত' : 'Opt in as simulated donor'}
            </label>
            <label className="inline-flex items-center gap-2 font-medium text-[#12304A]">
              <input type="checkbox" checked={donorShare} onChange={(e) => setDonorShare(e.target.checked)} className="rounded" />
              {isBn ? 'মিলের ক্ষেত্রে কেবল নাম দেখান (ফোন নয়)' : 'Allow name-only visibility on matches (never phone)'}
            </label>
            <div>
              <span className="block text-[11px] font-semibold text-[#64748B] mb-1">{isBn ? 'গ্রুপ' : 'Group'}</span>
              <select value={donorGroup} onChange={(e) => setDonorGroup(e.target.value)} className="border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 font-bold">
                {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#64748B] mb-1">{isBn ? 'জেলা' : 'District'}</span>
              <select value={donorDistrict} onChange={(e) => setDonorDistrict(e.target.value)} className="border border-[#CBD5E1] rounded-lg px-2.5 py-1.5">
                {DISTRICTS.filter((d) => d.id !== 'ALL').map((d) => (
                  <option key={d.id} value={d.id}>{isBn ? d.bn : d.en}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="px-3.5 py-1.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold">
              {isBn ? 'পছন্দ সংরক্ষণ করুন' : 'Save Preference'}
            </button>
          </form>
        </ClinicalCard>
      )}

      {/* SHARED FILTER BAR FOR REQUESTS & DONORS */}
      {(activeTab === 'requests' || activeTab === 'donors') && (
        <ClinicalCard padding="sm">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#12304A]">
                <Filter className="w-3.5 h-3.5 text-[#DC2626]" />
                <span>{isBn ? 'রক্তের গ্রুপ অনুযায়ী ফিল্টার:' : 'Filter by Blood Group:'}</span>
              </div>
              {(filterGroup !== 'ALL' || filterDistrict !== 'ALL' || filterUrgency !== 'ALL') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline"
                >
                  <RotateCcw className="w-3 h-3" />
                  {isBn ? 'ফিল্টার রিসেট' : 'Reset filters'}
                </button>
              )}
            </div>

            {/* Blood Group Pills */}
            <div className="flex flex-wrap gap-1.5">
              {['ALL', ...BLOOD_GROUPS].map((bg) => {
                const active = filterGroup === bg;
                return (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setFilterGroup(bg)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-[#DC2626] text-white border-[#DC2626]'
                        : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:border-[#FECACA]'
                    }`}
                  >
                    {bg === 'ALL' ? (isBn ? 'সব গ্রুপ' : 'All Groups') : bg}
                  </button>
                );
              })}
            </div>

            {/* District & Urgency Dropdowns */}
            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#F1F5F9] text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#64748B]">{isBn ? 'বিভাগ / শহর:' : 'Division / City:'}</span>
                <select
                  value={filterDistrict}
                  onChange={(e) => setFilterDistrict(e.target.value)}
                  className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-semibold text-[#12304A]"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>{isBn ? d.bn : d.en}</option>
                  ))}
                </select>
              </div>

              {activeTab === 'requests' && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#64748B]">{isBn ? 'জরুরি মাত্রা:' : 'Priority:'}</span>
                  <select
                    value={filterUrgency}
                    onChange={(e) => setFilterUrgency(e.target.value)}
                    className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg font-semibold text-[#12304A]"
                  >
                    <option value="ALL">{isBn ? 'সব মাত্রা' : 'All Priorities'}</option>
                    <option value="critical">{isBn ? 'অতি জরুরি (Critical)' : 'Critical'}</option>
                    <option value="urgent">{isBn ? 'জরুরি (Priority / Urgent)' : 'Priority / Urgent'}</option>
                    <option value="routine">{isBn ? 'সাধারণ (Routine)' : 'Routine'}</option>
                  </select>
                </div>
              )}

              <span className="text-[#64748B] ml-auto">
                {activeTab === 'requests'
                  ? (isBn ? `${filteredRequests.length}টি অনুরোধ পাওয়া গেছে` : `${filteredRequests.length} requests shown`)
                  : (isBn ? `${filteredDonors.length}টি সিন্থেটিক প্রোফাইল` : `${filteredDonors.length} synthetic profiles`)}
              </span>
            </div>
          </div>
        </ClinicalCard>
      )}

      {/* TAB 1: SIMULATED REQUESTS BOARD */}
      {activeTab === 'requests' && (
        filteredRequests.length === 0 ? (
          <ClinicalCard title={isBn ? 'এই ফিল্টারে কোনো সিমুলেটেড অনুরোধ নেই' : 'No Simulated Requests Match Filters'}>
            <p className="text-sm text-[#475569]">
              {isBn
                ? 'অন্য রক্তের গ্রুপ বা শহর নির্বাচন করুন অথবা নতুন একটি সিমুলেটেড অনুরোধ তৈরি করে ওয়ার্কফ্লো পরীক্ষা করুন।'
                : 'Select another blood group or city, or create a new simulated request to test the workflow.'}
            </p>
          </ClinicalCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRequests.map((r) => {
              const compat = RBC_COMPATIBILITY[r.blood_group];
              const isMine = mine.some((item) => item.id === r.id);

              return (
                <ClinicalCard key={r.id} padding="sm" className="flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 bg-[#DC2626] text-white text-sm font-black rounded-xl shadow-xs">
                          {r.blood_group}
                        </span>
                        <span className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full border uppercase ${urgencyBadgeClass(r.urgency)}`}>
                          {urgencyLabel(r.urgency)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F8FAFC] text-[#12304A] border border-[#E2E8F0]">
                          {r.units_needed} {isBn ? 'ব্যাগ / ইউনিট' : 'unit(s)'}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-[#64748B]">
                        {r.synthetic_request_id || `SIM-${r.id}`}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-[#12304A] mt-3">
                      {r.location_label || r.hospital_name}
                    </h4>
                    <p className="text-xs text-[#475569] mt-0.5">
                      📍 {districtDisplay(r.district)} · <span className="font-semibold text-[#0F766E]">{statusLabel(r)}</span>
                    </p>

                    {r.suspicious && (
                      <div className="mt-2 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-1.5 text-[11px] text-[#92400E] flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isBn
                            ? `৪৮ ঘণ্টার ডুপ্লিকেট চেক: অনুরোধ #${r.duplicate_of_id}-এর সাথে মিলেছে (অ্যাডমিন রিভিউ ফ্ল্যাগ)`
                            : `48h duplicate detector: matches #${r.duplicate_of_id} (flagged for admin review)`}
                        </span>
                      </div>
                    )}

                    {/* Compatible RBC Donor Hint */}
                    {compat && (
                      <div className="mt-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-xs">
                        <span className="text-[#64748B]">
                          {isBn ? 'তাত্ত্বিক সামঞ্জস্যপূর্ণ RBC দাতা গ্রুপ: ' : 'Theoretical compatible RBC groups: '}
                        </span>
                        <span className="font-bold text-[#12304A]">{compat.receiveFrom.join(', ')}</span>
                        <span className="block text-[11px] text-[#64748B] mt-0.5">
                          {isBn ? '* ল্যাবরেটরি ক্রস-ম্যাচিং বাধ্যতামূলক' : '* Hospital laboratory cross-match mandatory'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Timestamp, Privacy status & Actions */}
                  <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-[11px] text-[#64748B] flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{r.requested_date || (r.created_at ? String(r.created_at).slice(0, 10) : '')}</span>
                      <span>·</span>
                      <span>{isBn ? `যোগাযোগ: ${r.contact_number === 'not collected' ? 'সংগ্রহ করা হয়নি' : r.contact_number}` : `Contact: ${r.contact_number}`}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {staff && (
                        <select
                          aria-label="Simulated status"
                          defaultValue=""
                          onChange={async (event) => {
                            const status = event.target.value;
                            if (!status) return;
                            try {
                              await API.post(`/api/blood/requests/${r.id}/status`, { status, note: 'Simulated review' });
                              fetchRequests();
                            } catch (err) {
                              setFormError(err.response?.data?.detail || 'Status was not changed.');
                            }
                          }}
                          className="px-2 py-1 bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-bold rounded-lg"
                        >
                          <option value="">{isBn ? 'স্ট্যাটাস পরিবর্তন' : 'Update status'}</option>
                          <option value="under_review">Under Review</option>
                          <option value="matched">Matched (Simulated)</option>
                          <option value="closed">Closed</option>
                        </select>
                      )}

                      {isMine && (
                        <button
                          type="button"
                          onClick={async () => {
                            const response = await API.get(`/api/blood/requests/${r.id}/matches`);
                            setMatches((current) => ({ ...current, [r.id]: response.data }));
                          }}
                          className="px-2.5 py-1 bg-[#F0FDFA] text-[#0F766E] font-bold rounded-lg border border-[#99F6E4]"
                        >
                          {isBn ? 'সম্ভাব্য মিল দেখুন' : 'Check matches'}
                        </button>
                      )}

                      {role === 'patient' && !isMine && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const response = await API.post(`/api/blood/requests/${r.id}/interest`);
                              setNotice(
                                isBn
                                  ? 'সিমুলেটেড আগ্রহ অডিট লগে রেকর্ড হয়েছে (কোনো ফোন নম্বর শেয়ার হয়নি)।'
                                  : (response.data.reason_en || 'Simulated interest recorded.'),
                              );
                            } catch (err) {
                              setFormError(err.response?.data?.detail || 'Interest was not recorded.');
                            }
                          }}
                          className="px-2.5 py-1 bg-white text-[#12304A] font-bold rounded-lg border border-[#CBD5E1] hover:bg-[#F8FAFC]"
                        >
                          {isBn ? 'আগ্রহ জানান' : 'Record interest'}
                        </button>
                      )}

                      {isMine && ['draft', 'submitted', 'under_review'].includes(r.status) && (
                        <button
                          type="button"
                          onClick={async () => {
                            await API.post(`/api/blood/requests/${r.id}/cancel`);
                            fetchRequests();
                            const mineRes = await API.get('/api/blood/requests/mine');
                            setMine(mineRes.data.requests || []);
                          }}
                          className="px-2.5 py-1 bg-[#FEF2F2] text-[#B91C1C] font-bold rounded-lg border border-[#FECACA]"
                        >
                          {isBn ? 'বাতিল' : 'Cancel'}
                        </button>
                      )}
                    </div>

                    {matches[r.id] && (
                      <div className="w-full mt-2 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] p-2.5 text-[11px] text-[#115E59]">
                        <strong>{(matches[r.id].matches || []).length}</strong>{' '}
                        {isBn ? 'জন সম্মতি দেওয়া সিমুলেটেড দাতা পাওয়া গেছে (ফোন গোপন)। ' : 'consented donor(s) matched (phone hidden). '}
                        {isBn ? matches[r.id].disclaimer_bn : matches[r.id].disclaimer_en}
                      </div>
                    )}
                  </div>
                </ClinicalCard>
              );
            })}
          </div>
        )
      )}

      {/* TAB 2: SYNTHETIC DONORS DIRECTORY */}
      {activeTab === 'donors' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDonors.map((d) => {
              const isAvail = d.availability === 'available';
              const isUnavail = d.availability === 'unavailable';
              return (
                <ClinicalCard key={d.id} padding="sm" className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569]">
                        {isBn ? 'সিন্থেটিক ডেমো প্রোফাইল' : 'Synthetic Demo Profile'}
                      </span>
                      <h4 className="text-sm font-bold text-[#12304A] mt-1.5">{d.name}</h4>
                      <p className="text-[11px] text-[#64748B]">
                        {isBn ? 'আসল ব্যক্তি নন · কোনো ফোন নম্বর সংরক্ষিত নেই' : 'Not a real person · Zero contact details stored'}
                      </p>
                    </div>
                    <span className="px-3 py-1.5 bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] text-sm font-black rounded-xl">
                      {d.blood_group}
                    </span>
                  </div>

                  <div className="pt-2.5 border-t border-[#E2E8F0] space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#475569]">📍 {districtDisplay(d.district)} · {d.location_label}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          isAvail
                            ? 'bg-[#DCFCE7] text-[#166534]'
                            : isUnavail
                              ? 'bg-[#F1F5F9] text-[#64748B]'
                              : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {isAvail
                          ? (isBn ? 'উপলব্ধ (সিমুলেশন)' : 'Available')
                          : isUnavail
                            ? (isBn ? 'বিরতি চলছে (<৯০ দিন)' : 'Cooldown (<90d)')
                            : (isBn ? 'সীমিত সময়' : 'Limited')}
                      </span>
                    </div>
                    {d.last_simulated_window && (
                      <p className="text-[11px] text-[#64748B]">
                        {isBn ? `সিমুলেটেড ব্যবধান: ${d.last_simulated_window}` : `Simulated interval: ${d.last_simulated_window}`}
                      </p>
                    )}
                  </div>
                </ClinicalCard>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE ABO/Rh COMPATIBILITY & SAFE DONATION GUIDE */}
      {activeTab === 'guide' && (
        <div className="space-y-6">
          <ClinicalCard
            tone="navy"
            icon={HeartHandshake}
            title={isBn ? 'ইন্টারঅ্যাক্টিভ রক্তের গ্রুপ সামঞ্জস্যতা চার্ট (Packed RBC)' : 'Interactive ABO & Rh Blood Compatibility Explorer (Packed RBC)'}
            subtitle={
              isBn
                ? 'যেকোনো রক্তের গ্রুপে ক্লিক করে দেখুন সাধারণভাবে কোন গ্রুপ থেকে লোহিত কণিকা নেওয়া বা দেওয়া যায়—এবং কেন ল্যাব ক্রস-ম্যাচিং অপরিহার্য।'
                : 'Select any blood group below to explore theoretical red-cell compatibility and understand mandatory hospital cross-matching.'
            }
          >
            <div className="flex flex-wrap gap-2 mb-5">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  key={`guide-${bg}`}
                  type="button"
                  onClick={() => setSelectedGuideGroup(bg)}
                  className={`px-4 py-2 rounded-xl text-sm font-black border transition-all ${
                    selectedGuideGroup === bg
                      ? 'bg-[#DC2626] text-white border-[#DC2626] shadow-sm scale-105'
                      : 'bg-white text-[#12304A] border-[#CBD5E1] hover:border-[#DC2626]'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base sm:text-lg font-bold text-[#12304A]">
                  {isBn ? `নির্বাচিত রক্তের গ্রুপ: ${selectedGuideGroup}` : `Selected Blood Group: ${selectedGuideGroup}`}
                </h4>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#E0F2FE] text-[#0369A1]">
                  {isBn ? compatInfo.tagBn : compatInfo.tagEn}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-white border border-[#BBF7D0] p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#166534]">
                    {isBn ? `${selectedGuideGroup} রোগী যাঁদের থেকে লোহিত কণিকা (RBC) নিতে পারেন` : `${selectedGuideGroup} Recipient Can Receive Packed RBC From`}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {compatInfo.receiveFrom.map((g) => (
                      <span key={`rec-${g}`} className="px-3 py-1 rounded-lg bg-[#DCFCE7] text-[#14532D] font-black text-sm">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-[#BFDBFE] p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#1D4ED8]">
                    {isBn ? `${selectedGuideGroup} দাতা যাঁদের লোহিত কণিকা (RBC) দিতে পারেন` : `${selectedGuideGroup} Donor Can Donate Packed RBC To`}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {compatInfo.donateTo.map((g) => (
                      <span key={`don-${g}`} className="px-3 py-1 rounded-lg bg-[#DBEAFE] text-[#1E3A8A] font-black text-sm">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-xs text-[#92400E] flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {isBn
                    ? 'গুরুত্বপূর্ণ চিকিৎসা সতর্কতা: উপরের তালিকাটি কেবল ABO ও Rh অ্যান্টিজেনের তাত্ত্বিক শিক্ষা। বাস্তবে রক্ত পরিসঞ্চালনের আগে অনুমোদিত ব্লাড ব্যাংকে মাইনর অ্যান্টিবডি Cross-Matching এবং বাধ্যতামূলক ৫টি সংক্রামক রোগের স্ক্রিনিং (Hepatitis B, Hepatitis C, HIV, Syphilis ও Malaria) ছাড়া কখনোই রক্ত দেওয়া হয় না। এছাড়া প্লাজমা (Plasma) বা প্লেটলেটের সামঞ্জস্যতা লোহিত কণিকার চেয়ে ভিন্ন হতে পারে।'
                    : 'Critical Transfusion Rule: Theoretical ABO/Rh charts NEVER replace hospital blood-bank Major/Minor Cross-Matching and mandatory 5-marker infectious screening (HBV, HCV, HIV, Syphilis, Malaria). Fresh Frozen Plasma compatibility follows the reverse ABO pattern.'}
                </p>
              </div>
            </div>
          </ClinicalCard>

          {/* Safe Donation Readiness & Real Emergency Directory */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ClinicalCard
              tone="teal"
              icon={ShieldCheck}
              title={isBn ? 'রক্তদানের সাধারণ যোগ্যতা ও প্রস্তুতি (শিক্ষামূলক)' : 'General Blood Donor Readiness Checklist (Educational)'}
            >
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#334155]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{isBn ? 'বয়স সাধারণত ১৮ থেকে ৬০ বছর এবং শারীরিক ওজন ন্যূনতম ৪৫–৫০ কেজি (ব্লাড ব্যাংকের মানদণ্ড অনুযায়ী)।' : 'Typical age 18–60 years and body weight >= 45–50 kg (verified by blood bank physician).'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{isBn ? 'হিমোগ্লোবিন মাত্রা কমপক্ষে ১২.৫–১৩.০ g/dL এবং দুইবার পূর্ণ রক্তদানের মাঝে অন্তত ৩–৪ মাসের (৯০–১২০ দিন) ব্যবধান।' : 'Hemoglobin >= 12.5–13.0 g/dL and at least 90–120 days since previous whole-blood donation.'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{isBn ? 'রক্তদানের আগের রাতে পর্যাপ্ত ঘুম, খালি পেটে রক্ত না দেওয়া (হালকা খাবার ও প্রচুর পানি পান) এবং রক্তদানের পর ১৫ মিনিট বিশ্রাম।' : 'Adequate sleep the night before, never donate on an empty stomach, hydrate well, and rest 15 minutes afterward.'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <span>{isBn ? 'জ্বর, অ্যান্টিবায়োটিক সেবন, গর্ভাবস্থা, সাম্প্রতিক বড় অস্ত্রোপচার বা অনিয়ন্ত্রিত রক্তচাপ/ডায়াবেটিস থাকলে রক্তদান থেকে বিরত থাকুন।' : 'Defer donation during fever, active antibiotic use, pregnancy, recent surgery, or uncontrolled blood pressure/insulin-treated diabetes.'}</span>
                </li>
              </ul>
            </ClinicalCard>

            <ClinicalCard
              tone="muted"
              icon={Info}
              title={isBn ? 'বাস্তব জরুরি প্রয়োজনে বাংলাদেশে কোথায় যোগাযোগ করবেন' : 'Where to Turn in Real-World Blood Emergencies in Bangladesh'}
            >
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed mb-3">
                {isBn
                  ? 'ভিটাগার্ড কোনো ব্লাড ব্যাংক নয়। প্রকৃত রোগীর জন্য রক্তের প্রয়োজন হলে নিচের স্বীকৃত মাধ্যমগুলোতে সরাসরি যোগাযোগ করুন:'
                  : 'VitaGuard does not broker real blood donations. For actual clinical transfusion needs, contact licensed institutions directly:'}
              </p>
              <ul className="space-y-2 text-xs text-[#475569]">
                <li>• <strong>{isBn ? 'ভর্তি থাকা হাসপাতালের ট্রান্সফিউশন মেডিসিন / ব্লাড ব্যাংক বিভাগ' : 'Admitting Hospital Transfusion Medicine Department'}</strong></li>
                <li>• <strong>{isBn ? 'বাংলাদেশ রেড ক্রিসেন্ট ব্লাড সেন্টার' : 'Bangladesh Red Crescent Society Blood Centers'}</strong> (Mohammadpur, Holy Family & Divisional Centers)</li>
                <li>• <strong>{isBn ? 'সন্ধানী (Sandhani) ও বাঁধন (Badhan)' : 'Sandhani & Badhan Voluntary Units'}</strong> (Medical College & University voluntary units)</li>
                <li>• <strong>{isBn ? 'কোয়ান্টাম ল্যাব (শান্তিনগর, ঢাকা)' : 'Quantum Blood Lab'}</strong> (Component separation: Packed RBC, Platelet, FFP)</li>
              </ul>
              <Link
                to="/hospitals"
                className="inline-block mt-4 text-xs font-bold text-[#0E7490] hover:underline"
              >
                {isBn ? 'হাসপাতাল ডিরেক্টরি ও হটলাইন দেখুন →' : 'Open Hospital Directory & Hotlines →'}
              </Link>
            </ClinicalCard>
          </div>
        </div>
      )}

      {/* TAB 4: CREATE NEW SIMULATED REQUEST */}
      {activeTab === 'create' && (
        <ClinicalCard
          tone="navy"
          icon={PlusCircle}
          title={isBn ? 'নতুন সিমুলেটেড রক্তের অনুরোধ তৈরি করুন' : 'Create a Simulated Blood Coordination Request'}
          subtitle={
            isBn
              ? 'কোনো ফোন নম্বর সংগ্রহ করা হয় না। ৪৮ ঘণ্টার মধ্যে একই গ্রুপ ও সিন্থেটিক লোকেশনে অনুরোধ দিলে স্বয়ংক্রিয় ডুপ্লিকেট ফ্ল্যাগ পরীক্ষা করতে পারবেন।'
              : 'Zero phone numbers collected in synthetic mode. Submitting the same group and synthetic facility within 48h demonstrates deterministic duplicate flagging.'
          }
          className="max-w-2xl mx-auto"
        >
          <form onSubmit={handleCreateRequest} className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-[#12304A] mb-1" htmlFor="blood-group">
                  {isBn ? 'প্রয়োজনীয় রক্তের গ্রুপ' : 'Required Blood Group'}
                </label>
                <select
                  id="blood-group"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-bold text-[#12304A]"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#12304A] mb-1" htmlFor="blood-units">
                  {isBn ? 'ইউনিট / ব্যাগ সংখ্যা (১–১০)' : 'Units Needed (1–10)'}
                </label>
                <input
                  id="blood-units"
                  type="number"
                  min="1"
                  max="10"
                  value={units}
                  onChange={(e) => setUnits(e.target.value)}
                  className="w-full px-3 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-bold text-[#12304A]"
                  required
                />
              </div>
            </div>

            {/* Live Compatibility Preview inside Form */}
            <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] p-3 text-xs text-[#115E59]">
              <strong>{isBn ? `${bloodGroup} গ্রহীতার জন্য তাত্ত্বিক সামঞ্জস্যপূর্ণ RBC গ্রুপ: ` : `Theoretical compatible RBC groups for ${bloodGroup}: `}</strong>
              {createCompat.receiveFrom.join(', ')}
            </div>

            <div>
              <label className="block font-bold text-[#12304A] mb-1" htmlFor="blood-location">
                {isBn ? 'সিন্থেটিক ডেমো হাসপাতাল / ওয়ার্ড (৮টি বিভাগ)' : 'Synthetic Demo Facility (All 8 Divisions)'}
              </label>
              <select
                id="blood-location"
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-[#12304A] font-medium"
              >
                {locations.map((place) => (
                  <option key={place.label} value={place.label}>
                    {place.label} · {districtDisplay(place.district)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#12304A] mb-1" htmlFor="blood-priority">
                {isBn ? 'অগ্রাধিকারের মাত্রা' : 'Simulated Priority Tier'}
              </label>
              <select
                id="blood-priority"
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl font-bold text-[#12304A]"
              >
                <option value="routine">{urgencyLabel('routine')}</option>
                <option value="priority">{urgencyLabel('priority')}</option>
                <option value="critical">{urgencyLabel('critical')}</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold rounded-xl shadow-xs transition-colors"
            >
              {loading
                ? (isBn ? 'সিমুলেশন সংরক্ষণ হচ্ছে...' : 'Saving simulation...')
                : (isBn ? 'সিমুলেটেড অনুরোধ জমা দিন' : 'Submit Simulated Request')}
            </button>
          </form>
        </ClinicalCard>
      )}
    </PageContainer>
  );
}

export default BloodNetwork;
