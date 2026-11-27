import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  HeartPulse,
  HelpCircle,
  Info,
  MapPin,
  Play,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Video,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import StatusBadge from '../components/ui/StatusBadge';
import MedicalButton from '../components/ui/MedicalButton';
import AlertBanner from '../components/ui/AlertBanner';
import EvidenceDetails from '../components/ui/EvidenceDetails';
import {
  AVAILABILITY,
  BD_SUPPORT,
  BUYING_CHECKLIST,
  CARE_TIPS,
  DEVICE_CATEGORIES,
  DEVICE_FINDER,
  HEALTH_DEVICES,
  RED_FLAGS,
  SETTING,
  deviceById,
} from '../data/healthDevices';
import IMAGE_CREDITS from '../data/deviceImageCredits.json';

const COST_LABELS = {
  1: {
    symbol: '৳',
    en: 'Low cost (under ৳3,500)',
    bn: 'সাশ্রয়ী (৳৩,৫০০-এর নিচে)',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  2: {
    symbol: '৳৳',
    en: 'Moderate cost (৳2,000 – ৳7,000)',
    bn: 'মাঝারি খরচ (৳২,০০০ – ৳৭,০০০)',
    cls: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  3: {
    symbol: '৳৳৳',
    en: 'Higher / clinic cost',
    bn: 'উচ্চতর / ক্লিনিক খরচ',
    cls: 'bg-rose-50 text-rose-800 border-rose-200',
  },
};

function VideoEmbedCard({ video, isBn, activeVideoId, setActiveVideoId }) {
  const isPlaying = activeVideoId === video.id;
  const thumbUrl = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden shadow-clinical-xs flex flex-col justify-between">
      <div className="relative aspect-video bg-[#0F172A] overflow-hidden">
        {isPlaying ? (
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setActiveVideoId(video.id)}
            aria-label={`Play ${video.title}`}
            className="group relative w-full h-full text-left focus:outline-none cursor-pointer"
          >
            <img
              src={thumbUrl}
              alt={video.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/25 to-transparent" />
            <span
              className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-sm ${
                video.lang === 'bn'
                  ? 'bg-[#0D9488] text-white'
                  : 'bg-[#12304A] text-white'
              }`}
            >
              {video.lang === 'bn' ? 'বাংলা ভিডিও' : 'English Video'}
            </span>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-white/95 text-[#0D9488] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </div>
            </div>
            <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
              <p className="text-xs font-bold line-clamp-2 leading-snug">{video.title}</p>
            </div>
          </button>
        )}
      </div>

      <div className="p-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#475569] truncate">{video.channel}</span>
        <div className="flex items-center gap-2 shrink-0">
          {!isPlaying && (
            <button
              type="button"
              onClick={() => setActiveVideoId(video.id)}
              className="font-bold text-[#0D9488] hover:text-[#0F766E] cursor-pointer"
            >
              {isBn ? 'এখানেই চালান' : 'Play inline'}
            </button>
          )}
          <a
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#12304A] hover:text-[#0D9488]"
          >
            <span>YouTube</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}

function HealthDevices() {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const pick = (obj) => (obj ? (isBn ? obj.bn || obj.en : obj.en || obj.bn) : '');

  const [activeCategory, setActiveCategory] = useState('all');
  const [settingFilter, setSettingFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSituation, setSelectedSituation] = useState('type2-tablets');
  const [expandedDevices, setExpandedDevices] = useState(() =>
    new Set(HEALTH_DEVICES[0] ? [HEALTH_DEVICES[0].id] : [])
  );
  const [deviceTabMap, setDeviceTabMap] = useState(() =>
    HEALTH_DEVICES[0] ? { [HEALTH_DEVICES[0].id]: 'science' } : {}
  );
  const [showAllDevices, setShowAllDevices] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState(null);
  const [activePhotos, setActivePhotos] = useState({});

  // Bangladesh Glucose Unit Converter state (mmol/L <-> mg/dL)
  const [mmolInput, setMmolInput] = useState('6.5');
  const [mgdlInput, setMgdlInput] = useState('117');

  // South Asian BMI & Waist Checker state
  const [weightKg, setWeightKg] = useState('68');
  const [heightCm, setHeightCm] = useState('165');
  const [waistCm, setWaistCm] = useState('88');
  const [sexForWaist, setSexForWaist] = useState('male');

  const handleMmolChange = (val) => {
    setMmolInput(val);
    const num = parseFloat(val);
    if (!Number.isNaN(num) && num >= 0) {
      setMgdlInput(String(Math.round(num * 18)));
    } else {
      setMgdlInput('');
    }
  };

  const handleMgdlChange = (val) => {
    setMgdlInput(val);
    const num = parseFloat(val);
    if (!Number.isNaN(num) && num >= 0) {
      setMmolInput((num / 18).toFixed(1));
    } else {
      setMmolInput('');
    }
  };

  const glucoseBand = useMemo(() => {
    const mmol = parseFloat(mmolInput);
    if (Number.isNaN(mmol) || mmol <= 0) return null;
    if (mmol < 3.9) {
      return {
        tone: 'high',
        en: 'Low blood sugar (< 3.9 mmol/L / 70 mg/dL) — take fast sugar immediately if symptomatic.',
        bn: 'রক্তের সুগার কম (< ৩.৯ mmol/L / ৭০ mg/dL) — লক্ষণ থাকলে দ্রুত চিনি/গ্লুকোজ নিন।',
      };
    }
    if (mmol <= 7.2) {
      return {
        tone: 'low',
        en: 'Within common pre-meal target range (4.4 – 7.2 mmol/L / 80 – 130 mg/dL).',
        bn: 'খাবারের আগের সাধারণ লক্ষ্য সীমার মধ্যে (৪.৪ – ৭.২ mmol/L / ৮০ – ১৩০ mg/dL)।',
      };
    }
    if (mmol < 10.0) {
      return {
        tone: 'moderate',
        en: 'Acceptable 1–2 hours after a meal (< 10.0 mmol/L / 180 mg/dL), or elevated if fasting.',
        bn: 'খাবারের ১–২ ঘণ্টা পর গ্রহণযোগ্য (< ১০.০ mmol/L / ১৮০ mg/dL), তবে খালি পেটে হলে বেশি।',
      };
    }
    return {
      tone: 'high',
      en: 'Elevated blood sugar (≥ 10.0 mmol/L / 180 mg/dL) — record in your logbook and review with your doctor.',
      bn: 'উচ্চ রক্তের সুগার (≥ ১০.০ mmol/L / ১৮০ mg/dL) — লগবুকে লিখে রাখুন এবং ডাক্তারের পরামর্শ নিন।',
    };
  }, [mmolInput]);

  const bmiSummary = useMemo(() => {
    const w = parseFloat(weightKg);
    const h = parseFloat(heightCm) / 100;
    const waist = parseFloat(waistCm);
    if (Number.isNaN(w) || Number.isNaN(h) || h <= 0.5) return null;
    const bmi = w / (h * h);
    let bandEn = 'Healthy Asian BMI (18.5 – 22.9)';
    let bandBn = 'স্বাভাবিক এশীয় বিএমআই (১৮.৫ – ২২.৯)';
    let tone = 'low';
    if (bmi < 18.5) {
      bandEn = 'Underweight (< 18.5)';
      bandBn = 'কম ওজন (< ১৮.৫)';
      tone = 'moderate';
    } else if (bmi >= 23 && bmi < 27.5) {
      bandEn = 'Overweight by South Asian cut-off (23.0 – 27.4)';
      bandBn = 'দক্ষিণ এশীয় মানদণ্ডে অতিরিক্ত ওজন (২৩.০ – ২৭.৪)';
      tone = 'moderate';
    } else if (bmi >= 27.5) {
      bandEn = 'Obesity by South Asian cut-off (≥ 27.5)';
      bandBn = 'দক্ষিণ এশীয় মানদণ্ডে স্থূলতা (≥ ২৭.৫)';
      tone = 'high';
    }
    const waistCutoff = sexForWaist === 'male' ? 90 : 80;
    const waistHigh = !Number.isNaN(waist) && waist >= waistCutoff;
    return {
      bmi: bmi.toFixed(1),
      bandEn,
      bandBn,
      tone,
      waistHigh,
      waistCutoff,
    };
  }, [weightKg, heightCm, waistCm, sexForWaist]);

  const filteredDevices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HEALTH_DEVICES.filter((device) => {
      if (activeCategory !== 'all' && device.category !== activeCategory) return false;
      if (settingFilter !== 'all' && device.setting !== settingFilter) return false;
      if (!q) return true;
      const haystack = [
        device.name.en,
        device.name.bn,
        device.tagline.en,
        device.tagline.bn,
        device.whoNeeds.en,
        device.whoNeeds.bn,
        device.howItWorks.en,
        device.howItWorks.bn,
        device.bangladesh.where.en,
        device.bangladesh.where.bn,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [activeCategory, settingFilter, searchQuery]);

  const currentFinder = useMemo(
    () => DEVICE_FINDER.find((item) => item.id === selectedSituation) || DEVICE_FINDER[0],
    [selectedSituation]
  );

  const toggleDeviceExpand = (id, targetTab = 'all') => {
    setExpandedDevices((prev) => {
      const next = new Set(prev);
      const currentTab = deviceTabMap[id] || 'all';
      if (next.has(id) && (targetTab === 'toggle' || currentTab === targetTab)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    if (targetTab !== 'toggle') {
      setDeviceTabMap((prev) => ({ ...prev, [id]: targetTab }));
    }
  };

  const jumpToDevice = (id) => {
    setActiveCategory('all');
    setSettingFilter('all');
    setSearchQuery('');
    setShowAllDevices(true);
    setExpandedDevices((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    setDeviceTabMap((prev) => ({ ...prev, [id]: 'all' }));
    setTimeout(() => {
      const el = document.getElementById(`device-card-${id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const totalVideos = useMemo(
    () => HEALTH_DEVICES.reduce((acc, d) => acc + (d.videos?.length || 0), 0),
    []
  );

  return (
    <PageContainer className="py-6 sm:py-8 space-y-8">
      {/* 1. HERO BANNER */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0F2942] via-[#153B5E] to-[#0F766E] text-white p-6 sm:p-8 shadow-clinical-md space-y-5 border border-[#1E4970]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-[#99F6E4] text-xs font-bold tracking-wide uppercase">
            <Cpu className="w-4 h-4 text-[#5EEAD4]" />
            <span>
              {isBn
                ? 'ডায়াবেটিস ও হৃদরোগের মেডিকেল ডিভাইস গাইড · বাংলাদেশ সংস্করণ'
                : 'Diabetes & Cardiovascular Health Devices · Bangladesh Edition'}
            </span>
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-white">
            <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25">
              {isBn ? `${HEALTH_DEVICES.length}টি ডিভাইস` : `${HEALTH_DEVICES.length} Essential Devices`}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25">
              {isBn ? `${totalVideos}টি ভিডিও টিউটোরিয়াল` : `${totalVideos} Video Tutorials`}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/15 border border-white/25">
              {isBn ? 'বাংলা ও ইংরেজি' : 'Bilingual (BN + EN)'}
            </span>
          </div>
        </div>

        <div className="max-w-4xl space-y-3">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-white drop-shadow-2xs">
            {isBn
              ? 'ডায়াবেটিস ও হৃদরোগীদের জন্য প্রয়োজনীয় স্বাস্থ্য ডিভাইস: উপকারিতা, কেন ব্যবহার করবেন এবং কীভাবে কাজ করে'
              : 'Essential Health Devices for Diabetes & Heart Patients: Benefits, Why They Matter & How They Work'}
          </h1>
          <p className="text-sm sm:text-base text-white/90 leading-relaxed">
            {isBn
              ? 'গ্লুকোমিটার, সিজিএম, ইনসুলিন পেন, ইনসুলিন কুলিং ওয়ালেট, ডিজিটাল প্রেশার মেশিন, পালস অক্সিমিটার, পোর্টেবল ইসিজি ও HbA1c অ্যানালাইজার—প্রতিটি যন্ত্রের সহজ বৈজ্ঞানিক ব্যাখ্যা, ধাপে ধাপে ব্যবহারের নিয়ম, ছবি, ভিডিও এবং বাংলাদেশের বাজারে দাম ও প্রাপ্যতা।'
              : 'Understand glucometers, CGMs, insulin pens, cooling wallets, upper-arm blood pressure monitors, pulse oximeters, portable ECGs, and HbA1c analyzers — with real device photos, video demonstrations, simple science explanations, and Bangladesh price & climate tips.'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="rounded-2xl bg-white/95 text-[#12304A] p-3.5 border border-white shadow-clinical-xs">
            <p className="text-xs text-[#0F766E] font-extrabold uppercase">
              {isBn ? 'ডায়াবেটিস ডিভাইস' : 'Diabetes Care'}
            </p>
            <p className="text-lg font-extrabold text-[#12304A] mt-0.5">
              {isBn ? 'সুগার ও ইনসুলিন যন্ত্র' : 'Glucose & Insulin'}
            </p>
            <p className="text-[11px] text-[#475569] mt-0.5 font-medium">
              {isBn ? 'গ্লুকোমিটার, সিজিএম, পেন ও পা পরীক্ষা' : 'Meters, CGM, pens & foot check'}
            </p>
          </div>
          <div className="rounded-2xl bg-white/95 text-[#12304A] p-3.5 border border-white shadow-clinical-xs">
            <p className="text-xs text-[#0F766E] font-extrabold uppercase">
              {isBn ? 'হার্ট ও রক্তচাপ' : 'Heart & BP Care'}
            </p>
            <p className="text-lg font-extrabold text-[#12304A] mt-0.5">
              {isBn ? 'প্রেশার ও কার্ডিয়াক যন্ত্র' : 'BP & Cardiac Care'}
            </p>
            <p className="text-[11px] text-[#475569] mt-0.5 font-medium">
              {isBn ? 'বিপি মনিটর, SpO₂ ও পোর্টেবল ইসিজি' : 'BP cuffs, SpO₂ & single-lead ECG'}
            </p>
          </div>
          <div className="rounded-2xl bg-white/95 text-[#12304A] p-3.5 border border-white shadow-clinical-xs">
            <p className="text-xs text-[#0F766E] font-extrabold uppercase">
              {isBn ? 'বাংলাদেশ প্রেক্ষাপট' : 'Bangladesh Context'}
            </p>
            <p className="text-lg font-extrabold text-[#12304A] mt-0.5">
              {isBn ? 'দাম (৳) ও আবহাওয়া টিপস' : 'BDT (৳) & Climate Tips'}
            </p>
            <p className="text-[11px] text-[#475569] mt-0.5 font-medium">
              {isBn ? 'বর্ষার আর্দ্রতা, লোডশেডিং ও এনসিডি কর্নার' : 'Humidity, load-shedding & NCD corners'}
            </p>
          </div>
          <div className="rounded-2xl bg-white/95 text-[#12304A] p-3.5 border border-white shadow-clinical-xs">
            <p className="text-xs text-[#0F766E] font-extrabold uppercase">
              {isBn ? 'ডিভাইস ও ভিডিও' : 'Devices & Videos'}
            </p>
            <p className="text-lg font-extrabold text-[#12304A] mt-0.5">
              {isBn ? `${HEALTH_DEVICES.length}টি যন্ত্র · ${totalVideos}টি ভিডিও` : `${HEALTH_DEVICES.length} Devices · ${totalVideos} Videos`}
            </p>
            <p className="text-[11px] text-[#475569] mt-0.5 font-medium">
              {isBn ? 'বাংলা ও ইংরেজি প্রদর্শনী' : 'Bangla & English demonstrations'}
            </p>
          </div>
        </div>
      </div>

      {/* Non-Diagnostic Governance Notice */}
      <AlertBanner
        tone="info"
        title={
          isBn
            ? 'শিক্ষামূলক স্বাস্থ্য ডিভাইস গাইড — চিকিৎসকের প্রেসক্রিপশন বা রোগ নির্ণয়ের বিকল্প নয়'
            : 'Educational Device Guide — Not a Medical Prescription or Clinical Diagnosis'
        }
      >
        <p>
          {isBn
            ? 'এই পাতাটি রোগী ও পরিবারের সদস্যদের স্বাস্থ্য যন্ত্রের সঠিক ব্যবহার, কাজের ধরন এবং বাংলাদেশের প্রেক্ষাপটে সচেতনতা বৃদ্ধির জন্য তৈরি। কোনো ডিভাইসের একটি রিডিং দেখে নিজে নিজে ওষুধের মাত্রা পরিবর্তন বা বন্ধ করবেন না।'
            : 'This guide helps patients and families understand how common home and clinic devices work and how to use them safely in Bangladesh. Never start, stop, or change medication doses based on a single home reading without consulting a doctor.'}
        </p>
      </AlertBanner>

      {/* 2. INTERACTIVE SITUATION FINDER & BANGLADESH UNIT CONVERTER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Situation Finder */}
        <div className="lg:col-span-7">
          <ClinicalCard
            accent="teal"
            title={
              isBn
                ? 'আপনার পরিস্থিতি অনুযায়ী কোন ডিভাইসটি সবচেয়ে জরুরি?'
                : 'Which Health Device Do You Need Most?'
            }
            subtitle={
              isBn
                ? 'নিচের তালিকা থেকে আপনার বা পরিবারের সদস্যের স্বাস্থ্য পরিস্থিতি নির্বাচন করুন'
                : 'Select your health situation below to see essential vs. helpful devices'
            }
            icon={Sparkles}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {DEVICE_FINDER.map((item) => {
                  const active = item.id === selectedSituation;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedSituation(item.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                        active
                          ? 'bg-[#12304A] text-white border-[#12304A] shadow-clinical-xs'
                          : 'bg-[#F8FAFC] text-[#12304A] border-[#E2E8F0] hover:bg-white hover:border-[#0D9488]'
                      }`}
                    >
                      {pick(item.label)}
                    </button>
                  );
                })}
              </div>

              {currentFinder && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-4 space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {isBn ? 'সবচেয়ে জরুরি (অপরিহার্য)' : 'Essential First-Line Devices'}
                      </span>
                    </p>
                    <ul className="space-y-2">
                      {currentFinder.essential.map((devId) => {
                        const dev = deviceById(devId);
                        if (!dev) return null;
                        return (
                          <li key={devId}>
                            <button
                              type="button"
                              onClick={() => jumpToDevice(devId)}
                              className="w-full text-left p-2.5 rounded-xl bg-white border border-[#CCFBF1] hover:border-[#0D9488] transition flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#12304A] truncate">
                                  {pick(dev.name)}
                                </p>
                                <p className="text-[11px] text-[#64748B] truncate">
                                  {pick(AVAILABILITY[dev.availability])}
                                </p>
                              </div>
                              <span className="text-xs font-bold text-[#0D9488] shrink-0">
                                {isBn ? 'দেখুন →' : 'View →'}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#12304A] flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-[#0D9488]" />
                      <span>
                        {isBn
                          ? 'ডাক্তারের পরামর্শে সহায়ক ডিভাইস'
                          : 'Helpful Additions / Clinic Checks'}
                      </span>
                    </p>
                    <ul className="space-y-2">
                      {currentFinder.useful.map((devId) => {
                        const dev = deviceById(devId);
                        if (!dev) return null;
                        return (
                          <li key={devId}>
                            <button
                              type="button"
                              onClick={() => jumpToDevice(devId)}
                              className="w-full text-left p-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#12304A] transition flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#12304A] truncate">
                                  {pick(dev.name)}
                                </p>
                                <p className="text-[11px] text-[#64748B] truncate">
                                  {pick(SETTING[dev.setting])}
                                </p>
                              </div>
                              <span className="text-xs font-bold text-[#12304A] shrink-0">
                                {isBn ? 'দেখুন →' : 'View →'}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </ClinicalCard>
        </div>

        {/* Right 5 cols: Bangladesh Unit Converter & South Asian BMI Tool */}
        <div className="lg:col-span-5">
          <ClinicalCard
            accent="navy"
            title={
              isBn
                ? 'বাংলাদেশ গ্লুকোজ কনভার্টার ও এশীয় BMI টুল'
                : 'Bangladesh Glucose Converter & Asian BMI Tool'
            }
            subtitle={
              isBn
                ? 'বাংলাদেশের গ্লুকোমিটারের mmol/L ও ল্যাবের mg/dL রূপান্তর (১ mmol/L = ১৮ mg/dL)'
                : 'Convert between Bangladesh meter mmol/L and mg/dL (1 mmol/L = 18 mg/dL)'
            }
            icon={Calculator}
          >
            <div className="space-y-4">
              {/* Glucose Converter */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <p className="text-xs font-bold text-[#12304A]">
                  {isBn
                    ? '১. ব্লাড সুগার ইউনিট কনভার্টার (mmol/L ⇄ mg/dL)'
                    : '1. Blood Sugar Unit Converter (mmol/L ⇄ mg/dL)'}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="conv-mmol"
                      className="block text-[11px] font-bold text-[#475569] mb-1"
                    >
                      {isBn ? 'mmol/L (বাংলাদেশের মিটার)' : 'mmol/L (BD meters)'}
                    </label>
                    <input
                      id="conv-mmol"
                      type="number"
                      step="0.1"
                      min="0"
                      value={mmolInput}
                      onChange={(e) => handleMmolChange(e.target.value)}
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-mono font-bold text-[#12304A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="conv-mgdl"
                      className="block text-[11px] font-bold text-[#475569] mb-1"
                    >
                      {isBn ? 'mg/dL (যুক্তরাষ্ট্র / কিছু ল্যাব)' : 'mg/dL (US / some labs)'}
                    </label>
                    <input
                      id="conv-mgdl"
                      type="number"
                      step="1"
                      min="0"
                      value={mgdlInput}
                      onChange={(e) => handleMgdlChange(e.target.value)}
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-mono font-bold text-[#12304A]"
                    />
                  </div>
                </div>
                {glucoseBand && (
                  <div className="flex items-start gap-2 pt-1">
                    <StatusBadge
                      tone={glucoseBand.tone}
                      size="sm"
                      label={isBn ? 'রিডিং নির্দেশিকা' : 'Reading Guide'}
                    />
                    <p className="text-xs text-[#334155] leading-snug">
                      {isBn ? glucoseBand.bn : glucoseBand.en}
                    </p>
                  </div>
                )}
              </div>

              {/* South Asian BMI & Waist */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <p className="text-xs font-bold text-[#12304A]">
                  {isBn
                    ? '২. দক্ষিণ এশীয় BMI ও কোমরের মাপ যাচাই'
                    : '2. South Asian BMI & Waist Cut-Off Checker'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label htmlFor="device-weightKg" className="block text-[10px] font-bold text-[#475569] mb-0.5">
                      {isBn ? 'ওজন (কেজি)' : 'Weight (kg)'}
                    </label>
                    <input id="device-weightKg"
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label htmlFor="device-heightCm" className="block text-[10px] font-bold text-[#475569] mb-0.5">
                      {isBn ? 'উচ্চতা (সেমি)' : 'Height (cm)'}
                    </label>
                    <input id="device-heightCm"
                      type="number"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label htmlFor="device-waistCm" className="block text-[10px] font-bold text-[#475569] mb-0.5">
                      {isBn ? 'কোমর (সেমি)' : 'Waist (cm)'}
                    </label>
                    <input id="device-waistCm"
                      type="number"
                      value={waistCm}
                      onChange={(e) => setWaistCm(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label htmlFor="device-sexForWaist" className="block text-[10px] font-bold text-[#475569] mb-0.5">
                      {isBn ? 'লিঙ্গ' : 'Sex'}
                    </label>
                    <select id="device-sexForWaist"
                      value={sexForWaist}
                      onChange={(e) => setSexForWaist(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs font-semibold"
                    >
                      <option value="male">{isBn ? 'পুরুষ' : 'Male'}</option>
                      <option value="female">{isBn ? 'নারী' : 'Female'}</option>
                    </select>
                  </div>
                </div>
                {bmiSummary && (
                  <div className="text-xs space-y-1 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        tone={bmiSummary.tone}
                        size="sm"
                        label={`BMI ${bmiSummary.bmi} kg/m²`}
                      />
                      <span className="font-semibold text-[#12304A]">
                        {isBn ? bmiSummary.bandBn : bmiSummary.bandEn}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#475569]">
                      {bmiSummary.waistHigh
                        ? isBn
                          ? `কোমরের পরিধি দক্ষিণ এশীয় ঝুঁকির সীমার (${bmiSummary.waistCutoff} সেমি) সমান বা বেশি — পেটের ভিসেরাল চর্বি ইনসুলিন রেজিস্ট্যান্স বাড়ায়।`
                          : `Waist is at or above the South Asian threshold (${bmiSummary.waistCutoff} cm) — central fat raises diabetes & heart risk.`
                        : isBn
                        ? `কোমরের পরিধি দক্ষিণ এশীয় সীমার (< ${bmiSummary.waistCutoff} সেমি) নিচে আছে।`
                        : `Waist is below the South Asian abdominal risk cut-off (< ${bmiSummary.waistCutoff} cm).`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </ClinicalCard>
        </div>
      </div>

      {/* 3. FILTER & SEARCH BAR */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-clinical-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Device categories">
            {DEVICE_CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              const count =
                cat.id === 'all'
                  ? HEALTH_DEVICES.length
                  : HEALTH_DEVICES.filter((d) => d.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#12304A] text-white shadow-clinical-xs'
                      : 'bg-[#F6F9FC] text-[#12304A] hover:bg-[#E2E8F0]/70 border border-[#E2E8F0]'
                  }`}
                >
                  {pick(cat)} ({count})
                </button>
              );
            })}
          </div>

          {/* Search & Setting Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isBn
                    ? 'ডিভাইস খুঁজুন (যেমন: গ্লুকোমিটার, প্রেশার, ইসিজি)...'
                    : 'Search device (e.g. glucometer, BP, ECG)...'
                }
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#CBD5E1] text-xs focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <select
              aria-label={isBn ? 'ব্যবহারের স্থান' : 'Usage setting'}
              value={settingFilter}
              onChange={(e) => setSettingFilter(e.target.value)}
              className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#12304A]"
            >
              <option value="all">{isBn ? 'সব স্থান (বাসা ও ক্লিনিক)' : 'All settings'}</option>
              <option value="home">{isBn ? 'বাড়িতে ব্যবহার' : 'Home use'}</option>
              <option value="guided">{isBn ? 'ডাক্তারের পরামর্শে বাড়িতে' : 'Home, doctor-guided'}</option>
              <option value="clinic">{isBn ? 'ক্লিনিক / ল্যাব' : 'Clinic / lab'}</option>
            </select>
          </div>
        </div>

        {/* Quick Jump Index Drawer & Bulk Expand/Collapse Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
          <div className="flex-1 min-w-[240px]">
            <EvidenceDetails
              tone="teal"
              badge={isBn ? `${HEALTH_DEVICES.length}টি ডিভাইস` : `${HEALTH_DEVICES.length} Devices`}
              label={
                isBn
                  ? 'দ্রুত যেকোনো ডিভাইসে যেতে তালিকা খুলুন'
                  : 'Open quick-jump index for all 13 devices'
              }
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {HEALTH_DEVICES.map((dev) => (
                  <button
                    key={dev.id}
                    type="button"
                    onClick={() => jumpToDevice(dev.id)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0FDFA] text-[#12304A] hover:text-[#0F766E] border border-[#E2E8F0] hover:border-[#99F6E4] text-xs font-semibold transition cursor-pointer"
                  >
                    {pick(dev.name)}
                  </button>
                ))}
              </div>
            </EvidenceDetails>
          </div>

          <button
            type="button"
            onClick={() => {
              const allExpanded = filteredDevices.every((d) => expandedDevices.has(d.id));
              if (allExpanded) {
                setExpandedDevices(new Set());
              } else {
                setShowAllDevices(true);
                setExpandedDevices(new Set(HEALTH_DEVICES.map((d) => d.id)));
                const allTabs = {};
                HEALTH_DEVICES.forEach((d) => {
                  allTabs[d.id] = 'all';
                });
                setDeviceTabMap(allTabs);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F0FDFA] hover:bg-[#CCFBF1]/60 text-[#0F766E] border border-[#99F6E4] text-xs font-bold transition cursor-pointer shrink-0"
          >
            {filteredDevices.every((d) => expandedDevices.has(d.id)) ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>{isBn ? 'সবগুলো সংক্ষিপ্ত করুন' : 'Collapse all details'}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>{isBn ? 'সব ডিভাইসের বিস্তারিত খুলুন' : 'Expand all device details'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4. CONCISE DEVICE CARDS WITH ACTION TAB BUTTONS */}
      <div className="space-y-5">
        {(activeCategory !== 'all' || settingFilter !== 'all' || Boolean(searchQuery.trim()) || showAllDevices
          ? filteredDevices
          : filteredDevices.slice(0, 4)
        ).map((device, index) => {
          const isExpanded = expandedDevices.has(device.id);
          const activeTab = deviceTabMap[device.id] || 'all';
          const showScience = isExpanded && (activeTab === 'science' || activeTab === 'all');
          const showUsage = isExpanded && (activeTab === 'usage' || activeTab === 'all');
          const showSafety = isExpanded && (activeTab === 'safety' || activeTab === 'all');
          const showVideos = isExpanded && (activeTab === 'videos' || activeTab === 'all');
          const avail = AVAILABILITY[device.availability] || AVAILABILITY.wide;
          const settingObj = SETTING[device.setting] || SETTING.home;
          const costObj = COST_LABELS[device.costTier] || COST_LABELS[1];
          const allPhotoKeys = [device.image, ...(device.extraImages || [])];
          const currentPhotoKey = activePhotos[device.id] || device.image;
          const credit = IMAGE_CREDITS[currentPhotoKey] || IMAGE_CREDITS[device.image];

          return (
            <article
              key={device.id}
              id={`device-card-${device.id}`}
              className="scroll-mt-24 rounded-3xl bg-white border border-[#E2E8F0] shadow-clinical-sm overflow-hidden transition-all"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left 4 cols: Compact Device Photo Gallery */}
                <div className="lg:col-span-4 bg-gradient-to-b from-[#F0FDFA] to-[#F8FAFC] p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[#E2E8F0] flex flex-col justify-between space-y-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#12304A] text-white text-xs font-extrabold">
                        #{index + 1} ·{' '}
                        {device.category === 'diabetes'
                          ? isBn
                            ? 'ডায়াবেটিস'
                            : 'Diabetes'
                          : device.category === 'heart'
                          ? isBn
                            ? 'হার্ট ও রক্তচাপ'
                            : 'Heart & BP'
                          : device.category === 'clinic'
                          ? isBn
                            ? 'ক্লিনিক ও ল্যাব'
                            : 'Clinic & Lab'
                          : isBn
                          ? 'ডায়াবেটিস ও হার্ট উভয়'
                          : 'Diabetes & Heart'}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${costObj.cls}`}>
                        {costObj.symbol} · {pick(costObj)}
                      </span>
                    </div>

                    <div className="relative rounded-2xl overflow-hidden bg-white border border-[#E2E8F0] aspect-[16/10] flex items-center justify-center shadow-inner">
                      <img
                        src={`/devices/${currentPhotoKey}.jpg`}
                        alt={pick(device.name)}
                        loading="lazy"
                        className="w-full h-full object-contain p-2"
                      />
                    </div>

                    {allPhotoKeys.length > 1 && (
                      <div className="flex items-center gap-2">
                        {allPhotoKeys.map((pKey, pIdx) => (
                          <button
                            key={pKey}
                            type="button"
                            onClick={() =>
                              setActivePhotos((prev) => ({ ...prev, [device.id]: pKey }))
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                              currentPhotoKey === pKey
                                ? 'bg-[#0D9488] text-white border-[#0D9488]'
                                : 'bg-white text-[#475569] border-[#CBD5E1]'
                            }`}
                          >
                            {isBn ? `ছবি ${pIdx + 1}` : `Photo ${pIdx + 1}`}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Reading Targets under Action Disclosure when collapsed */}
                  {device.readings && device.readings.length > 0 && (
                    <EvidenceDetails
                      tone="teal"
                      badge={isBn ? 'রিডিং মান' : 'Targets'}
                      label={isBn ? 'রিডিং বোঝার সংক্ষিপ্ত তালিকা দেখুন' : 'View quick reading reference'}
                    >
                      <dl className="space-y-1.5 text-xs">
                        {device.readings.map((r, rIdx) => (
                          <div
                            key={rIdx}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 border-b last:border-b-0 border-[#F1F5F9] pb-1.5 last:pb-0"
                          >
                            <dt className="text-[#475569] font-medium">{pick(r.label)}</dt>
                            <dd className="font-mono font-bold text-[#12304A]">{pick(r.value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </EvidenceDetails>
                  )}

                  {credit && (
                    <p className="text-[10px] text-[#475569] leading-snug">
                      {isBn ? 'ছবির সূত্র:' : 'Image credit:'} {credit.author} ({credit.license})
                    </p>
                  )}
                </div>

                {/* Right 8 cols: Concise Summary + Interactive Action Tab Bar */}
                <div className="lg:col-span-8 p-5 sm:p-6 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] text-xs font-bold">
                            {pick(settingObj)}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F8FAFC] text-[#334155] border border-[#CBD5E1] text-xs font-semibold">
                            {pick(avail)}
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#12304A]">
                          {pick(device.name)}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#334155] font-medium leading-relaxed">
                          {pick(device.tagline)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleDeviceExpand(device.id, 'toggle')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F6F9FC] hover:bg-[#E2E8F0] text-[#12304A] text-xs font-bold border border-[#E2E8F0] cursor-pointer shrink-0"
                      >
                        <span>
                          {isExpanded
                            ? isBn
                              ? 'সংক্ষিপ্ত করুন'
                              : 'Collapse'
                            : isBn
                            ? 'সব বিস্তারিত'
                            : 'Expand all'}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Concise Core Purpose & Bangladesh Price Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-8 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E] mb-1">
                          {isBn ? 'কাদের জন্য প্রয়োজন?' : 'Who Needs This Device?'}
                        </p>
                        <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                          {pick(device.whoNeeds)}
                        </p>
                      </div>
                      <div className="md:col-span-4 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 flex flex-col justify-center">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#92400E] mb-1">
                          {isBn ? 'বাংলাদেশে আনুমানিক দাম' : 'Approx. BD Price'}
                        </p>
                        <p className="text-xs sm:text-sm font-bold text-[#78350F] leading-snug">
                          {pick(device.bangladesh.price)}
                        </p>
                      </div>
                    </div>

                    {/* ACTION BUTTON BAR: Choose What Info to Open */}
                    <div className="rounded-2xl bg-[#F4F8FB] border border-[#E2E8F0] p-2.5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#12304A]">
                          {isBn
                            ? 'নিচের বাটনে ক্লিক করে প্রয়োজনীয় অংশটি পড়ুন:'
                            : 'Select a topic button below to read comfortably:'}
                        </span>
                        {isExpanded && (
                          <button
                            type="button"
                            onClick={() => toggleDeviceExpand(device.id, 'toggle')}
                            className="text-[11px] font-bold text-[#0F766E] hover:underline cursor-pointer"
                          >
                            {isBn ? 'বন্ধ করুন ✕' : 'Close panel ✕'}
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[
                          {
                            id: 'science',
                            icon: HeartPulse,
                            en: '1. Benefits & How It Works',
                            bn: '১. উপকারিতা ও কীভাবে কাজ করে',
                          },
                          {
                            id: 'usage',
                            icon: MapPin,
                            en: `2. Usage Steps (${device.steps?.length || 0}) & BD Tips`,
                            bn: `২. ব্যবহারের ধাপ (${device.steps?.length || 0}টি) ও বাজার টিপস`,
                          },
                          {
                            id: 'safety',
                            icon: AlertTriangle,
                            en: '3. Common Mistakes & Limits',
                            bn: '৩. সাধারণ ভুল ও ক্লিনিক্যাল সীমা',
                          },
                          ...(device.videos?.length
                            ? [
                                {
                                  id: 'videos',
                                  icon: Video,
                                  en: `4. Video Tutorials (${device.videos.length})`,
                                  bn: `৪. ভিডিও টিউটোরিয়াল (${device.videos.length}টি)`,
                                },
                              ]
                            : []),
                          {
                            id: 'all',
                            icon: Sparkles,
                            en: 'All Details',
                            bn: 'সব একসাথে',
                          },
                        ].map((tab) => {
                          const TabIcon = tab.icon;
                          const active = isExpanded && activeTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleDeviceExpand(device.id, tab.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                active
                                  ? 'bg-[#12304A] text-white border-[#12304A] shadow-clinical-xs'
                                  : 'bg-white text-[#12304A] border-[#CBD5E1] hover:border-[#0D9488] hover:bg-[#F0FDFA]'
                              }`}
                            >
                              <TabIcon className={`w-3.5 h-3.5 ${active ? 'text-[#5EEAD4]' : 'text-[#0D9488]'}`} />
                              <span>{isBn ? tab.bn : tab.en}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* TAB 1: Benefits & How It Works */}
                    {showScience && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div className="rounded-2xl border border-[#99F6E4] bg-[#F0FDFA]/70 p-4 space-y-2.5">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E] flex items-center gap-1.5">
                            <HeartPulse className="w-4 h-4" />
                            <span>
                              {isBn
                                ? 'কেন ব্যবহার করা হয় ও এর উপকারিতা'
                                : 'Why It Is Used & Key Benefits'}
                            </span>
                          </h3>
                          <ul className="space-y-2 text-xs sm:text-sm text-[#12304A]">
                            {device.why.map((item, wIdx) => (
                              <li key={wIdx} className="flex items-start gap-2 leading-relaxed">
                                <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                                <span>{pick(item)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 space-y-2.5">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#12304A] flex items-center gap-1.5">
                            <Cpu className="w-4 h-4 text-[#0D9488]" />
                            <span>
                              {isBn
                                ? 'ডিভাইসটি কীভাবে কাজ করে? (সহজ বিজ্ঞান)'
                                : 'How Does It Work? (Plain-Language Science)'}
                            </span>
                          </h3>
                          <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                            {pick(device.howItWorks)}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* TAB 2: Step-by-Step Usage & Bangladesh Context */}
                    {showUsage && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2.5">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#12304A]">
                            {isBn
                              ? 'সঠিকভাবে ব্যবহারের ধাপসমূহ'
                              : 'Step-by-Step Correct Usage'}
                          </h3>
                          <ol className="space-y-2 text-xs text-[#334155]">
                            {device.steps.map((st, sIdx) => (
                              <li key={sIdx} className="flex items-start gap-2.5 leading-relaxed">
                                <span className="w-5 h-5 rounded-full bg-[#12304A] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                  {sIdx + 1}
                                </span>
                                <span>{pick(st)}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 space-y-2.5">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#92400E] flex items-center gap-1.5">
                            <MapPin className="w-4 h-4" />
                            <span>
                              {isBn
                                ? 'বাংলাদেশ প্রেক্ষাপট: দাম, কোথায় পাবেন ও স্থানীয় টিপস'
                                : 'Bangladesh Perspective: Price, Where to Buy & Local Tips'}
                            </span>
                          </h3>
                          <div className="text-xs text-[#78350F] space-y-1.5">
                            <p>
                              <strong>{isBn ? 'আনুমানিক বাজারমূল্য:' : 'Approx. BD Price:'}</strong>{' '}
                              {pick(device.bangladesh.price)}
                            </p>
                            <p>
                              <strong>{isBn ? 'কোথায় পাওয়া যায়:' : 'Where to find:'}</strong>{' '}
                              {pick(device.bangladesh.where)}
                            </p>
                          </div>
                          <ul className="space-y-1.5 text-xs text-[#78350F] pt-1">
                            {device.bangladesh.tips.map((tip, tIdx) => (
                              <li key={tIdx} className="flex items-start gap-2 leading-relaxed">
                                <span className="font-bold text-[#D97706]">•</span>
                                <span>{pick(tip)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* TAB 3: Common Mistakes & Clinical Limits */}
                    {showSafety && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div className="rounded-2xl bg-rose-50/60 border border-rose-200 p-4 space-y-2">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4" />
                            <span>
                              {isBn
                                ? 'সাধারণ ভুল যা এড়িয়ে চলবেন'
                                : 'Common Mistakes to Avoid'}
                            </span>
                          </h4>
                          <ul className="space-y-1.5 text-xs text-rose-900">
                            {device.mistakes.map((m, mIdx) => (
                              <li key={mIdx} className="flex items-start gap-2 leading-relaxed">
                                <span className="font-bold">✕</span>
                                <span>{pick(m)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4" />
                            <span>
                              {isBn
                                ? 'ডিভাইসের সীমাবদ্ধতা'
                                : 'Clinical Limitations'}
                            </span>
                          </h4>
                          <ul className="space-y-1.5 text-xs text-slate-700">
                            {device.limits.map((lim, lIdx) => (
                              <li key={lIdx} className="flex items-start gap-2 leading-relaxed">
                                <span className="font-bold">•</span>
                                <span>{pick(lim)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* TAB 4: Embedded Video Demonstrations */}
                    {showVideos && device.videos && device.videos.length > 0 && (
                      <div className="space-y-3 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#12304A] flex items-center gap-1.5">
                            <Video className="w-4 h-4 text-[#0D9488]" />
                            <span>
                              {isBn
                                ? `ভিডিও টিউটোরিয়াল ও ব্যবহারবিধি (${device.videos.length}টি ভিডিও)`
                                : `Video Demonstrations & How-To Guides (${device.videos.length})`}
                            </span>
                          </h3>
                          <span className="text-[11px] text-[#475569]">
                            {isBn
                              ? 'থাম্বনেইলে ক্লিক করে এখানেই ভিডিও চালান'
                              : 'Click any thumbnail to play inline'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {device.videos.map((video) => (
                            <VideoEmbedCard
                              key={video.id}
                              video={video}
                              isBn={isBn}
                              activeVideoId={activeVideoId}
                              setActiveVideoId={setActiveVideoId}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}

        {activeCategory === 'all' && settingFilter === 'all' && !searchQuery.trim() && filteredDevices.length > 4 && (
          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-4 shadow-clinical-xs flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-semibold text-[#334155]">
              {showAllDevices
                ? isBn
                  ? `সব ${filteredDevices.length}টি স্বাস্থ্য ডিভাইস দেখানো হচ্ছে`
                  : `Showing all ${filteredDevices.length} health devices`
                : isBn
                ? `${filteredDevices.length}টি ডিভাইসের মধ্যে প্রথম ৪টি সংক্ষিপ্ত আকারে দেখানো হচ্ছে`
                : `Showing 4 of ${filteredDevices.length} health devices for comfortable reading`}
            </span>
            <button
              type="button"
              onClick={() => setShowAllDevices((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold shadow-clinical-xs transition cursor-pointer"
            >
              {showAllDevices ? (
                <>
                  <span>{isBn ? 'সংক্ষিপ্ত তালিকা দেখুন (৪টি)' : 'Show concise list (4 devices)'}</span>
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>
                    {isBn
                      ? `সব ${filteredDevices.length}টি স্বাস্থ্য ডিভাইস দেখুন`
                      : `Show all ${filteredDevices.length} health devices`}
                  </span>
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 5. EMERGENCY RED FLAGS TABLE */}
      <ClinicalCard
        accent="navy"
        title={
          isBn
            ? 'বিপজ্জনক রিডিং ও জরুরি সতর্ক সংকেত: কখন দ্রুত হাসপাতালে বা ৯৯৯-এ যাবেন?'
            : 'Emergency Red-Flag Readings: When to Seek Immediate Hospital Care or Call 999'
        }
        subtitle={
          isBn
            ? 'বাসার ডিভাইসে নিচের রিডিং বা লক্ষণ দেখা দিলে দেরি না করে জরুরি ব্যবস্থা নিন'
            : 'Act immediately if a home device shows any of these critical thresholds or warning symptoms'
        }
        icon={ShieldAlert}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#FEF2F2] text-[#991B1B] font-extrabold text-xs uppercase">
                <th className="py-3 px-4">{isBn ? 'ডিভাইস' : 'Device'}</th>
                <th className="py-3 px-4">{isBn ? 'সতর্কতামূলক রিডিং / লক্ষণ' : 'Red-Flag Reading / Symptom'}</th>
                <th className="py-3 px-4">{isBn ? 'করণীয় পদক্ষেপ' : 'Immediate Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {RED_FLAGS.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#FFF5F5]">
                  <td className="py-3.5 px-4 font-bold text-[#12304A] whitespace-nowrap">
                    {pick(row.device)}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#B91C1C]">
                    {pick(row.reading)}
                  </td>
                  <td className="py-3.5 px-4 text-[#334155] leading-relaxed">
                    {pick(row.action)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ClinicalCard>

      {/* 6. BUYING CHECKLIST, MAINTENANCE & BANGLADESH PUBLIC SUPPORT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ClinicalCard
          accent="teal"
          title={
            isBn
              ? 'বাংলাদেশে ডিভাইস কেনার আগে ৭টি চেকলিস্ট'
              : '7-Point Checklist Before Buying in Bangladesh'
          }
          icon={ShieldCheck}
        >
          <div className="space-y-3">
            <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
              {BUYING_CHECKLIST.slice(0, 2).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{pick(item)}</span>
                </li>
              ))}
            </ul>
            <EvidenceDetails
              tone="teal"
              badge={isBn ? '৭টি পয়েন্ট' : 'All 7 Points'}
              label={isBn ? 'বাকি ৫টি কেনার চেকলিস্ট দেখুন' : 'View remaining 5 buying checklist points'}
            >
              <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
                {BUYING_CHECKLIST.slice(2).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                    <span>{pick(item)}</span>
                  </li>
                ))}
              </ul>
            </EvidenceDetails>
          </div>
        </ClinicalCard>

        <ClinicalCard
          accent="navy"
          title={
            isBn
              ? 'ডিভাইসের যত্ন ও ব্যবহৃত সুঁই নিরাপদে ফেলার নিয়ম'
              : 'Device Care, Monsoon Storage & Safe Needle Disposal'
          }
          icon={Wrench}
        >
          <div className="space-y-3">
            <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
              {CARE_TIPS.slice(0, 2).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <span className="font-bold text-[#0D9488]">•</span>
                  <span>{pick(item)}</span>
                </li>
              ))}
            </ul>
            <EvidenceDetails
              badge={isBn ? 'যত্ন ও নিষ্পত্তি' : 'Care & Disposal'}
              label={isBn ? 'বর্ষার আর্দ্রতা ও সুঁই ফেলার সম্পূর্ণ নিয়ম দেখুন' : 'View all monsoon storage & needle disposal rules'}
            >
              <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
                {CARE_TIPS.slice(2).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <span className="font-bold text-[#0D9488]">•</span>
                    <span>{pick(item)}</span>
                  </li>
                ))}
              </ul>
            </EvidenceDetails>
          </div>
        </ClinicalCard>

        <ClinicalCard
          accent="teal"
          title={
            isBn
              ? 'বাংলাদেশে সরকারি ও প্রাতিষ্ঠানিক সহায়তা এবং পরবর্তী ধাপ'
              : 'Bangladesh Health Support & Next Steps in VitaGuard'
          }
          icon={Stethoscope}
        >
          <div className="space-y-3">
            <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
              {BD_SUPPORT.slice(0, 2).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 leading-relaxed">
                  <MapPin className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>{pick(item)}</span>
                </li>
              ))}
            </ul>
            {BD_SUPPORT.length > 2 && (
              <EvidenceDetails
                tone="teal"
                badge={isBn ? 'সরকারি সহায়তা' : 'Public Support'}
                label={isBn ? 'আরও প্রাতিষ্ঠানিক সহায়তার তথ্য দেখুন' : 'View additional public support & NCD centers'}
              >
                <ul className="space-y-2 text-xs sm:text-sm text-[#334155]">
                  {BD_SUPPORT.slice(2).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 leading-relaxed">
                      <MapPin className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                      <span>{pick(item)}</span>
                    </li>
                  ))}
                </ul>
              </EvidenceDetails>
            )}

            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-2">
              <Link to="/assessment">
                <MedicalButton variant="primary" size="sm" leftIcon={<Activity className="w-3.5 h-3.5" />}>
                  {isBn ? 'এআই স্বাস্থ্য স্ক্রিনিং করুন' : 'Run Health Screening'}
                </MedicalButton>
              </Link>
              <Link to="/hospitals">
                <MedicalButton variant="outline" size="sm">
                  {isBn ? 'হাসপাতাল ডিরেক্টরি' : 'Hospital Directory'}
                </MedicalButton>
              </Link>
              <Link to="/knowledge">
                <MedicalButton variant="ghost" size="sm" leftIcon={<BookOpen className="w-3.5 h-3.5" />}>
                  {isBn ? 'জ্ঞান হাব' : 'Knowledge Hub'}
                </MedicalButton>
              </Link>
            </div>
          </div>
        </ClinicalCard>
      </div>
    </PageContainer>
  );
}

export default HealthDevices;
