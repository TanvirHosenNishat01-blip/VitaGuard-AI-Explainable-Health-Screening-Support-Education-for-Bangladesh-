import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  Check,
  Clock,
  Copy,
  ExternalLink,
  GitCompare,
  Heart,
  Layers,
  LayoutGrid,
  ListTree,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import MedicalButton from '../components/ui/MedicalButton';
import AlertBanner from '../components/ui/AlertBanner';
import ClinicalInput from '../components/ui/ClinicalInput';
import ClinicalSelect from '../components/ui/ClinicalSelect';
import EvidenceDetails from '../components/ui/EvidenceDetails';

const FAVORITES = 'vitaguard-hospital-favorites';
const COMPARE = 'vitaguard-hospital-compare';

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

const DIVISION_BN = {
  Dhaka: 'ঢাকা বিভাগ',
  Chattogram: 'চট্টগ্রাম বিভাগ',
  Sylhet: 'সিলেট বিভাগ',
  Barishal: 'বরিশাল বিভাগ',
  Rajshahi: 'রাজশাহী বিভাগ',
  Khulna: 'খুলনা বিভাগ',
  Rangpur: 'রংপুর বিভাগ',
  Mymensingh: 'ময়মনসিংহ বিভাগ',
};

const SPECIALTY_BN = {
  Cardiology: 'কার্ডিওলজি (হৃদরোগ)',
  'Diabetology / Endocrinology': 'ডায়াবেটোলজি ও হরমোন',
  Neurology: 'নিউরোলজি (স্নায়ুরোগ)',
  Nephrology: 'নেফ্রোলজি (কিডনি)',
  Oncology: 'অনকোলজি (ক্যান্সার)',
  Gynecology: 'গাইনোকোলজি ও প্রসূতি',
  Pediatrics: 'শিশু বিভাগ',
  Orthopedics: 'অর্থোপেডিকস (হাড় ও জোড়া)',
  Medicine: 'মেডিসিন বিভাগ',
  Surgery: 'সার্জারি বিভাগ',
  Dermatology: 'চর্মরোগ বিভাগ',
  'Emergency services': '২৪/৭ জরুরি বিভাগ',
};

const DHAKA_POPULAR_ZONES = [
  { area: 'Dhanmondi', bn: 'ধানমন্ডি' },
  { area: 'Panthapath', bn: 'পান্থপথ' },
  { area: 'Uttara', bn: 'উত্তরা' },
  { area: 'Mirpur-10', bn: 'মিরপুর-১০' },
  { area: 'Mirpur-2', bn: 'মিরপুর-২' },
  { area: 'Gulshan-2', bn: 'গুলশান-২' },
  { area: 'Banani', bn: 'বনানী' },
  { area: 'Badda', bn: 'বাড্ডা' },
  { area: 'Moghbazar', bn: 'মগবাজার' },
  { area: 'Savar', bn: 'সাভার' },
];

