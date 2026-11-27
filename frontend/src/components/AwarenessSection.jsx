import SectionLinks from './ui/SectionLinks';
import EvidenceDetails from './ui/EvidenceDetails';
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Footprints,
  Globe,
  HeartPulse,
  Languages,
  Play,
  PlayCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  Utensils,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from './ui/PageContainer';
import SectionHeader from './ui/SectionHeader';
import ClinicalCard from './ui/ClinicalCard';
import StatusBadge from './ui/StatusBadge';
import AlertBanner from './ui/AlertBanner';
import MedicalButton from './ui/MedicalButton';

const SAVED_VIDEOS_KEY = 'vitaguard-saved-awareness-videos';

function readSavedVideos() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_VIDEOS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const BD_EDUCATION_CARDS = {
  en: [
    {
      topic: 'diabetes',
      badge: 'Diabetes Prevention',
      title: 'Preventing & Managing Type 2 Diabetes in Bangladesh',
      points: [
        'Balance refined white rice portions with high-fiber vegetables (shak-shobji), dal, and fish.',
        'Avoid sugary tea, sweetened condensed milk, and packaged soft drinks.',
        'Check fasting blood glucose or HbA1c periodically if a parent or sibling has diabetes.',
      ],
    },
    {
      topic: 'cardio',
      badge: 'Cardiovascular Health',
      title: 'Protecting Heart & Blood Vessels',
      points: [
        'Stop all forms of tobacco—including cigarettes, bidi, zarda, and gul—which strongly elevate heart attack and stroke risk.',
        'Reduce deep-fried snacks and trans-fat bakery items; use moderate cooking oil.',
        'Recognize warning symptoms: chest pressure, pain radiating to the arm/jaw, or sudden shortness of breath.',
      ],
    },
    {
      topic: 'cardio',
      badge: 'Blood Pressure Awareness',
      title: 'Understanding Silent Hypertension',
      points: [
        'High blood pressure (≥ 140/90 mmHg) often causes no symptoms until complications arise.',
        'Avoid adding extra raw table salt (kancha lobon) to meals and limit salted dried fish.',
        'Never stop prescribed blood pressure medicine suddenly without consulting your physician.',
      ],
    },
    {
      topic: 'diabetes',
      badge: 'Healthy Bangladeshi Diet',
      title: 'Practical Everyday Plate Guide',
      points: [
        'Fill half your plate with seasonal leafy greens and non-starchy vegetables.',
        'Choose whole grains, lentils, eggs, and local fish for steady energy without sharp glucose spikes.',
        'Drink plenty of safe water instead of sweetened beverages.',
      ],
    },
    {
      topic: 'all',
      badge: 'Physical Activity',
      title: 'Daily Movement for Metabolic & Heart Health',
      points: [
        'Aim for at least 30 minutes of brisk walking 5 days a week (150 minutes/week).',
        'Break up long hours of sitting with 5-minute light walking stretches.',
        'Elderly patients or those with joint or heart conditions should consult a doctor before intense exercise.',
      ],
    },
    {
      topic: 'all',
      badge: 'When to Seek Medical Care',
      title: 'Red-Flag Symptoms Requiring Prompt Physician Care',
      points: [
        'Seek immediate emergency medical care for chest tightness, severe shortness of breath, sudden weakness on one side, or slurred speech.',
        'Visit a qualified MBBS doctor promptly for persistent excessive thirst, unexplained weight loss, blurred vision, or slow-healing foot sores.',
        'Use national helpline 16263 or visit your nearest Upazila Health Complex or medical college hospital.',
      ],
    },
  ],
  bn: [
    {
      topic: 'diabetes',
      badge: 'ডায়াবেটিস প্রতিরোধ',
      title: 'টাইপ-২ ডায়াবেটিস প্রতিরোধ ও নিয়ন্ত্রণের উপায়',
      points: [
        'খাবারের প্লেটে সাদা ভাতের পরিমাণ পরিমিত রেখে শাকসবজি, ডাল ও মাছের পরিমাণ বাড়ান।',
        'অতিরিক্ত চিনিযুক্ত চা, কনডেন্সড মিল্ক এবং বোতলজাত কোমল পানীয় পরিহার করুন।',
        'বাবা-মা বা ভাইবোনের ডায়াবেটিস থাকলে নিয়মিত রক্তের সুগার বা HbA1c পরীক্ষা করান।',
      ],
    },
    {
      topic: 'cardio',
      badge: 'হৃদস্বাস্থ্য সুরক্ষা',
      title: 'হৃদরোগ ও রক্তনালীর ঝুঁকি কমানোর অভ্যাস',
      points: [
        'সিগারেট, বিড়ি, জর্দা ও গুলসহ সব ধরনের তামাক সম্পূর্ণ বর্জন করুন—এগুলো হার্ট অ্যাটাক ও স্ট্রোকের ঝুঁকি বহুগুণ বাড়ায়।',
        'অতিরিক্ত তেলে ভাজা খাবার ও বেকারি ট্রান্স-ফ্যাট কমিয়ে পরিমিত তেল ব্যবহার করুন।',
        'বুকে চাপ বা ব্যথা, বাম হাতে বা চোয়ালে ব্যথা ছড়িয়ে পড়া কিংবা হঠাৎ শ্বাসকষ্টের লক্ষণ সম্পর্কে সচেতন থাকুন।',
      ],
    },
    {
      topic: 'cardio',
      badge: 'রক্তচাপ সচেতনতা',
      title: 'উচ্চ রক্তচাপ (Hypertension) কেন নীরব ঘাতক',
      points: [
        'উচ্চ রক্তচাপ (১৪০/৯০ mmHg বা তার বেশি) অনেক সময় কোনো মাথাব্যথা বা উপসর্গ ছাড়াই শরীরের ক্ষতি করে।',
        'পাতে বাড়তি কাঁচা লবণ খাওয়া সম্পূর্ণ বন্ধ করুন এবং অতিরিক্ত লবণাক্ত খাবার কমান।',
        'চিকিৎসকের পরামর্শ ছাড়া রক্তচাপের ওষুধ নিজে থেকে হঠাৎ বন্ধ করবেন না।',
      ],
    },
    {
      topic: 'diabetes',
      badge: 'সুষম বাংলাদেশি খাদ্যাভ্যাস',
      title: 'প্রতিদিনের স্বাস্থ্যকর খাবারের সহজ নিয়ম',
      points: [
        'প্রতিবেলার প্লেটের অর্ধেক অংশ মৌসুমি শাকসবজি ও সালাদ দিয়ে পূর্ণ করুন।',
        'পরিমিত ভাত বা লাল আটার রুটির সাথে ডাল, ডিম বা দেশি মাছ রাখুন।',
        'তৃষ্ণা মেটাতে চিনিযুক্ত পানীয়ের বদলে পর্যাপ্ত নিরাপদ পানি পান করুন।',
      ],
    },
    {
      topic: 'all',
      badge: 'শারীরিক পরিশ্রম',
      title: 'নিয়মিত হাঁটাচলা ও সক্রিয় জীবনযাপন',
      points: [
        'সপ্তাহে অন্তত ৫ দিন প্রতিদিন ৩০ মিনিট দ্রুত হাঁটার অভ্যাস গড়ে তুলুন।',
        'টানা দীর্ঘ সময় বসে কাজ না করে প্রতি ঘণ্টায় কয়েক মিনিট হাঁটাচলা করুন।',
        'বয়স্ক ব্যক্তি বা যাঁদের হৃদরোগের সমস্যা আছে, তাঁরা ভারী ব্যায়ামের আগে চিকিৎসকের পরামর্শ নিন।',
      ],
    },
    {
      topic: 'all',
      badge: 'কখন চিকিৎসকের কাছে যাবেন',
      title: 'জরুরি সতর্কতা লক্ষণসমূহ',
      points: [
        'বুকে তীব্র চাপ বা ব্যথা, শ্বাসকষ্ট, শরীরের এক পাশ অবশ হয়ে যাওয়া বা কথা জড়িয়ে গেলে তাৎক্ষণিক নিকটস্থ হাসপাতালে যান।',
        'অতিরিক্ত পিপাসা, ঘন ঘন প্রস্রাব, হঠাৎ ওজন কমে যাওয়া, চোখে ঝাপসা দেখা বা পায়ের ক্ষত না শুকালে দ্রুত এমবিবিএস চিকিৎসকের পরামর্শ নিন।',
        'সরকারি স্বাস্থ্য পরামর্শের জন্য জাতীয় হেল্পলাইন ১৬২৬৩-এ কল করুন অথবা নিকটস্থ উপজেলা স্বাস্থ্য কমপ্লেক্সে যোগাযোগ করুন।',
      ],
    },
  ],
};

const VIDEO_CATEGORIES = [
  { id: 'all', en: 'All Categories', bn: 'সব ক্যাটাগরি' },
  { id: 'diabetes', en: 'Diabetes & Insulin', bn: 'ডায়াবেটিস ও ইনসুলিন' },
  { id: 'bp', en: 'Blood Pressure & Cuff Guide', bn: 'রক্তচাপ ও মাপার নিয়ম' },
  { id: 'cardio', en: 'Heart Health & Prevention', bn: 'হৃদরোগ প্রতিরোধ' },
  { id: 'diet', en: 'Bangladeshi Diet & Lifestyle', bn: 'খাদ্যাভ্যাস ও জীবনযাত্রা' },
  { id: 'emergency', en: 'Stroke & Emergency Signs', bn: 'স্ট্রোক ও জরুরি লক্ষণ' },
];

