import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Printer,
  Stethoscope,
} from 'lucide-react';
import API from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import AlertBanner from '../components/ui/AlertBanner';
import EvidenceDetails from '../components/ui/EvidenceDetails';

const BOOKMARK_KEY = 'vitaguard-knowledge-bookmarks';
const RECENT_KEY = 'vitaguard-knowledge-recent';

function readStorageList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function KnowledgeArticle() {
  const { articleId } = useParams();
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [article, setArticle] = useState(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    setArticle(null);
    API.get(`/api/knowledge/articles/${articleId}`, { signal: controller.signal })
      .then((response) => {
        const data = response.data;
        setArticle(data);
        const marks = readStorageList(BOOKMARK_KEY);
        setSaved(marks.includes(data.id));

        const recent = readStorageList(RECENT_KEY);
        const nextRecent = [
          { id: data.id, title_en: data.title_en, title_bn: data.title_bn, category: data.category },
          ...recent.filter((row) => row.id !== data.id),
        ].slice(0, 6);
        localStorage.setItem(RECENT_KEY, JSON.stringify(nextRecent));
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.response?.status === 404 ? 'missing' : 'unavailable');
      });
    return () => controller.abort();
  }, [articleId, retry]);

  const toggleBookmark = () => {
    if (!article) return;
    const marks = readStorageList(BOOKMARK_KEY);
    const next = marks.includes(article.id) ? marks.filter((id) => id !== article.id) : [...marks, article.id];
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
    setSaved(next.includes(article.id));
  };

  if (error) {
    return (
      <PageContainer className="py-8 max-w-4xl space-y-4">
        <Link to="/knowledge" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] hover:underline">
          <ArrowLeft className="w-4 h-4" />
          {isBn ? 'জ্ঞান হাবে ফিরে যান' : 'Back to Knowledge Hub'}
        </Link>
        <ClinicalCard headingAs="h1" tone="warning" title={error === 'missing' ? (isBn ? 'নিবন্ধ পাওয়া যায়নি' : 'Article Not Found') : (isBn ? 'তথ্য আনা যায়নি' : 'Unable to load this page')}>
          <p role="alert" className="text-sm text-slate-700">
            {error === 'missing'
              ? (isBn ? 'তালিকায় ফিরে অন্য একটি বেছে নিন।' : 'Return to the directory to choose another entry.')
              : (isBn ? 'সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।' : 'Check your connection and try again.')}
          </p>
          {error === 'unavailable' && <button type="button" className="mt-3 rounded-lg border px-4 py-2" onClick={() => setRetry((value) => value + 1)}>
            {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
          </button>}
        </ClinicalCard>
      </PageContainer>
    );
  }

  if (!article) {
    return (
      <PageContainer className="py-8 max-w-4xl">
        <p role="status" className="text-sm text-[#64748B]">{isBn ? 'নিবন্ধ লোড হচ্ছে...' : 'Loading article...'}</p>
      </PageContainer>
    );
  }

  const keyPoints = (isBn ? article.key_points_bn : article.key_points_en) || [];
  const sections = article.sections || [];
  const doctorQuestions = (isBn ? article.doctor_questions_bn : article.doctor_questions_en) || [];
  const tags = (isBn ? article.tags_bn : article.tags_en) || [];
  const careWarning = isBn ? article.when_to_seek_care_bn : article.when_to_seek_care_en;
  const leadText = isBn ? article.lead_bn || article.body_bn : article.lead_en || article.body_en;

  return (
    <PageContainer className="space-y-6 py-8 max-w-4xl">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/knowledge"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          {isBn ? 'স্বাস্থ্য জ্ঞান হাবে ফিরুন' : 'Back to Knowledge Hub'}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleBookmark}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              saved
                ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
                : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#99F6E4]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-[#0F766E]' : ''}`} />
            {saved
              ? (isBn ? 'ব্রাউজারে সংরক্ষিত (সরান)' : 'Saved in browser (Remove)')
              : (isBn ? 'এই ব্রাউজারে বুকমার্ক করুন' : 'Bookmark in this browser')}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white text-[#475569] border border-[#E2E8F0] hover:bg-[#F8FAFC]"
          >
            <Printer className="w-3.5 h-3.5" />
            {isBn ? 'প্রিন্ট / পিডিএফ' : 'Print / Save PDF'}
          </button>
        </div>
      </div>

      {/* Main Article Body */}
      <ClinicalCard
        headingAs="h1"
        tone="teal"
        icon={BookOpen}
        title={isBn ? article.title_bn : article.title_en}
        subtitle={isBn ? article.summary_bn : article.summary_en}
      >
        {/* Meta Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E0F2FE] text-[#0369A1]">
            {isBn ? article.category_label_bn || article.category : article.category_label_en || article.category}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]">
            <Clock className="w-3.5 h-3.5 text-[#0D9488]" />
            {isBn ? `${article.reading_minutes || 4} মিনিট পাঠ` : `${article.reading_minutes || 4} min read`}
          </span>
          <span className="text-xs text-[#64748B]">
            {isBn ? `সর্বশেষ পর্যালোচনা: ${article.last_reviewed}` : `Reviewed: ${article.last_reviewed}`}
          </span>
        </div>

        <AlertBanner tone="warning" title={isBn ? 'শিক্ষামূলক স্বাস্থ্য তথ্য' : 'Educational Health Information'}>
          {isBn ? article.disclaimer_bn : article.disclaimer_en}
        </AlertBanner>

        {/* Lead Paragraph */}
        <div className="mt-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5">
          <p className="text-sm sm:text-base text-[#1E293B] leading-relaxed font-medium">
            {leadText}
          </p>
        </div>

        {/* Key Takeaways */}
        {keyPoints.length > 0 && (
          <div className="mt-5 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] p-4 sm:p-5">
            <h4 className="text-sm font-bold text-[#0F766E] mb-3">
              {isBn ? 'একনজরে মূল শিক্ষণীয় পয়েন্টসমূহ' : 'Key Takeaways at a Glance'}
            </h4>
            <ul className="space-y-2.5">
              {keyPoints.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#134E4A] leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-1" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Structured In-Depth Sections */}
        {sections.length > 0 && (
          <div className="mt-6 space-y-5">
            {sections.map((sec, idx) => (
              <section key={idx} className="border-l-4 border-[#0D9488] pl-4 py-1">
                <h4 className="text-base font-bold text-[#12304A]">
                  {idx + 1}. {isBn ? sec.heading_bn : sec.heading_en}
                </h4>
                <p className="text-sm sm:text-[15px] text-[#334155] mt-2 leading-relaxed">
                  {isBn ? sec.content_bn : sec.content_en}
                </p>
              </section>
            ))}
          </div>
        )}

        {/* Myth vs Fact Box */}
        {article.myth_vs_fact && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#991B1B]">
                {isBn ? 'প্রচলিত ভুল ধারণা (Myth)' : 'Common Misconception (Myth)'}
              </p>
              <p className="text-sm text-[#7F1D1D] mt-1.5 leading-relaxed">
                {isBn ? article.myth_vs_fact.myth_bn : article.myth_vs_fact.myth_en}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#166534]">
                {isBn ? 'প্রকৃত বৈজ্ঞানিক তথ্য (Fact)' : 'Evidence-Informed Reality (Fact)'}
              </p>
              <p className="text-sm text-[#14532D] mt-1.5 leading-relaxed">
                {isBn ? article.myth_vs_fact.fact_bn : article.myth_vs_fact.fact_en}
              </p>
            </div>
          </div>
        )}

        {/* When to Seek Care */}
        {careWarning && (
          <div className="mt-6 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 sm:p-5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-[#92400E]">
                {isBn ? 'কখন দ্রুত চিকিৎসকের পরামর্শ নেবেন' : 'When to Seek Prompt Clinical Evaluation'}
              </h4>
              <p className="text-sm text-[#78350F] mt-1 leading-relaxed">{careWarning}</p>
            </div>
          </div>
        )}

        {/* Questions to Ask Your Doctor (Under Action Disclosure) */}
        {doctorQuestions.length > 0 && (
          <div className="mt-6">
            <EvidenceDetails
              tone="teal"
              badge={isBn ? `${doctorQuestions.length}টি প্রশ্ন` : `${doctorQuestions.length} Questions`}
              label={
                isBn
                  ? 'চেম্বারে চিকিৎসককে জিজ্ঞাসা করার মতো প্রশ্নাবলি দেখুন'
                  : 'View questions you can bring to your clinician'
              }
            >
              <ul className="space-y-2">
                {doctorQuestions.map((q, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[#334155]">
                    <HelpCircle className="w-4 h-4 text-[#0E7490] shrink-0 mt-0.5" />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </EvidenceDetails>
          </div>
        )}

        {/* Related Pathway CTA */}
        {article.related_pathway && (
          <div className="mt-6 rounded-2xl bg-[#12304A] text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#99F6E4] font-semibold">
                {isBn ? 'সম্পর্কিত ভিটাগার্ড টুল (শিক্ষামূলক ও স্ক্রিনিং সহায়তা)' : 'Related VitaGuard Workspace (Educational & Screening Support)'}
              </p>
              <p className="text-sm font-bold text-white mt-0.5">
                {isBn ? article.related_pathway.label_bn : article.related_pathway.label_en}
              </p>
            </div>
            <Link
              to={article.related_pathway.route}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0D9488] hover:bg-[#0F766E] text-white transition-colors"
            >
              {isBn ? 'খুলুন' : 'Explore'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Tags & Provenance Footer */}
        {tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span key={tag} className="px-2.5 py-0.5 rounded-md text-xs bg-[#F1F5F9] text-[#475569]">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] space-y-1 text-xs text-[#64748B]">
          <p>{article.author} · {article.source} · {article.last_reviewed} · {article.license}</p>
          <p className="text-[#475569]">{article.role_note}</p>
        </div>
      </ClinicalCard>

      {/* Related Notes Grid */}
      {(article.related || []).length > 0 && (
        <ClinicalCard
          title={isBn ? 'সম্পর্কিত অন্যান্য শিক্ষামূলক নিবন্ধ' : 'Related Educational Articles'}
          subtitle={isBn ? 'এই বিষয়ের সাথে সম্পর্কিত আরও পাঠ' : 'Continue reading across connected topics'}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {article.related.map((item) => (
              <Link
                key={item.id}
                to={`/knowledge/articles/${item.id}`}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-[#0D9488] p-4 transition-colors block"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#0F766E] font-semibold">
                  <span>{isBn ? item.category_label_bn || item.category : item.category_label_en || item.category}</span>
                  {item.reading_minutes && (
                    <span>{isBn ? `${item.reading_minutes} মি.` : `${item.reading_minutes} min`}</span>
                  )}
                </div>
                <p className="font-bold text-sm text-[#12304A] mt-1 leading-snug">
                  {isBn ? item.title_bn : item.title_en}
                </p>
                {(item.summary_bn || item.summary_en) && (
                  <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                    {isBn ? item.summary_bn : item.summary_en}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </ClinicalCard>
      )}
    </PageContainer>
  );
}

export default KnowledgeArticle;