function readIds(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const EMPTY = {
  division: '',
  district: '',
  thana: '',
  area: '',
  network: '',
  hospital: '',
  branch: '',
  specialty: '',
  emergency_only: '',
};

function Hospitals() {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(() => ({
    ...EMPTY,
    district: searchParams.get('district') || '',
    specialty: searchParams.get('specialty') || '',
    network: searchParams.get('network') || '',
  }));
  const [options, setOptions] = useState({
    divisions: [],
    districts: [],
    thanas: [],
    areas: [],
    networks: [],
    hospitals: [],
    branches: [],
    specialties: [],
  });
  const [allRowsCache, setAllRowsCache] = useState([]);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'by_city' | 'by_network'
  const [copyResult, setCopyResult] = useState(null);
  const [favorites, setFavorites] = useState(() => readIds(FAVORITES));
  const [compare, setCompare] = useState(() => readIds(COMPARE));

  const latestRequest = useRef(0);
  const load = async (nextFilters, nextQuery) => {
    const request = ++latestRequest.current;
    setLoading(true);
    setError('');
    try {
      const [list, opts] = await Promise.all([
        API.get('/api/hospitals', { params: { q: nextQuery, ...nextFilters } }),
        API.get('/api/hospitals/filters', {
          params: {
            division: nextFilters.division,
            district: nextFilters.district,
            thana: nextFilters.thana,
            area: nextFilters.area,
            hospital: nextFilters.hospital,
            network: nextFilters.network,
          },
        }),
      ]);
      if (request !== latestRequest.current) return;
      const fetched = list.data.hospitals || [];
      setRows(fetched);
      setMeta(list.data);
      setOptions({ ...opts.data, specialties: list.data.specialties || [] });
      const isUnfiltered = Object.values(nextFilters).every((v) => !v) && !nextQuery.trim();
      if (isUnfiltered) {
        setAllRowsCache(fetched);
      }
    } catch (err) {
      if (request !== latestRequest.current) return;
      setError(getApiError(err, isBn ? 'হাসপাতালের তালিকা লোড করা যায়নি।' : 'The hospital directory did not load.'));
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  };

  useEffect(() => {
    const initialHasFilter = Boolean(filters.district || filters.specialty || filters.network);
    if (initialHasFilter) {
      API.get('/api/hospitals')
        .then((res) => setAllRowsCache(res.data.hospitals || []))
        .catch(() => {});
    }
    load(filters, '');
  }, []);

  const applyFilters = (nextFilters, nextQuery = query) => {
    setFilters(nextFilters);
    load(nextFilters, nextQuery);
  };

  const change = (key, value) => {
    const next = { ...filters, [key]: value };
    if (key === 'division') {
      next.district = '';
      next.thana = '';
      next.area = '';
      next.hospital = '';
      next.branch = '';
    }
    if (key === 'district') {
      next.thana = '';
      next.area = '';
      next.hospital = '';
      next.branch = '';
    }
    if (key === 'thana') {
      next.area = '';
    }
    if (key === 'network') {
      next.hospital = '';
      next.branch = '';
    }
    if (key === 'hospital') {
      next.branch = '';
    }
    applyFilters(next, query);
  };

  const resetAll = () => {
    setQuery('');
    applyFilters(EMPTY, '');
  };

  const toggleSaved = (key, id, current, setter, maxLimit = 20) => {
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id].slice(-maxLimit);
    setter(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  const copyContact = async (row) => {
    const text = `${row.hospital_name} (${row.branch_name})\nAddress: ${row.address}\nPhone: ${row.phone}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyResult({ id: row.id, success: true });
    } catch {
      setCopyResult({ id: row.id, success: false });
    }
  };

  const lookupPool = allRowsCache.length > 0 ? allRowsCache : rows;
  const compared = useMemo(
    () => lookupPool.filter((row) => compare.includes(row.id)),
    [lookupPool, compare],
  );
  const favoritedRows = useMemo(
    () => lookupPool.filter((row) => favorites.includes(row.id)),
    [lookupPool, favorites],
  );

  const groupedByCity = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      const key = r.district;
      if (!map[key]) map[key] = [];
      map[key].push(r);
    });
    return Object.entries(map).sort((a, b) => b[1].length - a[1].length);
  }, [rows]);

  const groupedByNetwork = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      const key = r.network_name || r.hospital_name;
      if (!map[key]) map[key] = [];
      map[key].push(r);
    });
    return Object.entries(map).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  }, [rows]);

  const hasActiveFilter = Object.values(filters).some(Boolean) || Boolean(query.trim());

  const nameOf = (row) => (isBn && row.hospital_name_bn ? row.hospital_name_bn : row.hospital_name);
  const branchOf = (row) => (isBn && row.branch_name_bn ? row.branch_name_bn : row.branch_name);
  const specLabel = (sp) => (isBn ? SPECIALTY_BN[sp] || sp : sp);

  return (
    <PageContainer className="space-y-6 py-8">
      {/* 1. HEADER & MULTI-BRANCH SEARCH CONSOLE */}
      <ClinicalCard
        headingAs="h1"
        tone="teal"
        icon={Building2}
        title={isBn ? 'বাংলাদেশ হাসপাতাল ও সকল শাখা ডিরেক্টরি' : 'Bangladesh Hospital & Multi-Branch Directory'}
        subtitle={
          isBn
            ? '৮টি বিভাগের প্রধান হাসপাতাল ও ডায়াগনস্টিক চেইনসমূহের শহরভিত্তিক সকল শাখা, রাস্তার ঠিকানা, হটলাইন ও বিভাগের তথ্য (কোনো র‍্যাঙ্কিং নয়)।'
            : 'City-by-city directory of major hospitals and multi-branch diagnostic networks across all 8 divisions with street addresses, hotlines, and departments. Not a ranking.'
        }
        headerAction={
          <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3 py-1.5 text-xs font-bold text-[#991B1B] flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
            <span>{isBn ? 'জাতীয় জরুরি সেবা: ৯৯৯' : 'National Emergency: 999'}</span>
          </div>
        }
      >
        {/* Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#12304A] tabular-nums">{meta?.total_curated || rows.length}</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'মোট হাসপাতাল ও শাখা' : 'Total Listed Campuses & Branches'}</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#0F766E] tabular-nums">8</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'সকল বিভাগ অন্তর্ভুক্ত' : 'All Divisions Covered'}</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#12304A] tabular-nums">{meta?.multi_branch_networks?.length ?? '—'}</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'মাল্টি-ব্রাঞ্চ নেটওয়ার্ক' : 'Multi-Branch Networks'}</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#0F766E]">{isBn ? 'ঠিকানা + হটলাইন' : 'Address + Hotline'}</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'ম্যাপ ও সরাসরি কল সুবিধা' : 'Map & Direct Call Links'}</p>
          </div>
        </div>

        <AlertBanner tone="info" title={isBn ? 'তথ্য ও নেভিগেশন নির্দেশিকা' : 'Navigation & Contact Guidance'}>
          {isBn
            ? 'প্রকাশিত রাস্তার ঠিকানা, শর্টকোড হটলাইন ও ফোন নম্বর দ্রুত যোগাযোগের সুবিধার্থে সংযুক্ত করা হয়েছে। জরুরি রোগী নেওয়ার আগে বা বিশেষজ্ঞ চিকিৎসকের চেম্বার সিডিউল জানতে সরাসরি হটলাইনে কল করে নিশ্চিত হয়ে নিন।'
            : 'Public street addresses, 5-digit hotlines, and branch numbers are provided for navigation. Always phone ahead to confirm emergency bed availability or specific consultant chamber timings.'}
        </AlertBanner>

        {/* Quick City / District Chips */}
        {(meta?.district_counts || []).length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-bold text-[#12304A] mb-2">
              {isBn ? 'শহর বা জেলা অনুযায়ী দ্রুত দেখুন:' : 'Quick Filter by City / District:'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyFilters({ ...filters, division: '', district: '', thana: '', area: '' }, query)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  !filters.district && !filters.division
                    ? 'bg-[#12304A] text-white border-[#12304A]'
                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                {isBn ? `সকল শহর (${meta?.total_curated || ''})` : `All Cities (${meta?.total_curated || ''})`}
              </button>
              {meta.district_counts.map((d) => {
                const active = filters.district === d.district;
                return (
                  <button
                    key={d.district}
                    type="button"
                    onClick={() =>
                      applyFilters(
                        { ...filters, division: d.division, district: d.district, thana: '', area: '', branch: '' },
                        query,
                      )
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#0D9488] text-white border-[#0D9488]'
                        : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#99F6E4] hover:bg-[#F0FDFA]'
                    }`}
                  >
                    {isBn ? DISTRICT_BN[d.district] || d.district : d.district}
                    <span className={`ml-1 text-[11px] ${active ? 'text-[#CCFBF1]' : 'text-[#64748B]'}`}>
                      ({d.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Dhaka Neighborhood Quick-Filter Strip */}
        {filters.district === 'Dhaka' && (
          <div className="mt-3 pt-3 border-t border-[#E2E8F0]">
            <p className="text-xs font-semibold text-[#0F766E] mb-2">
              {isBn ? 'ঢাকা শহরের এলাকা অনুযায়ী শাখা খুঁজুন:' : 'Popular Dhaka Areas:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => change('area', '')}
                className={`px-2.5 py-1 rounded-lg text-xs border ${
                  !filters.area ? 'bg-[#12304A] text-white border-[#12304A]' : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]'
                }`}
              >
                {isBn ? 'ঢাকার সব এলাকা' : 'All Dhaka Areas'}
              </button>
              {DHAKA_POPULAR_ZONES.map((z) => (
                <button
                  key={z.area}
                  type="button"
                  onClick={() => applyFilters({ ...filters, division: 'Dhaka', district: 'Dhaka', area: z.area, thana: '' }, query)}
                  className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                    filters.area === z.area
                      ? 'bg-[#0D9488] text-white border-[#0D9488] font-semibold'
                      : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {isBn ? z.bn : z.area}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary Search Bar + Advanced Cascading Filter Drawer */}
        <form
          className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            load(filters, query);
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
            <ClinicalInput
              label={isBn ? 'নাম, এলাকা বা হটলাইন দিয়ে দ্রুত খুঁজুন' : 'Quick Search by Name, Area, or Hotline'}
              placeholder={isBn ? 'যেমন: Square, 10616, উত্তরা, ধানমন্ডি...' : 'e.g., Square, 10616, Uttara, Dhanmondi...'}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="flex flex-wrap items-center gap-2">
              <MedicalButton type="submit" leftIcon={<Search className="w-4 h-4" />}>
                {isBn ? 'খুঁজুন' : 'Search'}
              </MedicalButton>
              {hasActiveFilter && (
                <MedicalButton type="button" variant="outline" onClick={resetAll} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
                  {isBn ? 'রিসেট' : 'Reset'}
                </MedicalButton>
              )}
            </div>
          </div>

          <EvidenceDetails
            tone="teal"
            defaultOpen={Boolean(filters.division || filters.thana || filters.area || filters.network || filters.specialty)}
            badge={isBn ? 'উন্নত ফিল্টার' : 'Advanced Filters'}
            label={
              isBn
                ? 'বিভাগ, জেলা, থানা, চেইন নেটওয়ার্ক ও বিশেষত্ব অনুযায়ী উন্নত ফিল্টার খুলুন'
                : 'Open advanced filters by Division, District, Thana, Chain Network & Specialty'
            }
          >
            {(meta?.multi_branch_networks || []).length > 0 && (
              <div className="pb-3 border-b border-[#E2E8F0]">
                <p className="text-xs font-bold text-[#12304A] mb-2">
                  {isBn ? 'চেইন হাসপাতালের সকল শাখা এক ক্লিকে দেখুন:' : 'Explore Multi-Branch Hospital Networks:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {meta.multi_branch_networks.map((net) => {
                    const active = filters.network === net.network_name;
                    return (
                      <button
                        key={net.network_name}
                        type="button"
                        onClick={() =>
                          applyFilters(
                            {
                              ...filters,
                              network: active ? '' : net.network_name,
                              hospital: '',
                              branch: '',
                            },
                            query,
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#12304A] text-white border-[#12304A]'
                            : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:border-[#0D9488]'
                        }`}
                      >
                        {net.network_name} ({net.count} {isBn ? 'শাখা' : 'branches'})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
              <ClinicalSelect label={isBn ? 'বিভাগ' : 'Division'} value={filters.division} onChange={(e) => change('division', e.target.value)}>
                <option value="">{isBn ? 'সব বিভাগ (৮টি)' : 'All Divisions (8)'}</option>
                {options.divisions.map((item) => (
                  <option key={item} value={item}>{isBn ? DIVISION_BN[item] || item : item}</option>
                ))}
              </ClinicalSelect>
              <ClinicalSelect label={isBn ? 'জেলা / শহর' : 'City / District'} value={filters.district} onChange={(e) => change('district', e.target.value)}>
                <option value="">{isBn ? 'সব জেলা' : 'All Districts'}</option>
                {options.districts.map((item) => (
                  <option key={item} value={item}>{isBn ? DISTRICT_BN[item] || item : item}</option>
                ))}
              </ClinicalSelect>
              <ClinicalSelect label={isBn ? 'থানা' : 'Thana'} value={filters.thana} onChange={(e) => change('thana', e.target.value)}>
                <option value="">{isBn ? 'সব থানা' : 'All Thanas'}</option>
                {(options.thanas || []).map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </ClinicalSelect>
              <ClinicalSelect label={isBn ? 'এলাকা / জোন' : 'Area / Neighborhood'} value={filters.area} onChange={(e) => change('area', e.target.value)}>
                <option value="">{isBn ? 'সব এলাকা' : 'All Areas'}</option>
                {(options.areas || []).map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </ClinicalSelect>
              <ClinicalSelect label={isBn ? 'হাসপাতাল নেটওয়ার্ক' : 'Hospital / Network'} value={filters.network} onChange={(e) => change('network', e.target.value)}>
                <option value="">{isBn ? 'সব নেটওয়ার্ক' : 'All Networks'}</option>
                {(options.networks || []).map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </ClinicalSelect>
              <ClinicalSelect label={isBn ? 'চিকিৎসা বিশেষত্ব' : 'Clinical Specialty'} value={filters.specialty} onChange={(e) => change('specialty', e.target.value)}>
                <option value="">{isBn ? 'সব বিভাগ' : 'All Specialties'}</option>
                {(options.specialties || []).map((item) => (
                  <option key={item} value={item}>{specLabel(item)}</option>
                ))}
              </ClinicalSelect>
            </div>
          </EvidenceDetails>
        </form>

        {/* Emergency Toggle + View Mode Switcher */}
        <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#12304A] cursor-pointer">
              <input
                type="checkbox"
                checked={filters.emergency_only === 'true'}
                onChange={(e) => change('emergency_only', e.target.checked ? 'true' : '')}
                className="rounded border-[#CBD5E1] text-[#0D9488] focus:ring-[#0D9488]"
              />
              {isBn ? 'শুধু ২৪/৭ ইনপেশেন্ট জরুরি সেবামূলক হাসপাতাল দেখান' : 'Show 24/7 Emergency Inpatient Hospitals only'}
            </label>
            <span className="text-xs text-[#64748B]">
              {isBn ? `প্রদর্শিত শাখা: ${rows.length}টি` : `Showing ${rows.length} branches`}
            </span>
          </div>

          <div className="inline-flex rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-1 gap-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'cards' ? 'bg-[#12304A] text-white' : 'text-[#475569] hover:text-[#12304A]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              {isBn ? 'কার্ড ভিউ' : 'Cards'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('by_city')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'by_city' ? 'bg-[#12304A] text-white' : 'text-[#475569] hover:text-[#12304A]'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              {isBn ? 'শহর অনুযায়ী সব শাখা' : 'By City'}
            </button>
            <button
              type="button"
              onClick={() => setViewMode('by_network')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                viewMode === 'by_network' ? 'bg-[#12304A] text-white' : 'text-[#475569] hover:text-[#12304A]'
              }`}
            >
              <ListTree className="w-3.5 h-3.5" />
              {isBn ? 'নেটওয়ার্ক অনুযায়ী সব শাখা' : 'By Chain'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 flex items-center justify-between gap-2">
            <p className="text-sm text-[#B91C1C]">{error}</p>
            <MedicalButton type="button" variant="outline" onClick={() => load(filters, query)}>
              {isBn ? 'আবার চেষ্টা' : 'Retry'}
            </MedicalButton>
          </div>
        )}
      </ClinicalCard>

      {/* 2. SIDE-BY-SIDE COMPARISON DRAWER (WHEN >= 2 SELECTED) */}
      {compared.length > 0 && (
        <ClinicalCard
          tone="navy"
          icon={GitCompare}
          title={isBn ? `শাখা তুলনা তালিকা (${compared.length}/৩)` : `Side-by-Side Branch Comparison (${compared.length}/3)`}
          subtitle={isBn ? 'শহর, ঠিকানা, হটলাইন, জরুরি বিভাগ এবং বিশেষত্বের সরাসরি তুলনা (কোনো র‍্যাঙ্কিং নয়)।' : 'Compare verified contact info, location, emergency readiness, and departments.'}
          headerAction={
            <button
              type="button"
              onClick={() => {
                setCompare([]);
                localStorage.removeItem(COMPARE);
              }}
              className="text-xs font-semibold text-[#B91C1C] hover:underline"
            >
              {isBn ? 'তুলনা মুছুন' : 'Clear comparison'}
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                  <th className="py-2 pr-4 font-semibold">{isBn ? 'হাসপাতাল ও শাখা' : 'Hospital & Branch'}</th>
                  <th className="py-2 px-3 font-semibold">{isBn ? 'এলাকা ও শহর' : 'Area & City'}</th>
                  <th className="py-2 px-3 font-semibold">{isBn ? 'ঠিকানা' : 'Street Address'}</th>
                  <th className="py-2 px-3 font-semibold">{isBn ? 'হটলাইন / ফোন' : 'Hotline / Phone'}</th>
                  <th className="py-2 pl-3 font-semibold">{isBn ? 'জরুরি সেবা' : 'Emergency'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {compared.map((row) => (
                  <tr key={`cmp-${row.id}`}>
                    <td className="py-3 pr-4 font-bold text-[#12304A]">
                      <Link to={`/hospitals/${row.id}`} className="hover:text-[#0E7490]">
                        {nameOf(row)}
                      </Link>
                      <span className="block text-xs font-normal text-[#64748B]">{branchOf(row)}</span>
                    </td>
                    <td className="py-3 px-3 text-[#334155]">{row.area} · {isBn ? DISTRICT_BN[row.district] || row.district : row.district}</td>
                    <td className="py-3 px-3 text-[#475569] max-w-xs">{row.address}</td>
                    <td className="py-3 px-3 font-semibold text-[#0F766E] tabular-nums">{row.phone}</td>
                    <td className="py-3 pl-3">
                      {row.emergency_24_7 ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#166534]">
                          {isBn ? '২৪/৭ জরুরি বিভাগ' : '24/7 Inpatient'}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E0F2FE] text-[#0369A1]">
                          {isBn ? 'ডায়াগনস্টিক ও চেম্বার' : 'Diagnostic / OPD'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ClinicalCard>
      )}

      {/* 3. SAVED FAVORITES BAR */}
      {favoritedRows.length > 0 && (
        <ClinicalCard
          padding="sm"
          title={isBn ? `আপনার সংরক্ষিত হাসপাতাল (${favoritedRows.length})` : `Saved Favorite Branches (${favoritedRows.length})`}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {favoritedRows.map((row) => (
              <div key={`fav-${row.id}`} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 flex items-start justify-between gap-2">
                <div>
                  <Link to={`/hospitals/${row.id}`} className="text-xs sm:text-sm font-bold text-[#12304A] hover:text-[#0E7490] block">
                    {nameOf(row)}
                  </Link>
                  <p className="text-[11px] text-[#475569] mt-0.5">{row.area}, {row.district} · ☎ {row.hotline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSaved(FAVORITES, row.id, favorites, setFavorites)}
                  className="text-[11px] text-[#94A3B8] hover:text-[#B91C1C]"
                >
                  {isBn ? 'সরান' : 'Remove'}
                </button>
              </div>
            ))}
          </div>
        </ClinicalCard>
      )}

      {/* 4. EMPTY STATE */}
      {!loading && !error && rows.length === 0 && (
        <ClinicalCard title={isBn ? 'কোনো শাখা পাওয়া যায়নি' : 'No Matching Branches Found'}>
          <p className="text-sm text-[#475569]">
            {isBn
              ? 'বর্তমান ফিল্টারে কোনো হাসপাতাল বা শাখা মেলেনি। ফিল্টার রিসেট করে আবার দেখুন।'
              : 'No hospital branch matches the current filter combination. Reset filters to view all branches.'}
          </p>
          <MedicalButton type="button" variant="outline" className="mt-3" onClick={resetAll}>
            {isBn ? 'সব ফিল্টার মুছুন' : 'Reset all filters'}
          </MedicalButton>
        </ClinicalCard>
      )}

      {/* 5A. CARDS VIEW */}
      {viewMode === 'cards' && rows.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {rows.map((row) => {
            const isFav = favorites.includes(row.id);
            const isCmp = compare.includes(row.id);
            const dialNumber = (row.hotline || row.phone || '').split(',')[0].trim();

            return (
              <ClinicalCard
                key={row.id}
                padding="sm"
                className="flex flex-col justify-between hover:border-[#99F6E4] transition-colors"
              >
                <div>
                  {/* Top Status Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {row.emergency_24_7 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#DCFCE7] text-[#166534] border border-[#BBF7D0]">
                          <Activity className="w-3 h-3" />
                          {isBn ? '২৪/৭ জরুরি ও ইনপেশেন্ট' : '24/7 Emergency & Hospital'}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E0F2FE] text-[#0369A1] border border-[#BAE6FD]">
                          {isBn ? 'ডায়াগনস্টিক ও কনসালটেশন শাখা' : 'Diagnostic & Consultation'}
                        </span>
                      )}

                      {row.network_branch_count > 1 && (
                        <button
                          type="button"
                          onClick={() => applyFilters({ ...EMPTY, network: row.network_name }, '')}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#12304A] hover:bg-[#E2E8F0]"
                        >
                          <Layers className="w-3 h-3 text-[#0D9488]" />
                          {isBn ? `${row.network_branch_count}টি শাখা দেখুন` : `See all ${row.network_branch_count} branches`}
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaved(FAVORITES, row.id, favorites, setFavorites)}
                      className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg border transition-colors ${
                        isFav
                          ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA] font-semibold'
                          : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#12304A]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
                      {isFav ? (isBn ? 'পছন্দের তালিকায়' : 'Saved') : (isBn ? 'সংরক্ষণ' : 'Save')}
                    </button>
                  </div>

                  {/* Hospital Name & Branch */}
                  <Link
                    to={`/hospitals/${row.id}`}
                    className="text-base sm:text-lg font-bold text-[#12304A] hover:text-[#0E7490] leading-snug block"
                  >
                    {nameOf(row)}
                  </Link>
                  <p className="text-xs sm:text-sm font-medium text-[#0F766E] mt-0.5">
                    {branchOf(row)} · {row.area}, {isBn ? DISTRICT_BN[row.district] || row.district : row.district}
                  </p>

                  {/* Street Address & Phone Box */}
                  <div className="mt-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-2 text-xs sm:text-sm">
                    <div className="flex items-start gap-2 text-[#1E293B]">
                      <MapPin className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-medium">{row.address}</span>
                        <span className="block text-[11px] text-[#64748B]">
                          {isBn ? `থানা: ${row.thana} · বিভাগ: ${DIVISION_BN[row.division] || row.division}` : `Thana: ${row.thana} · Division: ${row.division}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#E2E8F0]">
                      <div className="flex items-center gap-2 text-[#0F766E] font-bold tabular-nums">
                        <Phone className="w-4 h-4 shrink-0" />
                        <span>{row.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {dialNumber && (
                          <a
                            href={`tel:${dialNumber.replace(/[^0-9+]/g, '')}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#0D9488] text-white hover:bg-[#0F766E]"
                          >
                            <Phone className="w-3 h-3" />
                            {isBn ? 'কল করুন' : 'Call'}
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => copyContact(row)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-white text-[#475569] border border-[#CBD5E1] hover:text-[#12304A]"
                        >
                          {copyResult?.id === row.id && copyResult.success ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                          {copyResult?.id === row.id && copyResult.success ? (isBn ? 'কপি হয়েছে' : 'Copied') : (isBn ? 'কপি' : 'Copy')}
                        </button>
                        {copyResult?.id === row.id && !copyResult.success && (
                          <span role="status" className="text-xs">{isBn ? 'কপি করা যায়নি। ঠিকানা নির্বাচন করে কপি করুন।' : 'Copy failed. Select the address to copy it manually.'}</span>
                        )}
                      </div>
                    </div>

                    {row.opening_hours && (
                      <div className="flex items-center gap-2 text-xs text-[#64748B]">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{row.opening_hours}</span>
                      </div>
                    )}
                  </div>

                  {/* Specialties Preview */}
                  {(row.specialties || []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {row.specialties.slice(0, 5).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => change('specialty', sp)}
                          className="px-2 py-0.5 rounded-md text-[11px] bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1] hover:bg-[#CCFBF1]"
                        >
                          {specLabel(sp)}
                        </button>
                      ))}
                      {row.specialties.length > 5 && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] bg-[#F1F5F9] text-[#64748B]">
                          +{row.specialties.length - 5}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Bottom Action Links */}
                <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    {row.map_url && (
                      <a
                        href={row.map_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#0E7490] hover:underline"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        {isBn ? 'ম্যাপে দেখুন' : 'Google Maps'}
                      </a>
                    )}
                    {row.website && (
                      <a
                        href={row.website}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#475569] hover:text-[#0E7490]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {isBn ? 'ওয়েবসাইট' : 'Website'}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleSaved(COMPARE, row.id, compare, setCompare, 3)}
                      className={`font-medium ${isCmp ? 'text-[#0D9488] font-bold' : 'text-[#64748B] hover:text-[#12304A]'}`}
                    >
                      {isCmp ? (isBn ? '✓ তুলনায় যুক্ত' : '✓ In compare') : (isBn ? '+ তুলনা করুন' : '+ Compare')}
                    </button>
                  </div>

                  <Link
                    to={`/hospitals/${row.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold bg-[#12304A] text-white hover:bg-[#1E3A5F] transition-colors"
                  >
                    {isBn ? 'সকল শাখা ও বিস্তারিত' : 'Details & Branches'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </ClinicalCard>
            );
          })}
        </div>
      )}

      {/* 5B. GROUPED BY CITY VIEW ("ALL BRANCHES IN SPECIFIC CITY WITH NUMBER & ADDRESS") */}
      {viewMode === 'by_city' && groupedByCity.length > 0 && (
        <div className="space-y-6">
          {groupedByCity.map(([city, cityRows]) => (
            <ClinicalCard
              key={`city-${city}`}
              tone="navy"
              icon={MapPin}
              title={
                isBn
                  ? `${DISTRICT_BN[city] || city} শহরের সকল তালিকাভুক্ত হাসপাতাল ও শাখা (${cityRows.length}টি)`
                  : `${city} — All Listed Hospitals & Branches (${cityRows.length})`
              }
              subtitle={isBn ? 'একনজরে প্রতিটি শাখার এলাকা, রাস্তার ঠিকানা এবং সরাসরি ফোন/হটলাইন নম্বর' : 'Complete branch directory with neighborhood, street address, and hotline numbers'}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                      <th className="py-2.5 pr-3 font-semibold">{isBn ? 'হাসপাতাল ও শাখা' : 'Hospital & Campus'}</th>
                      <th className="py-2.5 px-3 font-semibold">{isBn ? 'এলাকা / থানা' : 'Area / Thana'}</th>
                      <th className="py-2.5 px-3 font-semibold">{isBn ? 'পূর্ণ ঠিকানা' : 'Street Address'}</th>
                      <th className="py-2.5 px-3 font-semibold">{isBn ? 'হটলাইন ও ফোন নম্বর' : 'Hotline & Phone'}</th>
                      <th className="py-2.5 pl-3 font-semibold">{isBn ? 'পদক্ষেপ' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {cityRows.map((row) => (
                      <tr key={`city-row-${row.id}`} className="hover:bg-[#F8FAFC]">
                        <td className="py-3 pr-3">
                          <Link to={`/hospitals/${row.id}`} className="font-bold text-[#12304A] hover:text-[#0E7490] block">
                            {nameOf(row)}
                          </Link>
                          <span className="text-xs text-[#64748B]">{branchOf(row)}</span>
                        </td>
                        <td className="py-3 px-3 text-[#334155] whitespace-nowrap">
                          <span className="font-semibold">{row.area}</span>
                          <span className="block text-[11px] text-[#64748B]">{row.thana}</span>
                        </td>
                        <td className="py-3 px-3 text-[#334155] max-w-sm">{row.address}</td>
                        <td className="py-3 px-3 font-bold text-[#0F766E] tabular-nums whitespace-nowrap">{row.phone}</td>
                        <td className="py-3 pl-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <a
                              href={row.map_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-semibold text-[#0E7490] hover:underline"
                            >
                              {isBn ? 'ম্যাপ' : 'Map'}
                            </a>
                            <span>·</span>
                            <Link to={`/hospitals/${row.id}`} className="text-xs font-bold text-[#12304A] hover:text-[#0E7490]">
                              {isBn ? 'বিস্তারিত →' : 'Open →'}
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ClinicalCard>
          ))}
        </div>
      )}

      {/* 5C. GROUPED BY HOSPITAL NETWORK VIEW */}
      {viewMode === 'by_network' && groupedByNetwork.length > 0 && (
        <div className="space-y-5">
          {groupedByNetwork.map(([netName, netRows]) => (
            <ClinicalCard
              key={`net-${netName}`}
              tone="teal"
              icon={Layers}
              title={`${netName} (${netRows.length} ${isBn ? 'শাখা' : netRows.length === 1 ? 'Campus' : 'Branches'})`}
              subtitle={
                isBn
                  ? `অন্তর্ভুক্ত শহর: ${[...new Set(netRows.map((r) => DISTRICT_BN[r.district] || r.district))].join(', ')}`
                  : `Cities covered: ${[...new Set(netRows.map((r) => r.district))].join(', ')}`
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {netRows.map((row) => (
                  <div key={`net-card-${row.id}`} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#0369A1]">
                          {row.area}, {isBn ? DISTRICT_BN[row.district] || row.district : row.district}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          {row.emergency_24_7 ? (isBn ? '২৪/৭ হাসপাতাল' : '24/7 Hospital') : (isBn ? 'ডায়াগনস্টিক শাখা' : 'Diagnostic Branch')}
                        </span>
                      </div>
                      <Link to={`/hospitals/${row.id}`} className="text-sm font-bold text-[#12304A] hover:text-[#0E7490] mt-1.5 block">
                        {nameOf(row)} — {branchOf(row)}
                      </Link>
                      <p className="text-xs text-[#475569] mt-1">{row.address}</p>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0F766E] tabular-nums">☎ {row.phone}</span>
                      <Link to={`/hospitals/${row.id}`} className="font-semibold text-[#0E7490] hover:underline">
                        {isBn ? 'বিস্তারিত →' : 'View →'}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </ClinicalCard>
          ))}
        </div>
      )}
    </PageContainer>
  );
}

export default Hospitals;
