import SectionLinks from '../components/ui/SectionLinks';
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Filter,
  HelpCircle,
  Layers,
  Network,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
} from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import MedicalButton from '../components/ui/MedicalButton';
import AlertBanner from '../components/ui/AlertBanner';
import ClinicalInput from '../components/ui/ClinicalInput';
import ClinicalSelect from '../components/ui/ClinicalSelect';

const RECENT_KEY = 'vitaguard-knowledge-recent';
const INTEREST_KEY = 'vitaguard-knowledge-interests';
const BOOKMARK_KEY = 'vitaguard-knowledge-bookmarks';

const TYPE_META = {
  guide: { en: 'Comprehensive Guide', bn: 'বিস্তারিত গাইড', cls: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]' },
  pathway_explainer: { en: 'Pathway Explainer', bn: 'পাথওয়ে পরিচিতি', cls: 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]' },
  prevention_brief: { en: 'Prevention Brief', bn: 'প্রতিরোধ নোট', cls: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]' },
  clinical_prep: { en: 'Clinic Visit Prep', bn: 'চেম্বার প্রস্তুতি', cls: 'bg-[#FEFCE8] text-[#A16207] border-[#FEF08A]' },
  faq: { en: 'FAQ & Myth-Buster', bn: 'সচরাচর প্রশ্ন ও তথ্য', cls: 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1]' },
};

const STARTER_QUERIES = [
  { en: 'screening vs diagnosis', bn: 'স্ক্রিনিং ও রোগ নির্ণয়' },
  { en: 'diabetes HbA1c OGTT', bn: 'ডায়াবেটিস পরীক্ষা' },
  { en: 'blood pressure systolic diastolic', bn: 'রক্তচাপ মাপার নিয়ম' },
  { en: 'TreeSHAP explainability', bn: 'TreeSHAP ব্যাখ্যা' },
  { en: 'emergency chest stroke signs', bn: 'জরুরি সতর্ক সংকেত' },
  { en: 'medication safety', bn: 'ওষুধের নিরাপত্তা' },
];

