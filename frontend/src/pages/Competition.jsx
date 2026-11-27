import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Cpu,
  Database,
  Droplets,
  FileCheck2,
  KeyRound,
  Layers,
  Lock,
  Network,
  Presentation,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import AlertBanner from '../components/ui/AlertBanner';

const BRIEFING_TABS = [
  { to: '/presentation', en: 'Introduction', bn: 'ভূমিকা', icon: ClipboardCheck },
  { to: '/architecture', en: 'Architecture', bn: 'আর্কিটেকচার', icon: Cpu },
  { to: '/security', en: 'Security', bn: 'নিরাপত্তা', icon: Lock },
  { to: '/data', en: 'Data & Lineage', bn: 'ডেটা ও লাইনেজ', icon: Database },
  { to: '/governance', en: 'Governance', bn: 'গভর্নেন্স', icon: Scale },
  { to: '/audit', en: 'Audit & Tests', bn: 'অডিট ও প্রমাণ', icon: FileCheck2 },
  { to: '/pitchdeck', en: 'Pitch Deck (17)', bn: 'পিচ ডেক (১৭)', icon: Presentation },
  { to: '/app', en: 'Walkthrough', bn: 'ওয়াকথ্রু', icon: Compass },
];

const PATHWAY_TABLE = [
  {
    nameEn: '1. Bangladesh DiaBD',
    nameBn: '১. বাংলাদেশ ডায়াবিডি (DiaBD)',
    route: '/bangladesh',
    inputsEn: '6 non-invasive fields (Age 21–80, Sex, BMI, Sys/Dia BP, Family History; no glucose)',
    inputsBn: '৬টি বাহ্যিক তথ্য (বয়স ২১–৮০, লিঙ্গ, বিএমআই, রক্তচাপ, পারিবারিক ইতিহাস; গ্লুকোজ ছাড়া)',
    explainEn: 'Local TreeSHAP per request',
    explainBn: 'প্রতি অনুরোধে লোকাল TreeSHAP',
    metricsEn: '5,119 clean rows · Locked test (1,024): Recall 58.46%, Precision 11.59%, Acc 69.04%',
    metricsBn: '৫,১১৯ সারি · লকড টেস্ট (১,০২৪): রিকল ৫৮.৪৬%, প্রিসিশন ১১.৫৯%, অ্যাকুরেসি ৬৯.০৪%',
    limitEn: 'Uncalibrated screening index (0–100). Low precision requires lab follow-up.',
    limitBn: 'আনক্যালিব্রেটেড স্ক্রিনিং সূচক (০–১০০)। চূড়ান্ত নিশ্চিতকরণে ল্যাব পরীক্ষা আবশ্যক।',
  },
  {
    nameEn: '2. WHO South Asia CVD Chart',
    nameBn: '২. ডব্লিউএইচও দক্ষিণ এশিয়া সিভিডি চার্ট',
    route: '/bangladesh',
    inputsEn: 'Age 40–74, Sex, Smoking, Systolic BP, BMI, Prior Heart Attack/Stroke gate',
    inputsBn: 'বয়স ৪০–৭৪, লিঙ্গ, ধূমপান, সিস্টোলিক বিপি, বিএমআই ও পূর্ব-হার্ট অ্যাটাক/স্ট্রোক গেট',
    explainEn: 'Deterministic table cell lookup (no ML weights)',
    explainBn: 'নির্ধারিত ছক খোঁজ (কোনো এমএল ওয়েট নেই)',
    metricsEn: '700 / 700 verified chart lookup cells · Instant stop on prior CVD event',
    metricsBn: '৭০০ / ৭০০ যাচাইকৃত চার্ট ঘর · পূর্বের হার্ট অ্যাটাক/স্ট্রোক থাকলে তাৎক্ষণিক বিরতি',
    limitEn: 'Not a trained ML model. Ages <40 or >74 are refused instead of extrapolated.',
    limitBn: 'প্রশিক্ষিত মডেল নয়। ৪০-এর কম বা ৭৪-এর বেশি বয়সে অনুমান করা হয় না।',
  },
  {
    nameEn: '3. Cleveland Cardiovascular',
    nameBn: '৩. ক্লিভল্যান্ড কার্ডিওভাসকুলার মডেল',
    route: '/predict/cardio',
    inputsEn: '13 hospital referral features (ECG, max HR, ST depression, fluoroscopy, thallium)',
    inputsBn: '১৩টি রেফারাল তথ্য (ইসিজি, সর্বোচ্চ হার্ট রেট, ST ডিপ্রেশন, ফ্লুরোস্কোপি, থ্যালিয়াম)',
    explainEn: 'Global standardized Logistic Regression coefficients',
    explainBn: 'লজিস্টিক রিগ্রেশনের গ্লোবাল সহগ',
    metricsEn: '1984 catheterization cohort (297 rows) · Locked test (60 rows): Acc 91.67%',
    metricsBn: '১৯৮৪ ক্যাথেটারাইজেশন দল (২৯৭ সারি) · লকড টেস্ট (৬০ সারি): ৯১.৬৭%',
    limitEn: 'Tertiary hospital referral cohort—not general community screening.',
    limitBn: 'হাসপাতালের রেফারাল দলের ডেটা—সাধারণ জনগোষ্ঠীর কমিউনিটি স্ক্রিনিং নয়।',
  },
  {
    nameEn: '4. Pima Historical Research',
    nameBn: '৪. পিমা ঐতিহাসিক গবেষণা টেবিল',
    route: '/predict/diabetes',
    inputsEn: 'Server-controlled synthetic profile',
    inputsBn: 'সার্ভারে সংরক্ষিত কৃত্রিম উদাহরণ',
    explainEn: 'Historical model with confirmed target leakage; synthetic example score only',
    explainBn: 'প্রশিক্ষণে ফলাফলের তথ্য ব্যবহৃত হয়েছিল। শুধু কৃত্রিম উদাহরণের স্কোর।',
    metricsEn: '768 Phoenix-area women (ages 21–81) · Separate logistic study: out-of-fold AP 0.7166, Brier 0.1627',
    metricsBn: '৭৬৮ নারী (বয়স ২১–৮১) · আলাদা লজিস্টিক গবেষণায় গড় প্রিসিশন ০.৭১৬৬, ব্রায়ার ০.১৬২৭',
    limitEn: 'Not a model for men, children, pregnancy care, or Bangladesh populations.',
    limitBn: 'পুরুষ, শিশু, গর্ভকালীন সেবা বা বাংলাদেশের জনগোষ্ঠীর মডেল নয়।',
  },
];

const RBAC_ROWS = [
  {
    capEn: 'Screening pathways and historical demonstrations',
    capBn: 'স্ক্রিনিং পথ ও ঐতিহাসিক প্রদর্শনী',
    guest: 'Consented DiaBD/WHO; two synthetic demos',
    patient: 'Archived model history; two synthetic demos',
    doctor: 'Read-only Reference',
    admin: 'Governance View',
  },
  {
    capEn: 'Patient Clinical Chart & Saved Screening Rows',
    capBn: 'রোগীর সংরক্ষিত রেকর্ড ও ক্লিনিক্যাল চার্ট',
    guest: 'Blocked (401)',
    patient: 'Own Account Only',
    doctor: 'Confirmed Appt / Own Guideline Only',
    admin: 'Metadata Audit Only',
  },
  {
    capEn: 'Paired Care Coordination Messaging',
    capBn: 'রোগী-চিকিৎসক সমন্বয় বার্তা',
    guest: 'Blocked (401)',
    patient: 'Confirmed Doctor Pair Only',
    doctor: 'Confirmed Patient Pair Only',
    admin: 'Bodies Hidden (Health Count Only)',
  },
  {
    capEn: 'Bilingual Knowledge Hub (39) & Hospital Directory (73)',
    capBn: 'দ্বিভাষিক জ্ঞান হাব (৩৯) ও হাসপাতাল ডিরেক্টরি (৭৩)',
    guest: 'Public Access',
    patient: 'Public + Local Bookmarks',
    doctor: 'Public Reference',
    admin: 'Code-Locked (501 on DB Edit)',
  },
  {
    capEn: 'Doctor Review, Audit Logs & AI Governance Registry',
    capBn: 'চিকিৎসক আবেদন রিভিউ, অডিট লগ ও এআই রেজিস্ট্রি',
    guest: 'Blocked (401)',
    patient: 'Blocked (403)',
    doctor: 'Blocked (403)',
    admin: 'Allowed (Requires Enrolled TOTP)',
  },
];