// All 23 YouTube IDs verified via YouTube oEmbed (200 OK, public & embeddable)
const VERIFIED_VIDEOS = [
  // ================= BANGLA VIDEOS (16) =================
  {
    id: 'Rp6yCb2RRyw',
    audioLang: 'bn',
    cat: 'bp',
    topic: 'cardio',
    channel: 'Dr. Tasnim Jara · Shohay Health',
    titleBn: 'সঠিকভাবে ব্লাড প্রেশার মাপার পদ্ধতি — ডা. তাসনিম জারা',
    titleEn: 'How to Measure Blood Pressure Accurately at Home (Bangla) — Dr. Tasnim Jara',
    descBn: 'বাসায় ডিজিটাল বা ম্যানুয়াল মেশিনে রক্তচাপ মাপার আগে ৫ মিনিট বিশ্রাম, হাতের সঠিক অবস্থান ও কাফ বাঁধার নিয়ম হাতে-কলমে দেখানো হয়েছে।',
    descEn: 'Step-by-step Bangla demonstration of proper cuff placement, posture, rest before measuring, and avoiding common BP reading mistakes.',
    takeawaysBn: ['মাপার আগে ৫ মিনিট নীরবে বিশ্রাম ও পা মেঝেতে সমান রাখা', 'হাত হৃদপিণ্ডের সমান্তরালে টেবিলে সাপোর্ট দিয়ে রাখা'],
    takeawaysEn: ['5-minute quiet seated rest before cuff inflation', 'Keep upper arm supported at heart level without talking'],
  },
  {
    id: 'Fw6gnlE6F3w',
    audioLang: 'bn',
    cat: 'bp',
    topic: 'cardio',
    channel: 'Dr. Tasnim Jara · Shohay Health',
    titleBn: 'হাই ব্লাড প্রেশার নিয়ন্ত্রণে প্রমাণভিত্তিক ঘরোয়া অভ্যাস — ডা. তাসনিম জারা',
    titleEn: 'Evidence-Based Lifestyle Habits to Control High Blood Pressure (Bangla)',
    descBn: 'পাতে কাঁচা লবণ বর্জন, ওজন নিয়ন্ত্রণ, নিয়মিত হাঁটা এবং চিকিৎসকের পরামর্শ ছাড়া প্রেশারের ওষুধ বন্ধ না করার গুরুত্ব আলোচনা করা হয়েছে।',
    descEn: 'Practical Bangla guidance on reducing dietary sodium, regular brisk walking, and safe blood pressure follow-up.',
    takeawaysBn: ['পাতে বাড়তি কাঁচা লবণ ও প্রক্রিয়াজাত খাবার পরিহার', 'ডাক্তারের পরামর্শ ছাড়া হঠাৎ ওষুধ বন্ধ না করা'],
    takeawaysEn: ['Eliminate extra raw table salt (kancha lobon)', 'Never stop antihypertensive medication abruptly'],
  },
  {
    id: 'TlmN83FkZzU',
    audioLang: 'bn',
    cat: 'diabetes',
    topic: 'diabetes',
    channel: 'Evercare Hospital Dhaka',
    titleBn: 'ডায়াবেটিসের ঝুঁকি, ইনসুলিন নিয়ে ভুল ধারণা ও নিয়ন্ত্রণের টিপস',
    titleEn: 'Diabetes Risks, Insulin Myths & Control Tips (Bangla) — Evercare Hospital Dhaka',
    descBn: 'ডায়াবেটিস কেন হয়, ইনসুলিন নেওয়া নিয়ে সমাজে প্রচলিত ভ্রান্ত ধারণা নিরসন এবং নিয়মিত রক্তের শর্করা পর্যবেক্ষণের নিয়ম।',
    descEn: 'Hospital specialist overview in Bangla addressing insulin misconceptions, early risk factors, and long-term glycemic care.',
    takeawaysBn: ['ইনসুলিন মানেই কিডনি নষ্ট হওয়া বা শেষ পর্যায় নয়', 'নিয়মিত ফলোআপে চোখ, কিডনি ও স্নায়ু সুরক্ষিত থাকে'],
    takeawaysEn: ['Clarifies common myths around insulin therapy', 'Routine monitoring protects kidneys, eyes, and nerves'],
  },
  {
    id: 'ZrwVGDfq1cc',
    audioLang: 'bn',
    cat: 'diabetes',
    topic: 'diabetes',
    channel: 'Evercare Hospital Dhaka',
    titleBn: 'ডায়াবেটিস সম্পর্কে যা জানা জরুরি — প্রাথমিক সচেতনতা ও প্রতিরোধ',
    titleEn: 'Essential Diabetes Literacy & Early Detection (Bangla) — Evercare Dhaka',
    descBn: 'লক্ষণ ছাড়াই কীভাবে টাইপ-২ ডায়াবেটিস শরীরে বাসা বাঁধে এবং কোন বয়স থেকে রুটিন স্ক্রিনিং ও ল্যাব পরীক্ষা করানো উচিত।',
    descEn: 'Explains silent progression of Type 2 diabetes in Bangladeshi adults and when to schedule laboratory blood sugar tests.',
    takeawaysBn: ['লক্ষণ না থাকলেও পারিবারিক ইতিহাস থাকলে পরীক্ষা জরুরি', 'প্রি-ডায়াবেটিস পর্যায়ে জীবনযাত্রা বদলালে ঝুঁকি কমে'],
    takeawaysEn: ['Screen early if family history or central weight is present', 'Early lifestyle action slows pre-diabetes progression'],
  },
  {
    id: 'mBdC6WuPD-A',
    audioLang: 'bn',
    cat: 'diabetes',
    topic: 'diabetes',
    channel: 'NTV Health · স্বাস্থ্য প্রতিদিন',
    titleBn: 'ডায়াবেটিস কী, প্রধান লক্ষণ ও প্রতিকার — ডা. রামেন চন্দ্র বসাক',
    titleEn: 'What Is Diabetes? Core Symptoms & Clinical Management (Bangla)',
    descBn: 'অতিরিক্ত পিপাসা, ঘন ঘন প্রস্রাব, ক্লান্তি ও ওজন কমে যাওয়ার লক্ষণ এবং চিকিৎসকের তত্ত্বাবধানে ডায়াবেটিস নিয়ন্ত্রণের পূর্ণাঙ্গ আলোচনা।',
    descEn: 'Bangla clinical discussion covering classic hyperglycemia symptoms, diagnostic lab tests, and structured follow-up.',
    takeawaysBn: ['অতিরিক্ত তৃষ্ণা, ঘন ঘন প্রস্রাব ও অকারণে ওজন হ্রাস চেনা', 'ল্যাব পরীক্ষার মাধ্যমে নিশ্চিত হয়ে চিকিৎসা শুরু করা'],
    takeawaysEn: ['Recognize classic thirst, urination, and weight-loss signs', 'Confirm diagnosis via venous laboratory testing'],
  },
  {
    id: 'dZPpQqcEaxE',
    audioLang: 'bn',
    cat: 'diabetes',
    topic: 'diabetes',
    channel: 'NTV Health · স্বাস্থ্য প্রতিদিন',
    titleBn: 'ডায়াবেটিসের কারণে কোন অঙ্গগুলো বেশি ঝুঁকিতে থাকে ও করণীয়',
    titleEn: 'Protecting Eyes, Kidneys, Nerves & Heart in Diabetes (Bangla)',
    descBn: 'অনিয়ন্ত্রিত ডায়াবেটিস কীভাবে রেটিনা, কিডনি, পায়ের স্নায়ু ও হৃদযন্ত্রের রক্তনালীতে প্রভাব ফেলে এবং বার্ষিক চেকআপে কী কী দেখাতে হয়।',
    descEn: 'Bangla educational episode on preventing microvascular and macrovascular complications through timely checkups.',
    takeawaysBn: ['চোখের রেটিনা, কিডনির ক্রিয়েটিনিন ও পায়ের যত্ন নেওয়া', 'রক্তের সুগারের পাশাপাশি রক্তচাপ ও কোলেস্টেরল নিয়ন্ত্রণ'],
    takeawaysEn: ['Annual eye, kidney, and foot checks prevent complications', 'Control blood pressure and lipids alongside blood sugar'],
  },
  {
    id: 'M19WvQ3rnzc',
    audioLang: 'bn',
    cat: 'diet',
    topic: 'diabetes',
    channel: 'NTV Health · স্বাস্থ্য প্রতিদিন',
    titleBn: 'ডায়াবেটিস রোগীরা কী খাবেন — সুষম বাংলাদেশি খাদ্যতালিকা',
    titleEn: 'Balanced Bangladeshi Diet Guide for Blood Sugar Control (Bangla)',
    descBn: 'ভাত-রুটি, শাকসবজি, ডাল, মাছ ও দেশি ফলের সঠিক অনুপাত এবং কোন খাবারগুলো রক্তে দ্রুত শর্করা বাড়িয়ে দেয় তার সহজ ব্যাখ্যা।',
    descEn: 'Practical Bangla nutrition talk on portioning rice, roti, leafy greens, lentils, fish, and low-glycemic local fruits.',
    takeawaysBn: ['প্লেটের অর্ধেক শাকসবজি ও সালাদ রাখা', 'মিষ্টি পানীয় ও অতিরিক্ত সাদা শর্করা কমানো'],
    takeawaysEn: ['Half-plate non-starchy vegetables at main meals', 'Replace sugary drinks with water and whole fiber'],
  },
  {
    id: 'EMarWQ_4aEc',
    audioLang: 'bn',
    cat: 'diet',
    topic: 'cardio',
    channel: 'NTV Health · স্বাস্থ্য প্রতিদিন',
    titleBn: 'হৃদরোগীদের ডায়াবেটিস ও প্রেশার নিয়ন্ত্রণে দৈনন্দিন করণীয়',
    titleEn: 'Managing Diet, BP & Blood Sugar Together for Heart Patients (Bangla)',
    descBn: 'যাঁদের একই সাথে হৃদরোগ, উচ্চ রক্তচাপ ও ডায়াবেটিসের ঝুঁকি রয়েছে তাঁদের তেল-লবণ নিয়ন্ত্রণ, হাঁটাচলা ও নিয়মিত ফলোআপের নির্দেশনা।',
    descEn: 'Bangla specialist advice on combined cardiometabolic lifestyle care: low salt, moderate oil, safe walking, and regular checkups.',
    takeawaysBn: ['বারবার পোড়ানো তেল ও ভাজাপোড়া খাবার বর্জন', 'চিকিৎসকের পরামর্শ অনুযায়ী নিরাপদ মাত্রায় হাঁটা'],
    takeawaysEn: ['Avoid reheated frying oils and trans fats', 'Maintain clinician-approved daily walking routines'],
  },
  {
    id: 'CzfhlaebOA0',
    audioLang: 'bn',
    cat: 'cardio',
    topic: 'cardio',
    channel: 'Evercare Hospital Dhaka',
    titleBn: 'হৃদরোগের কারণ ও প্রতিরোধের উপায় — এভারকেয়ার হাসপাতাল ঢাকা',
    titleEn: 'Causes of Heart Disease & Practical Prevention (Bangla) — Evercare Dhaka',
    descBn: 'উচ্চ রক্তচাপ, ধূমপান, জর্দা, অতিরিক্ত কোলেস্টেরল ও মানসিক চাপ কীভাবে হৃদরোগের ঝুঁকি বাড়ায় এবং কীভাবে তা প্রতিরোধ করা যায়।',
    descEn: 'Bangla cardiology awareness video explaining modifiable heart risk factors including tobacco, lipids, and blood pressure.',
    takeawaysBn: ['সিগারেট, বিড়ি ও পানের জর্দা সম্পূর্ণ বর্জন করা', 'বয়স ৩০–৪০ এর পর নিয়মিত প্রেশার ও লিপিড প্রোফাইল পরীক্ষা'],
    takeawaysEn: ['Quit all smoked and smokeless tobacco products', 'Check blood pressure and lipid profile periodically'],
  },
  {
    id: '5qDHSFhHf58',
    audioLang: 'bn',
    cat: 'cardio',
    topic: 'cardio',
    channel: 'NTV Health · হৃদরোগ সমাচার',
    titleBn: 'ডায়াবেটিসে হার্ট অ্যাটাকের ঝুঁকি কেন বাড়ে ও সতর্কতা',
    titleEn: 'Why Diabetes Increases Heart Attack Risk & Silent Ischemia (Bangla)',
    descBn: 'ডায়াবেটিস রোগীদের ক্ষেত্রে বুকের ব্যথা ছাড়াই কেন নীরব হার্ট অ্যাটাক (Silent MI) হতে পারে এবং শ্বাসকষ্ট বা ঘামের লক্ষণ কেন গুরুত্ব দিতে হবে।',
    descEn: 'Explains in Bangla why diabetes accelerates coronary plaque and why atypical symptoms like breathlessness or sweating require urgent ECG.',
    takeawaysBn: ['ডায়াবেটিসে বুকে তীব্র ব্যথা ছাড়াই হার্টের সমস্যা হতে পারে', 'হঠাৎ ঘাম, শ্বাসকষ্ট বা অস্বাভাবিক ক্লান্তিকে গ্যাস্ট্রিক ভাববেন না'],
    takeawaysEn: ['Diabetes can mask classic chest pain (silent ischemia)', 'Treat sudden sweating or breathlessness as urgent'],
  },
  {
    id: '2d4QSiyhv5w',
    audioLang: 'bn',
    cat: 'cardio',
    topic: 'cardio',
    channel: 'NTV News · ডা. মহসিন আহমদ',
    titleBn: 'হার্ট অ্যাটাক কেন হয় এবং প্রতিরোধের উপায় কী? — ডা. মহসিন আহমদ',
    titleEn: 'Why Heart Attacks Happen in Young & Midlife Adults (Bangla)',
    descBn: 'বাংলাদেশে কম বয়সে হৃদরোগ বাড়ার কারণ, পারিবারিক ইতিহাস, খাদ্যাভ্যাস ও নিয়মিত কার্ডিয়াক স্ক্রিনিং নিয়ে হৃদরোগ বিশেষজ্ঞের পরামর্শ।',
    descEn: 'Bangladeshi cardiologist Prof. Dr. Mohsin Ahmed discusses premature coronary artery disease and everyday prevention.',
    takeawaysBn: ['কম বয়সেও ধূমপান ও অনিয়ন্ত্রিত প্রেশারে হার্ট অ্যাটাক হতে পারে', 'প্রতিদিন ৩০ মিনিট হাঁটা ও ওজন নিয়ন্ত্রণে রাখা'],
    takeawaysEn: ['Premature heart risk affects South Asian adults in their 30s–40s', '30 minutes of daily walking supports vascular health'],
  },
  {
    id: 'rnYxOfVkwsY',
    audioLang: 'bn',
    cat: 'bp',
    topic: 'cardio',
    channel: 'MediTalk Digital',
    titleBn: 'ডায়াবেটিস ও উচ্চ রক্তচাপ: একে অপরের সাথে সম্পর্ক ও ঝুঁকি',
    titleEn: 'Understanding the Link Between Hypertension & Diabetes (Bangla)',
    descBn: 'রক্তে অতিরিক্ত শর্করা ও উচ্চ রক্তচাপ একসাথে থাকলে কেন কিডনি ও হৃদযন্ত্রের ওপর দ্বিগুণ চাপ পড়ে এবং সমন্বিত নিয়ন্ত্রণের উপায়।',
    descEn: 'Bangla medical discussion on why hypertension and diabetes frequently coexist and how joint monitoring protects kidneys.',
    takeawaysBn: ['ডায়াবেটিস রোগীদের রক্তচাপ নিয়মিত মাপা অত্যন্ত জরুরি', 'কিডনি সুরক্ষায় সুগার ও প্রেশার দুটোই নিয়ন্ত্রণে রাখতে হয়'],
    takeawaysEn: ['Monitor BP closely whenever diabetes is present', 'Dual control is essential to prevent kidney damage'],
  },
  {
    id: 'OZVUx431ncM',
    audioLang: 'bn',
    cat: 'bp',
    topic: 'cardio',
    channel: 'MediTalk Digital',
    titleBn: 'উচ্চ রক্তচাপ ও হার্ট অ্যাটাক প্রতিরোধে করণীয় — বিশেষজ্ঞ আলোচনা',
    titleEn: 'Preventing Heart Attacks Through Blood Pressure Control (Bangla)',
    descBn: 'লক্ষণহীন উচ্চ রক্তচাপ শনাক্তকরণ, বাসায় প্রেশার চার্ট সংরক্ষণ এবং নিয়মিত চিকিৎসকের ফলোআপের গুরুত্ব।',
    descEn: 'Bangla panel discussion on silent hypertension screening, home BP logs, and long-term cardiovascular protection.',
    takeawaysBn: ['উচ্চ রক্তচাপে অধিকাংশ সময় কোনো মাথাব্যথা থাকে না', '৭ দিনের ঘরোয়া বিপি লগ চিকিৎসককে সঠিক সিদ্ধান্তে সাহায্য করে'],
    takeawaysEn: ['Hypertension is usually asymptomatic', 'Keep a rested home BP log before clinic visits'],
  },
  {
    id: 'OzmkA-GAezk',
    audioLang: 'bn',
    cat: 'emergency',
    topic: 'cardio',
    channel: 'Dr. Tasnim Jara',
    titleBn: 'ব্রেইন স্ট্রোকের লক্ষণ চেনার সহজ উপায় (FAST) — ডা. তাসনিম জারা',
    titleEn: 'Recognizing Brain Stroke Warning Signs Immediately (Bangla) — Dr. Tasnim Jara',
    descBn: 'মুখ একদিকে বেঁকে যাওয়া, এক হাত অবশ হয়ে আসা বা কথা জড়িয়ে যাওয়া দেখলে বাসায় অপেক্ষা না করে দ্রুত হাসপাতালে নেওয়ার জরুরি নির্দেশনা।',
    descEn: 'Clear Bangla guide to F.A.S.T. stroke signs (Face drooping, Arm weakness, Speech slurring, Time to rush to hospital).',
    takeawaysBn: ['মুখ বেঁকে যাওয়া, হাত দুর্বল হওয়া ও কথা জড়িয়ে যাওয়া চেনা', 'বাসায় পানি ঢালা বা টোটকায় সময় নষ্ট না করে দ্রুত হাসপাতালে নেওয়া'],
    takeawaysEn: ['Spot Face, Arm, and Speech changes instantly', 'Go straight to a CT-capable hospital without home delays'],
  },
  {
    id: 'ZhzKcHbxHTA',
    audioLang: 'bn',
    cat: 'emergency',
    topic: 'cardio',
    channel: 'Dr. Tasnim Jara',
    titleBn: 'যে ধরনের তীব্র মাথাব্যথা স্ট্রোক বা জরুরি অবস্থার লক্ষণ — ডা. তাসনিম জারা',
    titleEn: 'Red-Flag Headaches That Require Urgent Stroke Evaluation (Bangla)',
    descBn: 'সাধারণ মাথাব্যথার চেয়ে কোন ধরনের আকস্মিক তীব্র মাথাব্যথা, চোখে ঝাপসা দেখা বা অবশ ভাব জরুরি চিকিৎসার সংকেত দেয় তা জানুন।',
    descEn: 'Bangla clinical red-flag explainer distinguishing routine headaches from sudden neurological warning signs.',
    takeawaysBn: ['হঠাৎ বজ্রপাতের মতো তীব্র মাথাব্যথা হলে অবহেলা না করা', 'মাথাব্যথার সাথে বমি, ঝাপসা দেখা বা অবশ ভাব থাকলে জরুরি হাসপাতাল'],
    takeawaysEn: ['Sudden thunderclap headache is a medical emergency', 'Seek immediate care if paired with vision loss or weakness'],
  },
  {
    id: 'gvDmuZd4CcI',
    audioLang: 'bn',
    cat: 'emergency',
    topic: 'cardio',
    channel: 'Doctorola TV',
    titleBn: 'হার্ট অ্যাটাকের প্রাথমিক লক্ষণ ও তাৎক্ষণিক করণীয় (বাংলা)',
    titleEn: 'Early Warning Signs of a Heart Attack & Urgent Response (Bangla)',
    descBn: 'বুকের মাঝখানে চাপ বা ভারী ভাব, বাম হাত ও চোয়ালে ব্যথা ছড়ানো এবং ঠান্ডা ঘাম হলে গ্যাস্ট্রিক ভেবে দেরি না করার পরামর্শ।',
    descEn: 'Bangla awareness guide on chest pressure, radiating jaw/arm pain, cold sweats, and rapid emergency hospital transfer.',
    takeawaysBn: ['বুকের চাপ ও ঠান্ডা ঘামকে সাধারণ গ্যাস্ট্রিক ভেবে ভুল না করা', 'দ্রুত ইসিজি সুবিধাযুক্ত হাসপাতালের জরুরি বিভাগে যাওয়া'],
    takeawaysEn: ['Do not confuse exertional chest pressure with gastric acidity', 'Reach an ECG-equipped emergency room immediately'],
  },

  // ================= INTERNATIONAL VIDEOS WITH BANGLA SUMMARY (7) =================
  {
    id: 'mRVZ9lkubag',
    audioLang: 'en',
    cat: 'diet',
    topic: 'diabetes',
    channel: 'CDC (Centers for Disease Control)',
    titleBn: 'CDC — জীবনযাত্রার পরিবর্তনে টাইপ-২ ডায়াবেটিস প্রতিরোধ (English)',
    titleEn: 'CDC – A Change for Life: Preventing Type 2 Diabetes',
    descBn: 'সুষম খাবার, নিয়মিত হাঁটাচলা এবং শরীরের অতিরিক্ত ওজন সামান্য কমানোর মাধ্যমে কীভাবে প্রি-ডায়াবেটিস থেকে সুস্থ থাকা যায়।',
    descEn: 'Shows how modest weight management, balanced meals, and regular physical activity substantially lower Type 2 diabetes risk.',
    takeawaysBn: ['সপ্তাহে ১৫০ মিনিট মাঝারি গতির হাঁটাচলা', 'শরীরের ওজন ৫–৭% কমালেও ডায়াবেটিসের ঝুঁকি উল্লেখযোগ্য হারে কমে'],
    takeawaysEn: ['150 minutes/week of moderate movement', 'Modest 5–7% weight loss sharply reduces progression'],
  },
  {
    id: 'V-1bOCr2XK8',
    audioLang: 'en',
    cat: 'diabetes',
    topic: 'diabetes',
    channel: 'Mayo Clinic',
    titleBn: 'Mayo Clinic — ডায়াবেটিসের সতর্ক লক্ষণ ও প্রতিরোধ (English)',
    titleEn: 'Mayo Clinic – Understanding Diabetes Prevention & Warning Signs',
    descBn: 'ইনসুলিন কীভাবে কাজ করে, প্রি-ডায়াবেটিস কেন হয় এবং প্রাথমিক লক্ষণগুলো চিনে চিকিৎসকের পরামর্শ নেওয়ার আন্তর্জাতিক গাইড।',
    descEn: 'Clear medical overview of insulin action, pre-diabetes progression, warning signs, and preventive habits.',
    takeawaysBn: ['ইনসুলিন রেজিস্ট্যান্স কীভাবে তৈরি হয় তার সহজ চিত্র', 'প্রাথমিক পর্যায়ে ল্যাব পরীক্ষার গুরুত্ব'],
    takeawaysEn: ['Visual explanation of insulin resistance', 'Importance of early lab screening'],
  },
  {
    id: 'Kp6Jk9vsqkM',
    audioLang: 'en',
    cat: 'diabetes',
    topic: 'diabetes',
    channel: 'World Health Organization (WHO)',
    titleBn: 'WHO — বিশ্ব স্বাস্থ্য সংস্থার ডায়াবেটিস সচেতনতা ও যত্ন (English)',
    titleEn: 'WHO – Diabetes Awareness, Early Detection & Lifelong Care',
    descBn: 'বিশ্বজুড়ে ডায়াবেটিসের ঝুঁকি, জটিলতা প্রতিরোধ এবং নিয়মিত চিকিৎসকের তত্ত্বাবধানে সুস্থ জীবনযাপনের অভিজ্ঞতা।',
    descEn: 'World Health Organization perspective on early diabetes detection, preventing complications, and structured care.',
    takeawaysBn: ['দ্রুত রোগ শনাক্তকরণ দীর্ঘমেয়াদী জটিলতা কমায়', 'নিয়মিত ফলোআপে স্বাভাবিক ও কর্মক্ষম জীবনযাপন সম্ভব'],
    takeawaysEn: ['Early detection prevents severe organ damage', 'Consistent care supports a full, active life'],
  },
  {
    id: '7KRUfWqa0k8',
    audioLang: 'en',
    cat: 'diabetes',
    topic: 'diabetes',
    channel: 'Riverside Health',
    titleBn: 'রক্তের গ্লুকোজ ও HbA1c ল্যাব পরীক্ষা কীভাবে ডায়াবেটিস মূল্যায়ন করে (English)',
    titleEn: 'Understanding Blood Glucose & HbA1c in Diabetes Screening',
    descBn: 'ফাস্টিং ব্লাড গ্লুকোজ ও ৩ মাসের গড় HbA1c পরীক্ষার অর্থ এবং কেন ল্যাব টেস্টই রোগ নির্ণয়ের একমাত্র প্রামাণ্য উপায়।',
    descEn: 'Explains what Fasting Blood Sugar and HbA1c measure and how clinicians interpret laboratory thresholds.',
    takeawaysBn: ['HbA1c বিগত ২–৩ মাসের গড় শর্করার ধারণা দেয়', 'স্ক্রিনিং স্কোরের পর ল্যাব টেস্ট দিয়ে নিশ্চিত হতে হয়'],
    takeawaysEn: ['HbA1c reflects 2–3 month average glycemia', 'Confirmatory lab assays are essential for diagnosis'],
  },
  {
    id: '609od4UAdF4',
    audioLang: 'en',
    cat: 'cardio',
    topic: 'cardio',
    channel: 'American Heart Association (AHA)',
    titleBn: 'AHA — হৃদরোগ ও স্ট্রোকের ১০-বছরের ঝুঁকি মূল্যায়ন ধারণা (English)',
    titleEn: 'American Heart Association – Cardiovascular Risk Estimation in Primary Care',
    descBn: 'বয়স, রক্তচাপ, কোলেস্টেরল ও মেটাবলিক তথ্যের সমন্বয়ে চিকিৎসকেরা কীভাবে ভবিষ্যৎ হৃদরোগ ও স্ট্রোকের ঝুঁকি হিসাব করেন।',
    descEn: 'Overview of how clinicians combine blood pressure, metabolic markers, and age to guide preventive heart conversations.',
    takeawaysBn: ['একাধিক ঝুঁকির উপাদান একসাথে মূল্যায়ন করা হয়', 'ঝুঁকি স্কোর চিকিৎসকের সাথে প্রতিরোধ পরিকল্পনার শুরু মাত্র'],
    takeawaysEn: ['Evaluates combined cardiometabolic factors together', 'Risk calculators guide clinician–patient discussions'],
  },
  {
    id: 'VYViolo48_0',
    audioLang: 'en',
    cat: 'cardio',
    topic: 'cardio',
    channel: 'Stanford Health Care',
    titleBn: 'Stanford Health — হৃদরোগ কীভাবে তৈরি হয় ও প্রতিরোধের উপায় (English)',
    titleEn: 'Stanford Health Care – Heart Disease Prevention: What You Need to Know',
    descBn: 'রক্তনালীতে কীভাবে ধীরে ধীরে প্লাক জমে, বংশগত ও জীবনযাপনজনিত ঝুঁকি কী এবং প্রতিদিনের অভ্যাসে কীভাবে হার্ট সুস্থ রাখা যায়।',
    descEn: 'Cardiology lecture explaining atherosclerosis, family history vs lifestyle factors, and preventive heart care.',
    takeawaysBn: ['ধমনীতে প্লাক জমার প্রক্রিয়া বহু বছর আগে শুরু হয়', 'খাদ্যাভ্যাস, ঘুম ও তামাকমুক্ত জীবন হৃদযন্ত্র রক্ষা করে'],
    takeawaysEn: ['Vascular plaque builds silently over years', 'Nutrition, sleep, and tobacco cessation protect arteries'],
  },
  {
    id: '8WkumWFJ3FM',
    audioLang: 'en',
    cat: 'cardio',
    topic: 'cardio',
    channel: 'Narayana Health · Dr. Devi Shetty',
    titleBn: 'দক্ষিণ এশীয়দের হৃদরোগ প্রতিরোধ ও রুটিন স্ক্রিনিং — ডা. দেবী শেঠি (English)',
    titleEn: 'Heart Disease Prevention & Screening in South Asia — Narayana Health',
    descBn: 'দক্ষিণ এশীয়দের কম বয়সে হৃদরোগের প্রবণতা, উচ্চ রক্তচাপ ও ডায়াবেটিস নিয়ন্ত্রণ এবং নিয়মিত হার্ট চেকআপের গুরুত্ব।',
    descEn: 'Highlights why South Asian adults face earlier coronary risk and why periodic blood pressure and sugar checks matter.',
    takeawaysBn: ['দক্ষিণ এশীয়দের কম বয়স থেকেই হার্ট সচেতনতা প্রয়োজন', 'নিয়মিত রক্তচাপ ও সুগার পরীক্ষা বড় ঝুঁকি কমায়'],
    takeawaysEn: ['South Asians need earlier preventive heart awareness', 'Routine BP and glucose checks catch silent risk'],
  },
];

