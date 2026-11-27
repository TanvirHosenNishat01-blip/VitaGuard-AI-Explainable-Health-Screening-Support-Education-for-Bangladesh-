import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import SectionHeader from '../components/ui/SectionHeader';
import ClinicalCard from '../components/ui/ClinicalCard';
import MedicalButton from '../components/ui/MedicalButton';
import EvidenceDetails from '../components/ui/EvidenceDetails';

const profiles = [
  { id: 'example_a', en: 'Synthetic profile A · age 45', bn: 'কৃত্রিম উদাহরণ ক · বয়স ৪৫' },
  { id: 'example_b', en: 'Synthetic profile B · age 62', bn: 'কৃত্রিম উদাহরণ খ · বয়স ৬২' },
];

export default function CardioPredict() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [profile, setProfile] = useState(profiles[0].id);
  const [result, setResult] = useState(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);

  async function demonstrate(event) {
    event.preventDefault();
    setLoading(true);
    setFailed(false);
    setResult(null);
    try {
      const { data } = await API.post('/api/research/cleveland/demo', { profile_id: profile });
      if (data.profile_id !== profile || data.research_only !== true || data.saved !== false ||
          !Number.isFinite(data.demo_score) || data.demo_score < 0 || data.demo_score > 100) {
        throw new Error('Unexpected demonstration response');
      }
      setResult(data);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageContainer className="space-y-6 py-8 sm:py-12">
      <SectionHeader
        badge={bn ? 'শুধু গবেষণা প্রদর্শনী' : 'Research demonstration only'}
        title={bn ? 'ক্লিভল্যান্ড হৃদরোগ গবেষণার প্রদর্শনী' : 'Historical Cleveland Heart Research Demonstration'}
        subtitle={bn
          ? 'পুরোনো ক্লিভল্যান্ড মডেলটি কী ফল দেয় তা দেখতে সার্ভারে রাখা একটি কৃত্রিম উদাহরণ বেছে নিন। এই স্কোর রোগীর ইতিহাসে সংরক্ষিত হয় না।'
          : 'Choose a synthetic example stored on the server to see how the historical Cleveland model responds. The score stays out of patient records.'}
      />
      <ClinicalCard title={bn ? 'ব্যক্তিগত স্ক্রিনিং কেন বন্ধ' : 'Why personal screening is closed'} tone="warning" headingAs="h2">
        <p className="text-sm leading-relaxed text-slate-700">{bn
          ? 'গবেষণায় হৃদযন্ত্রের ক্যাথেটার পরীক্ষা করতে পাঠানো রোগীদের তথ্য ছিল। সাধারণ জনগোষ্ঠীর ব্যক্তিগত ঝুঁকি নির্ধারণে এই মডেল স্বাধীনভাবে যাচাই করা হয়নি।'
          : 'The study involved patients referred for catheterization. Independent evidence has not established how the model performs in general-population screening.'}</p>
      </ClinicalCard>
      <ClinicalCard accent="navy">
        <form onSubmit={demonstrate} className="space-y-4">
          <fieldset disabled={loading} className="space-y-3">
            <legend className="text-base font-bold text-[#12304A]">{bn ? 'কৃত্রিম উদাহরণ বেছে নিন' : 'Choose a synthetic profile'}</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {profiles.map(item => {
                const active = item.id === profile;
                return (
                  <label
                    key={item.id}
                    className={`flex min-h-12 items-center gap-3 rounded-xl border p-3.5 text-sm font-semibold transition cursor-pointer ${
                      active
                        ? 'border-[#0D9488] bg-[#F0FDFA] text-[#12304A] shadow-clinical-xs'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:bg-white hover:border-[#CBD5E1]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="profile"
                      value={item.id}
                      checked={active}
                      className="w-4 h-4 accent-[#0D9488]"
                      onChange={() => { setProfile(item.id); setResult(null); setFailed(false); }}
                    />
                    <span>{bn ? item.bn : item.en}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <MedicalButton type="submit" disabled={loading}>{loading
            ? (bn ? 'চলছে…' : 'Running…') : (bn ? 'প্রদর্শনী চালান' : 'Run demonstration')}</MedicalButton>
        </form>
        <div role="status" aria-live="polite" aria-atomic="true">
          {result !== null && (
            <div className="mt-5 rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-5 space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
                {bn ? 'গবেষণা সিমুলেশন ফলাফল · সেভ হয়নি' : 'Research simulation output · Not saved'}
              </p>
              <h2 className="text-base font-bold text-[#12304A]">{bn ? 'কৃত্রিম উদাহরণের মডেল স্কোর' : 'Model score for the synthetic example'}</h2>
              <p className="font-mono text-2xl font-extrabold text-[#12304A] tabular-nums">
                {new Intl.NumberFormat(bn ? 'bn-BD' : 'en', { maximumFractionDigits: 2 }).format(result.demo_score)} / {bn ? '১০০' : '100'}
              </p>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {bn ? 'এই সংখ্যাটি শুধু নির্বাচিত উদাহরণে পুরোনো মডেলটির আউটপুট।' : 'This number describes the historical model’s output for the selected example only.'}
              </p>
            </div>
          )}
        </div>
        {failed && <p role="alert" className="mt-4 text-sm font-semibold text-red-800">{bn ? 'প্রদর্শনীর ফল যাচাই করা যায়নি। আবার চেষ্টা করুন।' : 'The demonstration result could not be verified. Please try again.'}</p>}
      </ClinicalCard>
      <EvidenceDetails label={bn ? 'ঐতিহাসিক তথ্য ও গবেষণাপদ্ধতি' : 'Historical evidence and methodology'}>
        <p>{bn ? '২৯৭টি ঐতিহাসিক রেকর্ড ছিল। আগের সংরক্ষিত পরীক্ষায় ৬০টির মধ্যে ৫৫টির শ্রেণি মিলেছিল। এটি ক্লিনিক্যাল অনুমোদন নয়।' : 'The historical cohort comprised 297 records. The model classified 55 of 60 records correctly on the previous held-out split. That small referral sample cannot establish clinical suitability.'}</p>
        <p>{bn ? 'সূচকগুলো হলো বয়স, লিঙ্গ, বুকব্যথার ধরন, বিশ্রামকালীন রক্তচাপ, কোলেস্টেরল, উপবাসের রক্তশর্করার সূচক, বিশ্রামকালীন ইসিজি, সর্বোচ্চ হৃদস্পন্দন, পরিশ্রমে অ্যাঞ্জাইনা, এসটি ডিপ্রেশন, এসটি ঢাল, প্রধান রক্তনালির সংখ্যা এবং থ্যাল পরীক্ষার কোড।' : 'The 13 inputs are age, recorded sex, chest pain type, resting blood pressure, serum cholesterol, fasting blood sugar indicator, resting ECG, maximum heart rate, exercise angina, ST depression, ST slope, major vessel count and thal test code.'}</p>
        {result && (
          <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
            <p className="font-semibold text-[#12304A]">
              {bn ? 'প্রতিটি সহগ সবার জন্য একই। নিচে উদাহরণের মান এবং সহগের পরম মান দেওয়া আছে।' : 'Global coefficients are shared across profiles. Each row shows the invented value and the absolute model coefficient.'}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {result.feature_importance.map((f, i) => (
                <li
                  key={f.feature}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-xs font-mono text-[#12304A]"
                >
                  <span className="font-sans font-semibold">
                    {bn
                      ? ['বয়স','লিঙ্গ','বুকব্যথা','রক্তচাপ','কোলেস্টেরল','উপবাসের শর্করা','ইসিজি','সর্বোচ্চ হৃদস্পন্দন','অ্যাঞ্জাইনা','এসটি ডিপ্রেশন','এসটি ঢাল','রক্তনালি','থ্যাল কোড'][i]
                      : f.feature}
                  </span>
                  <span className="text-[#0F766E] font-bold">
                    {f.value} · {f.importance}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Link className="inline-block pt-1 font-semibold text-teal-800 underline" to="/evaluation">{bn ? 'ঐতিহাসিক মূল্যায়ন পড়ুন' : 'Read the historical model evaluation'}</Link>
      </EvidenceDetails>
    </PageContainer>
  );
}