const SLIDES = [
  {
    tagEn: '01 · Overview',
    tagBn: '০১ · পরিচিতি',
    titleEn: 'TriNexus | VitaGuard AI',
    titleBn: 'ট্রাইনেক্সাস | ভিটাগার্ড এআই',
    headlineEn: 'Explainable Screening-Support, Health Literacy & Bounded Clinical Coordination Workspace (Bangla & English)',
    headlineBn: 'ব্যাখ্যাযোগ্য স্ক্রিনিং-সহায়তা, স্বাস্থ্যশিক্ষা ও নিয়ন্ত্রিত ক্লিনিক্যাল সমন্বয় প্ল্যাটফর্ম (বাংলা ও ইংরেজি)',
    bulletsEn: [
      'Built for transparent cardiometabolic risk exploration without overclaiming clinical diagnosis or prescriptions.',
      'Strictly isolates 4 screening pathways, extractive health literacy, and role-bounded patient–doctor–admin workflows.',
      'Full bilingual Bangla & English interface designed around Bangladeshi patient realities.',
    ],
    bulletsBn: [
      'রোগ নির্ণয় বা প্রেসক্রিপশনের অতিরঞ্জিত দাবি ছাড়াই স্বচ্ছ স্বাস্থ্যঝুঁকি মূল্যায়নের জন্য নির্মিত।',
      '৪টি স্বতন্ত্র স্ক্রিনিং পাথওয়ে, যাচাইকৃত স্বাস্থ্যশিক্ষা এবং রোগী–চিকিৎসক–অ্যাডমিন ওয়ার্কফ্লো আলাদা রাখে।',
      'বাংলাদেশের সাধারণ মানুষের ভাষা ও প্রেক্ষাপট বিবেচনায় সম্পূর্ণ বাংলা ও ইংরেজি দ্বিভাষিক ইন্টারফেস।',
    ],
  },
  {
    tagEn: '02 · Problem',
    tagBn: '০২ · মূল সমস্যা',
    titleEn: 'Why Black-Box Health Calculators Mislead Patients',
    titleBn: 'কেন ব্ল্যাক-বক্স হেলথ ক্যালকুলেটর মানুষকে বিভ্রান্ত করে',
    headlineEn: 'A raw percentage without cohort provenance, calibration status, and safety gates is easily misread as a medical diagnosis.',
    headlineBn: 'ডেটাসেটের উৎস, ক্যালিব্রেশন সীমা ও সেফটি গেট ছাড়া শুধু একটি শতাংশ দেখালে মানুষ সেটিকে চূড়ান্ত রোগ নির্ণয় ভেবে ভুল করে।',
    bulletsEn: [
      'Many prototypes mix incompatible datasets, hide data-leakage bugs, or output low risk for high-risk symptomatic users.',
      'In Bangladesh, millions live with undiagnosed hypertension or diabetes while lacking clear pre-visit health literacy.',
      'VitaGuard solves this by pairing bounded screening indices with honest model limits and clinical preparation guides.',
    ],
    bulletsBn: [
      'অনেক প্রোটোটাইপ ভিন্ন দেশের ডেটা একসাথে মিশিয়ে ফেলে অথবা পূর্ববর্তী হার্ট অ্যাটাক থাকা ব্যক্তিকেও কম ঝুঁকি দেখিয়ে বিভ্রান্ত করে।',
      'বাংলাদেশে অসংখ্য মানুষ নীরব উচ্চ রক্তচাপ ও ডায়াবেটিসে ভুগছেন, যাঁদের চেম্বারে যাওয়ার আগে স্বচ্ছ ধারণা প্রয়োজন।',
      'ভিটাগার্ড প্রতিটি স্কোরের পাশে তার সীমা, ব্যাখ্যা এবং ল্যাব প্রস্তুতির নির্দেশিকা যুক্ত করে এই শূন্যস্থান পূরণ করে।',
    ],
  },
  {
    tagEn: '03 · Core Solution',
    tagBn: '০৩ · সমাধান কাঠামো',
    titleEn: 'VitaGuard AI Ecosystem Architecture',
    titleBn: 'ভিটাগার্ড এআই-এর সমন্বিত সমাধান কাঠামো',
    headlineEn: 'Four strictly separated screening engines + zero-hallucination literacy + privacy-guarded coordination.',
    headlineBn: '৪টি সম্পূর্ণ আলাদা স্ক্রিনিং ইঞ্জিন + হ্যালুসিনেশন-মুক্ত জ্ঞান হাব + গোপনীয়তা-সুরক্ষিত সমন্বয়।',
    bulletsEn: [
      'Pathways never merge into a fake unified leaderboard; each enforces physiological input & age boundaries.',
      '39 structured bilingual educational articles and an interactive non-causal governance graph.',
      '73-branch Bangladesh hospital contact directory across all 8 divisions + synthetic blood coordination demo.',
    ],
    bulletsBn: [
      'কোনো পাথওয়েকে কৃত্রিমভাবে একীভূত করা হয়নি; প্রতিটি নিজস্ব বয়স ও শারীরিক সীমার বাইরে গণনা প্রত্যাখ্যান করে।',
      '১৪টি স্বাস্থ্য বিভাগে ৩৯টি বিস্তারিত দ্বিভাষিক নিবন্ধ এবং উৎসসমৃদ্ধ ইন্টারেকটিভ কনসেপ্ট গ্রাফ।',
      '৮টি বিভাগজুড়ে ৭৩টি হাসপাতাল ও শাখার ঠিকানা-হটলাইন ডিরেক্টরি এবং সিন্থেটিক ব্লাড ওয়ার্কফ্লো।',
    ],
  },
  {
    tagEn: '04 · System Stack',
    tagBn: '০৪ · টেকনিক্যাল স্ট্যাক',
    titleEn: 'Clean Local Full-Stack Engineering',
    titleBn: 'পরিচ্ছন্ন ফুল-স্ট্যাক সফটওয়্যার আর্কিটেকচার',
    headlineEn: 'React 18 + Vite 5 + Tailwind SPA communicating with a hardened FastAPI + SQLAlchemy + SQLite service.',
    headlineBn: 'React 18 + Vite 5 + Tailwind ফ্রন্টএন্ড এবং নিরাপদ FastAPI + SQLAlchemy + SQLite ব্যাকএন্ড।',
    bulletsEn: [
      'Prediction services are strictly decoupled from extractive knowledge search (knowledge search never touches patient rows).',
      'Strict HTTP security headers (`CSP`, `DENY`, `nosniff`, `no-store`) verified by automated tests.',
      'One-click Windows launch (`start-local.bat`) and reproducible virtual environment setup.',
    ],
    bulletsBn: [
      'প্রেডিকশন সার্ভিস এবং জ্ঞান হাব সার্চ সম্পূর্ণ আলাদা (নলেজ সার্চ কখনোই রোগীর ডেটাবেজ সারি স্পর্শ করে না)।',
      'নিরাপত্তা হেডার (`CSP`, `DENY`, `nosniff`, `no-store`) স্বয়ংক্রিয় টেস্ট দ্বারা যাচাইকৃত।',
      '`start-local.bat` দিয়ে এক ক্লিকে লোকাল সার্ভার চালুর সুবিধা।',
    ],
  },
  {
    tagEn: '05 · Role Separation',
    tagBn: '০৫ · তিন ভূমিকার সীমানা',
    titleEn: 'Bounded Patient, Clinician, and Administrator Portals',
    titleBn: 'রোগী, চিকিৎসক ও অ্যাডমিনের সুনির্দিষ্ট কর্মপরিধি',
    headlineEn: 'Least-privilege access ensures doctors see patient charts ONLY under an active care relationship.',
    headlineBn: 'ন্যূনতম-অধিকার নীতির ফলে কেবল নিশ্চিত অ্যাপয়েন্টমেন্ট থাকলেই চিকিৎসক রোগীর চার্ট দেখতে পান।',
    bulletsEn: [
      'Patient: explores screenings, manages explicit consent/withdrawal, tracks longitudinal journey, books appointments.',
      'Doctor: views patient records ONLY after a confirmed appointment or prior authored guideline; pending/completed visits close access.',
      'Admin: requires enrolled TOTP 2FA; reviews doctor claims, privacy requests, audit logs, and AI governance without reading message bodies.',
    ],
    bulletsBn: [
      'রোগী: স্ক্রিনিং চালানো, সম্মতি প্রদান বা প্রত্যাহার, নিজস্ব হেলথ জার্নি ও অ্যাপয়েন্টমেন্ট ব্যবস্থাপনা।',
      'চিকিৎসক: কেবল কনফার্মড অ্যাপয়েন্টমেন্ট বা পূর্ববর্তী গাইডলাইন থাকলেই চার্ট অ্যাক্সেস পান; পেন্ডিং বা সমাপ্ত ভিজিটে অ্যাক্সেস বন্ধ থাকে।',
      'অ্যাডমিন: লগইনে TOTP কোড আবশ্যক; ব্যক্তিগত বার্তার ভেতরের লেখা না দেখেই সিস্টেম গভর্নেন্স ও অডিট পর্যালোচনা করেন।',
    ],
  },
  {
    tagEn: '06 · Pathways',
    tagBn: '০৬ · চারটি স্ক্রিনিং পথ',
    titleEn: 'Four Pathways, Four Distinct Cohort Contracts',
    titleBn: 'চারটি স্ক্রিনিং পাথওয়ে ও তাদের স্বতন্ত্র কোহর্ট সীমা',
    headlineEn: 'DiaBD (Bangladesh non-invasive), WHO South Asia Chart, Cleveland (1984 referral), and Pima (Phoenix cohort).',
    headlineBn: 'ডায়াবিডি (বাংলাদেশ নন-ইনভেসিভ), ডব্লিউএইচও দক্ষিণ এশিয়া চার্ট, ক্লিভল্যান্ড এবং পিমা কোহর্ট।',
    bulletsEn: [
      'DiaBD computes derived Pulse Pressure and High-BP indicators without requiring a fingerstick or lab draw.',
      'WHO South Asia chart immediately halts if prior heart attack or stroke is reported to prevent false reassurance.',
      'Cleveland and Pima run only predefined synthetic examples and save no patient results.',
    ],
    bulletsBn: [
      'ডায়াবিডি রক্ত পরীক্ষা ছাড়াই পালস প্রেশার ও উচ্চ রক্তচাপ সূচক হিসাব করে প্রাথমিক ধারণা দেয়।',
      'আগে হার্ট অ্যাটাক বা স্ট্রোক হয়ে থাকলে ভুল আশ্বাস ঠেকাতে ডব্লিউএইচও চার্ট তাৎক্ষণিকভাবে গণনা থামিয়ে দেয়।',
      'ক্লিভল্যান্ড ও পিমা শুধু নির্ধারিত কৃত্রিম উদাহরণ চালায়। রোগীর নথিতে ফল যোগ হয় না।',
    ],
  },
  {
    tagEn: '07 · Explainable AI',
    tagBn: '০৭ · ব্যাখ্যাযোগ্য এআই',
    titleEn: 'Honest Explainability Matched to Model Mechanics',
    titleBn: 'মডেলের প্রকৃতি অনুযায়ী স্বচ্ছ ও সৎ এআই ব্যাখ্যা',
    headlineEn: 'TreeSHAP where tree ensembles exist, global coefficients for linear models, and zero fake SHAP on lookup tables.',
    headlineBn: 'ট্রি মডেলে লোকাল TreeSHAP, লিনিয়ার মডেলে গ্লোবাল সহগ, আর চার্ট লুকআপে কোনো কৃত্রিম SHAP নয়।',
    bulletsEn: [
      'DiaBD runs local `shap.TreeExplainer` per request to display signed directional feature contributions.',
      'Cleveland displays standardized global Logistic Regression weights—explicitly labeled non-individualized.',
      'Every screen reminds users that statistical feature contribution reflects model math, never biological causation.',
    ],
    bulletsBn: [
      'ডায়াবিডিতে প্রতিটি ইনপুটের জন্য লোকাল `shap.TreeExplainer` চালিয়ে কোন ফিচার স্কোর বাড়িয়েছে বা কমিয়েছে তা দেখানো হয়।',
      'ক্লিভল্যান্ড মডেলে গ্লোবাল লজিস্টিক সহগ দেখানো হয় এবং স্পষ্ট বলা হয় যে এটি ব্যক্তিগত লোকাল ব্যাখ্যা নয়।',
      'প্রতিটি পাতায় মনে করিয়ে দেওয়া হয় যে গাণিতিক অবদান কখনোই রোগের জৈবিক কারণ প্রমাণ করে না।',
    ],
  },
  {
    tagEn: '08 · Knowledge Engine',
    tagBn: '০৮ · স্বাস্থ্য জ্ঞান ইঞ্জিন',
    titleEn: 'Extractive Bilingual Knowledge Hub & Governance Graph',
    titleBn: 'হ্যালুসিনেশন-মুক্ত দ্বিভাষিক জ্ঞান হাব ও গভর্নেন্স গ্রাফ',
    headlineEn: '39 comprehensive Bangla+English articles with lexical citation retrieval and prompt-injection immunity.',
    headlineBn: '৩৯টি বাংলা ও ইংরেজি নিবন্ধ, উদ্ধৃতিসহ সার্চ এবং প্রম্পট-ইনজেকশন প্রতিরোধ ব্যবস্থা।',
    bulletsEn: [
      'Covers 14 topics with Key Takeaways, Myth-vs-Fact boxes, Red-Flag emergency signs, and Clinician Question checklists.',
      'Unsupported queries return empty (`answer: null`) rather than hallucinating unverified medical advice.',
      'Interactive SVG Concept Graph maps governance constraints with `causal_claims: false` on every edge.',
    ],
    bulletsBn: [
      '১৪টি বিষয়ে মূল বার্তা, ভ্রান্ত ধারণা বনাম সঠিক তথ্য, জরুরি লক্ষণ এবং চিকিৎসককে করার প্রশ্নাবলি সংযুক্ত।',
      'সমর্থিত নথি না থাকলে কাল্পনিক উত্তর বানানোর বদলে সার্চ ফলাফল খালি রাখা হয়।',
      'ইন্টারেকটিভ কনসেপ্ট গ্রাফে প্রতিটি নোড ও সংযোগের উৎস নথি এবং `causal_claims: false` নিশ্চিত করা হয়েছে।',
    ],
  },
  {
    tagEn: '09 · ML Integrity Audit',
    tagBn: '০৯ · এমএল অডিট ও ন্যায্যতা',
    titleEn: 'Self-Audited ML Pipelines & Leakage Remediation',
    titleBn: 'স্ব-নিরীক্ষিত এমএল পাইপলাইন ও ডেটা লিকেজ সংশোধন',
    headlineEn: 'We audited our own repository, invalidated a leaked 87.66% Pima figure, and locked 9 artifact SHA-256 hashes.',
    headlineBn: 'নিজস্ব অডিটে পিমার লিকেজযুক্ত ৮৭.৬৬% স্কোর বাতিল করা হয়েছে এবং ৯টি মডেল আর্টিফ্যাক্ট SHA-256 হ্যাশ দিয়ে লক করা হয়েছে।',
    bulletsEn: [
      'Caught label-conditioned insulin imputation in historical Pima notebooks; documented clean out-of-fold PR-AUC (0.7166).',
      'Fairness dashboard reports verified historical DiaBD metrics while suppressing unsupported subgroup claims.',
      'Phase F readiness tests verify byte-for-byte SHA-256 integrity of all 9 runtime and research model files.',
    ],
    bulletsBn: [
      'পুরোনো পিমা নোটবুকে ইনসুলিন পূরণের ডেটা লিকেজ শনাক্ত করে লিকেজ-মুক্ত PR-AUC (০.৭১৬৬) প্রতিস্থাপন করা হয়েছে।',
      'অনুমোদিত উপদল ডেটা না থাকায় কাল্পনিক ফেয়ারনেস গ্যাপ না বানিয়ে স্বচ্ছভাবে সীমাবদ্ধতা দেখানো হয়েছে।',
      'ফেজ-এফ টেস্টে ৯টি মডেল ফাইলের প্রতিটির SHA-256 হ্যাশ ও বাইট সাইজ স্বয়ংক্রিয়ভাবে যাচাই হয়।',
    ],
  },
  {
    tagEn: '10 · Bangladesh Context',
    tagBn: '১০ · বাংলাদেশ প্রেক্ষাপট',
    titleEn: 'Built Around Practical Health Navigation in Bangladesh',
    titleBn: 'বাংলাদেশের বাস্তব স্বাস্থ্য সচেতনতা ও নেভিগেশন উপযোগী ডিজাইন',
    headlineEn: 'All-8-Division Multi-Branch Hospital Directory + Transfusion Literacy Simulation.',
    headlineBn: '৮ বিভাগের ৭৩টি হাসপাতাল শাখার ডিরেক্টরি ও নিরাপদ রক্তদান সচেতনতা সিমুলেশন।',
    bulletsEn: [
      'Lists public street addresses, 5-digit hotlines, thanas, and departments for major networks (Square, Labaid, Ibn Sina, Popular, Evercare, BIRDEM, NHF).',
      'Addresses local health realities: kancha lobon (extra table salt), zarda/betel quid, South Asian visceral BMI patterns, and Ramadan prep.',
      'Simulated blood network demonstrates PII phone masking, 48h duplicate flagging, and ABO/Rh education without unauthorized recruitment.',
    ],
    bulletsBn: [
      'Square, Labaid, Ibn Sina, Popular, Evercare, BIRDEM ও হার্ট ফাউন্ডেশনসহ প্রধান হাসপাতালের শাখাভিত্তিক ঠিকানা ও হটলাইন।',
      'পাতে কাঁচা লবণ, জর্দা-তামাক, কম বিএমআই-তে পেটের মেদ এবং রমজানের স্বাস্থ্য প্রস্তুতির মতো দেশীয় প্রেক্ষাপটে শিক্ষা।',
      'সিমুলেটেড ব্লাড নেটওয়ার্কে ফোন নম্বর গোপন রাখা, ৪৮ ঘণ্টার ডুপ্লিকেট ফ্ল্যাগ ও রক্তের গ্রুপ সামঞ্জস্যতা শিক্ষা।',
    ],
  },
  {
    tagEn: '11 · Institutional Pathway',
    tagBn: '১১ · ভবিষ্যৎ প্রাতিষ্ঠানিক পথ',
    titleEn: 'Future Research & Institutional Collaboration Proposal',
    titleBn: 'ভবিষ্যৎ গবেষণা ও প্রাতিষ্ঠানিক সহযোগিতার প্রস্তাবনা',
    headlineEn: 'A gated protocol for future ethics submission and multi-site calibration—no commercial traction is claimed today.',
    headlineBn: 'ভবিষ্যতে নৈতিক অনুমোদন ও মাল্টি-সাইট ক্যালিব্রেশনের সুশৃঙ্খল পরিকল্পনা—বর্তমানে কোনো বাণিজ্যিক দাবি করা হয়নি।',
    bulletsEn: [
      'Phase 06C documents exact BMRC ethics prerequisites, external cohort sample-size math, and clinical gate criteria.',
      'Potential future deployment as a pre-consultation kiosk in community clinics depends strictly on regulatory clearance.',
      'Zero revenue, hospital contracts, or patient outcome metrics are fabricated in this submission.',
    ],
    bulletsBn: [
      'ফেজ ০৬সি নথিতে ভবিষ্যৎ BMRC অনুমোদন, নমুনার আকার নির্ধারণ ও ক্লিনিক্যাল ভ্যালিডেশন প্রোটোকল তৈরি রাখা হয়েছে।',
      'কমিউনিটি ক্লিনিকে প্রাক-পরামর্শ সহায়ক হিসেবে ব্যবহারের যেকোনো পদক্ষেপ যথাযথ নিয়ন্ত্রক অনুমোদনের ওপর নির্ভরশীল।',
      'এই উপস্থাপনায় কোনো কাল্পনিক আয়, হাসপাতাল চুক্তি বা ক্লিনিক্যাল সাফল্যের সংখ্যা দাবি করা হয়নি।',
    ],
  },
  {
    tagEn: '12 · Privacy & Security',
    tagBn: '১২ · গোপনীয়তা ও নিরাপত্তা',
    titleEn: 'Defense-in-Depth Authentication & Consent Controls',
    titleBn: 'বহুস্তরীয় অথেন্টিকেশন, সম্মতি ও প্রাইভেসি নিয়ন্ত্রণ',
    headlineEn: 'Versioned screening consent, withdrawal enforcement, bcrypt, strict HS256 JWT validation, and TOTP admin MFA.',
    headlineBn: 'সংস্করণযুক্ত স্ক্রিনিং সম্মতি, সম্মতি প্রত্যাহার, bcrypt, কঠোর JWT যাচাই এবং অ্যাডমিন TOTP সুরক্ষা।',
    bulletsEn: [
      'Withdrawing consent immediately blocks subsequent saved/consented screening runs until fresh agreement is given.',
      'Username-confirmed account deletion removes active rows while stating offline SQLite backup limits honestly.',
      'Public donor lists remain 100% synthetic; real user phone numbers and emails are never exposed.',
    ],
    bulletsBn: [
      'সম্মতি প্রত্যাহার করলে নতুন সম্মতি না দেওয়া পর্যন্ত পরবর্তী স্ক্রিনিং সংরক্ষণ স্বয়ংক্রিয়ভাবে বন্ধ থাকে।',
      'ইউজারনেম নিশ্চিতকরণের মাধ্যমে অ্যাকাউন্ট ডিলিট সুবিধা এবং ব্যাকআপ ফাইলের সীমা সম্পর্কে সৎ ঘোষণা।',
      'পাবলিক রক্তদাতা তালিকা ১০০% সিন্থেটিক; প্রকৃত ব্যবহারকারীর ফোন বা ইমেইল কখনোই প্রকাশ করা হয় না।',
    ],
  },
  {
    tagEn: '13 · Safe Live Demo',
    tagBn: '১৩ · নিরাপদ ডেমো অভিজ্ঞতা',
    titleEn: 'Zero-Login Public Verification & Safe Role Narratives',
    titleBn: 'লগইন-মুক্ত পাবলিক যাচাইকরণ ও নিরাপদ রোল ওয়াকথ্রু',
    headlineEn: 'Judges can inspect every public capability immediately without hardcoded admin backdoors.',
    headlineBn: 'কোনো অনিরাপদ ব্যাকডোর পাসওয়ার্ড ছাড়াই বিচারকগণ সকল পাবলিক ফিচার সরাসরি যাচাই করতে পারবেন।',
    bulletsEn: [
      'All screening tools, XAI center, fairness report, knowledge hub, concept graph, and hospital directory are publicly reachable.',
      'Role narrative pages (`/demo-user`, `/demo-doctor`, `/demo-admin`) explain authenticated workflows without leaking credentials.',
      'Real `/admin` endpoints remain protected by JWT + enrolled TOTP verification.',
    ],
    bulletsBn: [
      'স্ক্রিনিং টুল, এআই ব্যাখ্যা কেন্দ্র, ফেয়ারনেস রিপোর্ট, জ্ঞান হাব, গ্রাফ ও হাসপাতাল ডিরেক্টরি লগইন ছাড়াই উন্মুক্ত।',
      '`/demo-user`, `/demo-doctor` ও `/demo-admin` পাতা পাসওয়ার্ড ফাঁস না করেই প্রতিটি ভূমিকার কাজের ধারা তুলে ধরে।',
      'আসল অ্যাডমিন এন্ডপয়েন্টগুলো টোকেন ও অথেন্টিকেটর কোড দ্বারা সুরক্ষিত থাকে।',
    ],
  },
  {
    tagEn: '14 · Explicit Boundaries',
    tagBn: '১৪ · সুস্পষ্ট সীমাবদ্ধতা',
    titleEn: 'Governance Banner: What VitaGuard Refuses to Claim',
    titleBn: 'গভর্নেন্স ঘোষণা: ভিটাগার্ড যা কখনোই দাবি করে না',
    headlineEn: 'NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED.',
    headlineBn: 'জমা দেওয়া হয়নি — অনুমোদিত নয় — রোগী বা দাতা নিয়োগের অনুমতি নেই।',
    bulletsEn: [
      'Never names a medicine, tablet, insulin unit, or dosage anywhere in screening outputs or educational articles.',
      'Never claims BMRC/DGHS approval, live BMDC government seal verification, or real-time emergency hospital dispatch.',
      'Treats datasets with unverified external redistribution licenses conservatively (`NOT VERIFIED`).',
    ],
    bulletsBn: [
      'স্ক্রিনিং ফলাফল বা নিবন্ধের কোথাও কোনো ওষুধের নাম বা মাত্রা নির্দেশ করা হয়নি।',
      'বিএমআরসি/ডিজিএইচএস অনুমোদন, সরকারি বিএমডিসি সিল বা লাইভ ইমার্জেন্সি ডিসপ্যাচ দাবি করা হয়নি।',
      'বাহ্যিক ডেটাসেট পুনর্বিতরণ লাইসেন্সকে রক্ষণশীলভাবে `NOT VERIFIED` হিসেবে নথিবদ্ধ রাখা হয়েছে।',
    ],
  },
  {
    tagEn: '15 · Technical Roadmap',
    tagBn: '১৫ · পরবর্তী উন্নয়ন ধাপ',
    titleEn: 'Disciplined Engineering & Clinical Roadmap',
    titleBn: 'পরবর্তী প্রকৌশল ও ক্লিনিক্যাল গবেষণা রোডম্যাপ',
    headlineEn: 'Clear separation between today’s verified local build and future gated enhancements.',
    headlineBn: 'আজকের যাচাইকৃত লোকাল বিল্ড এবং ভবিষ্যতের অনুমোদন-সাপেক্ষ ধাপের স্পষ্ট বিভাজন।',
    bulletsEn: [
      'Security hardening: field-level encryption at rest (PostgreSQL + KMS) and Redis-backed login rate limiting.',
      'Clinical calibration: prospective multi-center Bangladeshi cohort study post-BMRC approval to calibrate DiaBD.',
      'Licensed clinical guidelines: integrating official national NCD protocols once redistribution permissions are secured.',
    ],
    bulletsBn: [
      'নিরাপত্তা উন্নয়ন: ডেটাবেজ ফিল্ড এনক্রিপশন এবং লগইন রেট-লিমিটিং সংযোজন।',
      'ক্লিনিক্যাল ক্যালিব্রেশন: BMRC অনুমোদন সাপেক্ষে মাল্টি-সেন্টার ডেটায় ডায়াবিডি ক্যালিব্রেশন।',
      'অফিসিয়াল গাইডলাইন: লিখিত অনুমতি সাপেক্ষে জাতীয় অসংক্রামক রোগ নির্দেশিকা যুক্ত করা।',
    ],
  },
  {
    tagEn: '16 · Verification Proof',
    tagBn: '১৬ · স্বয়ংক্রিয় পরীক্ষা ও প্রমাণ',
    titleEn: '7 Automated Backend Suites & Production Bundle Verification',
    titleBn: '৭টি স্বয়ংক্রিয় টেস্ট সুইট ও প্রোডাকশন বিল্ড যাচাইকরণ',
    headlineEn: 'Every security header, consent withdrawal rule, care-access gate, and model SHA-256 hash is test-verified.',
    headlineBn: 'প্রতিটি সিকিউরিটি হেডার, সম্মতি নিয়ম, চার্ট অ্যাক্সেস গেট এবং মডেল SHA-256 হ্যাশ স্বয়ংক্রিয় টেস্টে পরীক্ষিত।',
    bulletsEn: [
      'Phases A–G test security, privacy, platform workflows, doctor–patient coordination, XAI/RAG, readiness, and ecosystem.',
      'Three deterministic DiaBD benchmark profiles (66.5, 44.1, 9.5) guard against accidental silent model drift.',
      'Frontend compiles cleanly via Vite production build with zero broken routes.',
    ],
    bulletsBn: [
      'ফেজ A থেকে G পর্যন্ত নিরাপত্তা, গোপনীয়তা, প্ল্যাটফর্ম, সমন্বয়, এআই ব্যাখ্যা ও ইকোসিস্টেম টেস্ট পাস করে।',
      'ডায়াবিডির তিনটি নির্দিষ্ট প্রোফাইল (৬৬.৫, ৪৪.১, ৯.৫) মডেলের গাণিতিক স্থিরতা নিশ্চিত করে।',
      'ফ্রন্টএন্ড প্রোডাকশন বিল্ড কোনো এরর ছাড়াই সম্পন্ন হয়।',
    ],
  },
  {
    tagEn: '17 · Closing Thesis',
    tagBn: '১৭ · উপসংহার',
    titleEn: 'Trustworthy Healthcare AI Starts with Honest Engineering',
    titleBn: 'বিশ্বস্ত হেলথকেয়ার এআই শুরু হয় সৎ ও স্বচ্ছ প্রকৌশল থেকে',
    headlineEn: 'TriNexus | VitaGuard AI proves that safety boundaries make health software MORE useful—not less.',
    headlineBn: 'ট্রাইনেক্সাস | ভিটাগার্ড এআই প্রমাণ করে যে স্পষ্ট নিরাপত্তা সীমাই স্বাস্থ্য প্রযুক্তিকে প্রকৃত অর্থে নির্ভরযোগ্য করে তোলে।',
    bulletsEn: [
      'Clear numbers, transparent explanations, rich bilingual literacy, and practical hospital navigation—all under strict clinical humility.',
      'Plans are never presented as clinical results; every claim on screen is backed by code and audit records in this repository.',
      'Thank you for reviewing TriNexus | VitaGuard AI.',
    ],
    bulletsBn: [
      'স্পষ্ট সংখ্যা, স্বচ্ছ এআই ব্যাখ্যা, সমৃদ্ধ বাংলা স্বাস্থ্যশিক্ষা এবং হাসপাতাল ডিরেক্টরি—সবই কঠোর ক্লিনিক্যাল নৈতিকতার অধীনে।',
      'ভবিষ্যৎ পরিকল্পনাকে কখনোই বর্তমান ফলাফল হিসেবে দাবি করা হয়নি; পর্দার প্রতিটি তথ্য কোড ও অডিট দ্বারা সমর্থিত।',
      'TriNexus | VitaGuard AI পর্যালোচনার জন্য আন্তরিক ধন্যবাদ।',
    ],
  },
];

