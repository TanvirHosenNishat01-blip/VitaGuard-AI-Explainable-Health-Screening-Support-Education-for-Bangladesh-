import EvidenceDetails from '../components/ui/EvidenceDetails';
import React, { useEffect, useState } from 'react';
import { Eye, Lock, ShieldCheck } from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import AlertBanner from '../components/ui/AlertBanner';
import { EthicalAiSubNav } from './ModelEvaluation';

const METHOD = {
  diabd: ['How each input changed this index', 'প্রতিটি ইনপুট এই সূচক কতটা বদলেছে'],
  cleveland: ['Weights for the whole model', 'পুরো মডেলে ইনপুটগুলোর ওজন'],
  pima: ['Synthetic example from a model with confirmed target leakage', 'ফলাফলের তথ্য ফাঁস হওয়া ঐতিহাসিক মডেলের কৃত্রিম উদাহরণ'],
  who_chart: ['Lookup in a published chart', 'প্রকাশিত চার্টে মিলিয়ে দেখা'],
};

function ExplainCenter() {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/api/ai/explain')
      .then((response) => setData(response.data))
      .catch((err) => setError(getApiError(err, 'Explainability did not load.')));
  }, []);

  return (
    <PageContainer className="space-y-6 py-6 sm:py-8">
      <EthicalAiSubNav isBn={isBn} />

      <ClinicalCard
        headingAs="h1"
        accent="teal"
        title={
          isBn
            ? 'প্রতিটি পথে কীভাবে ফল আসে'
            : 'How each pathway produces its result'
        }
        subtitle={
          isBn
            ? 'চারটি ভিন্ন পথের ব্যাখ্যাযোগ্যতার নীতি: কোথায় লোকাল TreeSHAP আছে আর কোথায় শুধুই গ্লোবাল ওয়েট বা চার্ট লুকআপ'
            : 'Honest explainability boundaries across all four pathways — distinguishing local TreeSHAP from global weights and table lookups'
        }
        icon={Eye}
      >
        <div className="space-y-3">
          <AlertBanner
            tone="warning"
            title={
              isBn
                ? 'ফিচার গুরুত্ব মানে রোগের কারণ (Causation) নয়'
                : 'Feature Attribution Is Association, Never Clinical Causation'
            }
          >
            <p>
              {isBn
                ? 'SHAP বা মডেলের সহগ কেবল দেখায় কোন ইনপুটটি গাণিতিক স্কোর বাড়িয়েছে বা কমিয়েছে। এটি রোগের জৈবিক কারণ প্রমাণ করে না এবং কোনো নতুন কাটঅফ তৈরি করে না।'
                : data?.educational_label ||
                  'Educational knowledge assistant. Feature weights show mathematical association within a dataset, not biological causation or treatment instructions.'}
            </p>
          </AlertBanner>
          {error && <p className="text-sm text-[#B91C1C]">{error}</p>}
          {!data && !error && (
            <p className="text-sm text-[#64748B]">
              {isBn ? 'ব্যাখ্যাযোগ্যতার নথি লোড হচ্ছে...' : 'Loading pathway documentation...'}
            </p>
          )}
        </div>
      </ClinicalCard>

      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {(data.pathways || []).map((pathway) => (
            <ClinicalCard
              key={pathway.id}
              accent="navy"
              title={pathway.label || pathway.id}
              icon={Lock}
            >
              <div className="space-y-3.5 text-xs sm:text-sm text-[#334155]">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F0FDFA] border border-[#99F6E4] px-3 py-2">
                  <span className="font-extrabold text-[#0F766E]">
                    {METHOD[pathway.id]?.[isBn ? 1 : 0] || pathway.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-white border border-[#99F6E4] text-[#12304A]">
                    SHAP: {pathway.shap}
                  </span>
                </div>

                <p className="font-semibold text-[#12304A] leading-relaxed">
                  {data.shap_policy?.[pathway.id]}
                </p>

                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 text-xs text-[#475569]">
                  <strong className="text-[#12304A]">
                    {isBn ? 'রোগীর প্রবেশাধিকার' : 'Patient access'}:
                  </strong>{' '}
                  {['pima', 'cleveland'].includes(pathway.id)
                    ? isBn
                      ? 'শুধু কৃত্রিম উদাহরণ। স্কোর সেভ হয় না।'
                      : 'Synthetic examples only. No saved score.'
                    : pathway.patient_access || (pathway.saved ? 'authenticated / consented' : 'screen-only non-saved')}
                </div>

                <EvidenceDetails
                  badge={isBn ? 'পদ্ধতি ও SHA-256' : 'Method & SHA-256'}
                  label={isBn ? 'গাণিতিক অর্থ, মডেল ফাইল ও যাচাইয়ের হ্যাশ দেখুন' : 'Inspect mathematical meaning, artifact & verification hash'}
                >
                  <p className="text-xs text-[#334155] leading-relaxed">{pathway.meaning}</p>
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-1 font-mono text-[11px] text-[#475569]">
                    <p>{isBn ? 'পদ্ধতি' : 'Engine'} · {pathway.engine} · SHAP: {pathway.shap}</p>
                    <p className="break-all">{isBn ? 'ফাইল' : 'Artifact'} · {pathway.artifact}</p>
                    <p className="break-all text-[#0F766E]">
                      SHA-256: {pathway.artifact_sha256 || (isBn ? (pathway.engine === 'lookup' ? 'প্রকাশিত চার্ট থেকে নেওয়া হয়' : 'পাওয়া যায়নি') : (pathway.engine === 'lookup' ? 'No trained-artifact hash (deterministic lookup)' : 'Unavailable'))}
                    </p>
                  </div>
                </EvidenceDetails>
              </div>
            </ClinicalCard>
          ))}
        </div>
      )}

      {data?.limitations && (
        <ClinicalCard
          accent="teal"
          title={
            isBn
              ? 'গভর্ন্যান্স ও ব্যাখ্যাযোগ্যতার সীমাবদ্ধতাসমূহ'
              : 'Governance Status & Stated Limitations'
          }
          icon={ShieldCheck}
        >
          <div className="space-y-3 text-xs sm:text-sm text-[#334155]">
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 font-mono font-bold text-amber-900">
              {data.governance}
            </div>
            <EvidenceDetails
              tone="amber"
              badge={isBn ? `${data.limitations.length}টি সীমা` : `${data.limitations.length} Limits`}
              label={isBn ? 'ব্যাখ্যাযোগ্যতার সকল নৈতিক ও কারিগরি সীমাবদ্ধতা দেখুন' : 'View all stated explainability & governance limitations'}
            >
              <ul className="list-disc pl-5 space-y-1.5 leading-relaxed">
                {data.limitations.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </EvidenceDetails>
          </div>
        </ClinicalCard>
      )}
    </PageContainer>
  );
}

export default ExplainCenter;
