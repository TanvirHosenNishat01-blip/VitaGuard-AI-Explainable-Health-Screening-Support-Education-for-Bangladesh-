import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  Calculator,
  Compass,
  HeartPulse,
  Lock,
  MessageSquare,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import API from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roles';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import MedicalButton from '../components/ui/MedicalButton';
import StatusBadge from '../components/ui/StatusBadge';
import AlertBanner from '../components/ui/AlertBanner';
import EvidenceDetails from '../components/ui/EvidenceDetails';
import UserAvatar from '../components/ui/UserAvatar';
import { formatSpecialtyLabel } from '../constants/specialties';

const COPY = {
  en: {
    eyebrow: 'TriNexus · VitaGuard AI · Bangladesh',
    heroTitle: 'Simple, Honest Health Screening for Every Community',
    heroLead:
      'Check early diabetes and heart-risk indicators without laboratory blood tests, understand the reasons in plain language, and connect with admin-reviewed doctors by specialty.',
    primaryCta: 'Start Bangladesh Screening',
    secondaryCta: 'View All 4 Pathways',
    dashboardCta: 'Open My Dashboard',
    safetyTitle: 'Screening Support Only — Never a Medical Diagnosis or Prescription',
    safetyBody:
      'VitaGuard AI helps you prepare for a doctor visit. It does not diagnose disease, prescribe medicines, or replace a qualified physician. If you feel unwell or have chest pain, visit a clinic or hospital right away.',
    governanceNote:
      'Governance status: NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED.',
    stepsTitle: 'How It Works in 3 Simple Steps',
    steps: [
      {
        num: '01',
        title: 'Enter Basic Health Info',
        desc: 'Use age, height/weight (BMI), and blood pressure. No lab blood report is required for the Bangladesh screening tools.',
      },
      {
        num: '02',
        title: 'Read Clear Results & Reasons',
        desc: 'See your screening index (DiaBD + TreeSHAP) or 10-year WHO South Asia chart band in calm, plain English or Bangla.',
      },
      {
        num: '03',
        title: 'Save History & Choose a Doctor',
        desc: 'Sign in to save your screening history, pick a doctor by specialty (Medicine, Heart, Diabetes), and request a follow-up.',
      },
    ],
    factsLabel: 'Read Ethical Rules, Model Honesty & Privacy Details',
    factsBadge: 'Ethics & Transparency',
    facts: [
      ['Four Separate Pathways', 'DiaBD, WHO South Asia chart, Pima demo, and Cleveland demo stay strictly separate — never mixed on one leaderboard.'],
      ['DiaBD Limitations Disclosed', 'Active cutoff 0.51 is an uncalibrated screening index (locked test: 290 false positives, 27 misses). Confirm with a doctor and lab test.'],
      ['Pima & Cleveland Demos Only', 'Historical Pima (87.66% invalid due to insulin leakage) and 1984 Cleveland referral models accept fixed synthetic profiles only.'],
      ['WHO Chart Safety Lockout', 'Published deterministic lookup for ages 40–74 only; automatically refuses if prior heart attack or stroke is reported.'],
      ['Strict Patient Privacy', 'Explicit consent is required before screening. Doctors see records only after a confirmed appointment; NID/DOB files stay private.'],
      ['No Prescriptions or False Reassurance', 'Low scores never guarantee safety, and the platform never recommends drug names or doses.'],
    ],
    faqLabel: 'Common Questions & Answers (FAQ)',
    faqBadge: '4 Quick Answers',
    faqs: [
      {
        q: 'Is this result a confirmed medical diagnosis?',
        a: 'No. Only a qualified doctor can diagnose diabetes or heart disease after proper clinical examination and laboratory tests.',
      },
      {
        q: 'Can I check without creating an account?',
        a: 'Yes. Guests can run Bangladesh DiaBD and WHO chart checks right away (screen-only). Sign in if you want results saved to your Patient Dashboard.',
      },
      {
        q: 'Are doctors verified by the government BMDC registry?',
        a: 'No. An administrator reviews each doctor’s typed BMDC number and uploaded certificate inside the platform. It is an admin review, not an official government seal.',
      },
      {
        q: 'Can I delete my saved screening data?',
        a: 'Yes. Signed-in patients can withdraw consent or request screening/account deletion anytime from Profile & Privacy.',
      },
    ],
  },
  bn: {
    eyebrow: 'ট্রাইনেক্সাস · ভিটাগার্ড এআই · বাংলাদেশ',
    heroTitle: 'সবার জন্য সহজ ও নির্ভরযোগ্য প্রাথমিক স্বাস্থ্য স্ক্রিনিং',
    heroLead:
      'ল্যাব রক্ত পরীক্ষা ছাড়াই ডায়াবেটিস ও হৃদরোগের প্রাথমিক ঝুঁকি দেখুন, সহজ বাংলায় কারণ বুঝুন এবং বিশেষজ্ঞতা দেখে অ্যাডমিন-পর্যালোচিত ডাক্তারের পরামর্শ নিন।',
    primaryCta: 'বাংলাদেশ স্ক্রিনিং শুরু করুন',
    secondaryCta: 'সব ৪টি পথ দেখুন',
    dashboardCta: 'আমার ড্যাশবোর্ডে যান',
    safetyTitle: 'এটি প্রাথমিক স্ক্রিনিং সহায়তা — কোনো রোগ নির্ণয় বা প্রেসক্রিপশন নয়',
    safetyBody:
      'ভিটাগার্ড এআই আপনাকে ডাক্তারের সাথে কথা বলার জন্য প্রস্তুত হতে সাহায্য করে। এটি কোনো রোগ নির্ণয় করে না বা ওষুধ লিখে দেয় না। বুকে ব্যথা বা অসুস্থ লাগলে দেরি না করে নিকটস্থ হাসপাতাল বা ডাক্তারের কাছে যান।',
    governanceNote:
      'শাসন অবস্থা: জমা দেওয়া হয়নি — অনুমোদিত নয় — নিয়োগের অনুমতি নেই (NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED)।',
    stepsTitle: 'মাত্র ৩টি সহজ ধাপে ব্যবহার করুন',
    steps: [
      {
        num: '০১',
        title: 'সাধারণ তথ্য দিন',
        desc: 'বয়স, উচ্চতা/ওজন (বিএমআই) ও রক্তচাপ দিন। বাংলাদেশ স্ক্রিনিংয়ের জন্য কোনো ল্যাব টেস্টের প্রয়োজন নেই।',
      },
      {
        num: '০২',
        title: 'সহজ বাংলায় ফল ও কারণ দেখুন',
        desc: 'DiaBD স্ক্রিনিং সূচক (TreeSHAP ব্যাখ্যাসহ) অথবা WHO দক্ষিণ এশিয়া ১০ বছরের হৃদঝুঁকি চার্ট স্পষ্টভাবে দেখুন।',
      },
      {
        num: '০৩',
        title: 'রেকর্ড সেভ করুন ও ডাক্তার বাছাই করুন',
        desc: 'লগইন করলে ফলাফল ড্যাশবোর্ডে সেভ থাকবে। মেডিসিন, হৃদরোগ বা ডায়াবেটিস বিশেষজ্ঞ ডাক্তার দেখে সময় নিন।',
      },
    ],
    factsLabel: 'নৈতিক নীতিমালা, বৈজ্ঞানিক স্বচ্ছতা ও গোপনীয়তার বিস্তারিত দেখুন',
    factsBadge: 'নৈতিকতা ও স্বচ্ছতা',
    facts: [
      ['চারটি আলাদা পথ', 'DiaBD, WHO চার্ট, পিমা ডেমো এবং ক্লিভল্যান্ড ডেমো সম্পূর্ণ আলাদা রাখা হয়েছে—একটি আরেকটির বিকল্প নয়।'],
      ['DiaBD সীমাবদ্ধতা প্রকাশ', '০.৫১ কাটঅফের সূচকটি রোগ নির্ণয় নয় (লক টেস্টে ২৯০টি ভুল অ্যালার্ম, ২৭টি মিস)। নিশ্চিত হতে ডাক্তার ও ল্যাব টেস্ট প্রয়োজন।'],
      ['পিমা ও ক্লিভল্যান্ড শুধু ডেমো', 'পিমার পুরোনো ৮৭.৬৬% ফল ইনসুলিন লিকেজের কারণে বাতিল। পিমা ও ১৯৮৪ ক্লিভল্যান্ড কেবল কৃত্রিম উদাহরণে সীমাবদ্ধ।'],
      ['WHO চার্টের নিরাপত্তা সীমা', 'শুধু ৪০–৭৪ বছর বয়সীদের জন্য প্রকাশিত ছক। আগে হার্ট অ্যাটাক বা স্ট্রোক থাকলে এটি স্বয়ংক্রিয়ভাবে হিসাব বন্ধ করে।'],
      ['রোগীর গোপনীয়তা সুরক্ষা', 'সম্মতি ছাড়া স্ক্রিনিং চলে না। নিশ্চিত অ্যাপয়েন্টমেন্ট ছাড়া ডাক্তার রেকর্ড দেখেন না; NID ও জন্ম সনদ গোপন থাকে।'],
      ['কোনো ওষুধ বা ভুল আশ্বাস নয়', 'কম স্কোর মানেই ঝুঁকিমুক্ত নয়, এবং প্ল্যাটফর্ম কখনোই ওষুধের নাম বা মাত্রা দেয় না।'],
    ],
    faqLabel: 'সাধারণ প্রশ্ন ও উত্তর (FAQ) দেখুন',
    faqBadge: '৪টি সংক্ষিপ্ত উত্তর',
    faqs: [
      {
        q: 'ভিটাগার্ড এআই-এর ফল কি চূড়ান্ত রোগ নির্ণয়?',
        a: 'না। কেবল একজন রেজিস্টার্ড চিকিৎসক পরীক্ষা-নিরীক্ষা ও ল্যাব রিপোর্টের মাধ্যমে রোগ নির্ণয় করতে পারেন।',
      },
      {
        q: 'লগইন না করেই কি স্বাস্থ্য স্ক্রিনিং দেখা যাবে?',
        a: 'হ্যাঁ। গেস্ট হিসেবেই বাংলাদেশ DiaBD ও WHO চার্ট দেখা যাবে। ফলাফল ড্যাশবোর্ডে সেভ রাখতে চাইলে সাইন ইন করুন।',
      },
      {
        q: 'ডাক্তাররা কি সরকারি বিএমডিসি রেজিস্ট্রি থেকে যাচাইকৃত?',
        a: 'না। অ্যাডমিন ডাক্তারের দেওয়া বিএমডিসি নম্বর ও আপলোডকৃত সার্টিফিকেট যাচাই করেন—এটি প্ল্যাটফর্ম অ্যাডমিন রিভিউ, সরকারি সিল নয়।',
      },
      {
        q: 'আমি কি আমার সেভ করা তথ্য মুছে ফেলতে পারব?',
        a: 'হ্যাঁ। লগইন করা রোগী যেকোনো সময় প্রোফাইল ও গোপনীয়তা ট্যাব থেকে সম্মতি প্রত্যাহার বা ডেটা মুছে ফেলতে পারেন।',
      },
    ],
  },
};

