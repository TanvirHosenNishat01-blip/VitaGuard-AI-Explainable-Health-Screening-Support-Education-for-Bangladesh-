import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Network, ZoomIn, ZoomOut } from 'lucide-react';
import API, { getApiError } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import PageContainer from '../components/ui/PageContainer';
import ClinicalCard from '../components/ui/ClinicalCard';
import AlertBanner from '../components/ui/AlertBanner';

const KIND_META = {
  all: { en: 'All Concepts', bn: 'সব ধারণা' },
  pathway: { en: 'Screening Pathways', bn: 'স্ক্রিনিং পাথওয়ে' },
  lookup: { en: 'Chart Lookup', bn: 'চার্ট লুকআপ' },
  restricted: { en: 'Cohort-Bounded', bn: 'কোহর্ট-সীমাবদ্ধ' },
  governance: { en: 'Governance & Safety', bn: 'গভর্নেন্স ও নিরাপত্তা' },
  oversight: { en: 'Clinician Oversight', bn: 'চিকিৎসক তত্ত্বাবধান' },
};

const NODE_COLORS = {
  pathway: { fill: '#E0F2FE', stroke: '#0284C7' },
  lookup: { fill: '#F0FDFA', stroke: '#0D9488' },
  restricted: { fill: '#FEF3C7', stroke: '#D97706' },
  governance: { fill: '#F1F5F9', stroke: '#475569' },
  oversight: { fill: '#DCFCE7', stroke: '#16A34A' },
};

