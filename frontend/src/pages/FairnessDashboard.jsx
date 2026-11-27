import DiaBDAgeEvidence from '../components/DiaBDAgeEvidence';
import EvidenceDetails from '../components/ui/EvidenceDetails';
import React, { useEffect, useState } from 'react';
import { AlertTriangle, FileCheck2, Scale } from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import AlertBanner from '../components/ui/AlertBanner';
import StatusBadge from '../components/ui/StatusBadge';
import { EthicalAiSubNav } from './ModelEvaluation';

function FairnessDashboard() {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/api/ai/fairness')
      .then((response) => setData(response.data))
      .catch((err) => setError(getApiError(err, 'Fairness documentation did not load.')));
  }, []);

  const historical = data?.historical_repository_evidence;

  return (
    <PageContainer className="space-y-6 py-6 sm:py-8">
      <EthicalAiSubNav isBn={isBn} />

      <ClinicalCard
        headingAs="h1"
        accent="teal"
        title={
          isBn
            ? 'এআই ন্যায্যতা (Fairness) ও সংযত মেট্রিক নীতি'
            : 'AI Fairness & Ethically Suppressed Subgroup Metrics'
        }
        subtitle={
          isBn
            ? 'অনুমোদিত সাবগ্রুপ গ্রাউন্ড-ট্রুথ ডেটা ছাড়া কৃত্রিম বা সিন্থেটিক ফেয়ারনেস দাবি না করার নৈতিক অঙ্গীকার'
            : 'Historical repository evidence only — refusing synthetic subgroup experiments or unverified real-world fairness claims'
        }
        icon={Scale}
      >
        <div className="space-y-3">
          <DiaBDAgeEvidence isBn={isBn} />
          <AlertBanner
            tone="warning"
            title={
              isBn
                ? 'বাস্তব বিশ্বের ন্যায্যতার দাবি করা হয়নি (No Unverified Fairness Claim)'
                : 'Not a Real-World Fairness Claim'
            }
          >
            <p>
              {isBn
                ? 'অনেক প্রজেক্ট সিন্থেটিক ডেটা বানিয়ে "আমাদের মডেল শতভাগ নিরপেক্ষ" দাবি করে—যা চিকিৎসাক্ষেত্রে বিপজ্জনক। VitaGuard অনুমোদিত জনমিতিক গ্রাউন্ড-ট্রুথ ছাড়া কোনো বানোয়াট সাবগ্রুপ গ্যাপ হিসাব করে না।'
                : 'This module intentionally refuses synthetic fairness simulations and makes zero unverified real-world demographic parity claims without approved subgroup ground-truth clinical tables.'}
            </p>
          </AlertBanner>
          {!data && !error && <p role="status">{isBn ? 'গবেষণার তথ্য লোড হচ্ছে…' : 'Loading research records…'}</p>}
          {error && <p role="alert" className="text-sm text-[#B91C1C]">{error}</p>}
        </div>
      </ClinicalCard>

      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ClinicalCard
            accent="navy"
            title={
              isBn
                ? 'কেন নির্দিষ্ট সাবগ্রুপ মেট্রিক সংযত (Suppressed) রাখা হয়েছে?'
                : 'Why Subgroup Fairness Metrics Are Ethically Suppressed'
            }
            icon={AlertTriangle}
          >
            <div className="space-y-3">

              <div className="flex flex-wrap gap-2">
                <StatusBadge
                  tone="moderate"
                  size="sm"
                  label={`synthetic_evaluation_run: ${String(data.synthetic_evaluation_run)}`}
                />
                <StatusBadge
                  tone="moderate"
                  size="sm"
                  label={`real_world_fairness_claimed: ${String(data.real_world_fairness_claimed)}`}
                />
              </div>

              <ul className="space-y-2.5 pt-1">
                {(data.suppressed || []).map((item) => (
                  <li
                    key={item.metric}
                    className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 text-xs sm:text-sm"
                  >
                    <p className="font-mono font-extrabold text-rose-800">{item.metric}</p>
                    <p className="text-[#334155] mt-1 leading-relaxed">{item.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          </ClinicalCard>

          {historical && (
            <ClinicalCard
              accent="teal"
              title={
                isBn
                  ? 'সংরক্ষিত ঐতিহাসিক প্রমাণ (DiaBD Evaluation Record)'
                  : 'Recorded Historical Repository Evidence (DiaBD)'
              }
              icon={FileCheck2}
            >
              <div className="space-y-3.5 text-xs sm:text-sm text-[#334155]">
                <div className="rounded-xl bg-[#F0FDFA] border border-[#99F6E4] p-3.5 space-y-1">
                  <p className="font-mono text-xs font-bold text-[#0F766E]">
                    Class: {historical.evidence_class}
                  </p>
                  <p className="text-xs">
                    Test rows: <strong>{historical.test_rows}</strong> · Data card license:{' '}
                    <strong className="font-mono">{historical.license_status_in_data_card}</strong>
                  </p>
                  <p className="text-[11px] text-[#475569]">Source: {historical.source}</p>
                </div>

                <p className="text-xs text-[#475569] leading-relaxed">{historical.note}</p>

                <EvidenceDetails
                  tone="teal"
                  badge={isBn ? 'ঐতিহাসিক মেট্রিক' : 'Test Metrics'}
                  label={
                    isBn
                      ? 'DiaBD লকড টেস্টের সংরক্ষিত মেট্রিক ও পাথওয়ে নোট দেখুন'
                      : 'Inspect recorded DiaBD test metrics & non-recomputed pathways'
                  }
                >
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(historical.test_metrics || {}).map(([name, value]) => (
                      <div
                        key={name}
                        className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5"
                      >
                        <p className="text-[11px] font-bold uppercase text-[#64748B]">{name}</p>
                        <p className="font-mono font-extrabold text-[#12304A] mt-0.5">
                          {typeof value === 'number' ? value.toFixed(4) : String(value)}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] font-mono text-[#64748B] pt-1">
                    Pathways not recomputed: {(data.pathways_not_recomputed || []).join(', ')}
                  </p>
                </EvidenceDetails>
              </div>
            </ClinicalCard>
          )}
        </div>
      )}
    </PageContainer>
  );
}

export default FairnessDashboard;