const PATHWAY_TABS = [
  {
    id: 'diabd',
    labelEn: 'DiaBD Bangladesh',
    labelBn: 'DiaBD ডায়াবেটিস',
    to: '/bangladesh',
    badgeEn: 'No Lab Needed · Screening Index',
    badgeBn: 'ল্যাব ছাড়াই · প্রাথমিক সূচক',
    inputsEn: 'Age, BMI, Blood Pressure & basic symptoms',
    inputsBn: 'বয়স, উচ্চতা/ওজন (বিএমআই), রক্তচাপ ও সাধারণ লক্ষণ',
    noteEn: 'Active cutoff 0.51 with TreeSHAP reasons. Screening index only — confirm with a doctor and HbA1c/FPG test.',
    noteBn: '০.৫১ কাটঅফ ও TreeSHAP কারণ দেখায়। এটি রোগ নির্ণয় নয়—নিশ্চিত হতে ডাক্তার ও রক্তের পরীক্ষা প্রয়োজন।',
    ctaEn: 'Open DiaBD Check',
    ctaBn: 'DiaBD যাচাই শুরু করুন',
  },
  {
    id: 'who',
    labelEn: 'WHO Heart Chart',
    labelBn: 'WHO হৃদঝুঁকি ছক',
    to: '/bangladesh',
    badgeEn: 'Published Chart · Ages 40–74',
    badgeBn: 'প্রকাশিত ছক · বয়স ৪০–৭৪',
    inputsEn: 'Age (40–74), Sex, Smoking, Systolic BP & BMI',
    inputsBn: 'বয়স (৪০–৭৪), লিঙ্গ, ধূমপান, সিস্টোলিক প্রেশার ও বিএমআই',
    noteEn: 'Deterministic WHO South Asia 10-year chart lookup. Automatically refuses if prior heart attack or stroke is reported.',
    noteBn: 'WHO দক্ষিণ এশিয়া ১০ বছরের ছক। আগে হার্ট অ্যাটাক বা স্ট্রোক থাকলে নিরাপত্তার কারণে হিসাব বন্ধ রাখে।',
    ctaEn: 'Open WHO Chart',
    ctaBn: 'WHO হৃদঝুঁকি দেখুন',
  },
  {
    id: 'pima',
    labelEn: 'Pima Demo',
    labelBn: 'Pima ডেমো',
    to: '/predict/diabetes',
    badgeEn: 'Synthetic Research Demo Only',
    badgeBn: 'শুধু গবেষণা ডেমো (ব্যক্তিগত নয়)',
    inputsEn: 'Fixed synthetic example profiles only (no personal medical input)',
    inputsBn: 'শুধু নির্ধারিত উদাহরণ প্রোফাইল (ব্যক্তিগত তথ্য নেওয়া হয় না)',
    noteEn: 'Historical 87.66% score was invalidated by insulin target leakage; personal inference is permanently retired (HTTP 410).',
    noteBn: 'পুরনো ৮৭.৬৬% ফলাফলে ডেটা লিকেজ থাকায় ব্যক্তিগত ব্যবহার স্থায়ীভাবে বন্ধ রাখা হয়েছে।',
    ctaEn: 'Inspect Pima Demo',
    ctaBn: 'Pima ডেমো দেখুন',
  },
  {
    id: 'cleveland',
    labelEn: 'Cleveland Demo',
    labelBn: 'Cleveland ডেমো',
    to: '/predict/cardio',
    badgeEn: 'Synthetic Research Demo Only',
    badgeBn: 'শুধু গবেষণা ডেমো (ব্যক্তিগত নয়)',
    inputsEn: 'Fixed synthetic 13-feature cardiac example profiles only',
    inputsBn: 'শুধু নির্ধারিত ১৩টি কার্ডিয়াক উদাহরণ প্রোফাইল',
    noteEn: 'Originates from a 1984 US catheterization referral cohort — kept as an educational demo, not community screening.',
    noteBn: '১৯৮৪ সালের মার্কিন হাসপাতাল কোহর্ট থেকে তৈরি—সাধারণ স্ক্রিনিং নয়, শুধু শিক্ষামূলক ডেমো হিসেবে আছে।',
    ctaEn: 'Inspect Cleveland Demo',
    ctaBn: 'Cleveland ডেমো দেখুন',
  },
];