function KnowledgeGraph() {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [graph, setGraph] = useState(null);
  const [error, setError] = useState('');
  const [kind, setKind] = useState('all');
  const [selected, setSelected] = useState(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    API.get('/api/knowledge/graph')
      .then((response) => {
        setGraph(response.data);
        if (response.data?.nodes?.length > 0) {
          setSelected(response.data.nodes[0]);
        }
      })
      .catch((err) => setError(getApiError(err, isBn ? 'গ্রাফ লোড করা যায়নি।' : 'The graph did not load.')));
  }, []);

  const nodes = useMemo(
    () => (graph?.nodes || []).filter((node) => kind === 'all' || node.kind === kind),
    [graph, kind],
  );

  const layout = nodes.map((node, index) => {
    const angle = (Math.PI * 2 * index) / Math.max(nodes.length, 1) - Math.PI / 2;
    return { ...node, x: 260 + Math.cos(angle) * 165, y: 185 + Math.sin(angle) * 125 };
  });

  const connectedEdges = useMemo(() => {
    if (!selected || !graph?.edges) return [];
    return graph.edges.filter((e) => e.from === selected.id || e.to === selected.id);
  }, [graph, selected]);

  return (
    <PageContainer className="space-y-6 py-8">
      <Link to="/knowledge" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490] hover:underline">
        <ArrowLeft className="w-4 h-4" />
        {isBn ? 'স্বাস্থ্য জ্ঞান হাবে ফিরুন' : 'Back to Knowledge Hub'}
      </Link>

      <ClinicalCard
        headingAs="h1"
        tone="teal"
        title={isBn ? 'ইন্টারেকটিভ প্রজেক্ট কনসেপ্ট ও গভর্নেন্স গ্রাফ' : 'Interactive Concept & Governance Graph'}
        subtitle={
          isBn
            ? 'ভিটাগার্ডের চারটি পাথওয়ে, সেফটি গেট, সম্মতি এবং মানব চিকিৎসকের তত্ত্বাবধানের মধ্যকার সম্পর্ক (কোনো জৈবিক কারণ দাবি করা হয়নি)।'
            : 'Documented relationships across pathways, safety gates, consent, and human clinician oversight. No causal medical claims.'
        }
        icon={Network}
      >
        <AlertBanner tone="warning" title={isBn ? 'শিক্ষামূলক আর্কিটেকচার ম্যাপ' : 'Educational Architecture Map'}>
          {isBn
            ? 'যেকোনো নোডে ক্লিক করে তার উৎস নথি, সীমাবদ্ধতা এবং সংযোগ দেখুন। এটি রোগ নির্ণয়ের সিদ্ধান্ত বৃক্ষ নয়।'
            : 'Click any concept node to inspect its source documentation, scope boundaries, and governance links.'}
        </AlertBanner>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {Object.keys(KIND_META).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={kind === item}
                onClick={() => {
                  setKind(item);
                  if (item !== 'all' && selected?.kind !== item) {
                    setSelected(graph?.nodes?.find((node) => node.kind === item) || null);
                  }
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  kind === item
                    ? 'bg-[#12304A] text-white border-[#12304A]'
                    : 'bg-white text-[#334155] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                {isBn ? KIND_META[item].bn : KIND_META[item].en}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setScale((value) => Math.min(1.5, Number((value + 0.1).toFixed(2))))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs text-[#334155] hover:bg-[#F8FAFC]"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              {isBn ? 'জুম ইন' : 'Zoom in'}
            </button>
            <button
              type="button"
              onClick={() => setScale((value) => Math.max(0.75, Number((value - 0.1).toFixed(2))))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs text-[#334155] hover:bg-[#F8FAFC]"
            >
              <ZoomOut className="w-3.5 h-3.5" />
              {isBn ? 'জুম আউট' : 'Zoom out'}
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-[#B91C1C] mt-3">{error}</p>}
        {!error && graph && nodes.length === 0 && (
          <p className="text-sm text-[#64748B] mt-3">{isBn ? 'এই বিভাগে কোনো ধারণা নেই।' : 'No concepts in this category.'}</p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_20rem] gap-5 mt-4 items-start">
          <div className="overflow-auto border border-[#E2E8F0] bg-[#F8FAFC] rounded-2xl p-2">
            <svg
              viewBox="0 0 520 370"
              style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
              className="w-full min-h-[340px] transition-transform duration-150"
            >
              {(graph?.edges || []).map((edge) => {
                const from = layout.find((node) => node.id === edge.from);
                const to = layout.find((node) => node.id === edge.to);
                if (!from || !to) return null;
                const activeEdge = selected && (selected.id === edge.from || selected.id === edge.to);
                return (
                  <g key={`${edge.from}-${edge.to}-${edge.relation}`}>
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={activeEdge ? '#0D9488' : '#CBD5E1'}
                      strokeWidth={activeEdge ? 2.2 : 1.3}
                    />
                  </g>
                );
              })}
              {layout.map((node) => {
                const palette = NODE_COLORS[node.kind] || NODE_COLORS.governance;
                const isSelected = selected?.id === node.id;
                return (
                  <g key={node.id} role="button" tabIndex={0} aria-pressed={isSelected}
                    aria-label={(isBn && node.label_bn) || node.label || node.id}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelected(node);
                      }
                    }}
                    onClick={() => setSelected(node)} className="cursor-pointer">
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 34 : 30}
                      fill={isSelected ? '#12304A' : palette.fill}
                      stroke={isSelected ? '#0D9488' : palette.stroke}
                      strokeWidth={isSelected ? 3 : 1.8}
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill={isSelected ? '#FFFFFF' : '#12304A'}
                    >
                      {node.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Node Inspector */}
          {selected && (
            <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 space-y-3">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F0FDFA] text-[#0F766E] border border-[#99F6E4]">
                {KIND_META[selected.kind] ? (isBn ? KIND_META[selected.kind].bn : KIND_META[selected.kind].en) : selected.kind}
              </span>
              <h3 className="text-base font-bold text-[#12304A]">
                {isBn && selected.label_bn ? selected.label_bn : selected.label}
              </h3>
              <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                {isBn && selected.description_bn ? selected.description_bn : selected.description}
              </p>
              <div className="pt-2 border-t border-[#E2E8F0] space-y-1 text-xs text-[#64748B]">
                <p><strong className="text-[#334155]">{isBn ? 'উৎস নথি:' : 'Source:'}</strong> {selected.source}</p>
                <p><strong className="text-[#334155]">{isBn ? 'লাইসেন্স স্ট্যাটাস:' : 'License:'}</strong> {selected.license}</p>
                <p><strong className="text-[#334155]">{isBn ? 'জৈবিক কারণ দাবি:' : 'Causal claims:'}</strong> {isBn ? 'না (False)' : 'False'}</p>
              </div>
              {connectedEdges.length > 0 && (
                <div className="pt-2 border-t border-[#E2E8F0]">
                  <p className="text-xs font-bold text-[#12304A] mb-1.5">
                    {isBn ? 'সংযুক্ত গভর্নেন্স সম্পর্ক:' : 'Connected Relationships:'}
                  </p>
                  <ul className="space-y-1 text-xs text-[#475569]">
                    {connectedEdges.map((edge, idx) => (
                      <li key={idx} className="rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 border border-[#E2E8F0]">
                        <span className="font-semibold text-[#0F766E]">{edge.from}</span>
                        {' → '}
                        <span className="italic">{edge.relation}</span>
                        {' → '}
                        <span className="font-semibold text-[#12304A]">{edge.to}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </ClinicalCard>
    </PageContainer>
  );
}

export default KnowledgeGraph;