function readList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function KnowledgeHub() {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const role = (localStorage.getItem('userRole') || 'guest').toLowerCase();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [articleType, setArticleType] = useState('ALL');
  const [categories, setCategories] = useState([]);
  const [allArticles, setAllArticles] = useState([]);
  const [articles, setArticles] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [recent, setRecent] = useState(() => readList(RECENT_KEY));
  const [interests, setInterests] = useState(() => readList(INTEREST_KEY));
  const [bookmarks, setBookmarks] = useState(() => readList(BOOKMARK_KEY));
  const [expandedCardId, setExpandedCardId] = useState(null);
  const [openFaqId, setOpenFaqId] = useState(null);
  const [showAllArticles, setShowAllArticles] = useState(false);
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  const [showInterestPicker, setShowInterestPicker] = useState(false);
  const [adminNote, setAdminNote] = useState('');

  const loadArticles = async (nextCategory = category, nextQuery = '') => {
    setCatalogLoading(true);
    setError('');
    try {
      const response = await API.get('/api/knowledge/articles', {
        params: { category: nextCategory, q: nextQuery },
      });
      const fetched = response.data.articles || [];
      setArticles(fetched);
      if (nextCategory === 'ALL' && !nextQuery.trim()) {
        setAllArticles(fetched);
      }
    } catch {
      setError(isBn ? 'নিবন্ধের তালিকা লোড করা যায়নি।' : 'The article catalog could not be loaded.');
    } finally {
      setCatalogLoading(false);
    }
  };

  useEffect(() => {
    API.get('/api/knowledge/categories')
      .then((response) => setCategories(response.data.categories || []))
      .catch(() => {});
    loadArticles('ALL', '');
  }, []);

  useEffect(() => {
    const handle = setTimeout(() => {
      API.get('/api/knowledge/suggestions', { params: { q: query, lang } })
        .then((response) => setSuggestions(response.data.suggestions || []))
        .catch(() => setSuggestions([]));
    }, 180);
    return () => clearTimeout(handle);
  }, [query, lang]);

  const executeQuerySearch = async (searchText, targetCategory = category) => {
    setLoading(true);
    setError('');
    try {
      const [searchRes, catalogRes] = await Promise.all([
        API.post('/api/knowledge/search', { query: searchText, limit: 6 }),
        API.get('/api/knowledge/articles', { params: { category: targetCategory, q: searchText } }),
      ]);
      setResult(searchRes.data);
      setArticles(catalogRes.data.articles || []);
    } catch (err) {
      setError(getApiError(err, isBn ? 'জ্ঞান হাব সার্চ সম্পন্ন হয়নি।' : 'The knowledge search did not run.'));
    } finally {
      setLoading(false);
    }
  };

  const runSearch = async (event) => {
    event.preventDefault();
    await executeQuerySearch(query, category);
  };

  const handleCategorySelect = (nextCat) => {
    setCategory(nextCat);
    setExpandedCardId(null);
    loadArticles(nextCat, query);
  };

  const resetAllFilters = () => {
    setQuery('');
    setCategory('ALL');
    setArticleType('ALL');
    setResult(null);
    setExpandedCardId(null);
    loadArticles('ALL', '');
  };

  const titleOf = (item) => (isBn ? item.title_bn : item.title_en);
  const summaryOf = (item) => (isBn ? item.summary_bn : item.summary_en);
  const leadOf = (item) => (isBn ? item.lead_bn || item.summary_bn : item.lead_en || item.summary_en);
  const categoryLabelOf = (catId) => {
    const found = categories.find((c) => c.id === catId);
    if (!found) return catId;
    return isBn ? found.label_bn : found.label_en;
  };

  const baseCatalog = allArticles.length > 0 ? allArticles : articles;

  const displayedArticles = useMemo(() => {
    if (articleType === 'ALL') return articles;
    return articles.filter((item) => item.article_type === articleType);
  }, [articles, articleType]);

  const featuredGuides = useMemo(
    () => baseCatalog.filter((item) => item.featured).slice(0, 3),
    [baseCatalog],
  );

  const popularGuides = useMemo(
    () => baseCatalog.filter((item) => item.popular).slice(0, 6),
    [baseCatalog],
  );

  const faqs = useMemo(() => {
    const categoryFaqs = category !== 'ALL'
      ? baseCatalog.filter((item) => item.faq && item.category === category)
      : [];
    return categoryFaqs.length > 0 ? categoryFaqs : baseCatalog.filter((item) => item.faq);
  }, [baseCatalog, category]);

  const recommendedFromInterests = useMemo(
    () => baseCatalog.filter((item) => interests.includes(item.category)).slice(0, 6),
    [baseCatalog, interests],
  );

  const bookmarkedArticles = useMemo(
    () => baseCatalog.filter((item) => bookmarks.includes(item.id)),
    [baseCatalog, bookmarks],
  );

  const toggleInterest = (id) => {
    const next = interests.includes(id) ? interests.filter((item) => item !== id) : [...interests, id];
    setInterests(next);
    localStorage.setItem(INTEREST_KEY, JSON.stringify(next));
  };

  const toggleBookmark = (id) => {
    const next = bookmarks.includes(id) ? bookmarks.filter((item) => item !== id) : [...bookmarks, id];
    setBookmarks(next);
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
  };

  const remember = (item) => {
    const next = [
      { id: item.id, title_en: item.title_en, title_bn: item.title_bn, category: item.category },
      ...recent.filter((row) => row.id !== item.id),
    ].slice(0, 6);
    setRecent(next);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  };

  const hasActiveFilter = category !== 'ALL' || articleType !== 'ALL' || Boolean(query.trim()) || Boolean(result);

  return (
    <PageContainer className="space-y-6 py-8">
      {/* 1. HERO & SEARCH WORKSPACE */}
      <ClinicalCard
        headingAs="h1"
        tone="teal"
        title={isBn ? 'স্বাস্থ্য জ্ঞান ও শিক্ষা হাব' : 'Health Knowledge & Literacy Hub'}
        subtitle={
          isBn
            ? 'ডায়াবেটিস, রক্তচাপ, হৃদযন্ত্রের ঝুঁকি, ল্যাব প্রস্তুতি এবং ব্যাখ্যাযোগ্য এআই বিষয়ক তথ্যভিত্তিক নিবন্ধ। এটি রোগ নির্ণয় নয়।'
            : 'Structured educational articles on diabetes, blood pressure, cardiovascular risk, lab preparation, and explainable AI. Not a diagnosis.'
        }
        icon={BookOpen}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/knowledge/graph"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4] hover:bg-[#CCFBF1] transition-colors"
            >
              <Network className="w-3.5 h-3.5" />
              {isBn ? 'কনসেপ্ট গ্রাফ' : 'Concept Graph'}
            </Link>
            <Link
              to="/explain"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F8FAFC] text-[#12304A] border border-[#CBD5E1] hover:bg-[#F1F5F9] transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              {isBn ? 'এআই ব্যাখ্যা কেন্দ্র' : 'AI Explainability'}
            </Link>
          </div>
        }
      >
        {/* Hub Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#12304A] tabular-nums">{baseCatalog.length || 36}</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'বিস্তারিত শিক্ষামূলক নিবন্ধ' : 'Structured Health Articles'}</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#0F766E] tabular-nums">{categories.length || 14}</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'স্বাস্থ্য ও গভর্নেন্স বিভাগ' : 'Health & AI Categories'}</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#12304A]">{isBn ? 'বাংলা + EN' : 'EN + বাংলা'}</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'সম্পূর্ণ দ্বিভাষিক পাঠ' : 'Full Bilingual Literacy'}</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2.5">
            <p className="text-lg font-bold text-[#0F766E]">{isBn ? 'যাচাইকৃত উৎস' : 'Extractive'}</p>
            <p className="text-xs text-[#64748B]">{isBn ? 'কাল্পনিক উত্তরমুক্ত সার্চ' : 'Zero-Hallucination Retrieval'}</p>
          </div>
        </div>

        <AlertBanner tone="warning" title={isBn ? 'শিক্ষামূলক স্বাস্থ্য সহকারী (রোগ নির্ণয় বা প্রেসক্রিপশন নয়)' : 'Educational Health Assistant (Not Diagnosis or Prescription)'}>
          {isBn
            ? 'এই হাবের প্রতিটি নিবন্ধ জনস্বাস্থ্য সচেতনতা, ল্যাব পরীক্ষার প্রস্তুতি এবং ভিটাগার্ডের স্ক্রিনিং সীমা বোঝার জন্য লেখা। কোনো স্কোর বা নিবন্ধ দেখে ওষুধ শুরু, বন্ধ বা পরিবর্তন করবেন না।'
            : 'Every article in this hub supports health literacy, clinic visit preparation, and transparent understanding of screening boundaries. Never start, stop, or adjust medication based on web articles.'}
        </AlertBanner>

        <p className="text-xs text-[#64748B] mt-3">
          {role === 'admin' && (isBn ? 'অ্যাডমিন দৃশ্য: নিবন্ধগুলো কোডে সংরক্ষিত ও সংস্করণ-নিয়ন্ত্রিত। ডেটাবেজে সরাসরি নিবন্ধ যোগ করা বন্ধ রাখা হয়েছে।' : 'Admin view: articles are version-controlled in code. Unreviewed database persistence is intentionally disabled.')}
          {role === 'doctor' && (isBn ? 'ডাক্তার দৃশ্য: রোগীদের শিক্ষামূলক রেফারেন্স তালিকা। স্বাস্থ্য নোটিশ প্রকাশের ওয়ার্কফ্লো আলাদা।' : 'Doctor view: patient-facing educational reference library. Clinical health notices use a separate workflow.')}
          {role === 'patient' && (isBn ? 'রোগী দৃশ্য: পাবলিক শিক্ষামূলক নিবন্ধ। বুকমার্ক ও পছন্দের বিষয় কেবল আপনার ব্রাউজারেই সংরক্ষিত থাকে।' : 'Patient view: public educational library. Bookmarks and pinned interests stay locally in your browser.')}
          {!['admin', 'doctor', 'patient'].includes(role) && (isBn ? 'অতিথি দৃশ্য: সব নিবন্ধ লগইন ছাড়াই উন্মুক্ত এবং বুকমার্ক ব্রাউজারে সংরক্ষিত থাকে।' : 'Guest view: all educational articles are open without sign-in; bookmarks stay locally in this browser.')}
        </p>

        {/* Search & Filter Form */}
        <form onSubmit={runSearch} className="mt-4 grid grid-cols-1 lg:grid-cols-[1fr_16rem_auto] gap-3 items-end">
          <ClinicalInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isBn
                ? 'প্রশ্ন বা শব্দ লিখুন — যেমন: ডায়াবেটিস পরীক্ষা, রক্তচাপ, পালস প্রেশার, TreeSHAP...'
                : 'Ask or search — e.g., diabetes HbA1c, blood pressure cuff, pulse pressure, TreeSHAP...'
            }
            label={isBn ? 'প্রশ্ন বা বিষয় খুঁজুন' : 'Search articles & project notes'}
            list="knowledge-suggestions"
          />
          <datalist id="knowledge-suggestions">
            {suggestions.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          <ClinicalSelect
            label={isBn ? 'বিষয় নির্বাচন' : 'Topic filter'}
            value={category}
            onChange={(e) => handleCategorySelect(e.target.value)}
          >
            <option value="ALL">
              {isBn ? `সব বিষয় (${baseCatalog.length})` : `All topics (${baseCatalog.length})`}
            </option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {isBn ? `${item.label_bn} (${item.count || ''})` : `${item.label_en} (${item.count || ''})`}
              </option>
            ))}
          </ClinicalSelect>
          <MedicalButton type="submit" loading={loading} leftIcon={<Search className="w-4 h-4" />}>
            {isBn ? 'খুঁজুন' : 'Search'}
          </MedicalButton>
        </form>

        {/* Quick Starter Search Chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#64748B]">
            {isBn ? 'দ্রুত অনুসন্ধান:' : 'Try searching:'}
          </span>
          {STARTER_QUERIES.map((qItem) => {
            const label = isBn ? qItem.bn : qItem.en;
            return (
              <button
                key={qItem.en}
                type="button"
                onClick={() => {
                  setQuery(label);
                  executeQuerySearch(label, 'ALL');
                  setCategory('ALL');
                }}
                className="px-2.5 py-1 rounded-lg text-xs bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] transition-colors"
              >
                {label}
              </button>
            );
          })}
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEE2E2]"
            >
              <RotateCcw className="w-3 h-3" />
              {isBn ? 'সব ফিল্টার রিসেট করুন' : 'Reset filters'}
            </button>
          )}
        </div>

        {error && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3">
            <p className="text-sm text-[#B91C1C]">{error}</p>
            <MedicalButton type="button" variant="outline" onClick={() => loadArticles(category, query)}>
              {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
            </MedicalButton>
          </div>
        )}
      </ClinicalCard>

      <SectionLinks items={[
          ['topics', 'Browse topics', 'বিষয় বাছুন'],
          ['articles', 'Article catalog', 'নিবন্ধের তালিকা'],
          ['questions', 'Common questions', 'সাধারণ প্রশ্ন'],
          ['bookmarks', 'Saved articles', 'সংরক্ষিত নিবন্ধ'],
        ]} />

      {/* 2. SYNCED TOPIC FILTER BAR + PERSONAL INTEREST PINNER */}
      <ClinicalCard id="topics"
        padding="sm"
        className="bg-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#0D9488]" />
            <h2 className="text-sm font-bold text-[#12304A]">
              {isBn ? 'বিষয়ভিত্তিক নিবন্ধ ফিল্টার করুন' : 'Browse Articles by Topic'}
            </h2>
          </div>
          <button
            type="button"
            aria-expanded={showInterestPicker}
            onClick={() => setShowInterestPicker((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E7490] hover:underline"
          >
            <Star className="w-3.5 h-3.5" />
            {isBn
              ? `পছন্দের বিষয় পিন করুন (${interests.length})`
              : `Customize pinned interests (${interests.length})`}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleCategorySelect('ALL')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              category === 'ALL'
                ? 'bg-[#12304A] text-white border-[#12304A] shadow-sm'
                : 'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0] hover:bg-[#F1F5F9]'
            }`}
          >
            {isBn ? `সব বিষয় (${baseCatalog.length})` : `All Topics (${baseCatalog.length})`}
          </button>
          {categories.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleCategorySelect(item.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-[#0D9488] text-white border-[#0D9488] shadow-sm'
                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:border-[#99F6E4] hover:bg-[#F0FDFA]'
                }`}
              >
                {isBn ? item.label_bn : item.label_en}
                {typeof item.count === 'number' && (
                  <span className={`ml-1.5 text-[11px] ${active ? 'text-[#CCFBF1]' : 'text-[#64748B]'}`}>
                    ({item.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {showInterestPicker && (
          <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
            <p className="text-xs text-[#475569] mb-2">
              {isBn
                ? 'আপনার আগ্রহের বিষয়গুলোতে ক্লিক করে পিন করে রাখুন (শুধুমাত্র এই ব্রাউজারে সংরক্ষিত থাকবে, অ্যাকাউন্টে নয়):'
                : 'Select topics to pin to your personal reading shelf (saved locally in this browser only, not on an account):'}
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((item) => {
                const pinned = interests.includes(item.id);
                return (
                  <button
                    key={`pin-${item.id}`}
                    type="button"
                    onClick={() => toggleInterest(item.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                      pinned
                        ? 'bg-[#FEF9C3] text-[#854D0E] border-[#FDE047] font-semibold'
                        : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]'
                    }`}
                  >
                    <Star className={`w-3 h-3 ${pinned ? 'fill-[#CA8A04] text-[#CA8A04]' : ''}`} />
                    {isBn ? item.label_bn : item.label_en}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </ClinicalCard>

      {/* 3. EXTRACTIVE SEARCH RESULTS (WHEN RUN) */}
      {result && (
        <ClinicalCard
          tone="navy"
          title={isBn ? `যাচাইকৃত উৎস থেকে প্রাপ্ত ফলাফল (${(result.hits || []).length})` : `Attributed Extractive Passages (${(result.hits || []).length})`}
          subtitle={result.disclaimer?.[isBn ? 'bn' : 'en']}
          headerAction={
            <button
              type="button"
              onClick={() => setResult(null)}
              className="text-xs font-medium text-[#64748B] hover:text-[#12304A]"
            >
              {isBn ? 'ফলাফল বন্ধ করুন' : 'Dismiss'}
            </button>
          }
        >
          <p className="text-xs text-[#64748B] mb-3">
            {isBn
              ? 'পদ্ধতি: অনুমোদিত প্রকল্প নথি ও নিবন্ধের ওপর আক্ষরিক শব্দ-মিল (Lexical overlap)। কোনো জেনারেটিভ অনুমান ব্যবহার করা হয়নি।'
              : `Retrieval mode: ${result.answer_mode} (${result.relevance_meaning || result.retrieval_method}).`}
          </p>
          {result.unsupported ? (
            <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-4">
              <p className="text-sm font-medium text-[#92400E]">
                {isBn
                  ? 'এই প্রশ্নের সাথে মিলে এমন কোনো যাচাইকৃত অনুচ্ছেদ পাওয়া যায়নি। ভুল তথ্য এড়াতে উত্তর খালি রাখা হয়েছে।'
                  : 'The catalog does not contain enough verified overlap for this query. The answer stays empty rather than guessing.'}
              </p>
              <p className="text-xs text-[#B45309] mt-1">
                {isBn
                  ? 'পরামর্শ: ডায়াবেটিস, রক্তচাপ, পালস প্রেশার, স্ক্রিনিং, TreeSHAP বা ওষুধের নিরাপত্তা লিখে খুঁজুন।'
                  : 'Tip: Try terms like diabetes, blood pressure, pulse pressure, screening, TreeSHAP, or medication safety.'}
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(result.hits || []).map((hit) => (
                <li key={hit.id} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#0369A1]">
                        {hit.category ? (isBn ? hit.category_label_bn || hit.category : hit.category_label_en || hit.category) : (isBn ? 'গভর্নেন্স নথি' : 'Governance Note')}
                      </span>
                      <span className="text-[11px] text-[#64748B] tabular-nums">
                        {isBn ? `শব্দ মিল: ${hit.score}` : `Word overlap: ${hit.score}`}
                      </span>
                    </div>
                    <p className="font-bold text-[#12304A] text-sm">
                      {isBn && hit.title_bn ? hit.title_bn : hit.title}
                    </p>
                    <p className="text-xs sm:text-sm text-[#334155] mt-1.5 leading-relaxed">
                      {isBn && hit.preview_bn ? hit.preview_bn : (hit.preview || hit.text)}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-[#64748B]">
                      {hit.source} · {hit.published || ''}
                    </span>
                    {hit.category && (
                      <Link
                        to={`/knowledge/articles/${hit.id}`}
                        onClick={() => remember({ id: hit.id, title_en: hit.title, title_bn: hit.title_bn || hit.title, category: hit.category })}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7490] hover:underline"
                      >
                        {isBn ? 'পূর্ণ নিবন্ধ পড়ুন' : 'Read full article'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </ClinicalCard>
      )}

      {/* 4. FEATURED SPOTLIGHT GUIDES (SHOWN ON DEFAULT VIEW) */}
      {category === 'ALL' && !query.trim() && featuredGuides.length > 0 && (
        <ClinicalCard
          tone="navy"
          title={isBn ? 'প্রধান নির্বাচিত স্বাস্থ্য গাইড (শুরু করুন এখান থেকে)' : 'Featured Essential Health Guides (Start Here)'}
          subtitle={
            isBn
              ? 'স্ক্রিনিং, ল্যাব পরীক্ষা এবং হৃদযন্ত্র ও ডায়াবেটিস সচেতনতার সবচেয়ে গুরুত্বপূর্ণ মৌলিক নিবন্ধসমূহ'
              : 'Foundational deep-dives on clinical diagnosis vs screening, diabetes tests, and cardiovascular risk literacy'
          }
          icon={Sparkles}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {featuredGuides.map((item) => (
              <div
                key={`featured-${item.id}`}
                className="rounded-2xl border border-[#CBD5E1] bg-gradient-to-b from-[#F8FAFC] to-white p-4 flex flex-col justify-between hover:border-[#0D9488] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E0F2FE] text-[#0369A1]">
                      {isBn ? item.category_label_bn : item.category_label_en}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                      <Clock className="w-3 h-3" />
                      {isBn ? `${item.reading_minutes} মিনিট পাঠ` : `${item.reading_minutes} min read`}
                    </span>
                  </div>
                  <Link
                    to={`/knowledge/articles/${item.id}`}
                    onClick={() => remember(item)}
                    className="text-base font-bold text-[#12304A] hover:text-[#0E7490] leading-snug block"
                  >
                    {titleOf(item)}
                  </Link>
                  <p className="text-xs sm:text-sm text-[#475569] mt-1.5 leading-relaxed line-clamp-2">
                    {summaryOf(item)}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(item.id)}
                    className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#0E7490]"
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${bookmarks.includes(item.id) ? 'fill-[#0E7490] text-[#0E7490]' : ''}`} />
                    {bookmarks.includes(item.id) ? (isBn ? 'সংরক্ষিত' : 'Saved') : (isBn ? 'সংরক্ষণ' : 'Save')}
                  </button>
                  <Link
                    to={`/knowledge/articles/${item.id}`}
                    onClick={() => remember(item)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0E7490] hover:underline"
                  >
                    {isBn ? 'বিস্তারিত পড়ুন' : 'Read full guide'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </ClinicalCard>
      )}

      {/* 5. PINNED INTERESTS SHELF (IF USER PINNED ANY) */}
      {recommendedFromInterests.length > 0 && (
        <ClinicalCard
          title={isBn ? 'আপনার পিন করা পছন্দের বিষয় থেকে' : 'From Your Pinned Topic Interests'}
          subtitle={isBn ? 'এই ব্রাউজারে সংরক্ষিত পছন্দের তালিকা অনুযায়ী বাছাইকৃত নিবন্ধ।' : 'Curated from the topics you pinned locally in this browser.'}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recommendedFromInterests.map((item) => (
              <Link
                key={`rec-${item.id}`}
                to={`/knowledge/articles/${item.id}`}
                onClick={() => remember(item)}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-[#0D9488] p-3.5 transition-colors block"
              >
                <span className="text-[11px] font-semibold text-[#0F766E]">
                  {isBn ? item.category_label_bn : item.category_label_en} · {isBn ? `${item.reading_minutes} মি.` : `${item.reading_minutes} min`}
                </span>
                <p className="font-bold text-sm text-[#12304A] mt-1 leading-snug">{titleOf(item)}</p>
                <p className="text-xs text-[#475569] mt-1 line-clamp-2">{summaryOf(item)}</p>
              </Link>
            ))}
          </div>
        </ClinicalCard>
      )}

      {/* 6. MAIN EDUCATIONAL ARTICLES CATALOG + SIDEBAR */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_21rem] gap-6 items-start">
        <div className="space-y-6">
          <ClinicalCard id="articles"
            title={
              category === 'ALL'
                ? (isBn ? `সকল শিক্ষামূলক নিবন্ধ ও গাইড (${displayedArticles.length})` : `Educational Articles & Guides (${displayedArticles.length})`)
                : (isBn
                  ? `${categoryLabelOf(category)} — নির্বাচিত নিবন্ধসমূহ (${displayedArticles.length})`
                  : `${categoryLabelOf(category)} — Articles (${displayedArticles.length})`)
            }
            subtitle={
              isBn
                ? 'যেকোনো কার্ডে "সংক্ষেপে পড়ুন" চাপলে মূল পয়েন্ট ও সতর্কতা এখানেই খুলে যাবে, অথবা পূর্ণ নিবন্ধে যান।'
                : 'Click "Quick Read" on any card to expand key takeaways and safety notes inline, or open the full structured article.'
            }
          >
            {/* Article Type Filter Sub-pills */}
            <div className="flex flex-wrap items-center gap-2 pb-4 mb-4 border-b border-[#E2E8F0]">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                <Filter className="w-3.5 h-3.5" />
                {isBn ? 'নিবন্ধের ধরন:' : 'Format:'}
              </span>
              {[
                { id: 'ALL', en: 'All Formats', bn: 'সব ধরন' },
                { id: 'guide', en: 'Guides', bn: 'বিস্তারিত গাইড' },
                { id: 'pathway_explainer', en: 'Pathway Explainers', bn: 'পাথওয়ে পরিচিতি' },
                { id: 'prevention_brief', en: 'Prevention', bn: 'প্রতিরোধ নোট' },
                { id: 'clinical_prep', en: 'Clinic Prep', bn: 'চেম্বার প্রস্তুতি' },
                { id: 'faq', en: 'FAQ & Myths', bn: 'সচরাচর প্রশ্ন' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setArticleType(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    articleType === t.id
                      ? 'bg-[#12304A] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {isBn ? t.bn : t.en}
                </button>
              ))}
            </div>

            {catalogLoading ? (
              <p className="text-sm text-[#64748B] py-6">{isBn ? 'নিবন্ধ তালিকা লোড হচ্ছে...' : 'Loading educational catalog...'}</p>
            ) : displayedArticles.length === 0 ? (
              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-5 text-center space-y-3">
                <p className="text-sm font-medium text-[#92400E]">
                  {isBn
                    ? 'এই ফিল্টারে কোনো নিবন্ধ পাওয়া যায়নি। অন্য বিষয় বা ধরন নির্বাচন করুন।'
                    : 'No articles match the current filter combination.'}
                </p>
                <MedicalButton type="button" variant="outline" onClick={resetAllFilters}>
                  {isBn ? 'সব নিবন্ধ দেখুন' : 'Show all articles'}
                </MedicalButton>
              </div>
            ) : (
              <div className="space-y-4">
                <ul className="space-y-3">
                  {(hasActiveFilter || showAllArticles
                    ? displayedArticles
                    : displayedArticles.slice(0, 8)
                  ).map((item) => {
                    const typeInfo = TYPE_META[item.article_type] || TYPE_META.guide;
                    const points = (isBn ? item.key_points_bn : item.key_points_en) || [];
                    const tags = (isBn ? item.tags_bn : item.tags_en) || [];
                    const isExpanded = expandedCardId === item.id;
                    const isSaved = bookmarks.includes(item.id);
                    const careAlert = isBn ? item.when_to_seek_care_bn : item.when_to_seek_care_en;

                    return (
                      <li
                        key={item.id}
                        className="rounded-2xl border border-[#E2E8F0] bg-white hover:border-[#99F6E4] transition-all p-4 sm:p-5 shadow-clinical-xs"
                      >
                        {/* Top Meta Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCategorySelect(item.category)}
                              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#12304A] hover:bg-[#E2E8F0]"
                            >
                              {isBn ? item.category_label_bn || categoryLabelOf(item.category) : item.category_label_en || categoryLabelOf(item.category)}
                            </button>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${typeInfo.cls}`}>
                              {isBn ? typeInfo.bn : typeInfo.en}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                              <Clock className="w-3.5 h-3.5" />
                              {isBn ? `${item.reading_minutes || 4} মিনিট পাঠ` : `${item.reading_minutes || 4} min read`}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(item.id)}
                            aria-label={isBn ? 'বুকমার্ক টগল করুন' : 'Toggle bookmark'}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                              isSaved
                                ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4] font-semibold'
                                : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#12304A]'
                            }`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#0F766E]' : ''}`} />
                            {isSaved ? (isBn ? 'সংরক্ষিত' : 'Saved') : (isBn ? 'বুকমার্ক' : 'Save')}
                          </button>
                        </div>

                        {/* Title & Concise 2-Line Summary */}
                        <Link
                          to={`/knowledge/articles/${item.id}`}
                          onClick={() => remember(item)}
                          className="text-base sm:text-lg font-bold text-[#12304A] hover:text-[#0E7490] leading-snug block"
                        >
                          {titleOf(item)}
                        </Link>
                        <p className="text-xs sm:text-sm text-[#475569] mt-1 leading-relaxed line-clamp-2">
                          {summaryOf(item)}
                        </p>

                        {/* Expanded Inline Quick-Read Panel (Under Action Button) */}
                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-3 bg-[#F8FAFC] rounded-xl p-4">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wide text-[#0F766E] mb-1">
                                {isBn ? 'সারসংক্ষেপ ও মূল ধারণা' : 'Core Clinical & Educational Context'}
                              </p>
                              <p className="text-sm text-[#1E293B] leading-relaxed">{leadOf(item)}</p>
                            </div>

                            {points.length > 0 && (
                              <div>
                                <p className="text-xs font-bold text-[#12304A] mb-1.5">
                                  {isBn ? 'মূল শিক্ষণীয় পয়েন্টসমূহ:' : 'Key Takeaways:'}
                                </p>
                                <ul className="space-y-1.5">
                                  {points.map((pt, idx) => (
                                    <li key={idx} className="text-xs sm:text-sm text-[#334155] flex items-start gap-2">
                                      <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                                      <span>{pt}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {item.myth_vs_fact && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3">
                                  <p className="text-[11px] font-bold text-[#991B1B]">
                                    {isBn ? 'প্রচলিত ভুল ধারণা' : 'Common Myth'}
                                  </p>
                                  <p className="text-xs text-[#7F1D1D] mt-1">
                                    {isBn ? item.myth_vs_fact.myth_bn : item.myth_vs_fact.myth_en}
                                  </p>
                                </div>
                                <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-3">
                                  <p className="text-[11px] font-bold text-[#166534]">
                                    {isBn ? 'বাস্তব বৈজ্ঞানিক তথ্য' : 'Evidence-Based Fact'}
                                  </p>
                                  <p className="text-xs text-[#14532D] mt-1">
                                    {isBn ? item.myth_vs_fact.fact_bn : item.myth_vs_fact.fact_en}
                                  </p>
                                </div>
                              </div>
                            )}

                            {careAlert && (
                              <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3 flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                                <p className="text-xs text-[#92400E] leading-relaxed">
                                  <span className="font-bold">{isBn ? 'কখন চিকিৎসকের কাছে যাবেন: ' : 'When to seek care: '}</span>
                                  {careAlert}
                                </p>
                              </div>
                            )}

                            {tags.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                {tags.map((tag) => (
                                  <button
                                    key={tag}
                                    type="button"
                                    onClick={() => {
                                      setQuery(tag);
                                      loadArticles(category, tag);
                                    }}
                                    className="text-[11px] px-2 py-0.5 rounded-md bg-white text-[#64748B] border border-[#E2E8F0] hover:text-[#0E7490]"
                                  >
                                    #{tag}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Action Bar */}
                        <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandedCardId(isExpanded ? null : item.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                              isExpanded
                                ? 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]'
                                : 'bg-[#F8FAFC] text-[#12304A] border-[#E2E8F0] hover:border-[#0D9488] hover:bg-white'
                            }`}
                          >
                            {isExpanded ? (
                              <>
                                <span>{isBn ? 'সংক্ষিপ্ত ভিউ বন্ধ করুন' : 'Hide quick read'}</span>
                                <ChevronUp className="w-3.5 h-3.5" />
                              </>
                            ) : (
                              <>
                                <span>{isBn ? 'সংক্ষেপে মূল পয়েন্ট ও সতর্কতা দেখুন' : 'Quick read · Key points & safety'}</span>
                                <ChevronDown className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>

                          <Link
                            to={`/knowledge/articles/${item.id}`}
                            onClick={() => remember(item)}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#12304A] text-white hover:bg-[#1E3A5F] transition-colors"
                          >
                            {isBn ? 'সম্পূর্ণ নিবন্ধ পড়ুন' : 'Read full article'}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {!hasActiveFilter && displayedArticles.length > 8 && (
                  <div className="pt-2 flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-3">
                    <span className="text-xs font-semibold text-[#475569]">
                      {showAllArticles
                        ? isBn
                          ? `সব ${displayedArticles.length}টি নিবন্ধ দেখানো হচ্ছে`
                          : `Showing all ${displayedArticles.length} articles`
                        : isBn
                        ? `${displayedArticles.length}টি নিবন্ধের মধ্যে প্রথম ৮টি সংক্ষিপ্ত আকারে দেখানো হচ্ছে`
                        : `Showing 8 of ${displayedArticles.length} articles for comfortable reading`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAllArticles((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold shadow-clinical-xs transition cursor-pointer"
                    >
                      {showAllArticles ? (
                        <>
                          <span>{isBn ? 'সংক্ষিপ্ত তালিকা দেখুন (৮টি)' : 'Show concise list (8)'}</span>
                          <ChevronUp className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          <span>
                            {isBn
                              ? `সব ${displayedArticles.length}টি নিবন্ধ খুলুন`
                              : `Show all ${displayedArticles.length} articles`}
                          </span>
                          <ChevronDown className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </ClinicalCard>

          {/* 7. INTERACTIVE EXPANDABLE FAQ ACCORDION */}
          <ClinicalCard id="questions"
            title={isBn ? 'সচরাচর জিজ্ঞাসিত প্রশ্ন ও ভ্রান্ত ধারণা নিরসন' : 'Frequently Asked Questions & Common Myths'}
            subtitle={
              isBn
                ? 'যেকোনো প্রশ্নে ক্লিক করে সংক্ষিপ্ত উত্তর ও মূল তথ্য দেখুন'
                : 'Click any question below to expand clear educational context and clinical boundaries'
            }
            icon={HelpCircle}
          >
            <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] overflow-hidden">
              {(showAllFaqs ? faqs : faqs.slice(0, 5)).map((faqItem) => {
                const isOpen = openFaqId === faqItem.id;
                const faqPoints = (isBn ? faqItem.key_points_bn : faqItem.key_points_en) || [];
                return (
                  <div key={`faq-${faqItem.id}`} className="bg-white">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faqItem.id)}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <div>
                        <span className="text-[11px] font-semibold text-[#0F766E] block">
                          {isBn ? faqItem.category_label_bn : faqItem.category_label_en}
                        </span>
                        <span className="text-sm font-bold text-[#12304A]">{titleOf(faqItem)}</span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#0E7490] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 bg-[#F8FAFC] space-y-2.5">
                        <p className="text-sm text-[#334155] leading-relaxed">{leadOf(faqItem)}</p>
                        {faqPoints.length > 0 && (
                          <ul className="space-y-1">
                            {faqPoints.map((pt, i) => (
                              <li key={i} className="text-xs text-[#475569] flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="pt-1">
                          <Link
                            to={`/knowledge/articles/${faqItem.id}`}
                            onClick={() => remember(faqItem)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0E7490] hover:underline"
                          >
                            {isBn ? 'বিস্তারিত নিবন্ধ ও চিকিৎসকের প্রশ্নাবলি দেখুন' : 'Open full article & doctor questions'}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {faqs.length > 5 && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAllFaqs((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0FDFA] text-[#0F766E] border border-[#E2E8F0] hover:border-[#99F6E4] text-xs font-bold transition cursor-pointer"
                >
                  {showAllFaqs
                    ? isBn
                      ? 'সংক্ষিপ্ত প্রশ্ন তালিকা দেখুন (৫টি)'
                      : 'Show fewer FAQs (5)'
                    : isBn
                    ? `সব ${faqs.length}টি সচরাচর প্রশ্ন দেখুন`
                    : `Show all ${faqs.length} FAQs`}
                </button>
              </div>
            )}
          </ClinicalCard>
        </div>

        {/* RIGHT SIDEBAR: POPULAR, BOOKMARKS, RECENTLY VIEWED & EMERGENCY CALLOUT */}
        <div className="space-y-6">
          {/* Popular Topics (Always populated from global catalog!) */}
          <ClinicalCard
            title={isBn ? 'জনপ্রিয় ও গুরুত্বপূর্ণ নিবন্ধ' : 'Most-Read Essential Notes'}
            subtitle={isBn ? 'সবার আগে পড়ার মতো মৌলিক বিষয়সমূহ' : 'Core reading across all pathways'}
            padding="sm"
          >
            <ul className="space-y-2.5">
              {popularGuides.map((item) => (
                <li key={`pop-${item.id}`} className="rounded-xl border border-[#E2E8F0] p-3 hover:border-[#99F6E4] hover:bg-[#F0FDFA]/40 transition-colors">
                  <Link
                    to={`/knowledge/articles/${item.id}`}
                    onClick={() => remember(item)}
                    className="text-xs sm:text-sm font-bold text-[#12304A] hover:text-[#0E7490] block leading-snug"
                  >
                    {titleOf(item)}
                  </Link>
                  <p className="text-[11px] text-[#64748B] mt-1">
                    {isBn ? item.category_label_bn : item.category_label_en} · {isBn ? `${item.reading_minutes} মি.` : `${item.reading_minutes} min`}
                  </p>
                </li>
              ))}
            </ul>
          </ClinicalCard>

          {/* Saved Bookmarks */}
          <ClinicalCard id="bookmarks"
            title={isBn ? `সংরক্ষিত বুকমার্ক (${bookmarkedArticles.length})` : `Saved Bookmarks (${bookmarkedArticles.length})`}
            subtitle={isBn ? 'এই ব্রাউজারে সংরক্ষিত আপনার পাঠতালিকা' : 'Stored locally in this browser'}
            padding="sm"
          >
            {bookmarkedArticles.length === 0 ? (
              <p className="text-xs text-[#64748B] leading-relaxed">
                {isBn
                  ? 'এখনো কোনো নিবন্ধ বুকমার্ক করা হয়নি। যেকোনো কার্ডের "বুকমার্ক" বাটনে ক্লিক করে এখানে সংরক্ষণ করুন।'
                  : 'No articles saved yet. Click "Save" on any article card to keep quick access here.'}
              </p>
            ) : (
              <ul className="space-y-2">
                {bookmarkedArticles.map((item) => (
                  <li key={`bm-${item.id}`} className="flex items-start justify-between gap-2 rounded-lg bg-[#F8FAFC] p-2.5 border border-[#E2E8F0]">
                    <Link
                      to={`/knowledge/articles/${item.id}`}
                      onClick={() => remember(item)}
                      className="text-xs font-semibold text-[#0E7490] hover:underline leading-snug"
                    >
                      {titleOf(item)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(item.id)}
                      className="text-[11px] text-[#94A3B8] hover:text-[#B91C1C] shrink-0"
                    >
                      {isBn ? 'সরান' : 'Remove'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </ClinicalCard>

          {/* Recently Viewed */}
          <ClinicalCard
            title={isBn ? 'সম্প্রতি পড়া নিবন্ধ' : 'Recently Viewed'}
            padding="sm"
            headerAction={
              recent.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setRecent([]);
                    localStorage.removeItem(RECENT_KEY);
                  }}
                  className="text-[11px] text-[#0E7490] hover:underline"
                >
                  {isBn ? 'মুছুন' : 'Clear'}
                </button>
              )
            }
          >
            {recent.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                {isBn ? 'এখনো কোনো নিবন্ধ খোলা হয়নি। যেকোনো শিরোনামে ক্লিক করলে এখানে ইতিহাস থাকবে।' : 'No articles opened yet in this browser.'}
              </p>
            ) : (
              <ul className="space-y-2">
                {recent.map((item) => (
                  <li key={`rec-view-${item.id}`}>
                    <Link
                      className="text-xs font-medium text-[#0E7490] hover:underline block leading-snug"
                      to={`/knowledge/articles/${item.id}`}
                    >
                      • {isBn ? item.title_bn : item.title_en}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </ClinicalCard>

          {/* Emergency Red-Flag Safety Card */}
          <ClinicalCard
            tone="critical"
            padding="sm"
            title={isBn ? 'কখন জরুরি হাসপাতালে যাবেন' : 'When to Seek Emergency Care'}
            icon={ShieldAlert}
          >
            <p className="text-xs text-[#7F1D1D] leading-relaxed mb-2.5">
              {isBn
                ? 'নিচের যেকোনো লক্ষণ দেখা দিলে অনলাইন নিবন্ধ পড়া বা স্ক্রিনিং করার বদলে তাৎক্ষণিক নিকটস্থ হাসপাতালের জরুরি বিভাগে যান:'
                : 'Bypass online reading or screening tools and go immediately to an emergency department if any of these appear:'}
            </p>
            <ul className="space-y-1.5 text-xs text-[#991B1B]">
              <li>• {isBn ? 'বুকের মাঝখানে চাপ, ভারী ভাব বা বাম হাত/চোয়ালে ব্যথা ও ঠান্ডা ঘাম' : 'Chest pressure, squeezing, or pain spreading to arm/jaw with sweating'}</li>
              <li>• {isBn ? 'মুখ বেঁকে যাওয়া, এক হাত অবশ হওয়া বা কথা জড়িয়ে যাওয়া (স্ট্রোক F.A.S.T.)' : 'Sudden face drooping, arm weakness, or slurred speech (Stroke F.A.S.T.)'}</li>
              <li>• {isBn ? 'হঠাৎ তীব্র শ্বাসকষ্ট, অজ্ঞান ভাব বা রক্তচাপ >= ১৮০/১২০ সহ উপসর্গ' : 'Sudden severe breathlessness, fainting, or BP >= 180/120 with symptoms'}</li>
              <li>• {isBn ? 'অতিরিক্ত পিপাসা, বারবার বমি বা হঠাৎ অসংলগ্ন আচরণ' : 'Severe confusion, persistent vomiting, or extreme dehydration'}</li>
            </ul>
          </ClinicalCard>
        </div>
      </div>

      {/* ADMIN EDITORIAL GOVERNANCE CARD */}
      {role === 'admin' && (
        <ClinicalCard title={isBn ? 'কনটেন্ট গভর্নেন্স স্ট্যাটাস' : 'Editorial Governance Status'}>
          <p className="text-sm text-[#475569]">
            {isBn
              ? 'প্রতিটি শিক্ষামূলক নিবন্ধ কোডে যাচাইকৃত অবস্থায় প্রকাশিত। প্রোডাকশন ডেটাবেজ স্কিমা অপরিবর্তিত রাখতে সরাসরি নিবন্ধ সেভ বন্ধ রাখা হয়েছে।'
              : 'Each educational note is versioned and reviewed in code. Direct database editing stays disabled so the production schema remains locked.'}
          </p>
          <MedicalButton
            type="button"
            variant="outline"
            className="mt-3"
            onClick={async () => {
              try {
                await API.post('/api/knowledge/articles', {});
              } catch (err) {
                setAdminNote(getApiError(err, 'Not saved.'));
              }
            }}
          >
            {isBn ? 'নতুন নিবন্ধ সেভ সীমা পরীক্ষা করুন' : 'Verify read-only persistence lock'}
          </MedicalButton>
          {adminNote && <p className="text-sm text-[#92400E] mt-3">{adminNote}</p>}
        </ClinicalCard>
      )}
    </PageContainer>
  );
}

export default KnowledgeHub;
