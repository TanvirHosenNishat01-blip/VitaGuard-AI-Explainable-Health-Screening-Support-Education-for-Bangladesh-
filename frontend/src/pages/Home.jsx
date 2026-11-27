import SectionLinks from '../components/ui/SectionLinks';
import EvidenceDetails from '../components/ui/EvidenceDetails';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  FileSearch,
  Lock,
  ChevronDown,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Users,
  BookOpen,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roles';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import MedicalButton from '../components/ui/MedicalButton';
import SectionHeader from '../components/ui/SectionHeader';
import StatusBadge from '../components/ui/StatusBadge';
import AlertBanner from '../components/ui/AlertBanner';

const COPY = {
  en: {
    eyebrow: 'TriNexus · Ethical Clinical Decision Support System',
    heroTitle: 'Responsible, Explainable Health Risk Screening for Bangladesh',
    heroLead:
      'VitaGuard AI helps patients and clinicians organize health measurements, explore statistical risk estimates for diabetes and cardiovascular conditions, understand contributing factors with TreeSHAP and model feature weights, and connect with admin-reviewed doctors.',
    primaryCta: 'Start Health Assessment',
    secondaryCta: 'Learn How It Works',
    dashboardCta: 'Open My Dashboard',
    safetyNoticeTitle: 'Clinical Screening Support — Never an Automatic Diagnosis',
    safetyNoticeBody:
      'VitaGuard AI provides statistical risk estimates to support early awareness and clinical conversation. It does not diagnose disease, prescribe medication, or replace a qualified physician.',
    introBadge: 'Platform Overview',
    introTitle: 'Built for Clarity, Clinical Honesty, and Patient Trust',
    introSubtitle:
      'Unlike opaque health calculators that hide their limitations, VitaGuard AI shows what each model measures, which dataset it was trained on, and why each biomarker influenced your screening result.',
    pillars: [
      {
        title: 'Guided 5-Step Intake',
        desc: 'Structured step-by-step forms with clear measurement units, normal reference ranges, and bilingual Bangla/English instructions.',
      },
      {
        title: 'Explainable AI (TreeSHAP & Model Weights)',
        desc: 'See which clinical indicators influenced a screening estimate via local TreeSHAP for diabetes screening and global feature weights for cardiology.',
      },
      {
        title: 'Doctor-in-the-Loop Care',
        desc: 'Request a screening review or book an appointment slot with doctors whose BMDC registration details have been checked by an administrator.',
      },
    ],
    screeningBadge: 'Screening Pathways',
    screeningTitle: 'Two Core Health Domains, Two Transparent Pathways',
    screeningSubtitle:
      'Compare the Bangladesh screening index, historical research tools and the published WHO chart.',
    diabetesCard: {
      tag: 'Bangladesh DiaBD',
      title: 'Diabetes screening index',
      desc: 'An uncalibrated screening index from the Bangladesh DiaBD pathway. Not a diagnosis.',
      points: [
        'DiaBD uses age, sex, BMI, blood pressure, and family history, with the existing local TreeSHAP view.',
        'Pima is a separate historical demonstration. Choose a synthetic example to explore the legacy model.',
        'The score is not a calibrated personal probability and not a laboratory result.',
      ],
      primaryBtn: 'Start Bangladesh Screening',
      secondaryBtn: 'View Assessment Hub',
    },
    cardioCard: {
      tag: 'Cardiac Screening (Logistic Regression + WHO)',
      title: 'Cardiovascular Risk Screening',
      desc: 'Organize heart-health indicators with logistic regression global coefficients and published South Asia reference charts.',
      points: [
        'Cleveland synthetic demonstration (13 fixed inputs): Resting blood pressure, serum cholesterol, resting ECG, ST metrics, with global model coefficients (not individual TreeSHAP).',
        'WHO South Asia Non-Laboratory Chart (Ages 40–74): 10-year cardiovascular risk band lookup using age, sex, smoking status, systolic blood pressure, and BMI.',
        'Automatic clinical safety lockouts when prior heart attack or stroke requires direct physician care.',
      ],
      primaryBtn: 'Open Cleveland demonstration',
      secondaryBtn: 'Open WHO South Asia Chart',
    },
    howBadge: 'Step-by-Step Workflow',
    howTitle: 'How VitaGuard AI Works',
    howSubtitle: 'A transparent four-stage workflow designed so patients and families never feel lost.',
    steps: [
      {
        step: '01',
        title: 'Choose Your Screening Pathway',
        desc: 'Select Diabetes, Cardiovascular, or Bangladesh Non-Invasive screening based on the measurements you have available.',
      },
      {
        step: '02',
        title: 'Enter Measurements in 5 Guided Steps',
        desc: 'Follow simple bilingual prompts with unit hints and range checks that refuse implausible or out-of-table numbers.',
      },
      {
        step: '03',
        title: 'Review Explainable Screening Results',
        desc: 'Read your risk category, model score, directional SHAP factor breakdown, and explicit model limitations.',
      },
      {
        step: '04',
        title: 'Connect with a Doctor or Save Your Record',
        desc: 'Signed-in patients can save records to their longitudinal history, request a doctor review, or print a clinical summary.',
      },
    ],
    bdBadge: 'Bangladesh-First Design',
    bdTitle: 'Designed for Real Patients and Families Across Bangladesh',
    bdSubtitle:
      'Healthcare tools must work for first-time digital users, elderly family members, and low-cost Android phones.',
    bdCards: [
      {
        title: 'Bilingual Bangla & English Experience',
        desc: 'Switch seamlessly between natural, respectful Bangla and English at any step without losing your entered form data.',
      },
      {
        title: 'Non-Laboratory Screening Option',
        desc: 'When fasting blood sugar or lipid panels are unavailable, use the Bangladesh DiaBD and WHO South Asia non-lab tools using blood pressure and BMI.',
      },
      {
        title: 'Community Blood Network & Health Education',
        desc: 'The blood page is a labeled simulation. It is not a hospital donation service. Public notices are separate educational posts.',
      },
    ],
    transparencyBadge: 'Scientific Honesty',
    transparencyTitle: 'Clinical Transparency & Published Model Evaluation',
    transparencyBody:
      'The model evaluation page shows the DiaBD held-out test: precision 0.1159, 290 false positives, and 27 false negatives. The heart accuracy is a 60-row Cleveland locked test. The historical Pima accuracy claim of 87.66 percent is invalid because the known outcome was used to fill missing insulin values.',
    transparencyBtn: 'Inspect Model Evaluation & Test Counts',
    doctorBadge: 'Clinician Collaboration',
    doctorTitle: 'How Doctors Participate in VitaGuard AI',
    doctorBody:
      'Doctors register with their BMDC registration number, specialty, and workplace. Once an administrator reviews their registration details, doctors can inspect patient-submitted screening records, attach clinical guidelines to the patient dashboard, manage appointment requests, and publish public health notices.',
    privacyBadge: 'Privacy & Clinical Safety',
    privacyTitle: 'Patient Privacy & Ethical Guardrails',
    privacyItems: [
      'Explicit Informed Consent: No screening model runs until you explicitly confirm that you understand the estimate is non-diagnostic.',
      'Deletion request: A signed-in patient can ask to remove that account’s screening rows. Database-file backups are kept, and complete erasure is not claimed.',
      'No Automated Prescriptions: VitaGuard AI never recommends specific drug names or dosages.',
      'No False Reassurance: Low-risk screening scores clearly state how many positive cases were missed on held-out tests so symptoms are never ignored.',
    ],
    faqBadge: 'Common Questions',
    faqTitle: 'Frequently Asked Questions',
    faqs: [
      {
        q: 'Is a VitaGuard AI result a confirmed medical diagnosis?',
        a: 'No. DiaBD provides an experimental index, Cleveland a historical model estimate, WHO a published chart value, and Pima a synthetic example score. Only a qualified physician can diagnose diabetes or cardiovascular disease after clinical examination and laboratory testing.',
      },
      {
        q: 'Can I use VitaGuard AI without signing in?',
        a: 'Guests can use DiaBD, the WHO chart and the Cleveland research pathway. Pima is a synthetic demonstration for every role and never creates a screening record.',
      },
      {
        q: 'What is the difference between the standard assessment and the Bangladesh screening page?',
        a: 'The historical Pima demonstration runs only on predefined synthetic examples. The Bangladesh DiaBD page is a separate uncalibrated screening score. Heart tools are the Cleveland historical model and the WHO South Asia chart lookup. None of these is a diagnosis.',
      },
      {
        q: 'How is my health data protected?',
        a: 'Saved screening rows are tied to the signed-in account. A deletion request can remove them. Database-file backups are kept, and complete erasure is not claimed.',
      },
    ],
  },
  bn: {
    eyebrow: 'ট্রাইনেক্সাস · নৈতিক ক্লিনিক্যাল ডিসিশন সাপোর্ট সিস্টেম',
    heroTitle: 'বাংলাদেশের জন্য দায়িত্বশীল ও ব্যাখ্যাযোগ্য স্বাস্থ্য ঝুঁকি স্ক্রিনিং',
    heroLead:
      'ভিটাগার্ড এআই (VitaGuard AI) রোগী ও চিকিৎসকদের স্বাস্থ্য পরিমাপগুলো গুছিয়ে রাখতে, ডায়াবেটিস ও হৃদরোগের পরিসংখ্যানগত ঝুঁকি বুঝতে, ট্রি-SHAP ও মডেল ফিচার গুরুত্বের মাধ্যমে মূল প্রভাবক জানতে এবং অ্যাডমিন-পর্যালোচিত ডাক্তারদের সাথে যুক্ত হতে সহায়তা করে।',
    primaryCta: 'স্বাস্থ্য মূল্যায়ন শুরু করুন',
    secondaryCta: 'কীভাবে কাজ করে জানুন',
    dashboardCta: 'আমার ড্যাশবোর্ডে যান',
    safetyNoticeTitle: 'প্রাথমিক স্বাস্থ্য স্ক্রিনিং সহায়তা — এটি কোনো চূড়ান্ত রোগ নির্ণয় নয়',
    safetyNoticeBody:
      'ভিটাগার্ড এআই প্রাথমিক সচেতনতা ও চিকিৎসকের সাথে আলোচনার সুবিধার্থে পরিসংখ্যানগত ঝুঁকি অনুমান প্রদান করে। এটি কোনো রোগ নির্ণয় করে না, ওষুধের প্রেসক্রিপশন দেয় না এবং রেজিস্টার্ড চিকিৎসকের বিকল্প নয়।',
    introBadge: 'প্ল্যাটফর্ম পরিচিতি',
    introTitle: 'স্বচ্ছতা, চিকিৎসাগত সততা ও রোগীর আস্থার ওপর নির্মিত',
    introSubtitle:
      'সাধারণ স্বাস্থ্য ক্যালকুলেটরের মতো সীমাবদ্ধতা লুকিয়ে না রেখে, ভিটাগার্ড এআই স্পষ্টভাবে দেখায় কোন মডেল কী পরিমাপ করে, কোন ডেটাসেটে তা তৈরি হয়েছে এবং কেন আপনার ফলাফল এমন এসেছে।',
    pillars: [
      {
        title: '৫ ধাপের সহজ গাইডেড ফর্ম',
        desc: 'সঠিক পরিমাপের একক, স্বাভাবিক সীমা এবং সহজ বাংলা ও ইংরেজি নির্দেশনাসহ ধাপে ধাপে তথ্য প্রদানের সুবিধা।',
      },
      {
        title: 'ব্যাখ্যাযোগ্য এআই (ট্রি-SHAP ও ফিচার গুরুত্ব)',
        desc: 'অস্পষ্ট সংখ্যার বদলে ডায়াবেটিসের ক্ষেত্রে লোকাল ট্রি-SHAP এবং কার্ডিওভাসকুলারের ক্ষেত্রে মডেল সাধারণ সহগের মাধ্যমে কোন সূচক প্রভাব ফেলেছে তা দেখুন।',
      },
      {
        title: 'ডাক্তারের পর্যালোচনা ও পরামর্শ',
        desc: 'অ্যাডমিন-পর্যালোচিত ডাক্তারদের কাছে সেভ করা স্ক্রিনিং পাঠানো বা অ্যাপয়েন্টমেন্ট চাওয়া যায়। অ্যাডমিন পর্যালোচনা সরকারি BMDC যাচাই নয়।',
      },
    ],
    screeningBadge: 'স্ক্রিনিংয়ের মাধ্যমসমূহ',
    screeningTitle: 'দুটি প্রধান স্বাস্থ্য ক্ষেত্র, দুটি স্বচ্ছ পদ্ধতি',
    screeningSubtitle:
      'বাংলাদেশের স্ক্রিনিং সূচক, ঐতিহাসিক গবেষণা ও প্রকাশিত WHO চার্টের ব্যবহার তুলনা করুন।',
    diabetesCard: {
      tag: 'বাংলাদেশ DiaBD',
      title: 'ডায়াবেটিস স্ক্রিনিং সূচক',
      desc: 'বাংলাদেশ DiaBD পথের একটি ক্যালিব্রেট না করা স্ক্রিনিং সূচক। রোগ নির্ণয় নয়।',
      points: [
        'DiaBD বয়স, লিঙ্গ, বিএমআই, রক্তচাপ ও পারিবারিক ইতিহাস ব্যবহার করে। লোকাল TreeSHAP আগের মতোই থাকে।',
        'পিমা একটি আলাদা ঐতিহাসিক গবেষণা প্রদর্শনী। পুরোনো মডেলটি দেখতে একটি কৃত্রিম উদাহরণ বেছে নিন।',
        'স্কোরটি ক্যালিব্রেট করা ব্যক্তিগত সম্ভাবনা নয় এবং ল্যাব ফল নয়।',
      ],
      primaryBtn: 'বাংলাদেশ স্ক্রিনিং শুরু করুন',
      secondaryBtn: 'অ্যাসেসমেন্ট হাব দেখুন',
    },
    cardioCard: {
      tag: 'হৃদস্বাস্থ্য স্ক্রিনিং (লজিস্টিক রিগ্রেশন + WHO)',
      title: 'হৃদরোগ ঝুঁকি মূল্যায়ন',
      desc: 'ক্লিনিক্যাল কার্ডিওলজি সূচকের সাধারণ মডেল সহগ এবং বিশ্ব স্বাস্থ্য সংস্থার (WHO) দক্ষিণ এশিয়া ছকের মাধ্যমে ঝুঁকি মূল্যায়ন করুন।',
      points: [
        'ক্লিভল্যান্ডের কৃত্রিম উদাহরণ (১৩টি নির্ধারিত মান): রক্তচাপ, কোলেস্টেরল, ইসিজি সহ সাধারণ মডেল সহগ (কোনো একক ট্রি-SHAP নয়)।',
        'WHO দক্ষিণ এশিয়া নন-ল্যাব ছক (বয়স ৪০–৭৪): বয়স, লিঙ্গ, ধূমপান, সিস্টোলিক রক্তচাপ ও বিএমআই ব্যবহার করে ১০ বছরের হৃদরোগ ঝুঁকির ব্যান্ড।',
        'পূর্বে হার্ট অ্যাটাক বা স্ট্রোকের ইতিহাস থাকলে সরাসরি চিকিৎসকের পরামর্শ নেওয়ার নিরাপত্তা সতর্কতা।',
      ],
      primaryBtn: 'ক্লিভল্যান্ড প্রদর্শনী দেখুন',
      secondaryBtn: 'WHO দক্ষিণ এশিয়া ছক দেখুন',
    },
    howBadge: 'কাজের ধাপসমূহ',
    howTitle: 'ভিটাগার্ড এআই কীভাবে কাজ করে',
    howSubtitle: 'রোগী ও পরিবারের সদস্যরা যেন সহজেই প্রতিটি ধাপ বুঝতে পারেন সেজন্য চারটি স্পষ্ট ধাপ।',
    steps: [
      {
        step: '০১',
        title: 'উপযুক্ত স্ক্রিনিং বেছে নিন',
        desc: 'আপনার কাছে থাকা তথ্যের ওপর ভিত্তি করে ডায়াবেটিস, হৃদরোগ অথবা বাংলাদেশ নন-ইনভেসিভ স্ক্রিনিং নির্বাচন করুন।',
      },
      {
        step: '০২',
        title: '৫টি সহজ ধাপে তথ্য দিন',
        desc: 'বাংলা ও ইংরেজি নির্দেশনা এবং সঠিক একক দেখে তথ্য দিন। অগ্রহণযোগ্য বা টেবিলের বাইরের মান ফর্ম স্বয়ংক্রিয়ভাবে আটকে দেবে।',
      },
      {
        step: '০৩',
        title: 'ব্যাখ্যাসহ ফলাফল দেখুন',
        desc: 'ঝুঁকির স্তর, মডেল স্কোর, SHAP প্রভাবক তালিকা এবং মডেলের সীমাবদ্ধতাগুলো শান্ত ও স্পষ্ট ভাষায় পড়ুন।',
      },
      {
        step: '০৪',
        title: 'ডাক্তারের পরামর্শ নিন বা রেকর্ড সেভ করুন',
        desc: 'লগইন করা রোগীরা রেকর্ড সংরক্ষণ করতে পারেন, ডাক্তারের রিভিউ চাইতে পারেন এবং প্রিন্টযোগ্য রিপোর্ট নিতে পারেন।',
      },
    ],
    bdBadge: 'বাংলাদেশ-কেন্দ্রিক ডিজাইন',
    bdTitle: 'বাংলাদেশের সাধারণ মানুষ ও পরিবারের কথা ভেবে তৈরি',
    bdSubtitle:
      'প্রথমবার ইন্টারনেট ব্যবহারকারী, বয়স্ক মানুষ এবং কমদামী অ্যান্ড্রয়েড ফোনেও যেন সহজে ব্যবহার করা যায়।',
    bdCards: [
      {
        title: 'সহজ বাংলা ও ইংরেজি ভাষা',
        desc: 'যেকোনো সময় বাংলা ও ইংরেজি ভাষার মধ্যে পরিবর্তন করুন—আপনার লেখা তথ্যের কোনো ক্ষতি হবে না।',
      },
      {
        title: 'ল্যাব টেস্ট ছাড়া প্রাথমিক স্ক্রিনিং',
        desc: 'হাতের কাছে রক্ত পরীক্ষার রিপোর্ট না থাকলে শুধুমাত্র রক্তচাপ ও বিএমআই দিয়ে বাংলাদেশ DiaBD এবং WHO ছক ব্যবহার করুন।',
      },
      {
        title: 'ব্লাড নেটওয়ার্ক ও স্বাস্থ্য শিক্ষা',
        desc: 'ব্লাড পাতা একটি চিহ্নিত সিমুলেশন। এটি হাসপাতালের রক্তদান সেবা নয়। পাবলিক নোটিশ আলাদা শিক্ষামূলক পোস্ট।',
      },
    ],
    transparencyBadge: 'বৈজ্ঞানিক সততা',
    transparencyTitle: 'ক্লিনিক্যাল স্বচ্ছতা ও প্রকাশিত মডেল মূল্যায়ন',
    transparencyBody:
      'মডেল মূল্যায়ন পাতায় DiaBD-র আলাদা টেস্ট দেখায়: প্রিসিশন ০.১১৫৯, ভুল অ্যালার্ম ২৯০, এবং মিস হওয়া কেস ২৭। হার্টের অ্যাকুরেসি ক্লিভল্যান্ডের ৬০ সারির লক করা টেস্ট। পুরোনো পিমার ৮৭.৬৬ শতাংশ নির্ভুলতার দাবি বাতিল, কারণ ইনসুলিনের অনুপস্থিত মান রোগের ফল দেখে পূরণ করা হয়েছিল।',
    transparencyBtn: 'মডেল মূল্যায়ন ও টেস্ট ফলাফল দেখুন',
    doctorBadge: 'চিকিৎসকের সম্পৃক্ততা',
    doctorTitle: 'ভিটাগার্ড এআই-তে ডাক্তারদের ভূমিকা',
    doctorBody:
      'ডাক্তাররা তাঁদের BMDC রেজিস্ট্রেশন নম্বর, বিশেষজ্ঞতা ও কর্মস্থলের তথ্য দিয়ে নিবন্ধন করেন। অ্যাডমিন তথ্য পর্যালোচনা করার পর তাঁরা রোগীর স্ক্রিনিং রেকর্ড দেখতে পারেন, রোগীর ড্যাশবোর্ডে ক্লিনিক্যাল গাইডলাইন পাঠাতে পারেন, অ্যাপয়েন্টমেন্ট নিশ্চিত করতে পারেন এবং জনস্বাস্থ্য নোটিশ প্রকাশ করতে পারেন।',
    privacyBadge: 'গোপনীয়তা ও নিরাপত্তা',
    privacyTitle: 'রোগীর তথ্যের গোপনীয়তা ও নৈতিক সুরক্ষা',
    privacyItems: [
      'স্পষ্ট সম্মতি ছাড়া স্ক্রিনিং চলে না: এটি রোগ নির্ণয় নয়—এই মর্মে সম্মতি দেওয়ার পরেই কেবল হিসাব চলে।',
      'মুছে ফেলার অনুরোধ: লগইন করা রোগী নিজের অ্যাকাউন্টের স্ক্রিনিং সারি সরানোর অনুরোধ করতে পারেন। ডেটাবেজ ফাইলের ব্যাকআপ থাকে, এবং সম্পূর্ণ মুছে ফেলার দাবি করা হয় না।',
      'কোনো ওষুধের নাম বা ডোজ দেওয়া হয় না: ভিটাগার্ড এআই কখনো স্বয়ংক্রিয়ভাবে ওষুধ বা ডোজ নির্ধারণ করে না।',
      'ভুল আশ্বাস থেকে সুরক্ষা: কম ঝুঁকির ফলাফলেও মডেল টেস্টে কতজন রোগী মিস করেছে তা জানানো হয়, যাতে শারীরিক উপসর্গ অবহেলা না করা হয়।',
    ],
    faqBadge: 'সচরাচর জিজ্ঞাসা',
    faqTitle: 'সাধারণ প্রশ্ন ও উত্তর (FAQ)',
    faqs: [
      {
        q: 'ভিটাগার্ড এআই-এর ফলাফল কি চূড়ান্ত রোগ নির্ণয়?',
        a: 'না। DiaBD পরীক্ষামূলক সূচক, ক্লিভল্যান্ড ঐতিহাসিক মডেলের অনুমান, WHO প্রকাশিত চার্টের মান এবং পিমা একটি কৃত্রিম উদাহরণের স্কোর দেখায়। শুধুমাত্র একজন রেজিস্টার্ড চিকিৎসক শারীরিক পরীক্ষা ও ল্যাব টেস্টের মাধ্যমে চূড়ান্ত রোগ নির্ণয় করতে পারেন।',
      },
      {
        q: 'অ্যাকাউন্টে লগইন না করেও কি স্ক্রিনিং করা যাবে?',
        a: 'গেস্ট হিসেবে DiaBD, WHO চার্ট ও ক্লিভল্যান্ড গবেষণা পথ ব্যবহার করা যায়। সবার জন্য পিমা শুধু কৃত্রিম প্রদর্শনী। এর ফল রোগীর স্ক্রিনিং নথিতে যুক্ত হয় না।',
      },
      {
        q: 'সাধারণ অ্যাসেসমেন্ট এবং বাংলাদেশ স্ক্রিনিং পাতার পার্থক্য কী?',
        a: 'ঐতিহাসিক পিমা প্রদর্শনীতে শুধু নির্ধারিত কৃত্রিম উদাহরণ চালানো যায়। বাংলাদেশ ডায়াবিডি আলাদা একটি আনক্যালিব্রেটেড স্ক্রিনিং স্কোর। হৃদযন্ত্রের সরঞ্জাম হলো ক্লিভল্যান্ডের পুরোনো মডেল এবং ডব্লিউএইচও দক্ষিণ এশিয়া চার্ট। এগুলোর কোনোটিই রোগ নির্ণয় নয়।',
      },
      {
        q: 'আমার স্বাস্থ্য তথ্য কীভাবে সুরক্ষিত থাকে?',
        a: 'সেভ করা স্ক্রিনিং সারি সাইন-ইন করা অ্যাকাউন্টের সাথে থাকে। মুছে ফেলার অনুরোধ সেগুলি সরাতে পারে। ডেটাবেজ ফাইলের ব্যাকআপ থাকে, এবং সম্পূর্ণ মুছে ফেলার দাবি করা হয় না।',
      },
    ],
  },
};

