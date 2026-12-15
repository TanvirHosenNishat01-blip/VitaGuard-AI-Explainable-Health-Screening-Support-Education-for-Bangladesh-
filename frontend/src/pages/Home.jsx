import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Building2,
  Lock,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roles';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import MedicalButton from '../components/ui/MedicalButton';
import StatusBadge from '../components/ui/StatusBadge';
import AlertBanner from '../components/ui/AlertBanner';
import EvidenceDetails from '../components/ui/EvidenceDetails';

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

function Home() {
  const { lang } = useLanguage();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const c = COPY[lang] || COPY.en;
  const isBn = lang === 'bn';
  const isLoggedIn = Boolean(token && user);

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
                <MedicalButton
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/bangladesh')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  {c.primaryCta}
                </MedicalButton>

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
                  to="/knowledge"
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#DCE7E5] bg-[#F8FBFA] hover:bg-white transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BookOpen className="w-5 h-5 text-[#0D9488] shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#102A43] truncate">
                        {isBn ? 'সহজ বাংলা স্বাস্থ্য গাইড ও ডিভাইস' : 'Plain Health Guides & Home Devices'}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {isBn ? 'খাদ্যাভ্যাস, প্রেসার ও সুগার মাপার নিয়ম' : 'Diet, BP/glucose guides & measurement tips'}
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

        {/* 3 SIMPLE STEPS */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#102A43]">{c.stepsTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {c.steps.map((step) => (
              <div
                key={step.num}
                className="bg-white rounded-2xl border border-[#DCE7E5] p-5 shadow-clinical-xs space-y-2.5"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0F766E] text-white font-mono text-xs font-bold">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-[#102A43]">{step.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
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
