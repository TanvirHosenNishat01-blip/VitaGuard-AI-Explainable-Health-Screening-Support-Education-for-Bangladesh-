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
  { id: 'example_a', en: 'Synthetic profile A · age 29, BMI 23.0', bn: 'কৃত্রিম উদাহরণ ক · বয়স ২৯, বিএমআই ২৩.০' },
  { id: 'example_b', en: 'Synthetic profile B · age 52, BMI 32.5', bn: 'কৃত্রিম উদাহরণ খ · বয়স ৫২, বিএমআই ৩২.৫' },
];

export default function DiabetesPredict() {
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
      const { data } = await API.post('/api/research/pima/demo', { profile_id: profile });
      if (data.profile_id !== profile || data.research_only !== true || data.saved !== false ||
          !Number.isFinite(data.demo_score) || data.demo_score < 0 || data.demo_score > 100) {
        throw new Error('Unexpected demonstration response');
      }
      setResult(data.demo_score);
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
        title={bn ? 'ডায়াবেটিসবিষয়ক ঐতিহাসিক গবেষণা প্রদর্শনী' : 'Historical Diabetes Research Demonstration'}
        subtitle={bn
          ? 'পুরোনো পিমা মডেলটি কী ফল দেয় তা দেখতে সার্ভারে রাখা একটি কৃত্রিম উদাহরণ বেছে নিন। এই স্কোর রোগীর ইতিহাসে সংরক্ষিত হয় না।'
          : 'Choose a synthetic example stored on the server to see how the historical Pima model responds. The score stays out of patient records.'}
      />
      <ClinicalCard title={bn ? 'ব্যক্তিগত স্ক্রিনিং কেন বন্ধ' : 'Why personal screening is closed'} tone="warning" headingAs="h2">
        <p className="text-sm leading-relaxed text-slate-700">{bn
          ? 'প্রশিক্ষণের সময় ইনসুলিনের অনুপস্থিত মান পূরণে আগে থেকেই জানা ডায়াবেটিসের ফল ব্যবহার করা হয়েছিল। এতে মডেল উত্তর সম্পর্কে ইঙ্গিত পায়। তাই প্রকাশিত ৮৭.৬৬% নির্ভুলতার দাবি বাতিল। এই মডেল দিয়ে ব্যক্তিগত স্বাস্থ্যঝুঁকি বিচার করা যায় না।'
          : 'During training, missing insulin values were filled using the known diabetes outcome. This gave the model clues to the answer and invalidated the reported 87.66% accuracy. Its score cannot guide personal health decisions.'}</p>
      </ClinicalCard>
      <ClinicalCard accent="teal">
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
                {new Intl.NumberFormat(bn ? 'bn-BD' : 'en', { maximumFractionDigits: 2 }).format(result)} / {bn ? '১০০' : '100'}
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
        <p>{bn ? 'মূল গবেষণা টেবিলে যুক্তরাষ্ট্রের ফিনিক্স এলাকার ২১–৮১ বছর বয়সী ৭৬৮ জন নারী ছিলেন। বাংলাদেশের মানুষ বা অন্য জনগোষ্ঠীর জন্য এই মডেল যাচাই করা হয়নি।'
          : 'The historical dataset included 768 women aged 21–81 near Phoenix, Arizona. Its results have no established validity for Bangladesh or other populations.'}</p>
        <p>{bn ? 'আলাদা ডেটা প্রস্তুতি ও লজিস্টিক মডেল ব্যবহার করে পরবর্তী অভ্যন্তরীণ গবেষণায় গড় প্রিসিশন ০.৭১৬৬ ও ব্রায়ার স্কোর ০.১৬২৭ পাওয়া গেছে। এগুলো এই প্রদর্শনীর মডেলের ফল নয়।'
          : 'A separate internal study using clean preprocessing and a logistic model reported average precision of 0.7166 and a Brier score of 0.1627. Those estimates apply only to that separate model.'}</p>
        <Link className="font-semibold text-teal-800 underline" to="/evaluation">{bn ? 'মডেল মূল্যায়ন ও লিকেজ তদন্ত পড়ুন' : 'Read the model evaluation and leakage investigation'}</Link>
      </EvidenceDetails>
    </PageContainer>
  );
}