function Home() {
  const { lang } = useLanguage();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const c = COPY[lang] || COPY.en;
  const isBn = lang === 'bn';
  const isLoggedIn = Boolean(token && user);

  // Interactive South Asian BMI Quick Calculator + 4-Pathway Explorer state
  const [weightKg, setWeightKg] = useState(66);
  const [heightCm, setHeightCm] = useState(165);
  const [activePathwayId, setActivePathwayId] = useState('diabd');

  // Public doctor-authored health notices (visible without login on the main page)
  const [publicNotices, setPublicNotices] = useState([]);
  const [noticesStatus, setNoticesStatus] = useState('loading');
  const [noticesAttempt, setNoticesAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setNoticesStatus('loading');
    API.get('/api/notices', { signal: controller.signal })
      .then(({ data }) => {
        setPublicNotices(Array.isArray(data?.notices) ? data.notices : []);
        setNoticesStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setNoticesStatus('error');
      });
    return () => controller.abort();
  }, [noticesAttempt]);

  const bmiData = useMemo(() => {
    const h = heightCm / 100;
    const bmi = h > 0 ? weightKg / (h * h) : 0;
    const totalInches = Math.round(heightCm / 2.54);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    const markerPct = Math.max(4, Math.min(96, ((bmi - 14) / (34 - 14)) * 100));
    if (bmi < 18.5) {
      return {
        value: bmi.toFixed(1),
        feetInches: `${feet}'${inches}"`,
        markerPct,
        tone: 'text-amber-800 bg-amber-50 border-amber-200',
        barColor: 'bg-amber-500',
        label: isBn ? 'কম ওজন (< ১৮.৫)' : 'Underweight (< 18.5)',
        tip: isBn ? 'পুষ্টিকর খাবার ও প্রয়োজনে চিকিৎসকের পরামর্শ নিন।' : 'Consider balanced nutrition and clinician advice.',
      };
    }
    if (bmi < 23.0) {
      return {
        value: bmi.toFixed(1),
        feetInches: `${feet}'${inches}"`,
        markerPct,
        tone: 'text-[#0F766E] bg-[#E6F6F4] border-[#B2E5DD]',
        barColor: 'bg-[#0D9488]',
        label: isBn ? 'স্বাভাবিক দক্ষিণ এশীয় সীমা (১৮.৫–২২.৯)' : 'Healthy South Asian Range (18.5–22.9)',
        tip: isBn ? 'নিয়মিত হাঁটা ও সুষম খাবার বজায় রাখুন।' : 'Maintain regular walking and balanced meals.',
      };
    }
    if (bmi < 27.5) {
      return {
        value: bmi.toFixed(1),
        feetInches: `${feet}'${inches}"`,
        markerPct,
        tone: 'text-amber-800 bg-amber-50 border-amber-200',
        barColor: 'bg-amber-500',
        label: isBn ? 'অতিরিক্ত ওজন · দক্ষিণ এশীয় মানদণ্ড (২৩.০–২৭.৪)' : 'Overweight · South Asian Cutoff (23.0–27.4)',
        tip: isBn ? 'ল্যাব ছাড়াই বাংলাদেশ ডায়াবেটিস ও হৃদঝুঁকি যাচাই করে দেখতে পারেন।' : 'Consider running the non-lab Bangladesh screening check.',
      };
    }
    return {
      value: bmi.toFixed(1),
      feetInches: `${feet}'${inches}"`,
      markerPct,
      tone: 'text-rose-800 bg-rose-50 border-rose-200',
      barColor: 'bg-rose-500',
      label: isBn ? 'উচ্চ ওজন / স্থূলতা · দক্ষিণ এশীয় মানদণ্ড (≥ ২৭.৫)' : 'Obesity Range · South Asian Cutoff (≥ 27.5)',
      tip: isBn ? 'প্রাথমিক যাচাই করুন এবং চিকিৎসকের সাথে পরামর্শের পরিকল্পনা নিন।' : 'Run an early screening check and plan a doctor follow-up.',
    };
  }, [weightKg, heightCm, isBn]);

  const activePathway = PATHWAY_TABS.find((p) => p.id === activePathwayId) || PATHWAY_TABS[0];
  const stepLinks = ['/bangladesh', '/evaluation', isLoggedIn ? getDashboardPath(user?.role) : '/doctors'];

  return (
    <div className="bg-[#F6FAF9] text-[#102A43]">
      {/* CALM, LIGHTWEIGHT HERO */}
      <section className="bg-gradient-to-br from-[#F0FDFA] via-[#FFFFFF] to-[#EFF6FF] text-[#102A43] border-b border-[#D5E8E4]">
        <PageContainer className="py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F6F4] border border-[#B2E5DD] text-[#0F766E] text-xs font-bold tracking-wide">
                <ShieldCheck className="w-4 h-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
                <span>{c.eyebrow}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-[#102A43]">
                {c.heroTitle}
              </h1>

              <p className="text-sm sm:text-base text-[#334E68] leading-relaxed max-w-2xl">
                {c.heroLead}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/bangladesh')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl font-bold text-sm sm:text-base text-white bg-[#0F766E] hover:bg-[#115E59] shadow-xs transition cursor-pointer"
                >
                  <span>{c.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate(isLoggedIn ? getDashboardPath() : '/assessment')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl font-semibold text-sm sm:text-base text-[#0F766E] bg-white hover:bg-[#F0FDFA] border border-[#B2E5DD] shadow-clinical-xs transition cursor-pointer"
                >
                  <span>{isLoggedIn ? c.dashboardCta : c.secondaryCta}</span>
                </button>
              </div>
            </div>

            {/* Clean 3-Item Quick Start Card */}
            <div className="lg:col-span-5">
              <div className="bg-white text-[#102A43] rounded-2xl p-5 sm:p-6 shadow-clinical-md border border-[#DCE7E5] space-y-3">
                <div className="flex items-center justify-between border-b border-[#E2ECEA] pb-3">
                  <span className="text-sm font-extrabold text-[#102A43]">
                    {isBn ? 'দ্রুত শুরু করুন' : 'Quick Start'}
                  </span>
                  <StatusBadge tone="info" size="sm" label={isBn ? 'বাংলা ও EN' : 'BN & EN'} />
                </div>

                <Link
                  to="/bangladesh"
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#99F6E4] bg-[#F0FDFA] hover:bg-[#CCFBF1]/60 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Activity className="w-5 h-5 text-[#0F766E] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F766E] truncate">
                        {isBn ? 'বাংলাদেশ নন-ল্যাব স্ক্রিনিং' : 'Bangladesh Non-Lab Screening'}
                      </p>
                      <p className="text-xs text-[#334155]">
                        {isBn ? 'DiaBD ডায়াবেটিস + WHO হৃদঝুঁকি ছক' : 'DiaBD Diabetes + WHO 10-yr Heart Chart'}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  to="/notices"
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7E5] bg-[#F8FBFA] hover:bg-white transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Bell className="w-5 h-5 text-[#0F766E] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#102A43] truncate">
                        {isBn ? 'ডাক্তারদের স্বাস্থ্য নোটিশ' : 'Doctor Health Notices'}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {isBn ? 'লগইন ছাড়াই চিকিৎসকের প্রকাশিত স্বাস্থ্য নিবন্ধ পড়ুন' : 'Read doctor-published health articles without login'}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  to="/hospitals"
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7E5] bg-[#F8FBFA] hover:bg-white transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Building2 className="w-5 h-5 text-[#102A43] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#102A43] truncate">
                        {isBn ? 'হাসপাতাল ও স্বাস্থ্য তথ্য' : 'Bangladesh Hospital Directory'}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {isBn ? 'জেলা অনুযায়ী হাসপাতাল খুঁজুন' : 'Search hospital branches by district'}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                </Link>

                <Link
                  to="/awareness"
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7E5] bg-[#F8FBFA] hover:bg-white transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BookOpen className="w-5 h-5 text-[#0D9488] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#102A43] truncate">
                        {isBn ? 'সচেতনতা হাব — ভিডিও ও স্বাস্থ্য লিংক' : 'Awareness Hub — Videos & Health Links'}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {isBn ? 'খাদ্যাভ্যাস, ব্যায়াম, বাংলা ভিডিও ও বিশ্বস্ত সূত্র' : 'Diet, exercise, Bangla videos & trusted links'}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </PageContainer>
      </section>

      <PageContainer className="space-y-8 py-8 sm:py-10">
        {/* ALWAYS-VISIBLE HEALTHCARE ETHICS NOTICE */}
        <AlertBanner tone="warning" title={c.safetyTitle}>
          <p className="text-sm leading-relaxed">{c.safetyBody}</p>
          <p className="mt-1.5 text-xs font-semibold opacity-90">{c.governanceNote}</p>
        </AlertBanner>

        {/* INTERACTIVE WORKSPACE: LIVE SOUTH ASIAN BMI + 4-PATHWAY EXPLORER */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Interactive South Asian BMI Calculator */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#D5E8E4] p-5 sm:p-6 shadow-clinical-xs flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F766E]">
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  <span>{isBn ? 'তাৎক্ষণিক বিএমআই (BMI) হিসাব' : 'Instant South Asian BMI Check'}</span>
                </span>
                <span className="text-[11px] font-semibold text-[#486581]">
                  {isBn ? 'শিক্ষামূলক · রোগ নির্ণয় নয়' : 'Educational · Not Diagnosis'}
                </span>
              </div>
              <p className="text-xs text-[#486581]">
                {isBn
                  ? 'স্লাইডার সরিয়ে নিজের ওজন ও উচ্চতা অনুযায়ী দক্ষিণ এশীয় বিএমআই দেখুন।'
                  : 'Move the sliders to see your South Asian BMI range immediately.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 bg-[#F8FBFA] p-3 rounded-xl border border-[#E2ECEA]">
                <div className="flex items-center justify-between text-xs font-bold text-[#102A43]">
                  <label htmlFor="home-bmi-weight">{isBn ? 'ওজন (কেজি)' : 'Weight (kg)'}</label>
                  <span className="font-mono text-[#0F766E]">{weightKg} kg</span>
                </div>
                <input
                  id="home-bmi-weight"
                  type="range"
                  min={35}
                  max={130}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-[#0F766E] cursor-pointer"
                />
              </div>

              <div className="space-y-1.5 bg-[#F8FBFA] p-3 rounded-xl border border-[#E2ECEA]">
                <div className="flex items-center justify-between text-xs font-bold text-[#102A43]">
                  <label htmlFor="home-bmi-height">{isBn ? 'উচ্চতা (সেমি)' : 'Height (cm)'}</label>
                  <span className="font-mono text-[#0F766E]">
                    {heightCm} cm ({bmiData.feetInches})
                  </span>
                </div>
                <input
                  id="home-bmi-height"
                  type="range"
                  min={135}
                  max={205}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full accent-[#0F766E] cursor-pointer"
                />
              </div>
            </div>

            {/* Live Result + Scale */}
            <div className={`rounded-xl border p-3.5 space-y-2.5 ${bmiData.tone}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold font-mono tabular-nums">{bmiData.value}</span>
                  <span className="text-xs font-bold">kg/m²</span>
                </div>
                <span className="text-xs font-extrabold">{bmiData.label}</span>
              </div>
              <div className="relative h-2 rounded-full bg-white/80 overflow-hidden border border-black/5">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${bmiData.barColor}`}
                  style={{ width: `${bmiData.markerPct}%` }}
                />
              </div>
              <p className="text-xs opacity-90">{bmiData.tip}</p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate('/bangladesh')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:underline cursor-pointer"
              >
                <span>{isBn ? 'এই বিএমআই দিয়ে বাংলাদেশ স্ক্রিনিং করুন →' : 'Use in Bangladesh Screening →'}</span>
              </button>
              <Link to="/devices" className="text-xs font-semibold text-[#486581] hover:text-[#0F766E]">
                {isBn ? 'সুগার কনভার্টার' : 'Glucose Converter'}
              </Link>
            </div>
          </div>

          {/* Interactive 4-Pathway Explorer */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#D5E8E4] p-5 sm:p-6 shadow-clinical-xs flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F766E]">
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>{isBn ? 'কোন পথটি আপনার জন্য? (ক্লিক করে দেখুন)' : 'Explore the 4 Independent Pathways'}</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={isBn ? '৪টি স্ক্রিনিং পথ' : 'Four pathways'}>
                {PATHWAY_TABS.map((tab) => {
                  const selected = tab.id === activePathway.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActivePathwayId(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                        selected
                          ? 'bg-[#E6F6F4] text-[#0F766E] border-[#99E2D8]'
                          : 'bg-[#F8FBFA] text-[#486581] border-[#E2ECEA] hover:text-[#102A43]'
                      }`}
                    >
                      {isBn ? tab.labelBn : tab.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FBFA] border border-[#E2ECEA] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#102A43] flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  <span>{isBn ? activePathway.labelBn : activePathway.labelEn}</span>
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#D5E8E4] text-[11px] font-bold text-[#0F766E]">
                  {isBn ? activePathway.badgeBn : activePathway.badgeEn}
                </span>
              </div>
              <p className="text-xs text-[#334E68]">
                <strong className="text-[#102A43]">{isBn ? 'কী লাগবে: ' : 'Inputs: '}</strong>
                {isBn ? activePathway.inputsBn : activePathway.inputsEn}
              </p>
              <p className="text-xs text-[#486581] leading-relaxed">
                <strong className="text-[#102A43]">{isBn ? 'নৈতিক সীমা: ' : 'Safety note: '}</strong>
                {isBn ? activePathway.noteBn : activePathway.noteEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate(activePathway.to)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold transition cursor-pointer"
              >
                <span>{isBn ? activePathway.ctaBn : activePathway.ctaEn}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <Link to="/assessment" className="text-xs font-semibold text-[#486581] hover:text-[#0F766E]">
                {isBn ? 'সব ৪টির তুলনা দেখুন →' : 'Compare all 4 →'}
              </Link>
            </div>
          </div>
        </section>

        {/* 3 SIMPLE INTERACTIVE STEPS */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#102A43]">{c.stepsTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {c.steps.map((step, idx) => (
              <button
                key={step.num}
                type="button"
                onClick={() => navigate(stepLinks[idx] || '/bangladesh')}
                className="text-left group bg-white rounded-2xl border border-[#DCE7E5] hover:border-[#0D9488] hover:shadow-sm p-5 shadow-clinical-xs space-y-2.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#E6F6F4] text-[#0F766E] border border-[#B2E5DD] font-mono text-xs font-extrabold group-hover:bg-[#0F766E] group-hover:text-white transition">
                    {step.num}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0F766E] group-hover:translate-x-0.5 transition" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#102A43] group-hover:text-[#0F766E] transition">{step.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{step.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* PUBLIC DOCTOR HEALTH NOTICES (VISIBLE WITHOUT LOGIN) */}
        <section className="space-y-4" aria-labelledby="home-doctor-notices-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0F766E]">
                <Bell className="w-4 h-4" aria-hidden="true" />
                <span>{isBn ? 'লগইন ছাড়াই উন্মুক্ত · জনস্বাস্থ্য সচেতনতা' : 'Open Without Sign-In · Public Health Insights'}</span>
              </span>
              <h2 id="home-doctor-notices-heading" className="text-lg sm:text-xl font-extrabold text-[#102A43]">
                {isBn ? 'ডাক্তারদের প্রকাশিত স্বাস্থ্য নোটিশ ও নিবন্ধ' : 'Latest Doctor Health Notices & Articles'}
              </h2>
            </div>
            <Link
              to="/notices"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E6F6F4] hover:bg-[#CCFBF1] border border-[#B2E5DD] text-[#0F766E] text-xs font-bold transition"
            >
              <span>
                {isBn
                  ? `সব নোটিশ দেখুন${publicNotices.length > 0 ? ` (${publicNotices.length})` : ''}`
                  : `View all notices${publicNotices.length > 0 ? ` (${publicNotices.length})` : ''}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {noticesStatus === 'loading' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4" role="status">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-[#DCE7E5] p-5 space-y-3 animate-pulse">
                  <div className="h-4 w-24 bg-slate-200 rounded" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded" />
                  <div className="h-12 w-full bg-slate-100 rounded" />
                </div>
              ))}
            </div>
          )}

          {noticesStatus === 'error' && (
            <div className="bg-white rounded-2xl border border-[#DCE7E5] p-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#475569]">
                {isBn
                  ? 'ডাক্তারদের স্বাস্থ্য নোটিশ লোড করা যায়নি। আবার চেষ্টা করুন বা নোটিশ পাতায় যান।'
                  : 'Could not load doctor health notices right now. Retry or open the Doctor Notices page.'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNoticesAttempt((n) => n + 1)}
                  className="px-3.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-bold text-[#102A43] hover:bg-slate-50 cursor-pointer"
                >
                  {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
                </button>
                <Link
                  to="/notices"
                  className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] text-white text-xs font-bold hover:bg-[#115E59]"
                >
                  {isBn ? 'নোটিশ পাতা খুলুন' : 'Open Notices'}
                </Link>
              </div>
            </div>
          )}

          {noticesStatus === 'ready' && publicNotices.length === 0 && (
            <div className="bg-white rounded-2xl border border-[#DCE7E5] p-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#475569]">
                {isBn
                  ? 'অনুমোদিত চিকিৎসক কোনো স্বাস্থ্য নোটিশ প্রকাশ করলে তা লগইন ছাড়াই এখানে ও উপরের "ডাক্তারের নোটিশ" মেনুতে দেখা যাবে।'
                  : 'Once an admin-reviewed doctor publishes a health notice, it will appear right here and under Doctor Notices without requiring sign-in.'}
              </p>
              <Link
                to="/notices"
                className="text-xs font-bold text-[#0F766E] hover:underline shrink-0"
              >
                {isBn ? 'নোটিশ পাতা দেখুন →' : 'Visit Doctor Notices →'}
              </Link>
            </div>
          )}

          {noticesStatus === 'ready' && publicNotices.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {publicNotices.slice(0, 3).map((item) => (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#DCE7E5] hover:border-[#0D9488] p-5 shadow-clinical-xs flex flex-col justify-between gap-3 transition"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E6F6F4] text-[#0F766E] border border-[#B2E5DD] font-bold truncate">
                        {item.category}
                      </span>
                      <span className="text-[#64748B] font-mono shrink-0">{item.date}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#102A43] leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-3">
                      {item.content}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E2ECEA] space-y-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar
                        userId={item.doctor_id}
                        name={item.doctor_name}
                        hasAvatar={Boolean(item.doctor_has_avatar)}
                        isPublicDoctor
                        size="xs"
                        rounded
                        tone="teal"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#102A43] truncate">{item.doctor_name}</p>
                        {item.doctor_specialty && (
                          <p className="text-[11px] text-[#0F766E] truncate">
                            {formatSpecialtyLabel(item.doctor_specialty, isBn)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-[#64748B]">
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {(item.replies || []).length}{' '}
                          {isBn ? 'টি উত্তর' : (item.replies || []).length === 1 ? 'reply' : 'replies'}
                        </span>
                      </span>
                      <Link
                        to="/notices"
                        className="inline-flex items-center gap-1 font-bold text-[#0F766E] hover:underline"
                      >
                        <span>{isBn ? 'সম্পূর্ণ পড়ুন' : 'Read full notice'}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* PROGRESSIVE DISCLOSURE: ETHICS, TRANSPARENCY & FAQ (NO WALL OF TEXT) */}
        <section className="space-y-3">
          <EvidenceDetails tone="teal" badge={c.factsBadge} label={c.factsLabel}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {c.facts.map(([title, desc]) => (
                  <ClinicalCard key={title} padding="sm">
                    <h3 className="text-sm font-bold text-[#102A43] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#0D9488] shrink-0" aria-hidden="true" />
                      <span>{title}</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] mt-1.5 leading-relaxed">{desc}</p>
                  </ClinicalCard>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E2ECEA]">
                <MedicalButton variant="outline" size="sm" onClick={() => navigate('/evaluation')}>
                  {isBn ? 'মডেল মূল্যায়ন ও অডিট রিপোর্ট দেখুন →' : 'Inspect Model Evaluation & Audit →'}
                </MedicalButton>
                <MedicalButton
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/notices')}
                  leftIcon={<Stethoscope className="w-3.5 h-3.5" />}
                >
                  {isBn ? 'ডাক্তারদের স্বাস্থ্য নোটিশ →' : 'Doctor Public Notices →'}
                </MedicalButton>
              </div>
            </div>
          </EvidenceDetails>

          <EvidenceDetails tone="navy" badge={c.faqBadge} label={c.faqLabel}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {c.faqs.map((item) => (
                <div
                  key={item.q}
                  className="bg-white rounded-xl border border-[#DCE7E5] p-4 space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-[#102A43]">{item.q}</h3>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </EvidenceDetails>
        </section>
      </PageContainer>
    </div>
  );
}

export default Home;