const PUBLIC_TOUR_STOPS = [
  {
    to: '/bangladesh',
    icon: Activity,
    titleEn: 'Bangladesh Screening (DiaBD + WHO Chart)',
    titleBn: 'বাংলাদেশ স্ক্রিনিং (ডায়াবিডি ও ডব্লিউএইচও চার্ট)',
    descEn: 'Run non-invasive diabetes screening with local TreeSHAP & 10-year WHO South Asia CVD lookup.',
    descBn: 'লোকাল TreeSHAP ব্যাখ্যাসহ নন-ইনভেসিভ ডায়াবেটিস ও ডব্লিউএইচও হৃদরোগ ঝুঁকি চার্ট দেখুন।',
  },
  {
    to: '/knowledge',
    icon: BookOpen,
    titleEn: 'Health Knowledge Hub (39 Bilingual Guides)',
    titleBn: 'স্বাস্থ্য জ্ঞান হাব (৩৯টি দ্বিভাষিক নিবন্ধ)',
    descEn: 'Explore 14 health categories, inline quick-reads, myth-vs-fact cards, and extractive search.',
    descBn: '১৪টি স্বাস্থ্য বিভাগ, কুইক-রিড প্রিভিউ, ভ্রান্ত ধারণা নিরসন ও যাচাইকৃত উৎস সার্চ দেখুন।',
  },
  {
    to: '/hospitals',
    icon: Building2,
    titleEn: 'Multi-Branch Hospital Directory (8 Divisions)',
    titleBn: 'মাল্টি-ব্রাঞ্চ হাসপাতাল ডিরেক্টরি (৮ বিভাগ)',
    descEn: 'Browse 73 campuses across Bangladesh by city, area, specialty, or chain with hotlines & maps.',
    descBn: 'শহর, এলাকা ও চেইন অনুযায়ী ৭৩টি হাসপাতালের ঠিকানা, হটলাইন ও গুগল ম্যাপ দেখুন।',
  },
  {
    to: '/blood',
    icon: Droplets,
    titleEn: 'Simulated Blood Network & ABO Guide',
    titleBn: 'সিমুলেটেড ব্লাড নেটওয়ার্ক ও রক্তের গ্রুপ গাইড',
    descEn: 'Inspect PII-masked request simulation, 48h duplicate detection, and interactive RBC compatibility.',
    descBn: 'ফোন মাস্কিং, ৪৮ ঘণ্টার ডুপ্লিকেট ফ্ল্যাগ এবং ইন্টারঅ্যাক্টিভ রক্তের গ্রুপ সামঞ্জস্যতা দেখুন।',
  },
  {
    to: '/explain',
    icon: Compass,
    titleEn: 'AI Explainability & Lineage Center',
    titleBn: 'এআই ব্যাখ্যা ও মডেল লাইনেজ কেন্দ্র',
    descEn: 'Compare TreeSHAP, global coefficients, artifact SHA-256 hashes, and pathway boundaries.',
    descBn: '৪টি পাথওয়ের ব্যাখ্যা পদ্ধতি, মডেল আর্টিফ্যাক্ট SHA-256 হ্যাশ ও সীমাবদ্ধতা তুলনা করুন।',
  },
  {
    to: '/fairness',
    icon: Scale,
    titleEn: 'Fairness & Model Evaluation',
    titleBn: 'ন্যায্যতা ও মডেল মূল্যায়ন ড্যাশবোর্ড',
    descEn: 'Inspect confusion matrices, historical metrics, and honest suppression of unverified subgroup claims.',
    descBn: 'কনফিউশন ম্যাট্রিক্স, ঐতিহাসিক মেট্রিক্স এবং স্বচ্ছ ফেয়ারনেস প্রতিবেদন পর্যালোচনা করুন।',
  },
];

