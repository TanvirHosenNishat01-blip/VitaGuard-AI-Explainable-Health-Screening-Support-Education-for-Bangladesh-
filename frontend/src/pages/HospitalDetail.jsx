import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Layers,
  MapPin,
  Phone,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import API from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import AlertBanner from '../components/ui/AlertBanner';

const DISTRICT_BN = {
  Dhaka: 'ঢাকা',
  Chattogram: 'চট্টগ্রাম',
  Sylhet: 'সিলেট',
  Barishal: 'বরিশাল',
  Gazipur: 'গাজীপুর',
  Rajshahi: 'রাজশাহী',
  Khulna: 'খুলনা',
  Rangpur: 'রংপুর',
  Bogura: 'বগুড়া',
  Mymensingh: 'ময়মনসিংহ',
};

const SPECIALTY_BN = {
  Cardiology: 'কার্ডিওলজি (হৃদরোগ)',
  'Diabetology / Endocrinology': 'ডায়াবেটোলজি ও এন্ডোক্রিনোলজি',
  Neurology: 'নিউরোলজি (স্নায়ুরোগ)',
  Nephrology: 'নেফ্রোলজি (কিডনি)',
  Oncology: 'অনকোলজি (ক্যান্সার)',
  Gynecology: 'গাইনোকোলজি ও প্রসূতি',
  Pediatrics: 'শিশু বিভাগ',
  Orthopedics: 'অর্থোপেডিকস (হাড় ও জোড়া)',
  Medicine: 'মেডিসিন বিভাগ',
  Surgery: 'সার্জারি বিভাগ',
  Dermatology: 'চর্মরোগ বিভাগ',
  'Emergency services': '২৪/৭ জরুরি সেবা বিভাগ',
};

