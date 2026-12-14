import DiaBDAgeEvidence from '../components/DiaBDAgeEvidence';
import EvidenceDetails from '../components/ui/EvidenceDetails';
import React, { useEffect, useState } from 'react';

import { Printer, Activity, HeartPulse, AlertTriangle } from 'lucide-react';

import { Link, useLocation } from 'react-router-dom';
import API, { getApiError } from '../services/api';

import ShapChart from '../components/ShapChart';

import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

import PageContainer from '../components/ui/PageContainer';

import SectionHeader from '../components/ui/SectionHeader';

import ClinicalCard from '../components/ui/ClinicalCard';

import ClinicalInput from '../components/ui/ClinicalInput';

import ClinicalSelect from '../components/ui/ClinicalSelect';

import StatusBadge from '../components/ui/StatusBadge';

import MedicalButton from '../components/ui/MedicalButton';

import AlertBanner from '../components/ui/AlertBanner';



const TONE = {

  high: {

    shell: 'bg-[#FEF2F2] border-[#FECACA]',

    title: 'text-[#991B1B]',

    bar: 'bg-[#DC2626]',

  },

  moderate: {

    shell: 'bg-[#FFFBEB] border-[#FDE68A]',

    title: 'text-[#92400E]',

    bar: 'bg-[#D97706]',

  },

  low: {

    shell: 'bg-[#F0FDF4] border-[#BBF7D0]',

    title: 'text-[#15803D]',

    bar: 'bg-[#15803D]',

  },

};



const FEATURE_KEY = {

  age: 'ageLabel',

  sex: 'bdSex',

  bmi: 'bdBmi',

  systolic_bp: 'bdSystolic',

  diastolic_bp: 'bdDiastolic',

  family_diabetes: 'bdFamily',

  pulse_pressure: 'bdGap',

  high_bp: 'bdHighBp',

};



function chartTone(band) {

  if (band === 'under_5' || band === '5_to_10') return 'low';

  if (band === '10_to_20') return 'moderate';

  return 'high';

}



function riskLabel(key, t) {

  if (key === 'high') return t('bdRiskHigh');

  if (key === 'moderate') return t('bdRiskModerate');

  return t('bdRiskLow');

}

export function toBnDigits(value) {
  return String(value).replace(/\d/g, (digit) => '০১২৩৪৫৬৭৮৯'[Number(digit)]);
}

export function resolveBdThresholdDisplay(diabetesResult) {
  const rawPct = diabetesResult?.threshold_percent;
  if (rawPct === null || rawPct === undefined || rawPct === '' || typeof rawPct === 'boolean') {
    return null;
  }
  const pct = Number(rawPct);
  if (!Number.isFinite(pct) || pct <= 0 || pct >= 100) {
    return null;
  }
  const pctEn = Number.isInteger(pct) ? String(pct) : pct.toFixed(1);
  const decEn = (pct / 100).toFixed(2);
  return {
    pct,
    pctEn,
    decEn,
    pctBn: toBnDigits(pctEn),
    decBn: toBnDigits(decEn),
  };
}

export function formatBdCutoffNotice(diabetesResult, isBn) {
  const info = resolveBdThresholdDisplay(diabetesResult);
  if (!info) {
    return isBn
      ? 'মডেলটির স্ক্রিনিং কাটঅফ সংবেদনশীলতা সর্বোচ্চ রাখার উদ্দেশ্যে নির্ধারিত। উচ্চ স্কোর কোনো রোগনির্ণয় নয়, বরং রেজিস্টার্ড চিকিৎসকের মাধ্যমে FPG বা HbA1c পরীক্ষার সুপারিশ।'
      : 'Screening cutoff configured to optimize sensitivity for population screening. Elevated scores indicate a recommendation for formal diagnostic lab evaluation, not an absolute disease probability.';
  }
  return isBn
    ? `মডেলটির সিদ্ধান্ত সীমা ${info.pctBn}% (${info.decBn} কাটঅফ) সংবেদনশীলতা সর্বোচ্চ রাখার উদ্দেশ্যে নির্ধারিত। উচ্চ স্কোর কোনো রোগনির্ণয় নয়, বরং রেজিস্টার্ড চিকিৎসকের মাধ্যমে FPG বা HbA1c পরীক্ষার সুপারিশ।`
    : `Threshold set at ${info.pctEn}% (${info.decEn} cutoff) to optimize sensitivity for population screening. Elevated scores indicate a recommendation for formal diagnostic lab evaluation, not an absolute disease probability.`;
}