const ROLE_STORIES = {
  '/demo-user': {
    badgeEn: 'Patient Role Walkthrough (No Login Created)',
    badgeBn: 'রোগীর ভূমিকা ওয়াকথ্রু (কোনো লগইন তৈরি হয় না)',
    titleEn: 'How a Patient Uses VitaGuard Safely',
    titleBn: 'একজন রোগী যেভাবে নিরাপদে ভিটাগার্ড ব্যবহার করেন',
    steps: [
      {
        hEn: '1. Informed Screening Consent First',
        hBn: '১. প্রথমেই স্পষ্ট স্ক্রিনিং সম্মতি',
        pEn: 'Before running consented pathways, the user agrees to consent v1 (`2026-11-19.screening.v1`), which records pathway, version, language, and timestamp—never storing raw biometrics on the consent row.',
        pBn: 'স্ক্রিনিং চালানোর আগে ব্যবহারকারী সম্মতি প্রদান করেন, যেখানে কেবল পাথওয়ে, সংস্করণ, ভাষা ও সময় থাকে—সম্মতি সারিতে শারীরিক মাপ জমা হয় না।',
      },
      {
        hEn: '2. Bounded Screening & Local Explainability',
        hBn: '২. সীমাবদ্ধ স্ক্রিনিং ও লোকাল ব্যাখ্যা',
        pEn: 'DiaBD returns an uncalibrated 0–100 index alongside signed TreeSHAP bars and clinical follow-up guidance—never naming a diagnosis or drug dose.',
        pBn: 'ডায়াবিডি ০–১০০ সূচক ও TreeSHAP বার দেখায় এবং ল্যাব পরীক্ষার পরামর্শ দেয়—কখনোই রোগ নির্ণয় বা ওষুধের নাম বলে না।',
      },
      {
        hEn: '3. Health Literacy & Clinic Preparation',
        hBn: '৩. স্বাস্থ্যশিক্ষা ও চেম্বার প্রস্তুতি',
        pEn: 'Patients read bilingual guides on fasting blood tests, 7-day home BP logs, and doctor questions, saving bookmarks privately in browser storage.',
        pBn: 'রোগী ফাস্টিং পরীক্ষা, ৭ দিনের বিপি চার্ট ও চিকিৎসককে করার প্রশ্নাবলি পড়েন এবং ব্রাউজারেই বুকমার্ক রাখেন।',
      },
      {
        hEn: '4. Revocable Privacy Controls',
        hBn: '৪. যেকোনো সময় সম্মতি প্রত্যাহারের অধিকার',
        pEn: 'Signed-in patients can withdraw consent or submit username-confirmed account deletion from their dashboard.',
        pBn: 'লগইন করা রোগী ড্যাশবোর্ড থেকে যেকোনো সময় সম্মতি প্রত্যাহার বা অ্যাকাউন্ট মুছে ফেলার অনুরোধ করতে পারেন।',
      },
    ],
  },
  '/demo-doctor': {
    badgeEn: 'Clinician Role Walkthrough (No Login Created)',
    badgeBn: 'চিকিৎসকের ভূমিকা ওয়াকথ্রু (কোনো লগইন তৈরি হয় না)',
    titleEn: 'How Clinician Access Is Strictly Bounded',
    titleBn: 'চিকিৎসকের অ্যাক্সেস যেভাবে কঠোর নিয়মে সীমাবদ্ধ থাকে',
    steps: [
      {
        hEn: '1. Reviewed Registration Claim (Not a Government Seal)',
        hBn: '১. নিবন্ধন তথ্য পর্যালোচনা (সরকারি সিল নয়)',
        pEn: 'Doctor accounts remain pending until an administrator reviews the claimed registration text. The UI explicitly notes this is not a live BMDC registry check.',
        pBn: 'অ্যাডমিন পর্যালোচনা না করা পর্যন্ত ডাক্তার অ্যাকাউন্ট পেন্ডিং থাকে এবং স্পষ্ট বলা হয় যে এটি সরকারি বিএমডিসি সিল নয়।',
      },
      {
        hEn: '2. Confirmed-Appointment Care-Access Gate',
        hBn: '২. কনফার্মড অ্যাপয়েন্টমেন্ট ছাড়া চার্ট খোলে না',
        pEn: 'A doctor can read a patient’s screening chart ONLY when an active confirmed appointment or prior authored guideline links that exact pair. Pending, cancelled, or completed visits close chart access.',
        pBn: 'কেবল নিশ্চিত অ্যাপয়েন্টমেন্ট বা পূর্ববর্তী গাইডলাইন থাকলেই চিকিৎসক ওই রোগীর চার্ট দেখতে পান; পেন্ডিং বা শেষ হওয়া ভিজিটে চার্ট দেখা যায় না।',
      },
      {
        hEn: '3. Paired Coordination & Public Health Notices',
        hBn: '৩. জোড়া-ভিত্তিক সমন্বয় বার্তা ও পাবলিক স্বাস্থ্য নোটিশ',
        pEn: 'Paired messaging supports non-emergency visit coordination, while public educational health notices follow a separate moderated workflow.',
        pBn: 'কনফার্মড রোগী-চিকিৎসক জোড়ার মধ্যে সমন্বয় বার্তা আদান-প্রদান করা যায় এবং সাধারণ স্বাস্থ্য নোটিশ আলাদাভাবে প্রকাশিত হয়।',
      },
    ],
  },
  '/demo-admin': {
    badgeEn: 'Administrator Walkthrough (No Credential Bypass)',
    badgeBn: 'অ্যাডমিন ভূমিকা ওয়াকথ্রু (কোনো পাসওয়ার্ড বাইপাস নেই)',
    titleEn: 'How Governance & Security Oversight Work Without Backdoors',
    titleBn: 'কোনো ব্যাকডোর ছাড়াই অ্যাডমিন গভর্নেন্স যেভাবে কাজ করে',
    steps: [
      {
        hEn: '1. Mandatory Enrolled TOTP Authenticator Gate',
        hBn: '১. বাধ্যতামূলক ৬-ডিজিট অথেন্টিকেটর (TOTP) সুরক্ষা',
        pEn: 'Real administrator sign-in requires both bcrypt password verification and a live 6-digit TOTP authenticator code. This briefing page exposes zero admin tokens or passwords.',
        pBn: 'আসল অ্যাডমিন লগইনে পাসওয়ার্ডের পাশাপাশি ৬-সংখ্যার TOTP কোড আবশ্যক। এই ব্রিফিং পাতায় কোনো ডেমো অ্যাডমিন টোকেন রাখা হয়নি।',
      },
      {
        hEn: '2. Privacy-Respecting Operational Moderation',
        hBn: '২. ব্যক্তিগত গোপনীয়তা বজায় রেখে মডারেশন',
        pEn: 'Admins review pending doctor applications, privacy deletion logs, audit events, and simulated blood flags—while patient–doctor private message bodies remain unexposed (`bodies_exposed: false`).',
        pBn: 'অ্যাডমিন ডাক্তার আবেদন, প্রাইভেসি লগ ও অডিট ট্রেইল দেখেন—কিন্তু রোগী-চিকিৎসকের ব্যক্তিগত বার্তার ভেতরের লেখা অ্যাডমিনের কাছেও উন্মুক্ত নয়।',
      },
      {
        hEn: '3. AI Governance & Dataset Registry',
        hBn: '৩. এআই গভর্নেন্স ও ডেটাসেট রেজিস্ট্রি',
        pEn: 'Tracks model SHA-256 hashes, pathway lineage, and `NOT VERIFIED` dataset license flags while stating that admin review is never regulatory approval.',
        pBn: 'মডেলের SHA-256 হ্যাশ ও ডেটাসেট লাইসেন্স স্ট্যাটাস ট্র্যাক করে এবং স্পষ্ট রাখে যে অ্যাডমিন রিভিউ কোনো সরকারি অনুমোদন নয়।',
      },
    ],
  },
};