function HospitalDetail() {
  const { hospitalId } = useParams();
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [row, setRow] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [copyStatus, setCopyStatus] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setRow(null);
    setCopyStatus('');
    API.get(`/api/hospitals/${hospitalId}`, { signal: controller.signal })
      .then((response) => setRow(response.data))
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.response?.status === 404 ? 'missing' : 'unavailable');
      });
    return () => controller.abort();
  }, [hospitalId, retry]);

  const handleCopy = async () => {
    if (!row) return;
    const text = `${row.hospital_name} (${row.branch_name})\nAddress: ${row.address}\nPhone: ${row.phone}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  };

  if (error) {
    return (
      <PageContainer className="py-8 max-w-4xl space-y-4">
        <Link to="/hospitals" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] hover:underline">
          <ArrowLeft className="w-4 h-4" />
          {isBn ? 'হাসপাতাল তালিকায় ফিরুন' : 'Back to Hospital Directory'}
        </Link>
        <ClinicalCard headingAs="h1" tone="warning" title={error === 'missing' ? (isBn ? 'শাখা পাওয়া যায়নি' : 'Branch Not Found') : (isBn ? 'তথ্য আনা যায়নি' : 'Unable to load this page')}>
          <p role="alert" className="text-sm text-slate-700">
            {error === 'missing'
              ? (isBn ? 'তালিকায় ফিরে অন্য একটি বেছে নিন।' : 'Return to the directory to choose another entry.')
              : (isBn ? 'সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Check your connection and try again.')}
          </p>
          {error === 'unavailable' && <button type="button" className="mt-3 rounded-lg border px-4 py-2" onClick={() => setRetry((value) => value + 1)}>
            {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
          </button>}
        </ClinicalCard>
      </PageContainer>
    );
  }

  if (!row) {
    return (
      <PageContainer className="py-8 max-w-4xl">
        <p role="status" className="text-sm text-[#64748B]">{isBn ? 'শাখার তথ্য লোড হচ্ছে...' : 'Loading branch profile...'}</p>
      </PageContainer>
    );
  }

  const dialPrimary = (row.hotline || row.phone || '').split(',')[0].trim();
  const networkBranches = row.network_branches || [];
  const sameCityBranches = row.same_city_branches || [];
  const districtLabel = isBn ? DISTRICT_BN[row.district] || row.district : row.district;

  return (
    <PageContainer className="space-y-6 py-8 max-w-5xl">
      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/hospitals"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          {isBn ? 'সকল হাসপাতালের তালিকায় ফিরুন' : 'Back to Hospital Directory'}
        </Link>
        <Link
          to={`/hospitals?district=${encodeURIComponent(row.district)}`}
          className="text-xs font-semibold text-[#12304A] bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 py-1.5 rounded-xl"
        >
          {isBn
            ? `${districtLabel} শহরের সকল শাখা দেখুন (${row.same_city_total || ''})`
            : `View all ${row.same_city_total || ''} branches in ${row.district}`}
        </Link>
      </div>

      {/* 1. MAIN BRANCH PROFILE CARD */}
      <ClinicalCard
        headingAs="h1"
        tone="teal"
        icon={Building2}
        title={isBn && row.hospital_name_bn ? `${row.hospital_name_bn} (${row.hospital_name})` : row.hospital_name}
        subtitle={`${isBn && row.branch_name_bn ? row.branch_name_bn : row.branch_name} · ${row.facility_type || ''}`}
      >
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {row.emergency_24_7 ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]">
              <Activity className="w-3.5 h-3.5" />
              {isBn ? '২৪/৭ জরুরি বিভাগ ও ইনপেশেন্ট হাসপাতাল' : '24/7 Emergency & Inpatient Hospital'}
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD]">
              {isBn ? 'ডায়াগনস্টিক ও বিশেষজ্ঞ কনসালটেশন শাখা' : 'Diagnostic & Specialist Consultation Branch'}
            </span>
          )}
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1]">
            {row.network_name}
          </span>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 mb-5">
          {dialPrimary && (
            <a
              href={`tel:${dialPrimary.replace(/[^0-9+]/g, '')}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#0D9488] text-white hover:bg-[#0F766E] transition-colors"
            >
              <Phone className="w-4 h-4" />
              {isBn ? `কল করুন (${dialPrimary})` : `Call Hotline (${dialPrimary})`}
            </a>
          )}
          {row.map_url && (
            <a
              href={row.map_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#12304A] text-white hover:bg-[#1E3A5F] transition-colors"
            >
              <MapPin className="w-4 h-4" />
              {isBn ? 'Google Maps-এ লোকেশন দেখুন' : 'Open in Google Maps'}
            </a>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC]"
          >
            {copyStatus === 'copied' ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
            {copyStatus === 'copied' ? (isBn ? 'ঠিকানা ও নম্বর কপি হয়েছে' : 'Address & Phone Copied') : (isBn ? 'ঠিকানা ও নম্বর কপি করুন' : 'Copy Address & Phone')}
          </button>
          {copyStatus === 'error' && <span role="status" className="text-sm text-slate-700">
            {isBn ? 'কপি করা যায়নি। ঠিকানা বা নম্বর নির্বাচন করে কপি করুন।' : 'Copy failed. Select the address or phone number to copy it manually.'}
          </span>}
          {row.website && (
            <a
              href={row.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#F8FAFC] text-[#0E7490] border border-[#CBD5E1] hover:bg-[#E0F2FE]/40"
            >
              <ExternalLink className="w-4 h-4" />
              {isBn ? 'অফিসিয়াল ওয়েবসাইট' : 'Official Website'}
            </a>
          )}
        </div>

        <AlertBanner tone="info" title={isBn ? 'জনস্বার্থে প্রকাশিত যোগাযোগ তথ্য (লাইভ হাসপাতাল বুকিং নয়)' : 'Public Contact Reference (Not a Live Hospital Integration)'}>
          {isBn
            ? 'এই প্রোফাইলটি হাসপাতালের প্রকাশিত ঠিকানা ও হটলাইন দ্রুত খুঁজে পাওয়ার জন্য। ভিটাগার্ডের সাথে কোনো হাসপাতালের সরাসরি অ্যাপয়েন্টমেন্ট সার্ভার সংযুক্ত নয়—সিরিয়াল বা জরুরি শয্যার জন্য সরাসরি হটলাইনে যোগাযোগ করুন।'
            : 'This profile lists public branch contact details for navigation. VitaGuard is not connected to hospital booking servers—please call the hotline directly for appointments or emergency bed availability.'}
        </AlertBanner>

        {/* Detailed Info Grid */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-3 text-sm">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#64748B]">{isBn ? 'পূর্ণ রাস্তার ঠিকানা' : 'Full Street Address'}</p>
              <p className="font-semibold text-[#12304A] mt-0.5 leading-relaxed">{row.address}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E2E8F0]">
              <div>
                <p className="text-[11px] font-semibold text-[#64748B]">{isBn ? 'এলাকা' : 'Area'}</p>
                <p className="text-xs sm:text-sm font-bold text-[#1E293B]">{row.area}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#64748B]">{isBn ? 'থানা' : 'Thana'}</p>
                <p className="text-xs sm:text-sm font-bold text-[#1E293B]">{row.thana}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#64748B]">{isBn ? 'জেলা ও বিভাগ' : 'City & Division'}</p>
                <p className="text-xs sm:text-sm font-bold text-[#1E293B]">{row.district} ({row.division})</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-3 text-sm">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#64748B]">{isBn ? 'হটলাইন ও সরাসরি ফোন নম্বর' : 'Hotline & Direct Numbers'}</p>
              <p className="font-bold text-base text-[#0F766E] mt-0.5 tabular-nums">{row.phone}</p>
            </div>
            <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5 text-xs text-[#475569]">
              <p className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                <span><strong>{isBn ? 'সময়সূচি:' : 'Hours:'}</strong> {row.opening_hours}</span>
              </p>
              <p>
                <strong>{isBn ? 'তথ্য হালনাগাদ:' : 'Last Checked:'}</strong> {row.last_verified} · {row.source_url}
              </p>
            </div>
          </div>
        </div>

        {/* Clinical Specialties */}
        {(row.specialties || []).length > 0 && (
          <div className="mt-5">
            <h4 className="text-sm font-bold text-[#12304A] mb-2.5 flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4 text-[#0D9488]" />
              {isBn ? 'উপলব্ধ প্রধান চিকিৎসা বিভাগসমূহ' : 'Core Clinical Departments & Services'}
            </h4>
            <div className="flex flex-wrap gap-2">
              {row.specialties.map((sp) => (
                <Link
                  key={sp}
                  to={`/hospitals?district=${encodeURIComponent(row.district)}&specialty=${encodeURIComponent(sp)}`}
                  className="px-3 py-1 rounded-xl text-xs font-semibold bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] hover:bg-[#CCFBF1] transition-colors"
                >
                  {isBn ? SPECIALTY_BN[sp] || sp : sp}
                </Link>
              ))}
            </div>
          </div>
        )}
      </ClinicalCard>

      {/* 2. ALL BRANCHES OF THIS HOSPITAL NETWORK */}
      {networkBranches.length > 1 && (
        <ClinicalCard
          tone="navy"
          icon={Layers}
          title={
            isBn
              ? `${row.network_name} — সকল তালিকাভুক্ত শাখা (${networkBranches.length}টি)`
              : `All Listed Branches of ${row.network_name} (${networkBranches.length})`
          }
          subtitle={
            isBn
              ? 'ঢাকা ও অন্যান্য শহরে এই হাসপাতাল নেটওয়ার্কের সকল শাখার ঠিকানা ও ফোন নম্বর'
              : 'Addresses and direct phone numbers for every campus and diagnostic unit in this network'
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {networkBranches.map((br) => (
              <div
                key={br.id}
                className={`rounded-xl border p-3.5 flex flex-col justify-between ${
                  br.is_current
                    ? 'border-[#0D9488] bg-[#F0FDFA]/70 ring-1 ring-[#0D9488]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#0369A1]">
                      {br.area}, {isBn ? DISTRICT_BN[br.district] || br.district : br.district}
                    </span>
                    {br.is_current && (
                      <span className="text-[11px] font-bold text-[#0F766E]">
                        {isBn ? '● বর্তমান শাখা' : '● Viewing now'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#12304A]">
                    {isBn && br.hospital_name_bn ? br.hospital_name_bn : br.hospital_name}
                  </p>
                  <p className="text-xs text-[#0F766E] font-medium">
                    {isBn && br.branch_name_bn ? br.branch_name_bn : br.branch_name}
                  </p>
                  <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">{br.address}</p>
                </div>
                <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#12304A] tabular-nums">☎ {br.phone}</span>
                  {!br.is_current && (
                    <Link to={`/hospitals/${br.id}`} className="inline-flex items-center gap-1 font-bold text-[#0E7490] hover:underline">
                      {isBn ? 'এই শাখা দেখুন' : 'Open branch'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ClinicalCard>
      )}

      {/* 3. OTHER HOSPITALS IN THE SAME CITY */}
      {sameCityBranches.length > 0 && (
        <ClinicalCard
          icon={MapPin}
          title={
            isBn
              ? `${districtLabel} শহরের অন্যান্য হাসপাতাল ও শাখা`
              : `Other Hospitals & Branches in ${row.district}`
          }
          subtitle={
            isBn
              ? `একই এলাকার (${row.area}) এবং আশেপাশের বিকল্প হাসপাতালসমূহের ঠিকানা ও নম্বর`
              : `Nearby facilities in ${row.area} and across ${row.district}`
          }
          headerAction={
            <Link
              to={`/hospitals?district=${encodeURIComponent(row.district)}`}
              className="text-xs font-bold text-[#0E7490] hover:underline"
            >
              {isBn ? 'সব দেখুন →' : 'See all →'}
            </Link>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sameCityBranches.slice(0, 6).map((other) => (
              <Link
                key={other.id}
                to={`/hospitals/${other.id}`}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-[#0D9488] p-3.5 transition-colors block"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[#0F766E]">{other.area} · {other.thana}</span>
                  <span className="text-[#64748B]">
                    {other.emergency_24_7 ? (isBn ? '২৪/৭ হাসপাতাল' : '24/7 Hospital') : (isBn ? 'ডায়াগনস্টিক' : 'Diagnostic')}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#12304A] mt-1">
                  {isBn && other.hospital_name_bn ? other.hospital_name_bn : other.hospital_name}
                </p>
                <p className="text-xs text-[#475569] mt-1 line-clamp-1">{other.address}</p>
                <p className="text-xs font-bold text-[#0F766E] mt-1.5 tabular-nums">☎ {other.phone}</p>
              </Link>
            ))}
          </div>
        </ClinicalCard>
      )}

      {/* 4. HONEST DOCTOR AFFILIATION & CHAMBER BOOKING GOVERNANCE */}
      <ClinicalCard
        tone="muted"
        title={isBn ? 'ডাক্তারের সিরিয়াল ও সংযুক্তি সম্পর্কিত স্পষ্ট নোট' : 'Doctor Chamber Roster & Appointment Boundary'}
        icon={ShieldAlert}
      >
        <p className="text-sm text-[#334155] leading-relaxed">{row.affiliation_note}</p>
        <p className="text-xs text-[#64748B] mt-2 leading-relaxed">{row.appointment_note}</p>
      </ClinicalCard>
    </PageContainer>
  );
}

export default HospitalDetail;