export function formatBdFlagSummary(diabetesResult, isBn, t) {
  const info = resolveBdThresholdDisplay(diabetesResult);
  if (!info) {
    if (diabetesResult?.flagged) {
      return isBn ? 'স্ক্রিনিং কাটঅফে বা তার উপরে' : 'At or above the configured screening cutoff';
    }
    return isBn ? 'স্ক্রিনিং কাটঅফের নিচে' : 'Under the configured screening cutoff';
  }
  const template = diabetesResult?.flagged ? t('bdFlagYes') : t('bdFlagNo');
  return template.replace('{cutoff}', isBn ? info.pctBn : info.pctEn);
}



export const SYNTHETIC_DEMO_BANNER = 'Synthetic Demo Data — Not a Real Patient';

export const SYNTHETIC_DIABD_PRESETS = {
  low: {
    age: '29',
    sex: 'female',
    bmi: '21.8',
    systolic_bp: '114',
    diastolic_bp: '74',
    family_diabetes: '0',
  },
  elevated: {
    age: '56',
    sex: 'male',
    bmi: '29.4',
    systolic_bp: '148',
    diastolic_bp: '94',
    family_diabetes: '1',
  },
};

export const SYNTHETIC_WHO_CVD_PRESETS = {
  low: {
    age: '44',
    sex: 'female',
    smoker: '0',
    systolic_bp: '118',
    bmi: '22.5',
    prior_cvd: '0',
  },
  elevated: {
    age: '62',
    sex: 'male',
    smoker: '1',
    systolic_bp: '168',
    bmi: '29.0',
    prior_cvd: '0',
  },
};

export function applySyntheticDiabetesPreset(currentState, presetKey) {
  const preset = SYNTHETIC_DIABD_PRESETS[presetKey];
  if (!preset) return currentState;
  return { ...currentState, ...preset };
}

export function applySyntheticCvdPreset(currentState, presetKey) {
  const preset = SYNTHETIC_WHO_CVD_PRESETS[presetKey];
  if (!preset) return currentState;
  return { ...currentState, ...preset };
}