function Competition() {
  const { pathname } = useLocation();
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (pathname !== '/pitchdeck') return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setSlide((s) => Math.min(SLIDES.length - 1, s + 1));
      if (e.key === 'ArrowLeft') setSlide((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pathname]);

  const isWalkthroughGroup = ['/app', '/demo-user', '/demo-doctor', '/demo-admin'].includes(pathname);
  const currentTab = isWalkthroughGroup ? '/app' : pathname;
  const activeSlide = SLIDES[slide] || SLIDES[0];
  const roleStory = ROLE_STORIES[pathname];

  return (
    <PageContainer className="space-y-6 py-8">
      {/* 1. MASTER BRIEFING HEADER & TAB NAVIGATION */}
      <ClinicalCard
        headingAs="h1"
        tone="navy"
        icon={ClipboardCheck}
        title={isBn ? 'ট্রাইনেক্সাস | ভিটাগার্ড এআই — প্রজেক্ট ব্রিফিং ও মূল্যায়ন কেন্দ্র' : 'TriNexus | VitaGuard AI — Executive Briefing & Judge Portal'}
        subtitle={isBn ? 'আবেদন জমা দেওয়া হয়নি। অনুমোদন পাওয়া যায়নি। অংশগ্রহণকারী নিয়োগের অনুমতি নেই।' : 'GOVERNANCE STATUS: NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED'}
      >
        <AlertBanner
          tone="warning"
          title={isBn ? 'নিরাপদ পাবলিক ব্রিফিং মোড (প্রোডাকশন রেকর্ড স্পর্শ করে না)' : 'Isolated Public Briefing Mode (Zero Production Mutation)'}
        >
          {isBn
            ? 'এই ব্রিফিং পোর্টালটি প্রজেক্টের আর্কিটেকচার, নিরাপত্তা, ডেটাসেট লাইনেজ, অডিট প্রমাণ এবং ১৭-স্লাইড পিচ ডেক পর্যালোচনার জন্য উন্মুক্ত। এটি কোনো ডামি অ্যাকাউন্ট তৈরি করে না বা রোগীর ব্যক্তিগত সারি পড়ে না।'
            : 'This briefing portal presents verified architecture, security posture, dataset lineage, automated audit evidence, and our 17-slide pitch deck without creating accounts or reading private patient rows.'}
        </AlertBanner>

        <nav className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-2" aria-label={isBn ? 'ব্রিফিং নেভিগেশন' : 'Briefing navigation'}>
          {BRIEFING_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = currentTab === tab.to;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-[#12304A] text-white border-[#12304A] shadow-xs'
                    : 'bg-white border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC] hover:border-[#0D9488]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {isBn ? tab.bn : tab.en}
              </Link>
            );
          })}
        </nav>
      </ClinicalCard>

      {/* =================================================================== */}
      {/* TAB 1: /presentation (INTRODUCTION)                                 */}
      {/* =================================================================== */}
      {(pathname === '/presentation' || (!BRIEFING_TABS.some((t) => t.to === pathname) && !isWalkthroughGroup)) && (
        <div className="space-y-6">
          {/* Executive KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <ClinicalCard padding="sm" tone="teal">
              <p className="text-2xl font-black text-[#12304A] tabular-nums">4</p>
              <p className="text-xs font-bold text-[#0F766E] mt-0.5">{isBn ? 'স্বতন্ত্র স্ক্রিনিং পাথওয়ে' : 'Strictly Separated Pathways'}</p>
              <p className="text-[11px] text-[#64748B] mt-1">{isBn ? 'ডায়াবিডি, ডব্লিউএইচও, ক্লিভল্যান্ড ও পিমা' : 'DiaBD, WHO Chart, Cleveland & Pima'}</p>
            </ClinicalCard>
            <ClinicalCard padding="sm" tone="teal">
              <p className="text-2xl font-black text-[#12304A] tabular-nums">39</p>
              <p className="text-xs font-bold text-[#0F766E] mt-0.5">{isBn ? 'দ্বিভাষিক স্বাস্থ্য নিবন্ধ' : 'Bilingual Health Guides'}</p>
              <p className="text-[11px] text-[#64748B] mt-1">{isBn ? '১৪টি বিভাগ · বাংলা ও ইংরেজি' : '14 Categories · Extractive Search'}</p>
            </ClinicalCard>
            <ClinicalCard padding="sm" tone="teal">
              <p className="text-2xl font-black text-[#12304A] tabular-nums">73</p>
              <p className="text-xs font-bold text-[#0F766E] mt-0.5">{isBn ? 'হাসপাতাল ও শাখা প্রোফাইল' : 'Hospital & Branch Listings'}</p>
              <p className="text-[11px] text-[#64748B] mt-1">{isBn ? '৮টি বিভাগজুড়ে ঠিকানা ও হটলাইন' : 'Across All 8 Divisions of Bangladesh'}</p>
            </ClinicalCard>
            <ClinicalCard padding="sm" tone="teal">
              <p className="text-2xl font-black text-[#12304A] tabular-nums">7</p>
              <p className="text-xs font-bold text-[#0F766E] mt-0.5">{isBn ? 'স্বয়ংক্রিয় ভেরিফিকেশন সুইট' : 'Automated Test Phases (A–G)'}</p>
              <p className="text-[11px] text-[#64748B] mt-1">{isBn ? '৯টি লকড মডেল SHA-256 হ্যাশ' : '9 SHA-256 Locked ML Artifacts'}</p>
            </ClinicalCard>
          </div>

          {/* Problem & Solution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ClinicalCard
              title={isBn ? 'মূল সমস্যা: অস্বচ্ছ স্বাস্থ্য স্কোরের ঝুঁকি' : 'The Problem: Unbounded Health Risk Calculators'}
              subtitle={isBn ? 'কেন উৎস ও সীমাহীন এআই স্কোর রোগীদের বিভ্রান্ত করে' : 'Why opaque scores create false alarm or dangerous false reassurance'}
            >
              <p className="text-sm text-[#334155] leading-relaxed">
                {isBn
                  ? 'যখন কোনো স্বাস্থ্য অ্যাপ ডেটাসেটের উৎস, ক্যালিব্রেশন সীমা এবং মানব চিকিৎসকের প্রয়োজনীয়তা গোপন রেখে কেবল একটি ঝুঁকির শতাংশ দেখায়, তখন সাধারণ মানুষ সেটিকে চূড়ান্ত রোগ নির্ণয় ভেবে ভুল করেন। বাংলাদেশে ডায়াবেটিস ও উচ্চ রক্তচাপের প্রাথমিক সচেতনতার জন্য এমন একটি প্ল্যাটফর্ম প্রয়োজন যা ঝুঁকির ধারণার পাশাপাশি তার গাণিতিক সীমা ও করণীয় স্পষ্ট ভাষায় তুলে ধরে।'
                  : 'People need a clear, honest way to see what a screening score represents, which cohort produced it, and what it cannot decide. Presenting historical research models as universal clinical diagnoses erodes trust and risks patient harm.'}
              </p>
            </ClinicalCard>

            <ClinicalCard
              title={isBn ? 'সমাধান: ট্রাইনেক্সাস | ভিটাগার্ড এআই' : 'The Solution: TriNexus | VitaGuard AI'}
              subtitle={isBn ? 'ব্যাখ্যাযোগ্য স্ক্রিনিং, যাচাইকৃত স্বাস্থ্যশিক্ষা ও নিয়ন্ত্রিত সমন্বয়' : 'Explainable screening support, extractive literacy, and bounded workflows'}
            >
              <p className="text-sm text-[#334155] leading-relaxed">
                {isBn
                  ? 'ভিটাগার্ড এআই চারটি স্ক্রিনিং পাথওয়েকে সম্পূর্ণ আলাদা রাখে, প্রতিটি ইনপুটের যৌক্তিক সীমা যাচাই করে, মডেল অনুযায়ী সঠিক ব্যাখ্যা (লোকাল TreeSHAP বা গ্লোবাল সহগ) দেখায় এবং ৩৯টি দ্বিভাষিক স্বাস্থ্য নিবন্ধ ও ৭৩টি হাসপাতাল শাখার তথ্যের মাধ্যমে রোগীকে চিকিৎসকের পরামর্শ নেওয়ার জন্য প্রস্তুত করে।'
                  : 'VitaGuard AI keeps four screening pathways strictly isolated, pairs each with truthful explainability (local TreeSHAP, global weights, or deterministic chart lookup), enforces physiological safety gates, and connects users to bilingual health education and hospital contact navigation.'}
              </p>
            </ClinicalCard>
          </div>

          {/* 4 Pathways Overview Matrix */}
          <ClinicalCard
            title={isBn ? 'চারটি স্বতন্ত্র স্ক্রিনিং পাথওয়ে (একনজরে তুলনা)' : 'The Four Strictly Separated Screening Pathways'}
            subtitle={isBn ? 'কোনোটিই একক অ্যাকুরেসি লিডারবোর্ড বা চূড়ান্ত রোগ নির্ণয় নয়' : 'Never merged into one accuracy leaderboard; none is a diagnosis or prescription'}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2.5 pr-3 font-semibold">{isBn ? 'পাথওয়ে' : 'Pathway'}</th>
                    <th className="py-2.5 px-3 font-semibold">{isBn ? 'ইনপুটসমূহ' : 'Inputs & Gates'}</th>
                    <th className="py-2.5 px-3 font-semibold">{isBn ? 'ব্যাখ্যা পদ্ধতি' : 'Explainability'}</th>
                    <th className="py-2.5 pl-3 font-semibold">{isBn ? 'সীমা ও মেট্রিক্স' : 'Recorded Metrics & Limits'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {PATHWAY_TABLE.map((pw) => (
                    <tr key={pw.nameEn} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-3 font-bold text-[#12304A]">
                        <Link to={pw.route} className="hover:text-[#0E7490] underline decoration-[#CBD5E1]">
                          {isBn ? pw.nameBn : pw.nameEn}
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-[#334155]">{isBn ? pw.inputsBn : pw.inputsEn}</td>
                      <td className="py-3 px-3 font-medium text-[#0F766E]">{isBn ? pw.explainBn : pw.explainEn}</td>
                      <td className="py-3 pl-3 text-xs text-[#475569]">
                        <span className="block font-semibold text-[#1E293B]">{isBn ? pw.metricsBn : pw.metricsEn}</span>
                        <span className="block mt-0.5 text-[#92400E]">{isBn ? pw.limitBn : pw.limitEn}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ClinicalCard>

          {/* Three Roles + Governance Boundary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ClinicalCard padding="sm" title={isBn ? '১. রোগী ও অতিথি ওয়ার্কস্পেস' : '1. Patient & Guest Workspace'} icon={Users}>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {isBn
                  ? 'সম্মতি সাপেক্ষে স্ক্রিনিং, ব্যক্তিগত হেলথ জার্নি, অ্যাপয়েন্টমেন্ট অনুরোধ, দ্বিভাষিক জ্ঞান হাব, হাসপাতাল খোঁজা এবং প্রাইভেসি নিয়ন্ত্রণ।'
                  : 'Consented screening exploration, longitudinal journey timeline, appointment requests, bilingual literacy hub, and revocable consent controls.'}
              </p>
            </ClinicalCard>
            <ClinicalCard padding="sm" title={isBn ? '২. চিকিৎসক ওয়ার্কস্পেস' : '2. Bounded Clinician Workspace'} icon={ShieldCheck}>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {isBn
                  ? 'কেবল কনফার্মড অ্যাপয়েন্টমেন্ট বা পূর্ববর্তী গাইডলাইন থাকলেই রোগীর চার্ট ও বার্তা খোলে। পেন্ডিং বা সমাপ্ত ভিজিটে চার্ট অ্যাক্সেস বন্ধ থাকে।'
                  : 'Reads patient charts ONLY under an active confirmed appointment or existing authored guideline. Pending or completed visits close chart access.'}
              </p>
            </ClinicalCard>
            <ClinicalCard padding="sm" title={isBn ? '৩. অ্যাডমিন ও গভর্নেন্স' : '3. TOTP-Guarded Admin Console'} icon={KeyRound}>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                {isBn
                  ? '৬-ডিজিট TOTP সুরক্ষিত লগইন; ডাক্তার আবেদন, প্রাইভেসি লগ, অডিট সারি এবং এআই গভর্নেন্স রেজিস্ট্রি পর্যবেক্ষণ (ব্যক্তিগত চ্যাট গোপন থাকে)।'
                  : 'Enrolled TOTP 2FA login; reviews doctor claims, privacy requests, audit logs, and AI lineage without exposing private message bodies.'}
              </p>
            </ClinicalCard>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: /architecture (TECHNICAL ARCHITECTURE)                       */}
      {/* =================================================================== */}
      {pathname === '/architecture' && (
        <div className="space-y-6">
          <ClinicalCard
            tone="teal"
            icon={Layers}
            title={isBn ? 'সিস্টেম আর্কিটেকচার ও আইসোলেশন ব্লুপ্রিন্ট' : 'Multi-Layer System Architecture & Isolation Blueprint'}
            subtitle={isBn ? 'প্রেডিকশন ইঞ্জিন, নলেজ রিট্রিভাল এবং রোগীর ডেটাবেজ সম্পূর্ণ আলাদা স্তরে কাজ করে' : 'Strict separation between ML screening engines, extractive knowledge search, and patient persistence'}
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 space-y-2">
                <span className="text-[11px] font-bold uppercase text-[#0369A1]">Layer 1 · Client SPA</span>
                <h4 className="text-sm font-bold text-[#12304A]">React 18 + Vite 5 + Tailwind</h4>
                <p className="text-xs text-[#334155] leading-relaxed">
                  {isBn
                    ? 'React Router 6, দ্বিভাষিক কনটেক্সট (বাংলা/EN), এক্সেসিবল ক্লিনিক্যাল ইউআই এবং ব্রাউজার-লোকাল বুকমার্ক।'
                    : 'React Router 6, bilingual EN/BN context, accessible clinical components, SHAP visualizers, and local-only bookmarks.'}
                </p>
              </div>
              <div className="rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-4 space-y-2">
                <span className="text-[11px] font-bold uppercase text-[#0F766E]">Layer 2 · API & Security Gate</span>
                <h4 className="text-sm font-bold text-[#12304A]">FastAPI + Security Headers</h4>
                <p className="text-xs text-[#334155] leading-relaxed">
                  {isBn
                    ? 'Pydantic বাউন্ডারি ভ্যালিডেশন, HS256 JWT (`iss`/`aud`/`exp`), Admin TOTP এবং কঠোর CSP/DENY/no-store হেডার।'
                    : 'Pydantic input gates, HS256 JWT (`iss`, `aud`, `exp`), Admin TOTP verification, and CSP / X-Frame-Options / no-store headers.'}
                </p>
              </div>
              <div className="rounded-2xl border border-[#DDD6FE] bg-[#F5F3FF] p-4 space-y-2">
                <span className="text-[11px] font-bold uppercase text-[#6D28D9]">Layer 3 · Isolated Engines</span>
                <h4 className="text-sm font-bold text-[#12304A]">4 Screening + Extractive Hub</h4>
                <p className="text-xs text-[#334155] leading-relaxed">
                  {isBn
                    ? 'DiaBD (TreeSHAP), WHO চার্ট লুকআপ, Cleveland ও Pima সম্পূর্ণ আলাদা; নলেজ সার্চ কখনোই রোগীর সারি পড়ে না।'
                    : 'DiaBD (`shap.TreeExplainer`), deterministic WHO lookup, Cleveland & Pima isolated from lexical knowledge retrieval.'}
                </p>
              </div>
              <div className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-2">
                <span className="text-[11px] font-bold uppercase text-[#475569]">Layer 4 · Persistence & Audit</span>
                <h4 className="text-sm font-bold text-[#12304A]">SQLAlchemy + SQLite + SHA-256</h4>
                <p className="text-xs text-[#334155] leading-relaxed">
                  {isBn
                    ? 'সংস্করণযুক্ত সম্মতি সারি, কেয়ার-অ্যাক্সেস জোড়া, অডিট লগ এবং ৯টি লকড মডেল ফাইলের SHA-256 যাচাই।'
                    : 'Versioned consent rows, paired appointment gates, immutable action audit logs, and 9 hash-locked `.joblib`/`.pkl` artifacts.'}
                </p>
              </div>
            </div>
          </ClinicalCard>

          <ClinicalCard
            title={isBn ? 'ব্যাকএন্ড মডিউল ও দায়িত্ব বিভাজন' : 'Core Service & Module Responsibilities'}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
              {[
                ['backend/app/services/bd_diabetes_service.py', 'Runs cleaned DiaBD tree model, derives pulse_pressure & high_bp, and computes per-request local TreeSHAP.'],
                ['backend/app/services/bd_cvd_chart.py', 'Deterministic 700-cell WHO South Asia non-lab lookup with age (40–74) and prior-event hard safety gates.'],
                ['backend/app/services/knowledge.py', 'Bilingual EN+BN lexical token retrieval with SHA-256 passage hashes, prompt-injection detection, and concept graph.'],
                ['backend/app/services/hospitals.py', 'Read-only 73-branch hospital directory across all 8 divisions with network & city grouping.'],
                ['backend/app/services/care_access.py', 'Enforces confirmed-appointment or authored-guideline rule before opening patient records or message threads.'],
                ['backend/app/services/privacy.py', 'Tracks consent version 2026-11-19.screening.v1, withdrawal locks, and username-confirmed deletion requests.'],
              ].map(([file, desc]) => (
                <div key={file} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                  <p className="font-mono text-xs font-bold text-[#0F766E]">{file}</p>
                  <p className="text-xs text-[#334155] mt-1 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </ClinicalCard>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: /security (SECURITY & PRIVACY)                               */}
      {/* =================================================================== */}
      {pathname === '/security' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ClinicalCard title={isBn ? 'অথেন্টিকেশন ও টোকেন যাচাই' : 'Authentication & Token Hardening'} icon={KeyRound}>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {isBn
                  ? 'পাসওয়ার্ড bcrypt দিয়ে হ্যাশ করা হয়। প্রতিটি JWT টোকেনে মেয়াদ (exp), স্বাক্ষর, ইস্যুয়ার (iss), অডিয়েন্স (aud) এবং HS256 অ্যালগরিদম যাচাই হয়। অ্যাডমিন লগইনে পাসওয়ার্ডের পাশাপাশি ৬-ডিজিট TOTP অথেন্টিকেটর কোড বাধ্যতামূলক।'
                  : 'Passwords use bcrypt hashing. JWT validation strictly enforces signature, expiration, issuer, audience, and HS256 algorithm using an environment-injected secret. Administrator sign-in requires an enrolled TOTP authenticator code.'}
              </p>
            </ClinicalCard>

            <ClinicalCard title={isBn ? 'HTTP রেসপন্স সিকিউরিটি হেডার' : 'Verified HTTP Security Headers'} icon={ShieldCheck}>
              <ul className="space-y-1.5 text-xs text-[#334155] font-mono bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                <li>• X-Content-Type-Options: nosniff</li>
                <li>• X-Frame-Options: DENY</li>
                <li>• Referrer-Policy: no-referrer</li>
                <li>• Content-Security-Policy: default-src 'none'; frame-ancestors 'none'</li>
                <li>• Cache-Control: no-store (HSTS omitted on local HTTP)</li>
              </ul>
            </ClinicalCard>
          </div>

          <ClinicalCard
            title={isBn ? 'ভিত্তিক অ্যাক্সেস কন্ট্রোল ম্যাট্রিক্স (RBAC)' : 'Role-Based Access Control (RBAC) Matrix'}
            subtitle={isBn ? 'প্রতিটি এন্ডপয়েন্টে স্বয়ংক্রিয়ভাবে যাচাইকৃত অ্যাক্সেস সীমানা' : 'Enforced server-side across FastAPI routes and tested in Phase A–G'}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2.5 pr-3 font-semibold">{isBn ? 'সিস্টেম সক্ষমতা' : 'Capability / Resource'}</th>
                    <th className="py-2.5 px-2 font-semibold">Guest</th>
                    <th className="py-2.5 px-2 font-semibold">Patient</th>
                    <th className="py-2.5 px-2 font-semibold">Approved Doctor</th>
                    <th className="py-2.5 pl-2 font-semibold">Admin (TOTP)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {RBAC_ROWS.map((r) => (
                    <tr key={r.capEn}>
                      <td className="py-2.5 pr-3 font-bold text-[#12304A]">{isBn ? r.capBn : r.capEn}</td>
                      <td className="py-2.5 px-2 text-[#475569]">{r.guest}</td>
                      <td className="py-2.5 px-2 text-[#0F766E] font-medium">{r.patient}</td>
                      <td className="py-2.5 px-2 text-[#1D4ED8] font-medium">{r.doctor}</td>
                      <td className="py-2.5 pl-2 text-[#334155] font-medium">{r.admin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ClinicalCard>

          <ClinicalCard
            tone="warning"
            title={isBn ? 'স্বচ্ছভাবে খোলা থাকা প্রকৌশল সীমাবদ্ধতা' : 'Transparently Documented Security Backlog'}
            icon={ShieldAlert}
          >
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {isBn
                ? 'ডেটাবেজ ফিল্ড-লেভেল এনক্রিপশন (Encryption at rest) এবং ডিস্ট্রিবিউটেড লগইন রেট-লিমিটিং এখনো যুক্ত করা হয়নি। প্রোডাকশন ডেটাবেজে অনাকাঙ্ক্ষিত রাইট এড়াতে কোনো লাইভ শেয়ারড ডেমো পাসওয়ার্ড রাখা হয়নি।'
                : 'Field-level database encryption at rest and login rate-limiting are not yet implemented in this local build. No shared live demo login is exposed because signing in mutates the SQLite database.'}
            </p>
          </ClinicalCard>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: /data (DATASETS & LINEAGE)                                   */}
      {/* =================================================================== */}
      {pathname === '/data' && (
        <div className="space-y-6">
          <ClinicalCard
            tone="teal"
            icon={Database}
            title={isBn ? 'ডেটাসেট উৎস, লাইনেজ ও লাইসেন্স সীমাবদ্ধতা' : 'Dataset Provenance, Lineage & License Registry'}
            subtitle={isBn ? 'প্রতিটি ডেটাসেটের আকার, কোহর্ট সীমা এবং পুনর্বিতরণ স্ট্যাটাস স্বচ্ছভাবে নথিবদ্ধ' : 'Cohort scope, audit metrics, and redistribution status for every data source'}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PATHWAY_TABLE.map((pw) => (
                <div key={`data-${pw.nameEn}`} className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#12304A]">{isBn ? pw.nameBn : pw.nameEn}</h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#92400E]">
                      License: NOT VERIFIED
                    </span>
                  </div>
                  <p className="text-xs text-[#334155]"><strong>{isBn ? 'ইনপুট:' : 'Inputs:'}</strong> {isBn ? pw.inputsBn : pw.inputsEn}</p>
                  <p className="text-xs text-[#0F766E] font-medium">{isBn ? pw.metricsBn : pw.metricsEn}</p>
                  <p className="text-xs text-[#78350F]">{isBn ? pw.limitBn : pw.limitEn}</p>
                </div>
              ))}
            </div>
          </ClinicalCard>

          <ClinicalCard
            title={isBn ? 'ডেটা লিকেজ অডিট ও সংশোধনের উদাহরণ (Pima Pipeline)' : 'Data-Leakage Audit & Remediation Record (Pima Cohort)'}
          >
            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
              {isBn
                ? 'প্রকল্পের অভ্যন্তরীণ অডিটে দেখা যায় যে পুরোনো পিমা নোটবুকে ৮৭.৬৬% অ্যাকুরেসি এসেছিল আউটকাম লেবেল দেখে শূন্য ইনসুলিন পূরণ করার (target leakage) কারণে। দাবিটি বাতিল। আলাদা লজিস্টিক মডেলে গড় প্রিসিশন ০.৭১৬৬ এবং ব্রায়ার স্কোর ০.১৬২৭ পাওয়া গেছে। এই ফল প্রদর্শনীর মডেলের নির্ভুলতা যাচাই করে না।'
                : 'Internal Phase 05/06 audits identified that an older 87.66% Pima accuracy figure resulted from label-conditioned insulin imputation before train/test splitting. A separate logistic model reported out-of-fold AP 0.7166 and Brier score 0.1627. Those results do not validate the demonstration artifact.'}
            </p>
          </ClinicalCard>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: /governance (RESPONSIBLE AI)                                 */}
      {/* =================================================================== */}
      {pathname === '/governance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ClinicalCard title={isBn ? 'নিয়ন্ত্রক ও ক্লিনিক্যাল অবস্থান' : 'Regulatory & Institutional Status'} icon={Scale}>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {isBn
                  ? 'NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED। অ্যাডমিন ড্যাশবোর্ডের অনুমোদন কেবল অ্যাপ্লিকেশন-স্তরের পর্যালোচনা; এটি বিএমআরসি (BMRC), ডিজিএইচএস (DGHS) বা হাসপাতালের ক্লিনিক্যাল অনুমোদন নয়।'
                  : 'NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED. Administrator review inside the app is never regulatory clearance, hospital ethics approval, or official BMDC verification.'}
              </p>
            </ClinicalCard>
            <ClinicalCard title={isBn ? 'ব্যাখ্যাযোগ্য এআই নীতিমালা' : 'Explainability Honesty Policy'} icon={Compass}>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {isBn
                  ? 'ডায়াবিডিতে লোকাল TreeSHAP, ক্লিভল্যান্ডে গ্লোবাল লজিস্টিক সহগ এবং ডব্লিউএইচও টুলে সরাসরি চার্ট লুকআপ দেখানো হয়। কোনো ফিচারের গাণিতিক অবদানকে রোগের জৈবিক কারণ হিসেবে দাবি করা হয় না।'
                  : 'Local TreeSHAP is shown only where tree explainers exist (DiaBD). Global linear coefficients (Cleveland) and deterministic lookups (WHO) are labeled truthfully. Feature attribution is never biological causation.'}
              </p>
            </ClinicalCard>
            <ClinicalCard title={isBn ? 'ন্যায্যতা ও উপদল সীমাবদ্ধতা' : 'Fairness & Subgroup Suppression'} icon={ShieldCheck}>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {isBn
                  ? 'অনুমোদিত উপদল (subgroup) গ্রাউন্ড-ট্রুথ টেবিল না থাকায় কাল্পনিক ফেয়ারনেস গ্যাপ বা সিন্থেটিক বায়াস স্কোর বানানো হয়নি; শুধুমাত্র যাচাইকৃত ঐতিহাসিক মেট্রিক্স প্রদর্শিত হয়।'
                  : 'Subgroup sensitivity/specificity gaps are intentionally suppressed rather than fabricated because no approved subgroup ground-truth table exists.'}
              </p>
            </ClinicalCard>
            <ClinicalCard title={isBn ? 'এক্সট্রাক্টিভ জ্ঞান ও প্রম্পট সুরক্ষা' : 'Extractive Knowledge & Injection Guard'} icon={BookOpen}>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {isBn
                  ? 'জ্ঞান হাব কেবল কোডে সংরক্ষিত অনুচ্ছেদ উদ্ধৃত করে। সমর্থিত তথ্য না থাকলে উত্তর খালি থাকে এবং প্রম্পট-ইনজেকশন নির্দেশনা উপেক্ষা করা হয়।'
                  : 'Knowledge search quotes curated passages only, returns empty when unsupported, and treats retrieved text as untrusted data immune to prompt-injection commands.'}
              </p>
            </ClinicalCard>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/explain" className="px-4 py-2 rounded-xl bg-[#12304A] text-white text-xs font-bold hover:bg-[#1E3A5F]">
              {isBn ? 'লাইভ এআই ব্যাখ্যা কেন্দ্র খুলুন →' : 'Open Live Explainability Center →'}
            </Link>
            <Link to="/fairness" className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-bold hover:bg-[#0F766E]">
              {isBn ? 'ফেয়ারনেস রিপোর্ট দেখুন →' : 'Open Fairness Dashboard →'}
            </Link>
            <Link to="/evaluation" className="px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#12304A] text-xs font-bold hover:bg-[#F8FAFC]">
              {isBn ? 'মডেল মূল্যায়ন মেট্রিক্স →' : 'Open Model Evaluation →'}
            </Link>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 6: /audit (VERIFICATION & AUDIT EVIDENCE)                       */}
      {/* =================================================================== */}
      {pathname === '/audit' && (
        <div className="space-y-6">
          <ClinicalCard
            tone="teal"
            icon={FileCheck2}
            title={isBn ? 'স্বয়ংক্রিয় পরীক্ষা সুইট ও আর্টিফ্যাক্ট অখণ্ডতা (Phases A–G)' : 'Automated Verification Suites & Artifact Hash Integrity'}
            subtitle={isBn ? 'প্রতিটি টেস্ট ফাইল নিজস্ব আইসোলেটেড প্রসেসে রান হয়ে শতভাগ পাস করে' : 'Each test suite runs in an isolated SQLite process and verifies security, privacy, and ML hashes'}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                ['Phase A · Security', 'JWT claims, TOTP gate, admin authorization, password hashing, and access boundaries.'],
                ['Phase B · Privacy & Consent', 'Screening consent v1 logging, withdrawal blocking, and deletion request lifecycle.'],
                ['Phase C · Platform & Lineage', 'Artifact SHA-256 lineage, doctor verification workflow, and guest blood phone masking.'],
                ['Phase D · Care Coordination', 'Confirmed-appointment chart rule, paired messaging isolation, and scoped notifications.'],
                ['Phase E · Intelligence & XAI', 'Extractive search, empty unsupported answers, prompt-injection guard, and 4-pathway XAI.'],
                ['Phase F · Readiness & Determinism', 'HTTP security headers, 9 ML artifact SHA-256 checks, and recorded DiaBD profiles.'],
                ['Phase G · Ecosystem', 'Multi-branch hospital contact directory (no ranking) and synthetic-only public donor privacy.'],
              ].map(([phase, detail]) => (
                <div key={phase} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[#12304A]">{phase}</p>
                    <p className="text-[#475569] mt-0.5 leading-relaxed">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </ClinicalCard>

          <ClinicalCard
            title={isBn ? 'রেকর্ড করা ডায়াবিডি ডিটারমিনিস্টিক বেঞ্চমার্ক প্রোফাইল' : 'Recorded DiaBD Deterministic Benchmark Profiles (Phase F)'}
            subtitle={isBn ? 'মডেল ফাইল অপরিবর্তিত আছে কি না তা যাচাইয়ের ৩টি সিন্থেটিক প্রোফাইল (ক্লিনিক্যাল ট্রায়াল নয়)' : 'Three fixed synthetic profiles verified on every readiness run to detect unintended runtime drift'}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3.5">
                <p className="font-bold text-[#991B1B]">Profile 1 · High Tier (Flagged)</p>
                <p className="text-[#7F1D1D] mt-1">Age 65, Female, BMI 34.0, BP 160/98, Family History: Yes</p>
                <p className="font-mono font-bold text-sm text-[#991B1B] mt-2">Recorded Index: 66.5</p>
              </div>
              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5">
                <p className="font-bold text-[#92400E]">Profile 2 · Moderate Tier</p>
                <p className="text-[#78350F] mt-1">Age 45, Male, BMI 24.5, BP 125/82, Family History: Yes</p>
                <p className="font-mono font-bold text-sm text-[#92400E] mt-2">Recorded Index: 44.1</p>
              </div>
              <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
                <p className="font-bold text-[#166534]">Profile 3 · Low Tier</p>
                <p className="text-[#14532D] mt-1">Age 22, Female, BMI 19.5, BP 105/68, Family History: No</p>
                <p className="font-mono font-bold text-sm text-[#166534] mt-2">Recorded Index: 9.5</p>
              </div>
            </div>
          </ClinicalCard>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 7: /pitchdeck (INTERACTIVE 17-SLIDE KEYNOTE VIEWER)             */}
      {/* =================================================================== */}
      {pathname === '/pitchdeck' && (
        <div className="space-y-5">
          <ClinicalCard
            tone="navy"
            icon={Presentation}
            title={
              isBn
                ? `স্লাইড ${slide + 1} / ${SLIDES.length} — ${activeSlide.titleBn}`
                : `Slide ${slide + 1} of ${SLIDES.length} — ${activeSlide.titleEn}`
            }
            subtitle={isBn ? activeSlide.tagBn : activeSlide.tagEn}
            headerAction={
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={slide === 0}
                  onClick={() => setSlide((v) => Math.max(0, v - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#12304A] disabled:opacity-40 hover:bg-[#F8FAFC]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {isBn ? 'পূর্ববর্তী' : 'Prev'}
                </button>
                <button
                  type="button"
                  disabled={slide === SLIDES.length - 1}
                  onClick={() => setSlide((v) => Math.min(SLIDES.length - 1, v + 1))}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0D9488] px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-40 hover:bg-[#0F766E]"
                >
                  {isBn ? 'পরবর্তী' : 'Next'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            }
          >
            {/* Progress Bar */}
            <div className="w-full h-2 rounded-full bg-[#E2E8F0] overflow-hidden mb-5">
              <div
                className="h-full bg-[#0D9488] transition-all duration-200"
                style={{ width: `${((slide + 1) / SLIDES.length) * 100}%` }}
              />
            </div>

            {/* Slide Canvas */}
            <div className="rounded-2xl bg-gradient-to-br from-[#12304A] to-[#1E3A5F] text-white p-6 sm:p-8 space-y-5 shadow-sm">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-white/15 text-[#99F6E4]">
                {isBn ? activeSlide.tagBn : activeSlide.tagEn}
              </span>
              <h2 className="text-xl sm:text-2xl font-black leading-snug">
                {isBn ? activeSlide.headlineBn : activeSlide.headlineEn}
              </h2>
              <ul className="space-y-3 pt-2">
                {(isBn ? activeSlide.bulletsBn : activeSlide.bulletsEn).map((b, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-slate-100 leading-relaxed">
                    <CheckCircle2 className="w-5 h-5 text-[#2DD4BF] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Slide Index Strip */}
            <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
              <p className="text-xs font-semibold text-[#64748B] mb-2">
                {isBn ? 'যেকোনো স্লাইডে সরাসরি যান (কীবোর্ডের ← / → তীরও ব্যবহার করতে পারেন):' : 'Jump to any slide (or use keyboard ← / → arrows):'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.titleEn}
                    type="button"
                    onClick={() => setSlide(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                      slide === idx
                        ? 'bg-[#12304A] text-white border-[#12304A]'
                        : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] hover:border-[#0D9488]'
                    }`}
                  >
                    {idx + 1}. {isBn ? s.titleBn.slice(0, 18) : s.titleEn.slice(0, 18)}
                  </button>
                ))}
              </div>
            </div>
          </ClinicalCard>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 8: /app, /demo-user, /demo-doctor, /demo-admin (WALKTHROUGH)    */}
      {/* =================================================================== */}
      {isWalkthroughGroup && (
        <div className="space-y-6">
          {/* Role Switcher Bar */}
          <ClinicalCard
            padding="sm"
            title={isBn ? 'গাইডেড সিস্টেম ওয়াকথ্রু ও রোল স্টোরি' : 'Guided System Walkthrough & Role Narratives'}
            subtitle={
              isBn
                ? 'কোনো লাইভ পাসওয়ার্ড বা প্রোডাকশন সাইন-ইন ছাড়াই প্রতিটি ভূমিকার কাজের ধারা এবং পাবলিক পাতাগুলো ঘুরে দেখুন।'
                : 'Inspect narrated role workflows and jump directly into every live public module with zero login walls.'
            }
          >
            <div className="flex flex-wrap gap-2">
              {[
                { to: '/app', en: 'Public Tour Overview', bn: 'পাবলিক ট্যুর ওভারভিউ' },
                { to: '/demo-user', en: 'Patient Narrative (/demo-user)', bn: 'রোগীর কাজের ধারা (/demo-user)' },
                { to: '/demo-doctor', en: 'Clinician Narrative (/demo-doctor)', bn: 'চিকিৎসকের কাজের ধারা (/demo-doctor)' },
                { to: '/demo-admin', en: 'Admin Narrative (/demo-admin)', bn: 'অ্যাডমিন গভর্নেন্স ধারা (/demo-admin)' },
              ].map((rTab) => (
                <Link
                  key={rTab.to}
                  to={rTab.to}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    pathname === rTab.to
                      ? 'bg-[#0D9488] text-white border-[#0D9488]'
                      : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:bg-white'
                  }`}
                >
                  {isBn ? rTab.bn : rTab.en}
                </Link>
              ))}
            </div>
          </ClinicalCard>

          {/* Role Specific Narrative (if on /demo-user, /demo-doctor, or /demo-admin) */}
          {roleStory && (
            <ClinicalCard
              tone="teal"
              title={isBn ? roleStory.titleBn : roleStory.titleEn}
              subtitle={isBn ? roleStory.badgeBn : roleStory.badgeEn}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {roleStory.steps.map((st) => (
                  <div key={st.hEn} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
                    <h4 className="text-sm font-bold text-[#12304A]">{isBn ? st.hBn : st.hEn}</h4>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{isBn ? st.pBn : st.pEn}</p>
                  </div>
                ))}
              </div>
            </ClinicalCard>
          )}

          {/* Interactive Public Stops Grid */}
          <ClinicalCard
            tone="navy"
            icon={Network}
            title={isBn ? 'সরাসরি যাচাইযোগ্য পাবলিক মডিউলসমূহ (লগইন নিষ্প্রয়োজন)' : 'Live Public Modules Ready for Immediate Inspection'}
            subtitle={isBn ? 'যেকোনো কার্ডে ক্লিক করে সরাসরি লাইভ ফিচার পরীক্ষা করুন' : 'Click any module card below to test the live application workflow'}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PUBLIC_TOUR_STOPS.map((stop) => {
                const Icon = stop.icon;
                return (
                  <Link
                    key={stop.to}
                    to={stop.to}
                    className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-white hover:border-[#0D9488] p-4 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0D9488] flex items-center justify-center mb-3">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="text-sm font-bold text-[#12304A] group-hover:text-[#0E7490]">
                        {isBn ? stop.titleBn : stop.titleEn}
                      </h4>
                      <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                        {isBn ? stop.descBn : stop.descEn}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0E7490] mt-3 pt-2 border-t border-[#E2E8F0]">
                      {isBn ? 'মডিউল খুলুন' : 'Open module'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </ClinicalCard>
        </div>
      )}
    </PageContainer>
  );
}

export default Competition;
