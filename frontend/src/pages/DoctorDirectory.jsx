import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, FileCheck2, Search, Stethoscope, Users } from 'lucide-react';
import API from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import EmptyState from '../components/ui/EmptyState';
import MedicalButton from '../components/ui/MedicalButton';
import AlertBanner from '../components/ui/AlertBanner';
import UserAvatar from '../components/ui/UserAvatar';
import {
  DOCTOR_SPECIALTIES,
  doctorMatchesSpecialtyFilter,
  formatSpecialtyLabel,
} from '../constants/specialties';

function DoctorDirectory() {
  const { lang } = useLanguage();
  const { avatarVersion } = useAuth();
  const isBn = lang === 'bn';
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    API.get('/api/doctors/directory')
      .then((res) => setDoctors(res.data.doctors || []))
      .catch((err) => setError(err.response?.data?.detail || (isBn ? 'ডিরেক্টরি আসেনি।' : 'The directory did not load.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const availableFilterPills = useMemo(() => {
    const core = [
      { value: 'ALL', label: isBn ? `সব বিশেষজ্ঞ (${doctors.length})` : `All Specialties (${doctors.length})` },
    ];
    for (const spec of DOCTOR_SPECIALTIES) {
      const count = doctors.filter((d) => doctorMatchesSpecialtyFilter(d.specialty, spec.value)).length;
      if (count > 0 || ['Internal Medicine', 'Cardiology / Cardiovascular', 'Diabetology & Endocrinology', 'General Physician'].includes(spec.value)) {
        core.push({
          value: spec.value,
          label: `${isBn ? spec.bn : spec.en}${count > 0 ? ` (${count})` : ''}`,
        });
      }
    }
    return core;
  }, [doctors, isBn]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      if (!doctorMatchesSpecialtyFilter(doc.specialty, specialtyFilter)) return false;
      if (!q) return true;
      const hay = `${doc.name || ''} ${doc.specialty || ''} ${doc.workplace || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [doctors, specialtyFilter, searchQuery]);

  return (
    <PageContainer className="space-y-6 py-6 sm:py-8">
      <ClinicalCard
        headingAs="h1"
        title={isBn ? 'বিশেষজ্ঞ চিকিৎসক ডিরেক্টরি' : 'Doctor Specialty Directory'}
        subtitle={
          isBn
            ? 'বিশেষজ্ঞতা (মেডিসিন, হৃদরোগ, ডায়াবেটিস ইত্যাদি) দেখে অ্যাডমিন-রিভিউকৃত চিকিৎসক বেছে নিন'
            : 'Identify doctor expertise by medical specialty and choose an admin-reviewed clinician'
        }
        icon={Users}
      >
        <div className="space-y-4">
          <AlertBanner tone="info">
            {isBn
              ? 'অ্যাডমিন দাবি করা নিবন্ধন তথ্য ও আপলোডকৃত সার্টিফিকেট দেখেছে। এটি সরকারি সিল বা স্বাধীন বিএমডিসি রেজিস্ট্রি যাচাই নয়।'
              : 'An admin reviewed claimed registration details and any attached certificate. This is not a government seal or independent registry check.'}
          </AlertBanner>

          {/* Search & Specialty Filter Bar */}
          <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:p-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isBn
                    ? 'ডাক্তারের নাম, বিশেষজ্ঞতা (মেডিসিন, কার্ডিওলজি...) বা হাসপাতাল খুঁজুন...'
                    : 'Search doctor name, specialty (Medicine, Cardiology, Diabetology...), or hospital...'
                }
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#CBD5E1] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label={isBn ? 'বিশেষজ্ঞতা ফিল্টার' : 'Specialty filter'}>
              {availableFilterPills.map((pill) => {
                const active = specialtyFilter === pill.value;
                return (
                  <button
                    key={pill.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSpecialtyFilter(pill.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer border ${
                      active
                        ? 'bg-[#12304A] text-white border-[#12304A]'
                        : 'bg-white text-[#334155] border-[#CBD5E1] hover:border-[#0D9488] hover:text-[#0F766E]'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          {loading && <p className="text-sm text-[#64748B]">{isBn ? 'লোড হচ্ছে...' : 'Loading...'}</p>}
          {error && (
            <div className="space-y-2">
              <p className="text-sm text-[#B91C1C]">{error}</p>
              <MedicalButton type="button" variant="outline" size="sm" onClick={load}>
                {isBn ? 'আবার চেষ্টা' : 'Retry'}
              </MedicalButton>
            </div>
          )}

          {!loading && !error && doctors.length === 0 && (
            <EmptyState
              title={isBn ? 'এখন কোনো অনুমোদিত ডাক্তার নেই' : 'No approved doctors yet'}
              description={
                isBn
                  ? 'অ্যাডমিন যাচাই শেষ হলে নাম এখানে আসবে। ফিল্টার খালি করলেও নতুন নাম তৈরি হয় না।'
                  : 'Names appear after an admin finishes review. Clearing a filter does not create a doctor.'
              }
            />
          )}

          {!loading && !error && doctors.length > 0 && filteredDoctors.length === 0 && (
            <EmptyState
              title={isBn ? 'এই বিশেষজ্ঞতায় কোনো ডাক্তার পাওয়া যায়নি' : 'No doctors match this specialty filter'}
              description={
                isBn
                  ? 'অন্য বিশেষজ্ঞতা বেছে নিন অথবা সব বিশেষজ্ঞ দেখুন।'
                  : 'Try another specialty or clear your search to see all approved doctors.'
              }
              actionLabel={isBn ? 'সব ডাক্তার দেখুন' : 'Show All Doctors'}
              onAction={() => {
                setSpecialtyFilter('ALL');
                setSearchQuery('');
              }}
            />
          )}

          {!loading && !error && filteredDoctors.length > 0 && (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDoctors.map((doctor) => (
                <li
                  key={doctor.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-clinical-xs"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <UserAvatar
                      userId={doctor.id}
                      name={doctor.name}
                      hasAvatar={Boolean(doctor.has_avatar)}
                      version={avatarVersion}
                      size="lg"
                      rounded
                      tone="teal"
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <h2 className="text-base font-extrabold text-[#12304A] truncate">{doctor.name}</h2>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] text-xs font-bold">
                          <Stethoscope className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{formatSpecialtyLabel(doctor.specialty, isBn)}</span>
                        </span>
                        {doctor.has_bmdc_certificate && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                            <FileCheck2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{isBn ? 'বিএমডিসি ফাইল যুক্ত' : 'BMDC file on record'}</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[#475569] flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#64748B] shrink-0" aria-hidden="true" />
                        <span className="truncate">{doctor.workplace || (isBn ? 'কর্মস্থল উল্লেখ নেই' : 'Workplace not provided')}</span>
                      </p>

                      <p className="text-[11px] text-[#92400E]">
                        {isBn ? 'হাসপাতাল শাখার সাথে স্বাধীনভাবে যাচাইকৃত সংযুক্তি নেই।' : 'No independently verified hospital-branch affiliation.'}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {isBn ? doctor.credential_note_bn : doctor.credential_note_en}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E2E8F0]">
                    <MedicalButton
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/dashboard?section=appointments&doctor=${doctor.id}`)}
                    >
                      {isBn ? 'এই ডাক্তারের সময় চান' : 'Choose & Request Time'}
                    </MedicalButton>
                    <MedicalButton variant="outline" size="sm" onClick={() => navigate('/notices')}>
                      {isBn ? 'পাবলিক নোটিশ' : 'Health notices'}
                    </MedicalButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </ClinicalCard>
    </PageContainer>
  );
}

export default DoctorDirectory;