function BangladeshScreen() {

  const { lang, t } = useLanguage();
  const { user } = useAuth();

  const isBn = lang === 'bn';

  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#who-chart') document.getElementById('who-chart')?.focus();
  }, [hash]);

  const [diabetes, setDiabetes] = useState({

    age: '',

    sex: '',

    bmi: '',

    systolic_bp: '',

    diastolic_bp: '',

    family_diabetes: '',

    consent: false,

  });

  const [cvd, setCvd] = useState({

    age: '',

    sex: '',

    smoker: '',

    systolic_bp: '',

    bmi: '',

    prior_cvd: '',

    consent: false,

  });

  const [diabetesResult, setDiabetesResult] = useState(null);

  const [cvdResult, setCvdResult] = useState(null);

  const [diabetesError, setDiabetesError] = useState('');

  const [cvdError, setCvdError] = useState('');

  const [diabetesLoading, setDiabetesLoading] = useState(false);

  const [cvdLoading, setCvdLoading] = useState(false);



  const pressureClash =

    diabetes.systolic_bp !== '' &&

    diabetes.diastolic_bp !== '' &&

    Number(diabetes.diastolic_bp) >= Number(diabetes.systolic_bp);

  const priorStopsChart = cvd.prior_cvd === '1';



  const editDiabetes = (patch) => {

    setDiabetes((current) => ({ ...current, ...patch }));

    setDiabetesResult(null);

  };

  const selectDiabetesPreset = (presetKey) => {
    setDiabetes((current) => applySyntheticDiabetesPreset(current, presetKey));
    setDiabetesError('');
    setDiabetesResult(null);
  };



  const editCvd = (patch) => {

    setCvd((current) => ({ ...current, ...patch }));

    setCvdResult(null);

  };

  const selectCvdPreset = (presetKey) => {
    setCvd((current) => applySyntheticCvdPreset(current, presetKey));
    setCvdError('');
    setCvdResult(null);
  };



  const runDiabetes = async (event) => {

    event.preventDefault();

    setDiabetesError('');

    setDiabetesResult(null);

    if (pressureClash) {

      setDiabetesError(t('bdBpOrder'));

      return;

    }

    setDiabetesLoading(true);

    try {

      const response = await API.post('/api/bangladesh/diabetes', {

        age: Number(diabetes.age),

        sex: diabetes.sex,

        bmi: Number(diabetes.bmi),

        systolic_bp: Number(diabetes.systolic_bp),

        diastolic_bp: Number(diabetes.diastolic_bp),

        family_diabetes: Number(diabetes.family_diabetes),

        screening_consent: diabetes.consent,
        consent_language: lang,

      });

      setDiabetesResult(response.data);

    } catch (err) {

      setDiabetesError(getApiError(err, 'The screening did not run.'));

    } finally {

      setDiabetesLoading(false);

    }

  };



  const runCvd = async (event) => {

    event.preventDefault();

    setCvdError('');

    setCvdResult(null);

    if (priorStopsChart) {

      setCvdError(t('bdPriorStop'));

      return;

    }

    setCvdLoading(true);

    try {

      const response = await API.post('/api/bangladesh/cvd', {

        age: Number(cvd.age),

        sex: cvd.sex,

        smoker: Number(cvd.smoker),

        systolic_bp: Number(cvd.systolic_bp),

        bmi: Number(cvd.bmi),

        prior_cvd: Number(cvd.prior_cvd),

        screening_consent: cvd.consent,
        consent_language: lang,

      });

      setCvdResult(response.data);

    } catch (err) {

      setCvdError(getApiError(err, 'The chart did not run.'));

    } finally {

      setCvdLoading(false);

    }

  };



  const diabetesToneKey = diabetesResult?.risk_key || 'low';

  const diabetesTone = TONE[diabetesToneKey] || TONE.low;

  const heartToneKey = chartTone(cvdResult?.band);

  const heartTone = TONE[heartToneKey] || TONE.low;

  const shapFeatures = (diabetesResult?.shap || []).map((item) => ({

    ...item,

    feature: t(FEATURE_KEY[item.feature] || item.feature),

  }));



  return (

    <PageContainer className="space-y-6 py-8">

      <SectionHeader

        badge={isBn ? 'স্থানীয় গবেষণা প্রদর্শনী · কৃত্রিম উদাহরণ ব্যবহার করুন' : 'Local research demonstration · use synthetic examples'}

        title={t('bdTitle')}

        subtitle={t('bdLead')}

      />



      {!user && (
        <AlertBanner tone="warning" title={t('bdOneLine')}>

          <p>
            {isBn
              ? 'সাইন-ইন করা থাকলে আপনার DiaBD ও WHO স্ক্রিনিং ফলাফল স্বয়ংক্রিয়ভাবে আপনার পেশেন্ট ড্যাশবোর্ডে সংরক্ষিত হবে; গেস্ট অবস্থায় কেবল স্ক্রিনে দেখানো হয়। এটি কোনো রোগনির্ণয় নয়।'
              : 'When signed in, your Bangladesh DiaBD and WHO chart results are automatically saved to your Patient Dashboard history. Guest checks stay screen-only and are not saved.'}
          </p>

        </AlertBanner>
      )}



      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {/* BANGLADESH DIABD DIABETES FORM */}

        <ClinicalCard accent="navy">

          <form onSubmit={runDiabetes} className="space-y-5">

            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-[#12304A]">{t('bdDiabetesTitle')}</h2>
                </div>
                <p className="text-xs font-semibold text-[#0F766E]">
                  {isBn
                    ? '৬টি বাহ্যিক পরিমাপ থেকে আনক্যালিব্রেটেড স্ক্রিনিং সূচক (০–১০০) · রোগ নির্ণয় নয়'
                    : 'Uncalibrated screening index (0–100) from 6 non-invasive measurements · Not a diagnosis'}
                </p>
              </div>
              <StatusBadge tone="info" size="sm" label="DiaBD · TreeSHAP" />
            </div>

            <DiaBDAgeEvidence isBn={isBn} />

            <EvidenceDetails
              tone="teal"
              badge={isBn ? 'কোহর্ট ও পদ্ধতি' : 'Cohort & Method'}
              label={isBn ? 'DiaBD ডেটাসেটের উৎস ও স্ক্রিনিং সীমা পড়ুন' : 'Read DiaBD cohort scope & screening limitations'}
            >
              <p className="text-xs text-[#475569] leading-relaxed">{t('bdDiabetesLimit')}</p>
            </EvidenceDetails>

            <div
              role="group"
              aria-label={SYNTHETIC_DEMO_BANNER}
              className="rounded-xl border border-dashed border-[#94A3B8] bg-[#F8FAFC] p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#334155]">
                  {SYNTHETIC_DEMO_BANNER}
                </span>
                <span className="text-[11px] text-[#64748B]">
                  {isBn
                    ? 'শুধুমাত্র প্রদর্শনের কাল্পনিক মান — স্বয়ংক্রিয়ভাবে সাবমিট হয় না'
                    : 'Illustrative demo inputs only — does not auto-submit'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="diabd-preset-low"
                  onClick={() => selectDiabetesPreset('low')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#CBD5E1] text-[#12304A] hover:bg-[#F1F5F9] transition cursor-pointer"
                >
                  {isBn ? 'সিন্থেটিক ডেমো: নিম্ন প্রোফাইল' : 'Synthetic Preset: Low'}
                </button>
                <button
                  type="button"
                  data-testid="diabd-preset-elevated"
                  onClick={() => selectDiabetesPreset('elevated')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#CBD5E1] text-[#12304A] hover:bg-[#F1F5F9] transition cursor-pointer"
                >
                  {isBn ? 'সিন্থেটিক ডেমো: উচ্চতর প্রোফাইল' : 'Synthetic Preset: Elevated'}
                </button>
              </div>
            </div>



            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <ClinicalInput

                id="bd-diab-age"

                label={t('ageLabel')}

                type="number"

                inputMode="numeric"

                required

                min="21"

                max="80"

                unit={t('bdUnitYear')}

                normalRange="21 – 80"

                placeholder="21–80"

                value={diabetes.age}

                onChange={(e) => editDiabetes({ age: e.target.value })}

                hint={t('bdHintAge')}

              />



              <ClinicalSelect

                id="bd-diab-sex"

                label={t('bdSex')}

                required

                placeholder={t('genderSelect')}

                value={diabetes.sex}

                onChange={(e) => editDiabetes({ sex: e.target.value })}

                options={[

                  { value: 'female', label: t('genderFemale') },

                  { value: 'male', label: t('genderMale') },

                ]}

                hint={t('bdHintSex')}

              />



              <ClinicalInput

                id="bd-diab-bmi"

                label={t('bdBmi')}

                type="number"

                inputMode="decimal"

                required

                min="14"

                max="45"

                step="0.1"

                unit="kg/m²"

                normalRange="18.5 – 24.9"

                placeholder="14–45"

                value={diabetes.bmi}

                onChange={(e) => editDiabetes({ bmi: e.target.value })}

                hint={t('bdHintBmi')}

              />



              <ClinicalSelect

                id="bd-diab-family"

                label={t('bdFamily')}

                required

                placeholder={t('genderSelect')}

                value={diabetes.family_diabetes}

                onChange={(e) => editDiabetes({ family_diabetes: e.target.value })}

                options={[

                  { value: '0', label: t('bdNo') },

                  { value: '1', label: t('bdYes') },

                ]}

                hint={t('bdHintFamily')}

              />



              <ClinicalInput

                id="bd-diab-sys"

                label={t('bdSystolic')}

                type="number"

                inputMode="numeric"

                required

                min="80"

                max="220"

                unit="mmHg"

                normalRange="80 – 220"

                placeholder="e.g. 120"

                value={diabetes.systolic_bp}

                onChange={(e) => editDiabetes({ systolic_bp: e.target.value })}

                hint={t('bdHintSys')}

              />



              <ClinicalInput

                id="bd-diab-dia"

                label={t('bdDiastolic')}

                type="number"

                inputMode="numeric"

                required

                min="50"

                max="130"

                unit="mmHg"

                normalRange="50 – 130"

                placeholder="e.g. 80"

                value={diabetes.diastolic_bp}

                onChange={(e) => editDiabetes({ diastolic_bp: e.target.value })}

                hint={t('bdHintDia')}

                error={pressureClash ? t('bdBpOrder') : ''}

              />

            </div>



            {(diabetes.systolic_bp || diabetes.bmi || diabetes.age) && (

              <div className="flex flex-wrap gap-2 text-xs">

                {diabetes.age && (

                  <span className="px-2.5 py-1 rounded-full bg-[#F0F5FA] text-[#12304A] font-medium">

                    {diabetes.age} {t('bdUnitYear')}

                  </span>

                )}

                {diabetes.bmi && (

                  <span className="px-2.5 py-1 rounded-full bg-[#F0F5FA] text-[#12304A] font-medium">

                    BMI {diabetes.bmi}

                  </span>

                )}

                {diabetes.systolic_bp && diabetes.diastolic_bp && (

                  <span className="px-2.5 py-1 rounded-full bg-[#F0F5FA] text-[#12304A] font-mono font-semibold">

                    BP {diabetes.systolic_bp}/{diabetes.diastolic_bp} mmHg

                  </span>

                )}

              </div>

            )}



            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-sm text-[#12304A] cursor-pointer">

              <input

                type="checkbox"

                checked={diabetes.consent}

                onChange={(e) => setDiabetes({ ...diabetes, consent: e.target.checked })}

                className="mt-1 w-4 h-4 accent-[#0D9488]"

              />

              <span className="leading-relaxed">
                <span>{t('consentLabel')}</span>
                <span className="block mt-1 text-xs text-[#475569]">{t('consentNote')}</span>
              </span>

            </label>



            {diabetesError && (

              <AlertBanner tone="critical">

                <p>{diabetesError}</p>

              </AlertBanner>

            )}



            <MedicalButton

              type="submit"

              variant="primary"

              fullWidth

              loading={diabetesLoading}

              disabled={!diabetes.consent || diabetesLoading || pressureClash}

            >

              {diabetesLoading ? t('runningScreen') : t('bdRunDiabetes')}

            </MedicalButton>



            {diabetesResult && (

              <div

                role="region"

                aria-live="polite"

                className={`p-5 rounded-2xl border shadow-clinical-xs space-y-4 ${diabetesTone.shell}`}

              >

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs">
                  {diabetesResult.saved ? (
                    <>
                      <span className="font-bold text-emerald-700">
                        {isBn
                          ? '✓ আপনার পেশেন্ট ড্যাশবোর্ডে সংরক্ষিত হয়েছে'
                          : '✓ Saved to your Patient Dashboard history'}
                      </span>
                      <Link
                        to="/dashboard?section=records"
                        className="font-bold text-[#0F766E] hover:underline"
                      >
                        {isBn ? 'ড্যাশবোর্ডে দেখুন →' : 'View in Dashboard →'}
                      </Link>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-600">
                        {isBn
                          ? 'গেস্ট মোড — ফলাফল সংরক্ষিত হয়নি। ইতিহাস রাখতে সাইন ইন করুন।'
                          : 'Guest mode — result not saved. Sign in to keep screening history.'}
                      </span>
                      <Link to="/login" className="font-bold text-[#12304A] hover:underline">
                        {isBn ? 'সাইন ইন →' : 'Sign in →'}
                      </Link>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">

                      {t('bdScoreIndex')}

                    </p>

                    <p className={`text-3xl font-extrabold font-mono tabular-nums ${diabetesTone.title}`}>

                      {diabetesResult.screening_score_index ?? diabetesResult.probability_percent ?? '—'} / {isBn ? '১০০' : '100'}

                    </p>

                  </div>

                  <div className="text-right">

                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">

                      {t('bdScoreCategory')}

                    </p>

                    <StatusBadge

                      tone={diabetesToneKey}

                      label={riskLabel(diabetesResult.screening_risk_tier || diabetesResult.risk_key, t)}

                    />

                  </div>

                </div>



                <div className="h-2.5 bg-white rounded-full overflow-hidden border border-[#E2E8F0]">

                  <div

                    className={`h-full ${diabetesTone.bar}`}

                    style={{ width: `${Math.min(diabetesResult.screening_score_index ?? diabetesResult.probability_percent, 100)}%` }}

                  />

                </div>



                {/* Dedicated Clinical Calibration Notice */}

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-1.5">

                  <div className="flex items-center gap-1.5 font-bold text-amber-950">

                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />

                    <span>{isBn ? 'ক্লিনিক্যাল ক্যালিব্রেশন ও সংবেদনশীলতা সংক্রান্ত সতর্কতা' : 'Clinical Screening Calibration Notice'}</span>

                  </div>

                  <p className="leading-relaxed">

                    {t('bdCalibWarning')}

                  </p>

                  <p className="text-[11px] text-amber-800 leading-normal border-t border-amber-200/60 pt-1">

                    {formatBdCutoffNotice(diabetesResult, isBn)}

                  </p>

                </div>



                <p className="text-xs font-semibold text-[#12304A]">

                  {formatBdFlagSummary(diabetesResult, isBn, t)}

                </p>



                <p className="text-xs text-[#475569] leading-relaxed">

                  {diabetesResult.flagged ? t('bdExplainFlag') : t('bdExplainClear')}

                </p>



                <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">

                  <ShapChart localContribution shapPayload={shapFeatures} title={t('bdShapTitle')} />

                  <p className="text-[11px] text-[#64748B] mt-2">

                    {isBn

                      ? 'ট্রি-SHAP বৈশিষ্ট্য অবদান: এই মানগুলো স্ক্রিনিং স্কোরে প্রতিটি পরিমাপের আপেক্ষিক অবদান নির্দেশ করে, যা সরাসরি রোগের চিকিৎসা কারণ নয়।'

                      : 'TreeSHAP attribution: Values reflect relative feature contributions to the screening score compared to baseline, not causal clinical etiologies.'}

                  </p>

                </div>



                <div className="flex justify-end">

                  <MedicalButton

                    type="button"

                    variant="outline"

                    size="sm"

                    onClick={() => window.print()}

                    leftIcon={<Printer className="w-3.5 h-3.5" />}

                  >

                    {isBn ? 'প্রিন্ট রিপোর্ট' : 'Print Summary'}

                  </MedicalButton>

                </div>

              </div>

            )}

          </form>

        </ClinicalCard>



        {/* WHO SOUTH ASIA NON-LABORATORY CVD CHART */}

        <ClinicalCard accent="teal">

          <form id="who-chart" tabIndex={-1} aria-labelledby="who-chart-title" onSubmit={runCvd} className="space-y-5">

            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-5 h-5 text-[#0D9488]" aria-hidden="true" />
                  <h2 id="who-chart-title" className="text-lg font-bold text-[#12304A]">{t('bdCvdTitle')}</h2>
                </div>
                <p className="text-xs font-semibold text-[#0F766E]">
                  {isBn
                    ? 'প্রকাশিত নন-ল্যাব চার্ট খোঁজ (বয়স ৪০–৭৪) · পূর্বের হার্ট অ্যাটাক বা স্ট্রোক থাকলে প্রযোজ্য নয়'
                    : 'Published non-laboratory chart lookup (ages 40–74) · Excludes prior heart attack or stroke'}
                </p>
              </div>
              <StatusBadge tone="moderate" size="sm" label="WHO South Asia" />
            </div>

            <EvidenceDetails
              tone="teal"
              badge={isBn ? 'চার্টের নিয়ম' : 'Chart Scope'}
              label={isBn ? 'WHO দক্ষিণ এশিয়া চার্টের নিয়ম ও সীমা পড়ুন' : 'Read WHO South Asia chart eligibility & lookup rules'}
            >
              <p className="text-xs text-[#475569] leading-relaxed">{t('bdCvdLimit')}</p>
            </EvidenceDetails>

            <div
              role="group"
              aria-label={`${SYNTHETIC_DEMO_BANNER} (WHO CVD)`}
              className="rounded-xl border border-dashed border-[#94A3B8] bg-[#F8FAFC] p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#334155]">
                  {SYNTHETIC_DEMO_BANNER}
                </span>
                <span className="text-[11px] text-[#64748B]">
                  {isBn
                    ? 'শুধুমাত্র প্রদর্শনের কাল্পনিক মান — স্বয়ংক্রিয়ভাবে সাবমিট হয় না'
                    : 'Illustrative demo inputs only — does not auto-submit'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="who-cvd-preset-low"
                  onClick={() => selectCvdPreset('low')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#CBD5E1] text-[#12304A] hover:bg-[#F1F5F9] transition cursor-pointer"
                >
                  {isBn ? 'সিন্থেটিক ডেমো: নিম্ন প্রোফাইল' : 'Synthetic Preset: Low'}
                </button>
                <button
                  type="button"
                  data-testid="who-cvd-preset-elevated"
                  onClick={() => selectCvdPreset('elevated')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#CBD5E1] text-[#12304A] hover:bg-[#F1F5F9] transition cursor-pointer"
                >
                  {isBn ? 'সিন্থেটিক ডেমো: উচ্চতর প্রোফাইল' : 'Synthetic Preset: Elevated'}
                </button>
              </div>
            </div>



            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <ClinicalInput

                id="bd-cvd-age"

                label={t('ageLabel')}

                type="number"

                inputMode="numeric"

                required

                min="40"

                max="74"

                unit={t('bdUnitYear')}

                normalRange="40 – 74"

                placeholder="40–74"

                value={cvd.age}

                onChange={(e) => editCvd({ age: e.target.value })}

                hint={t('bdHintAgeChart')}

              />



              <ClinicalSelect

                id="bd-cvd-sex"

                label={t('heartSex')}

                required

                placeholder={t('genderSelect')}

                value={cvd.sex}

                onChange={(e) => editCvd({ sex: e.target.value })}

                options={[

                  { value: 'female', label: t('genderFemale') },

                  { value: 'male', label: t('genderMale') },

                ]}

                hint={t('bdHintSexChart')}

              />



              <ClinicalSelect

                id="bd-cvd-smoke"

                label={t('bdSmoke')}

                required

                placeholder={t('genderSelect')}

                value={cvd.smoker}

                onChange={(e) => editCvd({ smoker: e.target.value })}

                options={[

                  { value: '0', label: t('bdNo') },

                  { value: '1', label: t('bdYes') },

                ]}

                hint={t('bdHintSmoke')}

              />



              <ClinicalSelect

                id="bd-cvd-prior"

                label={t('bdPrior')}

                required

                placeholder={t('genderSelect')}

                value={cvd.prior_cvd}

                onChange={(e) => editCvd({ prior_cvd: e.target.value })}

                options={[

                  { value: '0', label: t('bdNo') },

                  { value: '1', label: t('bdYes') },

                ]}

                hint={t('bdHintPrior')}

                error={priorStopsChart ? t('bdPriorStop') : ''}

              />



              <ClinicalInput

                id="bd-cvd-sys"

                label={t('bdSystolic')}

                type="number"

                inputMode="numeric"

                required

                min="70"

                max="250"

                unit="mmHg"

                normalRange="70 – 250"

                placeholder="70–250"

                value={cvd.systolic_bp}

                onChange={(e) => editCvd({ systolic_bp: e.target.value })}

                hint={t('bdHintSysChart')}

              />



              <ClinicalInput

                id="bd-cvd-bmi"

                label={t('bdBmi')}

                type="number"

                inputMode="decimal"

                required

                min="14"

                max="60"

                step="0.1"

                unit="kg/m²"

                normalRange="18.5 – 24.9"

                placeholder="14–60"

                value={cvd.bmi}

                onChange={(e) => editCvd({ bmi: e.target.value })}

                hint={t('bdHintBmiChart')}

              />

            </div>



            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] text-sm text-[#12304A] cursor-pointer">

              <input

                type="checkbox"

                checked={cvd.consent}

                onChange={(e) => setCvd({ ...cvd, consent: e.target.checked })}

                className="mt-1 w-4 h-4 accent-[#0D9488]"

              />

              <span className="leading-relaxed">
                <span>{t('consentLabel')}</span>
                <span className="block mt-1 text-xs text-[#475569]">{t('consentNote')}</span>
              </span>

            </label>



            {cvdError && (

              <AlertBanner tone="critical">

                <p>{cvdError}</p>

              </AlertBanner>

            )}



            <MedicalButton

              type="submit"

              variant="secondary"

              fullWidth

              loading={cvdLoading}

              disabled={!cvd.consent || cvdLoading || priorStopsChart}

            >

              {cvdLoading ? t('runningScreen') : t('bdRunCvd')}

            </MedicalButton>



            {cvdResult && (

              <div

                role="region"

                aria-live="polite"

                className={`p-5 rounded-2xl border shadow-clinical-xs space-y-4 ${heartTone.shell}`}

              >

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-xs">
                  {cvdResult.saved ? (
                    <>
                      <span className="font-bold text-emerald-700">
                        {isBn
                          ? '✓ আপনার পেশেন্ট ড্যাশবোর্ডে সংরক্ষিত হয়েছে'
                          : '✓ Saved to your Patient Dashboard history'}
                      </span>
                      <Link
                        to="/dashboard?section=records"
                        className="font-bold text-[#0F766E] hover:underline"
                      >
                        {isBn ? 'ড্যাশবোর্ডে দেখুন →' : 'View in Dashboard →'}
                      </Link>
                    </>
                  ) : (
                    <>
                      <span className="text-slate-600">
                        {isBn
                          ? 'গেস্ট মোড — ফলাফল সংরক্ষিত হয়নি। ইতিহাস রাখতে সাইন ইন করুন।'
                          : 'Guest mode — result not saved. Sign in to keep screening history.'}
                      </span>
                      <Link to="/login" className="font-bold text-[#12304A] hover:underline">
                        {isBn ? 'সাইন ইন →' : 'Sign in →'}
                      </Link>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div>

                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">

                      {t('bdChartCell')}

                    </p>

                    <p className={`text-3xl font-extrabold font-mono tabular-nums ${heartTone.title}`}>

                      {cvdResult.chart_percent}%

                    </p>

                  </div>

                  <StatusBadge

                    tone={heartToneKey}

                    label={riskLabel(heartToneKey, t)}

                  />

                </div>



                <div className="grid grid-cols-5 gap-1.5">

                  {['under_5', '5_to_10', '10_to_20', '20_to_30', '30_or_more'].map((band) => (

                    <div

                      key={band}

                      className={`h-2.5 rounded-full ${

                        cvdResult.band === band

                          ? TONE[chartTone(band)].bar

                          : 'bg-white border border-[#E2E8F0]'

                      }`}

                    />

                  ))}

                </div>



                <p className="text-xs text-[#12304A] leading-relaxed">{t('bdExplainChart')}</p>

                <p className="text-[11px] text-[#64748B]">{t('bdChartPlain')}</p>

              </div>

            )}

          </form>

        </ClinicalCard>

      </div>

    </PageContainer>

  );

}



export default BangladeshScreen;