function AwarenessSection() {
  const [filter, setFilter] = useState('all'); // page-level: 'all' | 'diabetes' | 'cardio'
  const [videoCat, setVideoCat] = useState('all'); // video section category
  const [videoLangFilter, setVideoLangFilter] = useState('all'); // 'all' | 'bn' | 'en'
  const [videoSearch, setVideoSearch] = useState('');
  const [playingIds, setPlayingIds] = useState({});
  const [savedVideoIds, setSavedVideoIds] = useState(() => readSavedVideos());
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const navigate = useNavigate();

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const toggleSaveVideo = (vidId) => {
    const next = savedVideoIds.includes(vidId)
      ? savedVideoIds.filter((id) => id !== vidId)
      : [...savedVideoIds, vidId];
    setSavedVideoIds(next);
    localStorage.setItem(SAVED_VIDEOS_KEY, JSON.stringify(next));
  };

  const webLinks = [
    {
      title: 'BIRDEM General Hospital',
      subtitle: 'Diabetic Association of Bangladesh',
      desc: 'ডায়াবেটিস, হরমোনজনিত রোগ, রোগ নির্ণয়, চিকিৎসা ও সংশ্লিষ্ট গবেষণার তথ্য পাওয়া যায়।',
      url: 'http://www.birdembd.org/',
      topic: 'diabetes',
    },
    {
      title: 'BIRDEM / BADAS – Animations',
      subtitle: 'Diabetes Awareness Videos',
      desc: 'ডায়াবেটিস সচেতনতা, প্রতিরোধ ও অ্যানিমেশনের মাধ্যমে স্বাস্থ্যশিক্ষা দেওয়া হয়।',
      url: 'https://cghr-badas.org/animations/',
      topic: 'diabetes',
    },
    {
      title: 'Shohay Health (সহায় হেলথ)',
      subtitle: 'Bangla Evidence-Based Patient Guides',
      desc: 'সহজ বাংলায় ডায়াবেটিস, উচ্চ রক্তচাপ, স্ট্রোক ও সাধারণ রোগের নির্ভরযোগ্য স্বাস্থ্য তথ্য ও ভিডিও।',
      url: 'https://shohay.health/',
      topic: 'all',
    },
    {
      title: 'American Diabetes Association',
      subtitle: 'Diabetes Education & Standards',
      desc: 'টাইপ-২ ডায়াবেটিসের লক্ষণ, পরীক্ষা ও প্রতিরোধ সম্পর্কে আন্তর্জাতিক নির্দেশিকা পাওয়া যায়।',
      url: 'https://diabetes.org',
      topic: 'diabetes',
    },
    {
      title: 'WHO – Diabetes Fact Sheet',
      subtitle: 'World Health Organization',
      desc: 'ডায়াবেটিসের লক্ষণ, ঝুঁকির কারণ, জটিলতা, শনাক্তকরণ ও প্রতিরোধ সম্পর্কে বিশ্ব স্বাস্থ্য সংস্থার তথ্য।',
      url: 'https://www.who.int/news-room/fact-sheets/detail/diabetes',
      topic: 'diabetes',
    },
    {
      title: 'National Heart Foundation of Bangladesh',
      subtitle: 'Cardiovascular Treatment & Prevention',
      desc: 'বাংলাদেশে হৃদরোগের চিকিৎসা, সচেতনতা ও প্রতিরোধসংক্রান্ত তথ্যের জন্য নির্ভরযোগ্য প্রতিষ্ঠান।',
      url: 'https://www.nhf.org.bd/',
      topic: 'cardio',
    },
    {
      title: 'Ibrahim Cardiac Hospital',
      subtitle: 'Affiliated with BADAS',
      desc: 'BADAS-এর অধিভুক্ত হৃদরোগ চিকিৎসা ও গবেষণা প্রতিষ্ঠানের তথ্য পাওয়া যায়।',
      url: 'https://www.ibrahimcardiac.org.bd/',
      topic: 'cardio',
    },
    {
      title: 'American Heart Association',
      subtitle: 'Cardiovascular Prevention Guidelines',
      desc: 'রক্তচাপ, কোলেস্টেরল ও হৃদরোগ প্রতিরোধে আন্তর্জাতিক স্বাস্থ্য নির্দেশিকা।',
      url: 'https://www.heart.org',
      topic: 'cardio',
    },
    {
      title: 'DGHS Bangladesh',
      subtitle: 'Directorate General of Health Services',
      desc: 'সরকারি স্বাস্থ্য নির্দেশিকা, প্রকাশনা ও অসংক্রামক রোগ নিয়ন্ত্রণ কর্মসূচির তথ্য পাওয়া যায়।',
      url: 'https://dghs.gov.bd/',
      topic: 'all',
    },
    {
      title: 'IPHN Bangladesh',
      subtitle: 'Institute of Public Health Nutrition',
      desc: 'স্থূলতা, ডায়াবেটিস, উচ্চ রক্তচাপ ও হৃদরোগ প্রতিরোধে পুষ্টির ভূমিকা সম্পর্কে সরকারি পোর্টাল।',
      url: 'https://iphn.gov.bd/',
      topic: 'all',
    },
  ];

  const eduCards = (BD_EDUCATION_CARDS[lang] || BD_EDUCATION_CARDS.en).filter(
    (c) => filter === 'all' || c.topic === filter || c.topic === 'all',
  );

  const categoryCounts = useMemo(() => {
    const counts = { all: 0, diabetes: 0, bp: 0, cardio: 0, diet: 0, emergency: 0 };
    VERIFIED_VIDEOS.forEach((v) => {
      if (filter !== 'all' && v.topic !== filter) return;
      if (videoLangFilter !== 'all' && v.audioLang !== videoLangFilter) return;
      counts.all += 1;
      if (counts[v.cat] !== undefined) counts[v.cat] += 1;
    });
    return counts;
  }, [filter, videoLangFilter]);

  const filteredVideos = useMemo(() => {
    const q = videoSearch.trim().toLowerCase();
    return VERIFIED_VIDEOS.filter((v) => {
      if (filter !== 'all' && v.topic !== filter) return false;
      if (videoCat !== 'all' && v.cat !== videoCat) return false;
      if (videoLangFilter !== 'all' && v.audioLang !== videoLangFilter) return false;
      if (showSavedOnly && !savedVideoIds.includes(v.id)) return false;
      if (q) {
        const hay = `${v.titleBn} ${v.titleEn} ${v.descBn} ${v.descEn} ${v.channel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filter, videoCat, videoLangFilter, videoSearch, showSavedOnly, savedVideoIds]);

  const filteredWebLinks =
    filter === 'all'
      ? webLinks
      : webLinks.filter((o) => o.topic === filter || o.topic === 'all');

  const banglaTotal = VERIFIED_VIDEOS.filter((v) => v.audioLang === 'bn').length;
  const intlTotal = VERIFIED_VIDEOS.filter((v) => v.audioLang === 'en').length;

  const resetVideoFilters = () => {
    setVideoCat('all');
    setVideoLangFilter('all');
    setVideoSearch('');
    setShowSavedOnly(false);
  };

  return (
    <PageContainer className="space-y-10 py-8 sm:py-12">
      {/* Header & Topic Filter */}
      <SectionHeader
        badge={isBn ? 'জনস্বাস্থ্য শিক্ষা ও সচেতনতা হাব' : 'Bangladesh Health Education & Video Hub'}
        title={
          isBn
            ? 'সঠিক স্বাস্থ্য জ্ঞানই প্রতিরোধের প্রথম ধাপ'
            : 'Evidence-Based Health Education for Patients & Families'
        }
        subtitle={
          isBn
            ? 'বাংলা ভাষার বিশেষজ্ঞ চিকিৎসকদের ভিডিও, ডায়াবেটিস ও রক্তচাপ নিয়ন্ত্রণ গাইড, সুষম খাদ্যাভ্যাস এবং জরুরি লক্ষণ সম্পর্কে বিস্তারিত জানুন।'
            : 'Explore native Bangla doctor tutorials, international clinical videos, practical nutrition guides, and emergency warning signs.'
        }
        actions={
          <MedicalButton variant="primary" size="sm" onClick={() => navigate('/assessment')}>
            {isBn ? 'স্বাস্থ্য মূল্যায়ন শুরু করুন →' : 'Start Health Assessment →'}
          </MedicalButton>
        }
      />

      {/* Explicit Separation Between Educational Information & Personalized Clinical Advice */}
      <AlertBanner
        tone="info"
        title={
          isBn
            ? 'সাধারণ স্বাস্থ্য শিক্ষা বনাম ব্যক্তিগত চিকিৎসা পরামর্শ'
            : 'General Health Education vs. Personalized Clinical Advice'
        }
      >
        <p>
          {isBn
            ? 'এই পাতার সকল নিবন্ধ ও ভিডিও শুধুমাত্র সাধারণ জনস্বাস্থ্য সচেতনতা ও শিক্ষার উদ্দেশ্যে সংযুক্ত করা হয়েছে। এটি কোনো ব্যক্তির একক রোগ নির্ণয়, চিকিৎসা বা প্রেসক্রিপশনের বিকল্প নয়। ব্যক্তিগত চিকিৎসা সিদ্ধান্তের জন্য একজন রেজিস্টার্ড এমবিবিএস চিকিৎসকের পরামর্শ নিন।'
            : 'The videos and guides on this page provide general public-health literacy. They do not constitute individualized diagnosis, prescriptions, or treatment instructions.'}
        </p>
      </AlertBanner>

      <SectionLinks items={[
          ['videos', 'Videos', 'ভিডিও'],
          ['guides', 'Practical guides', 'দৈনন্দিন নির্দেশিকা'],
          ['reference', 'Reference ranges', 'রেফারেন্স মান'],
          ['sources', 'Sources', 'তথ্যসূত্র'],
          ['questions', 'Screening questions', 'স্ক্রিনিং নিয়ে প্রশ্ন'],
        ]} />

      {/* Page-Level Topic Filter Chips */}
      <div className="flex flex-wrap items-center gap-2.5">
        {[
          { id: 'all', label: isBn ? 'সব বিষয় (All Topics)' : 'All Health Topics' },
          { id: 'diabetes', label: isBn ? 'ডায়াবেটিস ও খাদ্যাভ্যাস' : 'Diabetes & Nutrition' },
          { id: 'cardio', label: isBn ? 'হৃদরোগ, রক্তচাপ ও স্ট্রোক' : 'Heart, BP & Stroke' },
        ].map((type) => (
          <button
            key={type.id}
            type="button"
            onClick={() => {
              setFilter(type.id);
              setVideoCat('all');
            }}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              filter === type.id
                ? 'bg-[#12304A] text-white shadow-clinical-xs'
                : 'bg-white text-[#475569] hover:bg-[#F0F5FA] border border-[#E2E8F0]'
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* =================================================================== */}
      {/* UPGRADED SECTION: CATEGORIZED BANGLA & GLOBAL VIDEO LEARNING HUB    */}
      {/* =================================================================== */}
      <ClinicalCard id="videos" tone="teal">
        <div className="space-y-5">
          {/* Header + Stats */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#12304A] flex items-center gap-2">
                <PlayCircle className="w-6 h-6 text-[#DC2626]" aria-hidden="true" />
                <span>
                  {isBn
                    ? `ক্যাটাগরিভিত্তিক বাংলা ও আন্তর্জাতিক স্বাস্থ্য শিক্ষা ভিডিও (${VERIFIED_VIDEOS.length}টি)`
                    : `Categorized Bangla & International Health Video Library (${VERIFIED_VIDEOS.length})`}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                {isBn
                  ? 'বাংলাদেশের শিক্ষার্থী ও সাধারণ মানুষের জন্য ডা. তাসনিম জারা, এভারকেয়ার হাসপাতাল, এনটিভি হেলথ এবং WHO/Mayo Clinic/CDC-এর যাচাইকৃত শিক্ষামূলক ভিডিও।'
                  : 'Curated Bangla tutorials from Bangladeshi clinicians & hospitals alongside WHO, CDC, Mayo Clinic, and AHA educational videos.'}
              </p>
            </div>

            {/* Audio Language Filter Pills */}
            <div className="inline-flex flex-wrap items-center rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-1 gap-1">
              <button
                type="button"
                onClick={() => setVideoLangFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  videoLangFilter === 'all' ? 'bg-[#12304A] text-white' : 'text-[#475569] hover:text-[#12304A]'
                }`}
              >
                {isBn ? `সব ভাষা (${VERIFIED_VIDEOS.length})` : `All (${VERIFIED_VIDEOS.length})`}
              </button>
              <button
                type="button"
                onClick={() => setVideoLangFilter('bn')}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  videoLangFilter === 'bn' ? 'bg-[#0D9488] text-white' : 'text-[#0F766E] hover:bg-[#F0FDFA]'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                {isBn ? `বাংলা অডিও (${banglaTotal})` : `Bangla Audio (${banglaTotal})`}
              </button>
              <button
                type="button"
                onClick={() => setVideoLangFilter('en')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  videoLangFilter === 'en' ? 'bg-[#12304A] text-white' : 'text-[#475569] hover:text-[#12304A]'
                }`}
              >
                {isBn ? `English + বাংলা নোট (${intlTotal})` : `English (${intlTotal})`}
              </button>
            </div>
          </div>

          {/* 6 Video Category Tabs + Search + Watchlist */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {VIDEO_CATEGORIES.map((cat) => {
                const active = videoCat === cat.id;
                const cnt = categoryCounts[cat.id] ?? 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setVideoCat(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-[#0D9488] text-white border-[#0D9488] shadow-xs'
                        : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#99F6E4] hover:bg-[#F0FDFA]'
                    }`}
                  >
                    {isBn ? cat.bn : cat.en}
                    <span className={`ml-1.5 text-[11px] ${active ? 'text-[#CCFBF1]' : 'text-[#64748B]'}`}>
                      ({cnt})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Input & Saved Watchlist Toggle */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={videoSearch}
                  onChange={(e) => setVideoSearch(e.target.value)}
                  placeholder={
                    isBn
                      ? 'ভিডিও খুঁজুন (যেমন: প্রেশার মাপা, ইনসুলিন, খাবার, স্ট্রোক, তাসনিম জারা)...'
                      : 'Search videos (e.g., blood pressure, insulin, diet, stroke, Tasnim Jara)...'
                  }
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSavedOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    showSavedOnly
                      ? 'bg-[#12304A] text-white border-[#12304A]'
                      : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-white' : ''}`} />
                  {isBn ? `পরে দেখার তালিকা (${savedVideoIds.length})` : `Watchlist (${savedVideoIds.length})`}
                </button>

                {(videoCat !== 'all' || videoLangFilter !== 'all' || videoSearch.trim() || showSavedOnly) && (
                  <button
                    type="button"
                    onClick={resetVideoFilters}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {isBn ? 'রিসেট' : 'Reset'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Video Cards Grid */}
          {filteredVideos.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-[#92400E]">
                {isBn
                  ? 'এই ফিল্টারে কোনো ভিডিও পাওয়া যায়নি। অন্য ক্যাটাগরি বা ভাষা নির্বাচন করুন।'
                  : 'No videos match the selected filter combination.'}
              </p>
              <MedicalButton type="button" variant="outline" size="sm" onClick={resetVideoFilters}>
                {isBn ? 'সব ভিডিও দেখুন' : 'Show all videos'}
              </MedicalButton>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVideos.map((video) => {
                const isPlaying = Boolean(playingIds[video.id]);
                const isSaved = savedVideoIds.includes(video.id);
                const catObj = VIDEO_CATEGORIES.find((c) => c.id === video.cat);
                const takeaways = isBn ? video.takeawaysBn : video.takeawaysEn;

                return (
                  <div
                    key={video.id}
                    className="bg-white rounded-2xl overflow-hidden border border-[#E2E8F0] hover:border-[#99F6E4] shadow-clinical-xs transition-all flex flex-col h-full"
                  >
                    {/* Click-to-Play Fast Thumbnail Facade OR Active YouTube Player */}
                    <div className="aspect-video w-full bg-slate-950 relative overflow-hidden">
                      {isPlaying ? (
                        <iframe
                          className="w-full h-full absolute inset-0"
                          src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
                          title={isBn ? video.titleBn : video.titleEn}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlayingIds((prev) => ({ ...prev, [video.id]: true }))}
                          aria-label={isBn ? `ভিডিও চালান: ${video.titleBn}` : `Play video: ${video.titleEn}`}
                          className="w-full h-full relative group cursor-pointer text-left block"
                        >
                          <img
                            src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                            alt={isBn ? video.titleBn : video.titleEn}
                            loading="lazy"
                            className="w-full h-full object-cover opacity-90 group-hover:scale-105 group-hover:opacity-100 transition-all duration-200"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                          {/* Language Badge on Thumbnail */}
                          <span
                            className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-xs ${
                              video.audioLang === 'bn'
                                ? 'bg-[#0D9488] text-white'
                                : 'bg-[#12304A]/90 text-white border border-white/20'
                            }`}
                          >
                            {video.audioLang === 'bn'
                              ? (isBn ? '🇧🇩 বাংলা ভিডিও' : '🇧🇩 Bangla Audio')
                              : (isBn ? '🌐 English + বাংলা সারসংক্ষেপ' : '🌐 International Clinical')}
                          </span>

                          {/* Center Play Button */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="w-14 h-14 rounded-full bg-[#DC2626] group-hover:bg-[#B91C1C] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                              <Play className="w-6 h-6 fill-white ml-0.5" />
                            </span>
                          </div>

                          <span className="absolute bottom-2.5 left-3 right-3 text-[11px] font-semibold text-slate-100 truncate">
                            {video.channel}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Card Content */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#0F766E] bg-[#F0FDFA] border border-[#CCFBF1] px-2 py-0.5 rounded-md">
                            {catObj ? (isBn ? catObj.bn : catObj.en) : video.cat}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleSaveVideo(video.id)}
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                              isSaved
                                ? 'bg-[#FEF9C3] text-[#854D0E] border-[#FDE047]'
                                : 'bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0] hover:text-[#12304A]'
                            }`}
                          >
                            <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-[#CA8A04] text-[#CA8A04]' : ''}`} />
                            {isSaved ? (isBn ? 'সংরক্ষিত' : 'Saved') : (isBn ? 'পরে দেখুন' : 'Save')}
                          </button>
                        </div>

                        <h3 className="text-sm sm:text-[15px] font-bold text-[#12304A] mt-2 leading-snug">
                          {isBn ? video.titleBn : video.titleEn}
                        </h3>
                        <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                          {isBn ? video.descBn : video.descEn}
                        </p>

                        {/* Key Learning Points under Action Disclosure */}
                        {takeaways?.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-[#F1F5F9]">
                            <EvidenceDetails
                              tone="teal"
                              badge={isBn ? `${takeaways.length}টি পয়েন্ট` : `${takeaways.length} points`}
                              label={isBn ? 'মূল শিক্ষণীয় পয়েন্ট দেখুন' : 'View key learning takeaways'}
                            >
                              <ul className="space-y-1.5">
                                {takeaways.map((pt, i) => (
                                  <li key={i} className="text-xs text-[#334155] flex items-start gap-1.5 leading-relaxed">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                                    <span>{pt}</span>
                                  </li>
                                ))}
                              </ul>
                            </EvidenceDetails>
                          </div>
                        )}
                      </div>

                      {/* Bottom Bar: Play Inline vs Open YouTube */}
                      <div className="pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                        {!isPlaying ? (
                          <button
                            type="button"
                            onClick={() => setPlayingIds((prev) => ({ ...prev, [video.id]: true }))}
                            className="inline-flex items-center gap-1 font-bold text-[#0D9488] hover:underline"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            {isBn ? 'এখানেই চালান' : 'Play inline'}
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#16A34A]">
                            {isBn ? '● প্লেয়ার চালু আছে' : '● Playing now'}
                          </span>
                        )}

                        <a
                          href={`https://www.youtube.com/watch?v=${video.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#64748B] hover:text-[#12304A]"
                        >
                          <span>{isBn ? 'YouTube-এ দেখুন' : 'YouTube'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ClinicalCard>

      {/* SECTION 2: BANGLADESH-RELEVANT EDUCATIONAL CARDS */}
      <section id="guides" className="space-y-5">
        <h2 className="text-xl font-bold text-[#12304A]">
          {isBn
            ? 'বাংলাদেশের প্রেক্ষাপটে দৈনন্দিন স্বাস্থ্য নির্দেশিকা'
            : 'Practical Health Guides for Bangladesh'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {eduCards.map((card, idx) => (
            <ClinicalCard
              key={idx}
              tone={card.topic === 'diabetes' ? 'navy' : card.topic === 'cardio' ? 'teal' : 'warning'}
              className="flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    tone={card.topic === 'diabetes' ? 'info' : card.topic === 'cardio' ? 'low' : 'moderate'}
                    size="sm"
                    label={card.badge}
                  />
                  {card.topic === 'diabetes' ? (
                    <Utensils className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  ) : card.topic === 'cardio' ? (
                    <HeartPulse className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  ) : (
                    <Footprints className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                  )}
                </div>
                <h3 className="text-base font-bold text-[#12304A]">{card.title}</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-[#334155] leading-relaxed pt-1">
                  {card.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#0D9488] font-bold mt-0.5">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ClinicalCard>
          ))}
        </div>
      </section>

      {/* SECTION 3: CLINICAL RISK REFERENCE CATEGORIES */}
      <ClinicalCard id="reference" tone="navy">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                {isBn ? 'রেফারেন্স মানদণ্ড' : 'Clinical Reference Benchmarks'}
              </span>
              <h2 className="text-xl font-bold text-[#12304A] mt-0.5">
                {isBn
                  ? 'ডায়াবেটিস ও হৃদরোগের সাধারণ ক্লিনিক্যাল সীমা'
                  : 'Standard Clinical Risk Reference Ranges'}
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                {isBn
                  ? 'ল্যাবরেটরি ও রক্তচাপ রিপোর্টের সাধারণ আন্তর্জাতিক রেফারেন্স সীমা (চিকিৎসকের মূল্যায়নের সহায়ক)।'
                  : 'Educational reference criteria for laboratory glucose, HbA1c, and blood pressure readings.'}
              </p>
            </div>
            <Link
              to="/assessment"
              className="px-4 py-2 bg-[#12304A] hover:bg-[#1B4468] text-white text-xs font-bold rounded-xl transition self-start sm:self-auto"
            >
              {isBn ? 'আপনার পরিমাপ পরীক্ষা করুন →' : 'Test Your Metrics →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {(filter === 'all' || filter === 'diabetes') && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
                  <Activity className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  <h3 className="font-bold text-[#12304A] text-sm uppercase tracking-wider">
                    {isBn ? 'ডায়াবেটিস রেফারেন্স স্তর' : 'Diabetes Reference Categories'}
                  </h3>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA]">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#991B1B] mb-1.5">
                      <span>▲ {isBn ? 'ডায়াবেটিস রেফারেন্স সীমা' : 'Diabetes Lab Range'}</span>
                      <span className="font-mono text-[11px] bg-white border border-[#FECACA] px-2.5 py-0.5 rounded-lg">
                        FBS ≥ 126 mg/dL | HbA1c ≥ 6.5%
                      </span>
                    </div>
                    <p className="text-[#991B1B]/90 leading-relaxed">
                      {isBn
                        ? 'দ্রুত একজন রেজিস্টার্ড চিকিৎসকের পরামর্শ নিন। নিয়মিত রক্তের গ্লুকোজ পরিমাপ করুন এবং মিষ্টিজাতীয় পানীয় বর্জন করুন।'
                        : 'Prompt consultation with a qualified healthcare professional. Confirm via accredited venous lab testing.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#92400E] mb-1.5">
                      <span>◆ {isBn ? 'প্রি-ডায়াবেটিস / মাঝারি ঝুঁকি' : 'Pre-Diabetes / Borderline'}</span>
                      <span className="font-mono text-[11px] bg-white border border-[#FDE68A] px-2.5 py-0.5 rounded-lg">
                        FBS 100–125 mg/dL | HbA1c 5.7–6.4%
                      </span>
                    </div>
                    <p className="text-[#92400E]/90 leading-relaxed">
                      {isBn
                        ? 'খাদ্যাভ্যাস উন্নত করুন, নিয়মিত হাঁটুন, ওজন নিয়ন্ত্রণে রাখুন এবং চিকিৎসকের পরামর্শে শর্করা পর্যবেক্ষণ করুন।'
                        : 'Improve dietary habits, walk regularly, maintain healthy weight, and schedule follow-up lab checks.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#15803D] mb-1.5">
                      <span>● {isBn ? 'স্বাভাবিক ফাস্টিং সীমা' : 'Normal Reference Range'}</span>
                      <span className="font-mono text-[11px] bg-white border border-[#BBF7D0] px-2.5 py-0.5 rounded-lg">
                        FBS &lt; 100 mg/dL | HbA1c &lt; 5.7%
                      </span>
                    </div>
                    <p className="text-[#15803D]/90 leading-relaxed">
                      {isBn
                        ? 'সুষম পুষ্টি, নিয়মিত শারীরিক পরিশ্রম এবং বার্ষিক রুটিন চেকআপ বজায় রাখুন।'
                        : 'Maintain balanced nutrition, regular physical activity, and routine preventive monitoring.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {(filter === 'all' || filter === 'cardio') && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
                  <HeartPulse className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  <h3 className="font-bold text-[#12304A] text-sm uppercase tracking-wider">
                    {isBn ? 'হৃদরোগ ও রক্তচাপ রেফারেন্স স্তর' : 'Cardiovascular Reference Categories'}
                  </h3>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA]">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#991B1B] mb-1.5">
                      <span>▲ {isBn ? 'উচ্চ ঝুঁকি (High Risk)' : 'Elevated / High Risk'}</span>
                      <span className="font-mono text-[11px] bg-white border border-[#FECACA] px-2.5 py-0.5 rounded-lg">
                        WHO 10-yr ≥ 10% | BP ≥ 140/90 mmHg
                      </span>
                    </div>
                    <p className="text-[#991B1B]/90 leading-relaxed">
                      {isBn
                        ? 'দ্রুত চিকিৎসকের পরামর্শ নিন। বিশ্রাম অবস্থায় রক্তচাপ ও লিপিড প্রোফাইল পরীক্ষা করান, অতিরিক্ত লবণ ও ধূমপান বর্জন করুন।'
                        : 'Consult a physician promptly. Check rested blood pressure and lipid profile; eliminate excess salt and tobacco.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#92400E] mb-1.5">
                      <span>◆ {isBn ? 'মাঝারি ঝুঁকি (Moderate Risk)' : 'Borderline / Moderate'}</span>
                      <span className="font-mono text-[11px] bg-white border border-[#FDE68A] px-2.5 py-0.5 rounded-lg">
                        WHO 10-yr 5–10% | BP 120–139/80–89 mmHg
                      </span>
                    </div>
                    <p className="text-[#92400E]/90 leading-relaxed">
                      {isBn
                        ? 'খাবারে লবণ কমান, নিয়মিত হাঁটুন, তামাক বর্জন করুন এবং ৭ দিনের ঘরোয়া রক্তচাপ চার্ট রাখুন।'
                        : 'Reduce dietary sodium, exercise regularly, avoid tobacco, and track rested home BP readings.'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#15803D] mb-1.5">
                      <span>● {isBn ? 'স্বাভাবিক রক্তচাপ সীমা' : 'Normal Reference Range'}</span>
                      <span className="font-mono text-[11px] bg-white border border-[#BBF7D0] px-2.5 py-0.5 rounded-lg">
                        WHO 10-yr &lt; 5% | BP &lt; 120/80 mmHg
                      </span>
                    </div>
                    <p className="text-[#15803D]/90 leading-relaxed">
                      {isBn
                        ? 'সুষম খাদ্য, নিয়মিত ব্যায়াম, পর্যাপ্ত ঘুম এবং রুটিন চেকআপ বজায় রাখুন।'
                        : 'Maintain balanced nutrition, regular physical activity, restorative sleep, and routine checkups.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </ClinicalCard>

      {/* SECTION 4: TRUSTED HEALTH PORTALS */}
      <ClinicalCard id="sources" tone="navy">
        <div className="space-y-6">
          <div className="border-b border-[#E2E8F0] pb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#12304A] flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
                <span>
                  {isBn
                    ? 'নির্ভরযোগ্য বাংলাদেশ ও আন্তর্জাতিক স্বাস্থ্য পোর্টাল'
                    : 'Trusted Bangladesh & Global Health Portals'}
                </span>
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                {isBn
                  ? 'বারডেম (BIRDEM), ন্যাশনাল হার্ট ফাউন্ডেশন, সহায় হেলথ, ইব্রাহিম কার্ডিয়াক এবং স্বাস্থ্য অধিদপ্তরের (DGHS) ওয়েবসাইট।'
                  : 'Official portals for BIRDEM, National Heart Foundation, Shohay Health, Ibrahim Cardiac Hospital, DGHS, and WHO.'}
              </p>
            </div>
            <Link
              to="/knowledge"
              className="px-3.5 py-2 rounded-xl bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] text-xs font-bold hover:bg-[#CCFBF1]"
            >
              {isBn ? '৩৯টি বাংলা স্বাস্থ্য নিবন্ধ পড়ুন →' : 'Read 39 Bilingual Articles →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWebLinks.map((org, idx) => (
              <a
                key={idx}
                href={org.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-4 rounded-xl bg-[#F6F9FC] hover:bg-white border border-[#E2E8F0] hover:border-[#0D9488] transition flex flex-col justify-between h-full"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#12304A] group-hover:text-[#0D9488] transition-colors">
                    {org.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#64748B] mt-0.5">{org.subtitle}</p>
                  <p className="text-xs text-[#475569] mt-2.5 leading-relaxed">{org.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0D9488]">
                  <span>{isBn ? 'পোর্টাল দেখুন' : 'Visit Portal'}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </ClinicalCard>

      {/* SECTION 5: FAQ ACCORDION */}
      <ClinicalCard id="questions">
        <div className="space-y-5">
          <div className="border-b border-[#E2E8F0] pb-4">
            <h2 className="text-xl font-bold text-[#12304A]">
              {isBn ? 'আপনার স্ক্রিনিং ফলাফল বোঝার সহায়িকা' : 'Understanding Your Screening Assessment'}
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              {isBn
                ? 'মেশিন লার্নিং ঝুঁকি অনুমান ও স্বাস্থ্য রেকর্ড সম্পর্কে সচরাচর জিজ্ঞাসিত প্রশ্ন।'
                : 'Frequently asked questions regarding statistical risk screening and saved records.'}
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: isBn
                  ? 'কিছু ক্ষেত্রে কেন ঝুঁকি অনুমান (Prediction) পাওয়া যায় না?'
                  : 'Why is a prediction unavailable or refused for some inputs?',
                a: isBn
                  ? 'মডেলগুলো নির্দিষ্ট গবেষণা ডেটাসেটের সীমার ভেতরে কাজ করে। গ্লুকোজ, রক্তচাপ বা বয়সের মান যদি গ্রহণযোগ্য সীমার বাইরে থাকে অথবা নিচের রক্তচাপ উপরের রক্তচাপের চেয়ে বেশি হয়, তবে ভুল অনুমান রোধে সিস্টেম তা গ্রহণ করে না।'
                  : 'Predictions require complete clinical measurements within the published dataset range. If measurements fall outside plausible or research-table bounds, VitaGuard refuses to guess.',
              },
              {
                q: isBn
                  ? 'ঝুঁকির শতাংশ (Risk Estimate) বলতে কী বোঝায়?'
                  : 'What does a statistical risk estimate mean?',
                a: isBn
                  ? 'ঝুঁকির শতাংশ হলো গবেষণা ডেটাসেটের অনুরূপ তথ্যের সাথে আপনার তথ্যের পরিসংখ্যানগত তুলনা। কম ঝুঁকি মানে শতভাগ রোগমুক্তি নয়, এবং উচ্চ ঝুঁকি মানেই নিশ্চিত রোগ নয়—এটি চিকিৎসকের পরামর্শ নেওয়ার একটি সহায়ক সংকেত।'
                  : 'A risk estimate reflects statistical similarity to labeled cases in a training dataset. Low risk does not mean zero risk, and high risk is a prompt for medical consultation—not a diagnosis.',
              },
              {
                q: isBn
                  ? 'আমার সেভ করা পরিমাপ ও ভিডিও বুকমার্ক কোথায় থাকে?'
                  : 'Where are my saved measurements and video bookmarks stored?',
                a: isBn
                  ? 'লগইন করা রোগীদের স্ক্রিনিং রেকর্ড ব্যক্তিগত ড্যাশবোর্ডে থাকে, আর ভিডিওর "পরে দেখার তালিকা (Watchlist)" শুধুমাত্র আপনার বর্তমান ব্রাউজারেই সংরক্ষিত থাকে।'
                  : 'Signed-in screening history stays in your private account dashboard, while your saved video watchlist stays locally in this browser.',
              },
            ].map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-[#F6F9FC]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-4 text-left text-sm font-bold text-[#12304A] flex justify-between items-center gap-3 hover:bg-white transition cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#0D9488]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-2 text-xs sm:text-sm text-[#475569] leading-relaxed bg-white border-t border-[#E2E8F0]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </ClinicalCard>
    </PageContainer>
  );
}

export default AwarenessSection;