function Home() {
  const { lang } = useLanguage();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);

  const c = COPY[lang] || COPY.en;
  const isLoggedIn = Boolean(token && user);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-clinical-bg text-[#12304A]">
      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-[#0F2942] via-[#153B5E] to-[#0F766E] text-white border-b border-[#1E4970]">
        <PageContainer className="py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-[#99F6E4] text-xs font-bold tracking-wide">
                <ShieldCheck className="w-4 h-4 shrink-0 text-[#5EEAD4]" aria-hidden="true" />
                <span>{c.eyebrow}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white drop-shadow-2xs">
                {c.heroTitle}
              </h1>

              <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
                {c.heroLead}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <MedicalButton
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/assessment')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {c.primaryCta}
                </MedicalButton>

                <button
                  type="button"
                  onClick={scrollToHowItWorks}
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-xl font-semibold text-base text-white bg-white/10 hover:bg-white/15 border border-white/25 transition cursor-pointer"
                >
                  <span>{c.secondaryCta}</span>
                </button>

                {isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => navigate(getDashboardPath())}
                    className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 py-3 rounded-xl font-semibold text-sm text-[#99F6E4] hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    <span>{c.dashboardCta} →</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Clinical Summary Panel */}
            <div className="lg:col-span-5">
              <div className="bg-white text-[#12304A] rounded-2xl p-6 sm:p-7 shadow-clinical-lg border border-[#E2E8F0] space-y-5">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center font-bold">
                      <Activity className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#12304A]">
                        {lang === 'bn' ? 'ক্লিনিক্যাল স্ক্রিনিং মডিউল' : 'Clinical Screening Modules'}
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        {lang === 'bn' ? 'স্ক্রিনিং সহায়তা, রোগ নির্ণয় নয়' : 'Screening support, not a diagnosis'}
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    tone="info"
                    size="sm"
                    label={lang === 'bn' ? 'বাংলা ও EN' : 'BN & EN'}
                  />
                </div>

                <div className="space-y-3">
                  <Link
                    to="/bangladesh"
                    className="block p-4 rounded-xl border border-[#E2E8F0] hover:border-[#0D9488] bg-[#F6F9FC] hover:bg-white transition group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#12304A] group-hover:text-[#0D9488]">
                        {lang === 'bn' ? '১. বাংলাদেশ নন-ইনভেসিভ স্ক্রিনিং (সক্রিয়)' : '1. Bangladesh Non-Invasive Screening (Active)'}
                      </span>
                      <span className="text-xs font-semibold text-[#0D9488]">→</span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      {lang === 'bn'
                        ? 'রক্ত পরীক্ষা ছাড়া স্ক্রিনিং · DiaBD + WHO হৃদঝুঁকি ছক'
                        : 'Non-invasive screening · DiaBD + WHO CVD risk chart'}
                    </p>
                  </Link>

                  <Link
                    to="/predict/cardio"
                    className="block p-4 rounded-xl border border-[#E2E8F0] hover:border-[#0D9488] bg-[#F6F9FC] hover:bg-white transition group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#12304A] group-hover:text-[#0D9488]">
                        {lang === 'bn' ? '২. ক্লিভল্যান্ড গবেষণা প্রদর্শনী' : '2. Cleveland research demonstration'}
                      </span>
                      <span className="text-xs font-semibold text-[#0D9488]">→</span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      {lang === 'bn'
                        ? 'কৃত্রিম উদাহরণ · ১৩টি কার্ডিয়াক সূচক'
                        : 'Two invented profiles · 13 cardiac features'}
                    </p>
                  </Link>

                  <Link
                    to="/assessment"
                    className="block p-4 rounded-xl border border-[#99F6E4] bg-[#F0FDFA] hover:bg-[#CCFBF1]/50 transition group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#0F766E]">
                        {lang === 'bn' ? '৩. চারটি আলাদা পথ দেখুন' : '3. See the four separate pathways'}
                      </span>
                      <span className="text-xs font-semibold text-[#0F766E]">→</span>
                    </div>
                    <p className="text-xs text-[#0F766E]/80 mt-1">
                      {lang === 'bn'
                        ? 'DiaBD, পিমা, ক্লিভল্যান্ড এবং WHO চার্ট একই ফল নয়'
                        : 'DiaBD, Pima, Cleveland, and the WHO chart are not the same result'}
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </PageContainer>
      </section>

      <PageContainer className="space-y-14 py-10 sm:py-14">
        {/* CLINICAL DISCLAIMER BANNER */}
        <AlertBanner tone="warning" title={c.safetyNoticeTitle}>
          <p>{c.safetyNoticeBody}</p>
          <p className="mt-2 text-sm">
            {lang === 'bn'
              ? 'শাসন অবস্থা: জমা দেওয়া হয়নি — অনুমোদিত নয় — নিয়োগের অনুমতি নেই। এটি কোনো প্রতিষ্ঠানের অনুমোদন নয়।'
              : 'Governance status: NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED. This is not an institutional approval.'}
          </p>
        </AlertBanner>

        <SectionLinks items={[
          ['screening-paths', 'Screening pathways', 'স্ক্রিনিংয়ের পথ'],
          ['how-it-works', 'How screening works', 'স্ক্রিনিং কীভাবে হয়'],
          ['privacy', 'Privacy', 'গোপনীয়তা'],
          ['questions', 'Common questions', 'সাধারণ প্রশ্ন'],
        ]} />

      <section className="space-y-4">
          <SectionHeader
            badge={lang === 'bn' ? 'যাচাই করা কাজ' : 'What is actually built'}
            title={lang === 'bn' ? 'যা দাবি করা যায়' : 'Achievements that can be stated'}
            subtitle={
              lang === 'bn'
                ? 'নিচের কার্ডগুলো এই রিপোজিটরিতে যা আছে তাই বলে। ক্লিনিক্যাল যাচাই, হাসপাতাল চুক্তি বা নিয়োগের অনুমতি এখানে নেই।'
                : 'These cards describe what this repository contains. They are not clinical validation, a hospital partnership, or permission to recruit.'
            }
          />
          <EvidenceDetails
            tone="teal"
            badge={lang === 'bn' ? '৬টি যাচাইকৃত সত্য' : '6 Verified Facts'}
            label={
              lang === 'bn'
                ? 'এই রিপোজিটরির ৬টি যাচাইকৃত সক্ষমতা ও নৈতিক সীমা বিস্তারিত দেখুন'
                : 'Inspect the 6 verified repository capabilities and ethical boundaries'
            }
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                lang === 'bn'
                  ? ['চারটি আলাদা পথ', 'DiaBD, পিমা, ক্লিভল্যান্ড এবং WHO চার্ট আলাদা উদ্দেশ্যে রাখা আছে। একটি আরেকটির বদলি নয়।']
                  : ['Four separate pathways', 'DiaBD, Pima, Cleveland, and the WHO chart stay separate. One does not replace another.'],
                lang === 'bn'
                  ? ['DiaBD-তে লোকাল TreeSHAP', 'বাংলাদেশ স্ক্রিনিং সূচকের পাশে ইনপুটের অবদান দেখা যায়। অবদান কারণ নয়।']
                  : ['Local TreeSHAP on DiaBD', 'The Bangladesh screening index shows which inputs contributed. A contribution is not a cause.'],
                lang === 'bn'
                  ? ['সম্মতি ও ভূমিকা', 'স্ক্রিনিং চালাতে সম্মতি লাগে। ডাক্তার শুধু নিশ্চিত অ্যাপয়েন্টমেন্ট বা নিজের গাইডলাইনের পর রেকর্ড দেখেন।']
                  : ['Consent and roles', 'A screening needs consent. A doctor sees a record after a confirmed appointment or that doctor’s own guideline.'],
                lang === 'bn'
                  ? ['লিকেজ যাচাই', 'পিমার ৮৭.৬৬ শতাংশ ফল বৈধ নয়, কারণ ইনসুলিন লেবেল দেখে ভরা হয়েছিল।']
                  : ['Leakage check', 'The Pima 87.66 percent figure is not valid, because insulin was filled using the label.'],
                lang === 'bn'
                  ? ['প্রোডাকশন মডেল অপরিবর্তিত', 'বিকল্প মডেল পরীক্ষা হয়েছে। কোনো পরীক্ষা প্রোডাকশন আর্টিফ্যাক্ট বদলায়নি।']
                  : ['Production models unchanged', 'Alternative models were tested. No experiment replaced a protected production artifact.'],
                lang === 'bn'
                  ? ['WHO একটি খোঁজ', 'দক্ষিণ এশিয়ার প্রকাশিত চার্ট, বয়স ৪০–৭৪। টেবিল মিল মডেল অ্যাকুরেসি নয়।']
                  : ['WHO is a lookup', 'A published South Asia chart for ages 40–74. Matching the table is not model accuracy.'],
              ].map(([title, desc]) => (
                <ClinicalCard key={title} padding="sm">
                  <h3 className="text-base font-bold text-[#12304A]">{title}</h3>
                  <p className="text-sm text-[#475569] mt-2 leading-relaxed">{desc}</p>
                </ClinicalCard>
              ))}
            </div>
          </EvidenceDetails>
        </section>

        {/* PLATFORM INTRODUCTION */}
        <section className="space-y-6">
          <SectionHeader
            badge={c.introBadge}
            title={c.introTitle}
            subtitle={c.introSubtitle}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {c.pillars.map((pillar, index) => (
              <ClinicalCard key={index} accent={index === 1 ? 'teal' : 'navy'}>
                <div className="space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F0F5FA] text-[#12304A] flex items-center justify-center font-bold">
                    {index === 0 ? (
                      <FileSearch className="w-5 h-5 text-[#0D9488]" />
                    ) : index === 1 ? (
                      <Activity className="w-5 h-5 text-[#0D9488]" />
                    ) : (
                      <Stethoscope className="w-5 h-5 text-[#0D9488]" />
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#12304A]">{pillar.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{pillar.desc}</p>
                </div>
              </ClinicalCard>
            ))}
          </div>
        </section>

        {/* DIABETES & CARDIOVASCULAR SCREENING INTRODUCTION */}
        <section id="screening-paths" className="space-y-6">
          <SectionHeader
            badge={c.screeningBadge}
            title={c.screeningTitle}
            subtitle={c.screeningSubtitle}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Diabetes Card */}
            <ClinicalCard accent="navy" className="flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge tone="info" label={c.diabetesCard.tag} size="sm" />
                  <span className="text-xs font-mono text-[#64748B]">XGBoost · DiaBD · SHAP</span>
                </div>
                <h3 className="text-xl font-bold text-[#12304A]">{c.diabetesCard.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{c.diabetesCard.desc}</p>
                <ul className="space-y-2.5 pt-2">
                  {c.diabetesCard.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#334155]">
                      <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-1" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-3 pt-6 mt-6 border-t border-[#E2E8F0]">
                <MedicalButton
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/bangladesh')}
                >
                  {c.diabetesCard.primaryBtn}
                </MedicalButton>
                <MedicalButton
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/assessment')}
                >
                  {c.diabetesCard.secondaryBtn}
                </MedicalButton>
              </div>
            </ClinicalCard>

            {/* Cardiovascular Card */}
            <ClinicalCard accent="teal" className="flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge tone="moderate" label={c.cardioCard.tag} size="sm" />
                  <span className="text-xs font-mono text-[#64748B]">Logistic Regression · WHO Chart</span>
                </div>
                <h3 className="text-xl font-bold text-[#12304A]">{c.cardioCard.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{c.cardioCard.desc}</p>
                <ul className="space-y-2.5 pt-2">
                  {c.cardioCard.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#334155]">
                      <HeartPulse className="w-4 h-4 text-[#0D9488] shrink-0 mt-1" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-3 pt-6 mt-6 border-t border-[#E2E8F0]">
                <MedicalButton
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/predict/cardio')}
                >
                  {c.cardioCard.primaryBtn}
                </MedicalButton>
                <MedicalButton
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/bangladesh')}
                >
                  {c.cardioCard.secondaryBtn}
                </MedicalButton>
              </div>
            </ClinicalCard>
          </div>
        </section>

        {/* HOW VITAGUARD WORKS */}
        <section id="how-it-works" className="scroll-mt-20 space-y-6">
          <SectionHeader
            badge={c.howBadge}
            title={c.howTitle}
            subtitle={c.howSubtitle}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {c.steps.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-clinical-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#12304A] text-white font-mono text-sm font-bold">
                    {item.step}
                  </span>
                  <h3 className="text-base font-bold text-[#12304A]">{item.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* BANGLADESH-FOCUSED HEALTHCARE AWARENESS */}
        <section className="space-y-6">
          <SectionHeader
            badge={c.bdBadge}
            title={c.bdTitle}
            subtitle={c.bdSubtitle}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {c.bdCards.map((card, i) => (
              <ClinicalCard key={i}>
                <div className="space-y-2.5">
                  <div className="w-9 h-9 rounded-lg bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center">
                    {i === 0 ? (
                      <BookOpen className="w-5 h-5" />
                    ) : i === 1 ? (
                      <Activity className="w-5 h-5" />
                    ) : (
                      <Users className="w-5 h-5" />
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#12304A]">{card.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{card.desc}</p>
                </div>
              </ClinicalCard>
            ))}
          </div>
        </section>

        {/* CLINICAL TRANSPARENCY & DOCTOR INVOLVEMENT */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ClinicalCard accent="navy">
            <div className="space-y-4">
              <StatusBadge tone="info" size="sm" label={c.transparencyBadge} />
              <h3 className="text-xl font-bold text-[#12304A]">{c.transparencyTitle}</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{c.transparencyBody}</p>
              <div className="pt-2">
                <MedicalButton
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/evaluation')}
                >
                  {c.transparencyBtn} →
                </MedicalButton>
              </div>
            </div>
          </ClinicalCard>

          <ClinicalCard accent="teal">
            <div className="space-y-4">
              <StatusBadge tone="low" size="sm" label={c.doctorBadge} />
              <h3 className="text-xl font-bold text-[#12304A]">{c.doctorTitle}</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{c.doctorBody}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <MedicalButton
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/notices')}
                >
                  {lang === 'bn' ? 'ডাক্তারদের স্বাস্থ্য নোটিশ দেখুন' : 'View Doctor Health Notices'}
                </MedicalButton>
                {!isLoggedIn && (
                  <MedicalButton
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/login')}
                  >
                    {lang === 'bn' ? 'ডাক্তার / রোগী সাইন ইন' : 'Patient / Doctor Sign In'}
                  </MedicalButton>
                )}
              </div>
            </div>
          </ClinicalCard>
        </section>

        {/* PRIVACY & SAFETY INFORMATION */}
        <section id="privacy" className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-clinical-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F0F5FA] text-[#12304A] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
                {c.privacyBadge}
              </span>
              <h2 className="text-xl font-bold text-[#12304A]">{c.privacyTitle}</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {c.privacyItems.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#F6F9FC] border border-[#E2E8F0] flex items-start gap-3"
              >
                <AlertTriangle className="w-4 h-4 text-[#0D9488] shrink-0 mt-1" aria-hidden="true" />
                <p className="text-sm text-[#334155] leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </section>

        {/* INTERACTIVE FAQ */}
        <section id="questions" className="space-y-6">
          <SectionHeader badge={c.faqBadge} title={c.faqTitle} />
          <div className="space-y-3">
            {c.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-clinical-xs"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F6F9FC] transition cursor-pointer"
                  >
                    <span className="text-base font-bold text-[#12304A]">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#64748B] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#0D9488]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-[#475569] leading-relaxed border-t border-[#F1F5F9]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* BOTTOM CTA BANNER */}
        <section className="bg-[#12304A] text-white rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl font-bold text-white">
              {lang === 'bn'
                ? 'প্রস্তুত থাকলে আপনার প্রাথমিক স্বাস্থ্য মূল্যায়ন শুরু করুন'
                : 'Ready to organize your health measurements?'}
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              {lang === 'bn'
                ? 'মাত্র কয়েক মিনিটে ধাপে ধাপে আপনার তথ্য দিন এবং ব্যাখ্যাযোগ্য স্ক্রিনিং ফলাফল দেখুন।'
                : 'Complete a guided 5-step screening assessment or explore our health education hub.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <MedicalButton
              variant="secondary"
              size="md"
              onClick={() => navigate('/assessment')}
            >
              {c.primaryCta}
            </MedicalButton>
            <MedicalButton
              variant="outline"
              size="md"
              onClick={() => navigate('/awareness')}
              className="!bg-white/10 !text-white !border-white/25 hover:!bg-white/20"
            >
              {lang === 'bn' ? 'স্বাস্থ্য শিক্ষা কেন্দ্র' : 'Health Education Hub'}
            </MedicalButton>
          </div>
        </section>
      </PageContainer>
    </div>
  );
}

export default Home;
