import SectionLinks from '../components/ui/SectionLinks';
import EvidenceDetails from '../components/ui/EvidenceDetails';
import DiaBDAgeEvidence from '../components/DiaBDAgeEvidence';
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Eye,
  FileWarning,
  Info,
  Lock,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Users,
  XCircle,
} from 'lucide-react';
import API from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import StatusBadge from '../components/ui/StatusBadge';
import AlertBanner from '../components/ui/AlertBanner';

function pct(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return `${(Number(value) * 100).toFixed(digits)}%`;
}

function fill(template, values) {
  return String(template || '').replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
}

export function EthicalAiSubNav({ isBn }) {
  const location = useLocation();
  const items = [
    {
      to: '/evaluation',
      icon: BarChart3,
      en: 'Model Evaluation & Errors',
      bn: 'মডেল মূল্যায়ন ও ত্রুটি বিশ্লেষণ',
    },
    {
      to: '/explain',
      icon: Eye,
      en: 'Explainability & SHA-256 Lineage',
      bn: 'এআই ব্যাখ্যাযোগ্যতা ও SHA-256 হ্যাশ',
    },
    {
      to: '/fairness',
      icon: Scale,
      en: 'Fairness & Suppressed Metrics',
      bn: 'ন্যায্যতা ও সংযত মেট্রিক নীতি',
    },
  ];

  return (
    <nav
      aria-label="Ethical AI Transparency Navigation"
      className="bg-white rounded-2xl border border-[#E2E8F0] p-2 shadow-clinical-xs flex flex-wrap items-center gap-2"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = location.pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={active ? 'page' : undefined}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              active
                ? 'bg-[#12304A] text-white shadow-clinical-xs'
                : 'text-[#12304A] bg-[#F8FAFC] hover:bg-[#F0FDFA] hover:text-[#0F766E]'
            }`}
          >
            <Icon className={`w-4 h-4 ${active ? 'text-[#2DD4BF]' : 'text-[#0D9488]'}`} />
            <span>{isBn ? item.bn : item.en}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function MetricBarCard({ label, valueNum, displayValue, interval, subtitle, accent = 'teal' }) {
  const barPercent =
    valueNum !== null && valueNum !== undefined && !Number.isNaN(Number(valueNum))
      ? Math.max(0, Math.min(100, Number(valueNum) * 100))
      : 0;
  const lowPct = interval?.low != null ? Math.max(0, Math.min(100, Number(interval.low) * 100)) : null;
  const highPct = interval?.high != null ? Math.max(0, Math.min(100, Number(interval.high) * 100)) : null;

  const fillColor =
    accent === 'rose'
      ? 'bg-rose-500'
      : accent === 'amber'
      ? 'bg-amber-500'
      : accent === 'navy'
      ? 'bg-[#12304A]'
      : 'bg-[#0D9488]';

  return (
    <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-3.5 space-y-2 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#475569]">{label}</p>
          {interval && (
            <span className="text-[10px] font-mono font-semibold text-[#64748B]">
              95% CI: {pct(interval.low)}–{pct(interval.high)}
            </span>
          )}
        </div>
        <p className="text-xl font-extrabold text-[#12304A] font-mono tabular-nums mt-1">
          {displayValue ?? pct(valueNum)}
        </p>
      </div>

      <div className="space-y-1">
        <div className="relative h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
          {lowPct !== null && highPct !== null && (
            <div
              className="absolute top-0 bottom-0 bg-[#99F6E4]/80"
              style={{ left: `${lowPct}%`, width: `${Math.max(1, highPct - lowPct)}%` }}
              title={`95% Wilson CI: ${pct(interval.low)} – ${pct(interval.high)}`}
            />
          )}
          <div className={`h-full rounded-full ${fillColor}`} style={{ width: `${barPercent}%` }} />
        </div>
        {subtitle && <p className="text-[11px] text-[#64748B] leading-snug">{subtitle}</p>}
      </div>
    </div>
  );
}

function EthicalMatrix({ clinical, isBn, t }) {
  if (!clinical) return null;
  const total = clinical.test_rows || 1;
  const cells = [
    {
      key: 'tp',
      badge: isBn ? 'সঠিক শনাক্তকরণ (TP)' : 'True Positive (TP)',
      label: t('evalCaught'),
      value: clinical.true_positive,
      share: pct(clinical.true_positive / total),
      ethicalNote: isBn
        ? 'সঠিকভাবে ফ্ল্যাগ হয়েছে — ল্যাব পরীক্ষার (HbA1c/FPG/ইসিজি) জন্য রেফার করা যুক্তিসঙ্গত।'
        : 'Correctly flagged — prompts confirmatory clinical testing.',
      cls: 'bg-[#F0FDFA] border-[#99F6E4] text-[#0F766E]',
    },
    {
      key: 'fn',
      badge: isBn ? 'মিস হওয়া রোগী (FN · ঝুঁকিপূর্ণ)' : 'False Negative (FN · Missed Harm)',
      label: t('evalMissed'),
      value: clinical.missed_cases,
      share: pct(clinical.missed_cases / total),
      ethicalNote: isBn
        ? 'রোগ থাকা সত্ত্বেও স্কোর কাটঅফের নিচে — তাই "কম স্কোর" মানে কখনোই রোগমুক্তির গ্যারান্টি নয়।'
        : 'Had the condition but scored below cutoff — why a low score is never medical clearance.',
      cls: 'bg-rose-50 border-rose-200 text-rose-900',
    },
    {
      key: 'fp',
      badge: isBn ? 'ভুল অ্যালার্ম (FP · উদ্বেগ ঝুঁকি)' : 'False Positive (FP · False Alarm)',
      label: t('evalAlarm'),
      value: clinical.false_alarms,
      share: pct(clinical.false_alarms / total),
      ethicalNote: isBn
        ? 'লেবেল না থাকলেও সতর্কতা এসেছে — তাই স্ক্রিনিং দেখে কখনো ওষুধ শুরু করা যাবে না।'
        : 'Flagged without the label — why screening must never trigger medication without lab proof.',
      cls: 'bg-amber-50 border-amber-200 text-amber-900',
    },
    {
      key: 'tn',
      badge: isBn ? 'সঠিক নেগেটিভ (TN)' : 'True Negative (TN)',
      label: t('evalCleared'),
      value: clinical.true_negative,
      share: pct(clinical.true_negative / total),
      ethicalNote: isBn
        ? 'লেবেল ছিল না এবং মডেলও কম ঝুঁকি দেখিয়েছে।'
        : 'No label in test set and scored below cutoff.',
      cls: 'bg-slate-50 border-slate-200 text-slate-800',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#12304A]">
          {isBn
            ? `কনফিউশন ম্যাট্রিক্স ও নৈতিক প্রভাব (মোট লকড টেস্ট ব্যক্তি: ${clinical.test_rows})`
            : `Locked-Test Confusion Matrix & Ethical Impact (n = ${clinical.test_rows} people)`}
        </p>
        <span className="text-[11px] text-[#64748B]">{t('evalMatrix')}</span>
      </div>

      {/* Proportional Distribution Strip */}
      <div className="h-3 w-full rounded-full overflow-hidden flex border border-[#CBD5E1]">
        <div
          className="bg-[#0D9488]"
          style={{ width: `${(clinical.true_positive / total) * 100}%` }}
          title={`TP: ${clinical.true_positive}`}
        />
        <div
          className="bg-rose-500"
          style={{ width: `${(clinical.missed_cases / total) * 100}%` }}
          title={`FN (Missed): ${clinical.missed_cases}`}
        />
        <div
          className="bg-amber-400"
          style={{ width: `${(clinical.false_alarms / total) * 100}%` }}
          title={`FP (False Alarm): ${clinical.false_alarms}`}
        />
        <div
          className="bg-slate-300"
          style={{ width: `${(clinical.true_negative / total) * 100}%` }}
          title={`TN: ${clinical.true_negative}`}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cells.map((cell) => (
          <div key={cell.key} className={`border rounded-2xl p-3.5 space-y-1 ${cell.cls}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wide">{cell.badge}</span>
              <span className="text-[11px] font-mono font-bold opacity-80">{cell.share}</span>
            </div>
            <p className="text-2xl font-extrabold font-mono tabular-nums">
              {cell.value}{' '}
              <span className="text-xs font-semibold opacity-75">
                {isBn ? 'জন' : 'people'} ({cell.label})
              </span>
            </p>
            <p className="text-[11px] leading-snug opacity-90">{cell.ethicalNote}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PathwayModelCard({
  badge,
  title,
  trainedOn,
  extra,
  metrics,
  clinical,
  threshold,
  lens,
  isBn,
  t,
  extraFooter,
}) {
  const reading = {
    missed: clinical?.missed_cases,
    positives: clinical?.actual_positive,
    sens: pct(clinical?.sensitivity),
    spec: pct(clinical?.specificity),
    sensLow: pct(clinical?.sensitivity_interval_95?.low),
    sensHigh: pct(clinical?.sensitivity_interval_95?.high),
    specLow: pct(clinical?.specificity_interval_95?.low),
    specHigh: pct(clinical?.specificity_interval_95?.high),
    n: clinical?.test_rows,
    base: pct(clinical?.majority_baseline_accuracy),
    acc: pct(metrics?.accuracy),
  };

  const ppvVal = metrics?.precision ?? clinical?.ppv;
  const npvVal = clinical?.npv;

  return (
    <ClinicalCard accent="navy" className="space-y-5">
      <div className="space-y-2 border-b border-[#E2E8F0] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] text-[11px] font-bold">
            {badge}
          </span>
          <StatusBadge
            tone="moderate"
            size="sm"
            label={
              isBn
                ? 'বাংলাদেশ ক্লিনিক্যাল ভ্যালিডেশন: নেই'
                : 'External Bangladesh Clinical Validation: None'
            }
          />
        </div>
        <h2 className="text-lg sm:text-xl font-extrabold text-[#12304A]">{title}</h2>
        <p className="text-xs text-[#475569] leading-relaxed">{trainedOn}</p>
        <p className="text-xs font-mono text-[#64748B]">{extra}</p>
      </div>

      {/* Metrics Grid with 95% Wilson Confidence Intervals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <MetricBarCard
          label={isBn ? 'সেনসিটিভিটি / রিকল (রোগী শনাক্তের হার)' : 'Sensitivity / Recall (True Catch Rate)'}
          valueNum={clinical?.sensitivity}
          interval={clinical?.sensitivity_interval_95}
          subtitle={
            isBn
              ? `${clinical?.actual_positive} জন প্রকৃত পজিটিভের মধ্যে ${clinical?.true_positive} জন শনাক্ত (${clinical?.missed_cases} জন মিস)`
              : `Caught ${clinical?.true_positive} of ${clinical?.actual_positive} labeled cases (${clinical?.missed_cases} missed)`
          }
          accent="teal"
        />
        <MetricBarCard
          label={isBn ? 'স্পেসিফিসিটি (সঠিক নেগেটিভ হার)' : 'Specificity (True Negative Rate)'}
          valueNum={clinical?.specificity}
          interval={clinical?.specificity_interval_95}
          subtitle={
            isBn
              ? `${clinical?.actual_negative} জন নেগেটিভের মধ্যে ${clinical?.true_negative} জন ক্লিয়ার (${clinical?.false_alarms} ভুল অ্যালার্ম)`
              : `Cleared ${clinical?.true_negative} of ${clinical?.actual_negative} non-cases (${clinical?.false_alarms} false alarms)`
          }
          accent="navy"
        />
        <MetricBarCard
          label={isBn ? 'পজিটিভ প্রেডিক্টিভ ভ্যালু (PPV / প্রিসিশন)' : 'Precision / PPV (When Screen Is High)'}
          valueNum={ppvVal}
          interval={clinical?.ppv_interval_95}
          subtitle={ppvVal == null ? undefined :
            isBn
              ? `পজিটিভ ফ্ল্যাগ পাওয়া প্রতি ১০০ জনে প্রায় ${Math.round(ppvVal * 100)} জনের আসলেই লেবেল ছিল`
              : `Out of 100 positive flags, ~${Math.round(ppvVal * 100)} had the dataset label`
          }
          accent="amber"
        />
        <MetricBarCard
          label={isBn ? 'নেগেটিভ প্রেডিক্টিভ ভ্যালু (NPV)' : 'Negative Predictive Value (When Screen Is Low)'}
          valueNum={npvVal}
          interval={clinical?.npv_interval_95}
          subtitle={
            isBn
              ? `নেগেটিভ ফ্ল্যাগ পাওয়া ${clinical?.predicted_negative || (clinical?.true_negative + clinical?.missed_cases)} জনের মধ্যে ${clinical?.missed_cases} জনের তবুও লেবেল ছিল`
              : `${clinical?.missed_cases} cases still existed among ${clinical?.predicted_negative || (clinical?.true_negative + clinical?.missed_cases)} negative screens`
          }
          accent="teal"
        />
        <MetricBarCard
          label={t('evalAuc')}
          valueNum={metrics?.roc_auc}
          displayValue={metrics?.roc_auc == null ? '—' : Number(metrics.roc_auc).toFixed(4)}
          subtitle={
            metrics?.pr_auc != null
              ? `PR-AUC: ${Number(metrics.pr_auc).toFixed(4)} · Cutoff: ${threshold ?? '—'}`
              : `Rank discrimination (0.5 random – 1.0 ideal)`
          }
          accent="navy"
        />
        <MetricBarCard
          label={t('evalAccuracy')}
          valueNum={metrics?.accuracy}
          interval={clinical?.accuracy_interval_95}
          subtitle={
            isBn
              ? `মেজরিটি "সবাইকে না বলা" বেসলাইন: ${pct(clinical?.majority_baseline_accuracy)}`
              : `Majority "always-no" baseline: ${pct(clinical?.majority_baseline_accuracy)}`
          }
          accent="navy"
        />
      </div>

      {/* Role-Specific Ethical Interpretation Callouts */}
      <div className="space-y-2.5">
        {(lens === 'all' || lens === 'patient') && (
          <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] p-3.5 text-xs sm:text-sm text-[#12304A] leading-relaxed">
            <p className="font-extrabold text-[#0F766E] mb-1">
              {isBn ? 'রোগীর জন্য নৈতিক ব্যাখ্যা:' : 'Ethical takeaway for patients:'}
            </p>
            <p>{fill(t('evalPatient'), reading)}</p>
          </div>
        )}

        {lens === 'clinician' && (
          <div className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-3.5 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
            <p className="font-extrabold text-[#12304A] mb-1">
              {isBn ? 'চিকিৎসকের জন্য ক্লিনিক্যাল ব্যাখ্যা:' : 'Clinical interpretation for doctors:'}
            </p>
            <p>{fill(t('evalDoctor'), reading)}</p>
          </div>
        )}

        {lens === 'auditor' && (
          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-950 leading-relaxed">
            <p className="font-extrabold text-amber-900 mb-1">
              {isBn ? 'অডিটর নোট (অ্যাকুরেসি বনাম বেসলাইন):' : 'Auditor note (Accuracy vs. Majority Baseline):'}
            </p>
            <p>{fill(t('evalBaseline'), reading)}</p>
          </div>
        )}

        {lens === 'all' && (
          <EvidenceDetails
            tone="teal"
            badge={isBn ? 'চিকিৎসক ও অডিটর ভিউ' : 'Clinician & Auditor'}
            label={
              isBn
                ? 'চিকিৎসকের ক্লিনিক্যাল ব্যাখ্যা ও অডিটর বেসলাইন নোট দেখুন'
                : 'Read clinician interpretation & auditor baseline comparison'
            }
          >
            <div className="space-y-2.5">
              <div className="rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] p-3.5 text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                <p className="font-extrabold text-[#12304A] mb-1">
                  {isBn ? 'চিকিৎসকের জন্য ক্লিনিক্যাল ব্যাখ্যা:' : 'Clinical interpretation for doctors:'}
                </p>
                <p>{fill(t('evalDoctor'), reading)}</p>
              </div>
              <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-950 leading-relaxed">
                <p className="font-extrabold text-amber-900 mb-1">
                  {isBn ? 'অডিটর নোট (অ্যাকুরেসি বনাম বেসলাইন):' : 'Auditor note (Accuracy vs. Majority Baseline):'}
                </p>
                <p>{fill(t('evalBaseline'), reading)}</p>
              </div>
            </div>
          </EvidenceDetails>
        )}
      </div>

      {/* Confusion Matrix */}
      <EvidenceDetails
        badge={isBn ? 'কনফিউশন ম্যাট্রিক্স' : 'Confusion Matrix'}
        label={isBn ? 'সঠিক ও ভুল শ্রেণিবিন্যাসের সারণি দেখুন' : 'View the confusion matrix and case counts'}
      >
        <EthicalMatrix clinical={clinical} isBn={isBn} t={t} />
      </EvidenceDetails>

      {extraFooter && (
        <EvidenceDetails
          tone="amber"
          badge={isBn ? 'গভর্ন্যান্স ও সীমা' : 'Governance & Scope'}
          label={
            isBn
              ? 'অ্যাকুরেসি প্যারাডক্স, ফিচার গভর্ন্যান্স ও কোহর্ট সীমা দেখুন'
              : 'Inspect accuracy paradox, feature governance & cohort notes'
          }
        >
          {extraFooter}
        </EvidenceDetails>
      )}
    </ClinicalCard>
  );
}

function ModelEvaluation() {
  const { t, lang } = useLanguage();
  const isBn = lang === 'bn';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [lens, setLens] = useState('all');

  useEffect(() => {
    API.get('/api/evaluation')
      .then((res) => setData(res.data))
      .catch(() =>
        setError(
          isBn ? 'ইভ্যালুয়েশন ডেটা লোড করা যায়নি।' : 'Evaluation file could not be loaded.'
        )
      );
  }, [isBn]);

  const pabna = data?.bangladesh_external;
  const pimaAudit = data?.pima_historical_file;
  const whoAudit = data?.who_chart_audit;

  const ethicalPillars = [
    {
      icon: ShieldAlert,
      title: isBn ? '১. স্ক্রিনিং ≠ রোগ নির্ণয়' : '1. Screening ≠ Diagnosis',
      body: isBn
        ? 'কোনো মডেলই ডায়াবেটিস বা হৃদরোগ নিশ্চিত করে না; এটি কেবল ল্যাব পরীক্ষা (HbA1c/FPG/ECG) করার প্রাথমিক সংকেত দেয়।'
        : 'No pathway diagnoses disease or prescribes drugs; scores only prioritize confirmatory clinical testing.',
    },
    {
      icon: XCircle,
      title: isBn ? '২. ডেটা লিকেজ কোয়ারেন্টিন (৮৭.৬৬% বাতিল)' : '2. Anti-Leakage Quarantine (87.66% Rejected)',
      body: isBn
        ? 'পুরোনো পিমা ফাইলে আউটকাম লেবেল দেখে ইনসুলিন পূরণ করায় ৮৭.৬৬% অ্যাকুরেসি এসেছিল—নৈতিক কারণে তা বাতিল ও প্রদর্শন নিষিদ্ধ করা হয়েছে।'
        : 'An older Pima pipeline reached 87.66% via target-conditional insulin imputation; VitaGuard explicitly quarantines and refuses that leaked figure.',
    },
    {
      icon: FileWarning,
      title: isBn ? '৩. অমিল ইউনিটে ভুয়া স্কোরিং প্রত্যাখ্যান' : '3. Refusal of Unmatched External Scoring',
      body: isBn
        ? 'পাবনা ডায়াবেটিস হাসপাতালের ৪৬৫ নারীর টেবিলে গ্লুকোজ ও স্কিন-থিকনেসের একক ভিন্ন হওয়ায় ভুয়া বাংলাদেশ অ্যাকুরেসি বানানো হয়নি।'
        : 'Because Pabna Hospital’s 465-row table uses incompatible measurement units, VitaGuard refused to fabricate a Bangladesh validation score.',
    },
    {
      icon: AlertTriangle,
      title: isBn ? '৪. মিস কেস ও ভুল অ্যালার্মের স্বচ্ছ হিসাব' : '4. Explicit Harm Asymmetry (FN vs. FP)',
      body: isBn
        ? 'শুধু অ্যাকুরেসি না দেখিয়ে কতজন রোগী মিস হয়েছে (False Negative) এবং কতটি ভুল অ্যালার্ম এসেছে (False Positive) তা স্পষ্টভাবে দেখানো হয়।'
        : 'Instead of hiding behind accuracy, every card exposes exact missed cases (false reassurance risk) and false alarms (anxiety/testing cost).',
    },
    {
      icon: Users,
      title: isBn ? '৫. জনমিতিক ও কোহর্ট সীমা প্রকাশ' : '5. Cohort & Spectrum-Bias Honesty',
      body: isBn
        ? 'যুক্তরাষ্ট্রের ক্যাথেটারাইজেশন রোগী (Cleveland) বা ফিনিক্সের নারী কোহর্ট (Pima) বাংলাদেশের সাধারণ মানুষের সমতুল্য নয়—তা পরিষ্কারভাবে বলা হয়েছে।'
        : 'Historical US referral cohorts (Cleveland, Pima) are never misrepresented as representative Bangladesh population models.',
    },
    {
      icon: Lock,
      title: isBn ? '৬. প্রি-রেজিস্টার্ড নিয়ম ও SHA-256 লক' : '6. Pre-Registered Rules & SHA-256 Lock',
      body: isBn
        ? 'টেস্ট সেট বারবার দেখে মডেল টিউন করা হয়নি; সব ৯টি আর্টিফ্যাক্ট ক্রিপ্টোগ্রাফিক SHA-256 হ্যাশ দিয়ে অপরিবর্তনীয় রাখা হয়েছে।'
        : 'Held-out tests were scored once under pre-registered recall floors, and all 9 model files are locked by SHA-256 hashes.',
    },
  ];

  return (
    <PageContainer className="py-6 sm:py-8 space-y-7">
      {/* Top Sub-Navigation Across the 3 Ethical AI Pages */}
      <EthicalAiSubNav isBn={isBn} />

      {/* 1. HERO & ETHICAL VERDICT */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0F2942] via-[#153B5E] to-[#0F766E] text-white p-6 sm:p-8 shadow-clinical-md space-y-4 border border-[#1E4970]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-[#99F6E4] text-xs font-bold uppercase tracking-wider">
            <Scale className="w-4 h-4 text-[#5EEAD4]" />
            <span>
              {isBn
                ? 'এথিক্যাল হেলথ এআই · স্বচ্ছ মডেল মূল্যায়ন ও অডিট কেন্দ্র'
                : 'Ethical Health AI · Transparent Model Evaluation & Audit Center'}
            </span>
          </span>
          <span className="px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-mono font-extrabold shadow-2xs">
            {data?.governance_status || 'NOT CLINICAL VALIDATION · SCREENING ONLY'}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white drop-shadow-2xs">
          {isBn
            ? 'মডেল মূল্যায়ন ও নৈতিক স্বাস্থ্য এআই স্বচ্ছতা প্রতিবেদন'
            : 'Model Evaluation & Ethical Health AI Transparency Report'}
        </h1>

        <p className="text-sm sm:text-base text-white/90 max-w-4xl leading-relaxed">
          {isBn
            ? 'একটি বিশ্বস্ত স্বাস্থ্য এআই শুধু চমকপ্রদ অ্যাকুরেসি দেখায় না—বরং মডেলটি কোথায় ভুল করে, কাদের ওপর প্রশিক্ষিত, কোন ডেটা লিকেজ বাতিল করা হয়েছে এবং কেন এটি চিকিৎসকের বিকল্প নয় তা অকপটে প্রকাশ করে।'
            : 'Trustworthy medical AI does not hide behind a single accuracy number. It discloses missed cases, false alarms, confidence intervals, cohort mismatches, and quarantined data-leakage artifacts so patients and clinicians are never misled.'}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
          <DiaBDAgeEvidence isBn={isBn} />
          <div className="rounded-xl bg-white border border-[#99F6E4] p-4 text-xs sm:text-sm text-[#12304A] space-y-1 shadow-clinical-xs">
            <p className="font-extrabold text-[#0F766E]">
              {isBn
                ? 'সর্বশেষ প্রি-রেজিস্টার্ড গবেষণা সিদ্ধান্ত (Production Freeze):'
                : 'Latest Pre-Registered Research Conclusion (Production Freeze):'}
            </p>
            <p className="text-[#334155] leading-relaxed">
              {isBn
                ? 'কোনো পরীক্ষামূলক মডেল রিকল না কমিয়ে প্রি-রেজিস্টার্ড উন্নতির মানদণ্ড অতিক্রম করতে পারেনি। তাই প্রোডাকশন মডেল অপরিবর্তিত রাখা হয়েছে এবং ভবিষ্যৎ উন্নয়নের জন্য যথাযথ অনুমোদিত ও প্রতিনিধিত্বশীল বাংলাদেশি ক্লিনিক্যাল ডেটা প্রয়োজন।'
                : 'No experimental candidate cleared the pre-registered improvement bar without sacrificing sensitivity. Production artifacts remain frozen; true clinical advancement requires ethically approved, representative Bangladesh longitudinal data.'}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <AlertBanner tone="critical">
          <p>{error}</p>
        </AlertBanner>
      )}

      <SectionLinks
        items={[
          ['eval-principles', 'Ethical principles', 'নৈতিক নীতি'],
          ['eval-matrix', 'Pathway matrix', '৪ পথের ছক'],
          ['eval-models', 'Locked-test metrics', 'লকড টেস্ট মেট্রিক'],
          ['eval-forensics', 'Forensic audits', 'ফরেনসিক অডিট'],
          ['eval-lineage', 'SHA-256 lineage', 'SHA-256 হ্যাশ'],
        ]}
      />

      {/* 2. SIX PILLARS OF ETHICAL HEALTH EVALUATION */}
      <ClinicalCard
        id="eval-principles"
        accent="teal"
        title={
          isBn
            ? 'নৈতিক স্বাস্থ্য এআই-এর ৬টি মূল মূল্যায়ন নীতি'
            : 'Six Ethical Health AI Principles Enforced in VitaGuard'
        }
        subtitle={
          isBn
            ? 'অতিরঞ্জিত দাবি এড়াতে এবং রোগীর নিরাপত্তা রক্ষায় যে নীতিগুলো কোড ও টেস্ট স্যুটে বাধ্যতামূলক করা হয়েছে'
            : 'Hard governance guardrails enforced across evaluation, UI disclosures, and automated test suites'
        }
        icon={ShieldCheck}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {ethicalPillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] text-xs font-bold"
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{pillar.title}</span>
                </span>
              );
            })}
          </div>

          <EvidenceDetails
            tone="teal"
            badge={isBn ? '৬টি নৈতিক নীতি' : '6 Guardrails'}
            label={
              isBn
                ? '৬টি নৈতিক স্বাস্থ্য এআই নীতির বিস্তারিত ব্যাখ্যা পড়ুন'
                : 'Read detailed explanation of all 6 Ethical Health AI guardrails'
            }
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ethicalPillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2"
                  >
                    <div className="flex items-center gap-2 text-[#0F766E] font-extrabold text-xs">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{pillar.title}</span>
                    </div>
                    <p className="text-xs text-[#334155] leading-relaxed">{pillar.body}</p>
                  </div>
                );
              })}
            </div>
          </EvidenceDetails>
        </div>
      </ClinicalCard>

      {/* 3. FOUR-PATHWAY NON-COMPARABILITY MATRIX */}
      <ClinicalCard
        id="eval-matrix"
        accent="navy"
        title={
          isBn
            ? '৪টি মূল্যায়ন পথের তুলনামূলক নৈতিক ছক (একই স্কেলে তুলনীয় নয়)'
            : 'Four Screening Pathways at a Glance (Not Comparable on One Scale)'
        }
        subtitle={
          isBn
            ? 'চারটি পথের ডেটা উৎস, ইঞ্জিন, ক্যালিব্রেশন ও ব্যাখ্যাযোগ্যতা ভিন্ন—তাই একক অ্যাকুরেসি দিয়ে তুলনা করা অনৈতিক'
            : 'Each pathway serves a distinct purpose with different cohorts, engines, and explainability limits'
        }
        icon={Info}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F6F9FC] text-[#475569] uppercase font-extrabold">
                <th className="py-3 px-3.5">{isBn ? 'পথ (Pathway)' : 'Pathway'}</th>
                <th className="py-3 px-3.5">{isBn ? 'ইঞ্জিন ও মডেল' : 'Engine'}</th>
                <th className="py-3 px-3.5">{isBn ? 'জনগোষ্ঠী ও সারি' : 'Cohort & Size'}</th>
                <th className="py-3 px-3.5">{isBn ? 'ব্যাখ্যাযোগ্যতা (XAI)' : 'Explainability'}</th>
                <th className="py-3 px-3.5">{isBn ? 'প্রধান মেট্রিক / অডিট' : 'Key Audited Evidence'}</th>
                <th className="py-3 px-3.5">{isBn ? 'নৈতিক সীমা' : 'Ethical Boundary'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[#334155]">
              <tr>
                <td className="py-3.5 px-3.5 font-extrabold text-[#12304A]">
                  DiaBD Non-Lab Diabetes
                </td>
                <td className="py-3.5 px-3.5 font-mono">XGBClassifier (cutoff 0.51)</td>
                <td className="py-3.5 px-3.5">
                  {isBn
                    ? '৫,১১৯ পরিষ্কার সারি (৩২৪ পজিটিভ, ৬.৩%), বয়স ২১–৮০'
                    : '5,119 clean rows (324 pos, 6.3%), ages 21–80'}
                </td>
                <td className="py-3.5 px-3.5">
                  <span className="px-2 py-0.5 rounded bg-[#F0FDFA] text-[#0F766E] font-bold">
                    Local TreeSHAP
                  </span>
                </td>
                <td className="py-3.5 px-3.5 font-mono">
                  Recall 58.5% · ROC-AUC 0.7038 · PPV 11.6% · NPV 96.1%
                </td>
                <td className="py-3.5 px-3.5">
                  {isBn
                    ? 'আনক্যালিব্রেটেড স্ক্রিনিং ইনডেক্স; ব্যক্তিগত রোগের শতাংশ নয়, সেভ হয় না'
                    : 'Uncalibrated triage index; not personal probability, not saved'}
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-3.5 font-extrabold text-[#12304A]">
                  WHO South Asia CVD Chart
                </td>
                <td className="py-3.5 px-3.5 font-mono">Published Table Lookup</td>
                <td className="py-3.5 px-3.5">
                  {isBn
                    ? 'দক্ষিণ এশিয়া নন-ল্যাব চার্ট, বয়স ৪০–৭৪'
                    : 'WHO South Asia non-lab chart, ages 40–74'}
                </td>
                <td className="py-3.5 px-3.5">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                    None (Lookup Cell)
                  </span>
                </td>
                <td className="py-3.5 px-3.5 font-mono">
                  700 / 700 {isBn ? 'চার্ট ঘর মিল' : 'chart cells matched'}
                </td>
                <td className="py-3.5 px-3.5">
                  {isBn
                    ? 'বয়স <৪০ বা >৭৪ অথবা পূর্বের হার্ট অ্যাটাক/স্ট্রোক থাকলে চার্ট থেমে যায়'
                    : 'Refuses ages <40 or >74 and stops if prior heart attack/stroke'}
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-3.5 font-extrabold text-[#12304A]">
                  Cleveland Heart Pathway
                </td>
                <td className="py-3.5 px-3.5 font-mono">LogisticRegression (balanced)</td>
                <td className="py-3.5 px-3.5">
                  {isBn
                    ? '২৯৭ সারি (২৩৭ ট্রেন / ৬০ টেস্ট), যুক্তরাষ্ট্র ১৯৮৪'
                    : '297 rows (237 train / 60 test), USA 1984 referral'}
                </td>
                <td className="py-3.5 px-3.5">
                  <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-bold">
                    Global Coefficients
                  </span>
                </td>
                <td className="py-3.5 px-3.5 font-mono">
                  Recall 82.1% · ROC-AUC 0.9542 · 55/60 test
                </td>
                <td className="py-3.5 px-3.5">
                  {isBn
                    ? 'ক্যাথেটারাইজেশন রেফারেল দল; সাধারণ জনগোষ্ঠীর স্ক্রিনিং বা লোকাল SHAP নয়'
                    : 'Catheterization referral cohort; not community screening or local SHAP'}
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-3.5 font-extrabold text-[#12304A]">
                  {isBn ? 'পিমা কৃত্রিম প্রদর্শনী' : 'Pima synthetic demonstration'}
                </td>
                <td className="py-3.5 px-3.5 font-mono">Historical Research Model</td>
                <td className="py-3.5 px-3.5">
                  {isBn
                    ? '৭৬৮ নারী (ফিনিক্স, যুক্তরাষ্ট্র), বয়স ২১–৮১'
                    : '768 Phoenix-area women, ages 21–81'}
                </td>
                <td className="py-3.5 px-3.5">
                  <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 font-bold">
                    Restricted
                  </span>
                </td>
                <td className="py-3.5 px-3.5 font-mono">
                  {isBn ? 'আলাদা লজিস্টিক গবেষণায় AP ০.৭১৬৬, ব্রায়ার ০.১৬২৭। আসল ৮৭.৬৬% দাবি বাতিল।' : 'Separate logistic study: AP 0.7166, Brier 0.1627. Original 87.66% claim invalid.'}
                </td>
                <td className="py-3.5 px-3.5">
                  {isBn
                    ? 'শুধু সার্ভারে রাখা কৃত্রিম উদাহরণ। ব্যক্তিগত পরিমাপ নেওয়া হয় না।'
                    : 'Only server-controlled synthetic profiles can be run. Personal screening is closed.'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </ClinicalCard>

      {/* 4. READER LENS SWITCHER */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-wrap items-center justify-between gap-3 shadow-clinical-xs">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#12304A] uppercase tracking-wider">
          <Stethoscope className="w-4 h-4 text-[#0D9488]" />
          <span>
            {isBn ? 'পাঠকের দৃষ্টিভঙ্গি ফিল্টার:' : 'Filter Evaluation Interpretation By Reader:'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', en: 'Complete View (All)', bn: 'পূর্ণাঙ্গ ভিউ (সবাই)' },
            { id: 'patient', en: 'Patient & Family Lens', bn: 'রোগী ও পরিবারের ভাষা' },
            { id: 'clinician', en: 'Clinician Triage Lens', bn: 'চিকিৎসকের ক্লিনিক্যাল ভিউ' },
            { id: 'auditor', en: 'ML & Ethics Auditor Lens', bn: 'এমএল ও এথিক্স অডিটর ভিউ' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLens(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                lens === item.id
                  ? 'bg-[#12304A] text-white'
                  : 'bg-[#F6F9FC] text-[#475569] hover:bg-[#E2E8F0]'
              }`}
            >
              {isBn ? item.bn : item.en}
            </button>
          ))}
        </div>
      </div>

      {/* 5. LOCKED-TEST MODEL CARDS (DIABD & CLEVELAND) */}
      {data && (
        <>
          <div id="eval-models" className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <PathwayModelCard
              badge={isBn ? 'বাংলাদেশ নন-ল্যাব ডায়াবেটিস স্ক্রিনিং' : 'Bangladesh Non-Lab Diabetes Triage'}
              title={`DiaBD · ${data.diabetes.model}`}
              trainedOn={
                isBn
                  ? 'পরিষ্কার করা DiaBD ৫,১১৯ সারি (বয়স ২১–৮০, পজিটিভ ৩২৪ বা ৬.৩%)। প্রকাশিত প্রবন্ধে ৬৩টি ইউনিয়নের উল্লেখ থাকলেও CSV-তে সাইট কলাম নেই এবং স্যাম্পলিং ফ্রেম স্বাধীনভাবে যাচাইকৃত নয়। এটি জাতীয় জরিপ নয় এবং রোগ নির্ণয় নয়।'
                  : data.diabetes.trained_on
              }
              extra={
                isBn
                  ? `ট্রেন: ${data.diabetes.train_rows} · লকড টেস্ট: ${data.diabetes.clinical.test_rows} · কাটঅফ: ${data.diabetes.threshold} · আনক্যালিব্রেটেড স্ক্রিনিং স্কোর`
                  : `Train: ${data.diabetes.train_rows} · Locked test: ${data.diabetes.clinical.test_rows} · Cutoff: ${data.diabetes.threshold} · Uncalibrated screening index`
              }
              metrics={data.diabetes.test_metrics}
              clinical={data.diabetes.clinical}
              threshold={data.diabetes.threshold}
              lens={lens}
              isBn={isBn}
              t={t}
              extraFooter={
                <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
                  {/* Accuracy Paradox Visual Explanation */}
                  <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#92400E]">
                      {isBn
                        ? 'কেন ৬৯.০% অ্যাকুরেসি ৯৩.৭% "সবাইকে সুস্থ বলা" মডেলের চেয়ে নৈতিকভাবে উত্তম?'
                        : 'Why 69.0% Screening Accuracy Is Ethically Safer Than a 93.7% "Always-No" Model'}
                    </p>
                    <p className="text-xs text-[#78350F] leading-relaxed">
                      {isBn
                        ? 'টেস্ট সেটে মাত্র ৬.৩% (৬৫/১,০২৪) পজিটিভ। কোনো অলস মডেল যদি সবাইকে "ডায়াবেটিস নেই" বলে, তার অ্যাকুরেসি হবে ৯৩.৭%—কিন্তু সে ৬৫ জন অসুস্থ মানুষের মধ্যে ০ জনকে ধরবে! রক্ত পরীক্ষা ছাড়া প্রাথমিক স্ক্রিনিংয়ে ৩৮ জনকে (৫৮.৫%) শনাক্ত করতে গিয়ে ২৯০টি ভুল অ্যালার্ম মেনে নেওয়া হয়েছে, যা একটি সচেতন নৈতিক ট্রেড-অফ। তবে ২১–৪০ বছর বয়সীদের ট্রেনিং আউট-অব-ফোল্ড রিকল কম (~৩২.১%), তাই তরুণদের ক্ষেত্রে বাড়তি সতর্কতা জরুরি।'
                        : 'Because only 6.3% (65/1,024) of test rows have the diabetes label, a trivial model that tells everyone "No" achieves 93.7% accuracy while catching 0 of 65 cases! Accepting 290 false alarms (which only lead to a low-cost blood test) to catch 38 of 65 cases without lab equipment is a deliberate ethical screening trade-off. Note: training out-of-fold recall in younger adults (ages 21–40) is lower (~32.1%).'}
                    </p>
                  </div>

                  {/* Feature Governance: Included vs Excluded */}
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 text-xs">
                    <p className="font-extrabold text-[#12304A]">
                      {isBn
                        ? 'লিকেজ প্রতিরোধে ফিচার নির্বাচন নীতি:'
                        : 'Leakage-Preventive Feature Governance:'}
                    </p>
                    <p className="text-[#334155]">
                      <strong>{isBn ? 'ব্যবহৃত ৮টি নন-ল্যাব ইনপুট:' : 'Included non-lab inputs (8):'}</strong>{' '}
                      <span className="font-mono">{(data.diabetes.features || []).join(', ')}</span>
                    </p>
                    {(data.diabetes.excluded_inputs || []).length > 0 && (
                      <p className="text-rose-800">
                        <strong>
                          {isBn ? 'নৈতিকভাবে বাদ দেওয়া কলাম (৬):' : 'Ethically excluded columns (6):'}
                        </strong>{' '}
                        <span className="font-mono">{data.diabetes.excluded_inputs.join(', ')}</span> —{' '}
                        {data.diabetes.exclusion_reason}
                      </p>
                    )}
                  </div>
                </div>
              }
            />

            <PathwayModelCard
              badge={isBn ? 'ঐতিহাসিক কার্ডিয়াক রেফারেল মডেল' : 'Historical Cardiac Referral Model'}
              title={
                isBn ? `ক্লিভল্যান্ড · ${data.cardio.model}` : `Cleveland · ${data.cardio.model}`
              }
              trainedOn={
                isBn
                  ? 'যুক্তরাষ্ট্রের ক্লিভল্যান্ড ক্লিনিকের ঐতিহাসিক ক্যাথেটারাইজেশন রেফারেল দল (১৯৮৪, বয়স ২৯–৭৭)। এটি হাসপাতালের কার্ডিয়াক রেফারেল রোগীদের ডেটা—বাংলাদেশের সাধারণ মানুষের কমিউনিটি স্ক্রিনিং নয়।'
                  : `${data.cardio.trained_on} (1984 catheterization cohort, ages 29–77). Referral hospital patients — not general-population or Bangladesh community screening.`
              }
              extra={
                isBn
                  ? `মোট: ${data.cardio.rows} · ট্রেন: ${data.cardio.train_rows} · লকড টেস্ট: ${data.cardio.test_rows} সারি`
                  : `Total: ${data.cardio.rows} · Train: ${data.cardio.train_rows} · Locked test: ${data.cardio.test_rows} rows`
              }
              metrics={data.cardio.test_metrics}
              clinical={data.cardio.clinical}
              threshold="0.50"
              lens={lens}
              isBn={isBn}
              t={t}
              extraFooter={
                <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
                  <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 text-xs text-[#334155]">
                    <p className="font-extrabold text-[#12304A]">
                      {isBn
                        ? 'ছোট টেস্ট স্যাম্পল (n = 60) ও স্পেকট্রাম বায়াস সতর্কতা:'
                        : 'Small-Sample Uncertainty (n = 60) & Spectrum Bias Disclosure:'}
                    </p>
                    <p className="leading-relaxed">
                      {isBn
                        ? 'লকড টেস্টে ৬০ জনের মধ্যে ৫৫টি সঠিক (০ ভুল অ্যালার্ম, ৫ জন মিস)। কিন্তু মাত্র ৬০ সারির টেস্টে ৯৫% উইলসন কনফিডেন্স ইন্টারভ্যাল বেশ প্রশস্ত (সেনসিটিভিটি ৬৪.৪%–৯২.১%)। এছাড়া এতে স্ট্রেস-টেস্ট ও ফ্লুরোস্কোপি কলাম রয়েছে যা সাধারণ মানুষের কাছে থাকে না—অনুমান করে কোনো সংখ্যা বসানো নিষিদ্ধ।'
                        : 'While the 60-row locked test achieved 55/60 correct (0 false positives, 5 missed cases), the 95% Wilson interval on sensitivity spans 64.4%–92.1% due to small sample size. Furthermore, exercise-ECG and fluoroscopy inputs come from cardiac workups — users must never guess unmeasured clinical codes.'}
                    </p>
                    {data.cardio.compared_with && (
                      <p className="text-[11px] font-mono text-[#64748B] pt-1">
                        {isBn ? 'পূর্ববর্তী র‍্যান্ডম ফরেস্টের সাথে তুলনা:' : 'Compared against prior RandomForest:'}{' '}
                        Acc {pct(data.cardio.compared_with.accuracy)} · Recall{' '}
                        {pct(data.cardio.compared_with.recall)} · ROC-AUC{' '}
                        {data.cardio.compared_with.roc_auc}
                      </p>
                    )}
                  </div>
                </div>
              }
            />
          </div>

          {/* 6. THREE ETHICAL FORENSICS CASE STUDIES */}
          <div id="eval-forensics" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Case Study 1: Pima Leakage Quarantine */}
            <ClinicalCard
              accent="navy"
              title={
                isBn
                  ? 'কেস স্টাডি ১: পিমা ৮৭.৬৬% ডেটা লিকেজ বর্জন'
                  : 'Forensic Audit 1: Pima 87.66% Label-Leakage Quarantine'
              }
              icon={XCircle}
            >
              <div className="space-y-3 text-xs text-[#334155] leading-relaxed">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                  {isBn ? 'প্রদর্শনী থেকে বাতিল (Quarantined)' : 'Quarantined from Performance Claims'}
                </span>
                <p>
                  {isBn
                    ? 'পুরোনো একটি পাইপলাইনে ডায়াবেটিস আছে কি নেই (Target Label) তা আগে দেখে শূন্য ইনসুলিন মান পূরণ করা হয়েছিল। এর ফলে মডেলটি কৃত্রিমভাবে ৮৭.৬৬% অ্যাকুরেসি দেখাত, যা বাস্তবে নতুন রোগীর ক্ষেত্রে অকার্যকর।'
                    : 'An earlier Pima notebook imputed missing zero-insulin rows using class-conditional medians (peeking at the diabetes outcome label). That target leakage inflated apparent accuracy to 87.66%.'}
                </p>
                {pimaAudit && (
                  <EvidenceDetails
                    badge={isBn ? 'লিকেজ-মুক্ত বেঞ্চমার্ক' : 'Clean OOF Metrics'}
                    label={isBn ? 'লিকেজ-মুক্ত ৫-ফোল্ড OOF ফলাফল দেখুন' : 'Inspect leakage-free 5-fold OOF audit numbers'}
                  >
                    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 font-mono space-y-1 text-[11px]">
                      <p>Cohort: {pimaAudit.cohort}</p>
                      <p>
                        Rows: {pimaAudit.raw_rows} ({pimaAudit.positives} pos)
                      </p>
                      <p className="text-emerald-800 font-bold">
                        Clean 5-fold OOF ({pimaAudit.train_oof_rows} train rows): PR-AUC{' '}
                        {pimaAudit.leakage_free_oof_pr_auc} · Brier {pimaAudit.leakage_free_oof_brier}
                      </p>
                    </div>
                  </EvidenceDetails>
                )}
              </div>
            </ClinicalCard>

            {/* Case Study 2: Pabna Hospital Dataset Mismatch */}
            <ClinicalCard
              accent="teal"
              title={
                isBn
                  ? 'কেস স্টাডি ২: পাবনা হাসপাতাল ডেটাসেট (৪৬৫ নারী) স্কোর না করার কারণ'
                  : 'Forensic Audit 2: Why Pabna Hospital (465 Women) Was Not Scored'
              }
              icon={FileWarning}
            >
              <div className="space-y-3 text-xs text-[#334155] leading-relaxed">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold">
                  {isBn ? 'ভুয়া বাংলাদেশ ভ্যালিডেশন প্রতিরোধ' : 'Refused Invalid Cross-Scoring'}
                </span>
                <p>
                  {isBn
                    ? 'বাংলাদেশের পাবনা ডায়াবেটিস হাসপাতালের ৪৬৫ নারীর পাবলিক টেবিলটিতে বর্তমান মডেল চালানো হয়নি, কারণ এর পরিমাপের একক সম্পূর্ণ ভিন্ন—জোর করে চালালে একটি বানোয়াট বাংলাদেশ অ্যাকুরেসি তৈরি হতো:'
                    : pabna?.reason}
                </p>
                {pabna?.mismatches && (
                  <EvidenceDetails
                    tone="amber"
                    badge={isBn ? 'ইউনিট অমিল তালিকা' : 'Unit Mismatches'}
                    label={isBn ? 'পাবনা টেবিলের কলাম ও একক অমিলগুলো দেখুন' : 'Inspect column & measurement unit mismatches'}
                  >
                    <ul className="space-y-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 text-[11px]">
                      {Object.entries(pabna.mismatches).map(([col, msg]) => (
                        <li key={col}>
                          <strong className="font-mono text-[#12304A]">{col}:</strong> {msg}
                        </li>
                      ))}
                    </ul>
                  </EvidenceDetails>
                )}
              </div>
            </ClinicalCard>

            {/* Case Study 3: WHO Chart & Pre-Registered Rules */}
            <ClinicalCard
              accent="navy"
              title={
                isBn
                  ? 'কেস স্টাডি ৩: WHO দক্ষিণ এশিয়া চার্ট (৭০০/৭০০ ঘর যাচাই)'
                  : 'Forensic Audit 3: WHO South Asia Chart & Pre-Registered Protocol'
              }
              icon={CheckCircle2}
            >
              <div className="space-y-3 text-xs text-[#334155] leading-relaxed">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] font-bold">
                  {isBn ? 'টেবিল মিল ≠ মডেল অ্যাকুরেসি' : 'Lookup Consistency ≠ Predictive Accuracy'}
                </span>
                <p>
                  {isBn
                    ? `WHO দক্ষিণ এশিয়া নন-ল্যাবরেটরি চার্ট কোনো মেশিন লার্নিং মডেল নয়। অডিটে ${whoAudit?.tested_cells || 700}টি ঘরের মধ্যে ${whoAudit?.matched_cells || 700}টি ঘরই প্রকাশিত চার্টের সাথে শতভাগ মিলেছে—যার অর্থ কোডিং নির্ভুল, কিন্তু এটি বাংলাদেশি রোগীর ওপর ক্লিনিক্যাল ভ্যালিডেশন নয়।`
                    : `The WHO South Asia chart is a deterministic table lookup, not a trained ML model. Matching ${whoAudit?.matched_cells || 700} of ${whoAudit?.tested_cells || 700} cells proves implementation fidelity, not clinical prediction accuracy.`}
                </p>
                {(data.diabetes.workflow || []).length > 0 && (
                  <EvidenceDetails
                    tone="teal"
                    badge={isBn ? '৬-ধাপের প্রোটোকল' : '6-Step Protocol'}
                    label={
                      isBn
                        ? 'DiaBD ৬-ধাপের লিকেজ-মুক্ত মূল্যায়ন প্রোটোকল দেখুন'
                        : 'Inspect DiaBD 6-step leakage-free evaluation protocol'
                    }
                  >
                    <ol className="list-decimal pl-4 space-y-1 text-[11px]">
                      {data.diabetes.workflow.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                  </EvidenceDetails>
                )}
              </div>
            </ClinicalCard>
          </div>

          {/* 7. SELECTION RULES & CRYPTOGRAPHIC SHA-256 ARTIFACT LINEAGE */}
          <ClinicalCard
            id="eval-lineage"
            accent="teal"
            title={
              isBn
                ? 'প্রি-রেজিস্টার্ড মডেল নির্বাচন নিয়ম ও SHA-256 আর্টিফ্যাক্ট হ্যাশ'
                : 'Pre-Registered Selection Rules & Cryptographic Artifact Lineage'
            }
            subtitle={
              isBn
                ? 'মডেল ফাইলগুলো অপরিবর্তিত আছে তা যাচাই করার জন্য লাইভ SHA-256 চেকসাম'
                : 'Verifiable SHA-256 hashes proving zero unauthorized tampering with baseline model weights'
            }
            icon={Lock}
          >
            <div className="space-y-4 text-xs text-[#334155]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-1.5">
                  <p className="font-extrabold text-[#12304A]">
                    {isBn ? 'DiaBD নির্বাচন নিয়ম:' : 'DiaBD Pre-Registered Rule:'}
                  </p>
                  <p>{data.diabetes.selection_rule}</p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-1.5">
                  <p className="font-extrabold text-[#12304A]">
                    {isBn ? 'ক্লিভল্যান্ড নির্বাচন নিয়ম:' : 'Cleveland Pre-Registered Rule:'}
                  </p>
                  <p>{data.cardio.selection_rule}</p>
                </div>
              </div>

              {(data.lineage || []).length > 0 && (
                <EvidenceDetails
                  tone="teal"
                  badge="SHA-256"
                  label={
                    isBn
                      ? 'সকল পাথওয়ের লাইভ SHA-256 আর্টিফ্যাক্ট হ্যাশ সারণি দেখুন'
                      : 'Inspect live SHA-256 cryptographic artifact hash table'
                  }
                >
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F6F9FC] text-[#475569] uppercase font-bold">
                          <th className="py-2.5 px-3">{isBn ? 'পথ' : 'Pathway'}</th>
                          <th className="py-2.5 px-3">{isBn ? 'আর্টিফ্যাক্ট ফাইল' : 'Artifact Path'}</th>
                          <th className="py-2.5 px-3">SHA-256</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] font-mono text-[11px]">
                        {data.lineage.map((item) => (
                          <tr key={item.id}>
                            <td className="py-2.5 px-3 font-sans font-bold text-[#12304A]">
                              {item.label}
                            </td>
                            <td className="py-2.5 px-3 text-[#475569]">{item.artifact}</td>
                            <td className="py-2.5 px-3 break-all text-[#0F766E]">
                              {item.artifact_sha256 || (isBn ? 'প্রযোজ্য নয় (চার্ট লুকআপ)' : 'N/A (Deterministic chart lookup)')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </EvidenceDetails>
              )}
            </div>
          </ClinicalCard>
        </>
      )}
    </PageContainer>
  );
}

export default ModelEvaluation;
