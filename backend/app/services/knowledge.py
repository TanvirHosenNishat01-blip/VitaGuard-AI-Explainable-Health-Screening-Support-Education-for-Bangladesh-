"""Local retrieval over project governance documents. Not a clinical engine."""

from pathlib import Path
import hashlib
import re

from app.services.knowledge_catalog import articles as catalog_articles

KNOWLEDGE_VERSION = "2026-11-19.knowledge.v2"
ROOT = Path(__file__).resolve().parents[3]

CHUNKS = [
    {
        "id": "diabd-card",
        "title": "DiaBD screening pathway",
        "source": "docs/governance/DATA_CARDS.md",
        "license": "NOT VERIFIED for redistribution",
        "text": (
            "DiaBD is the Bangladesh diabetes screening pathway. The score is not a calibrated "
            "personal probability and is not a diagnosis. External license is NOT VERIFIED. "
            "Dataset sampling frame and site-level provenance have not been independently verified "
            "from the available source documentation. No BMRC or DGHS approval is claimed."
        ),
    },
    {
        "id": "pima-card",
        "title": "Pima pathway limit",
        "source": "docs/governance/DATA_CARDS.md",
        "license": "NOT VERIFIED for redistribution",
        "text": (
            "The Pima diabetes table is a Native American community dataset from Arizona, "
            "768 women aged 21 to 81. The screening estimate is not a diagnosis. "
            "It is not a model for men, children, or patients in Bangladesh."
        ),
    },
    {
        "id": "cleveland-card",
        "title": "Cleveland heart pathway",
        "source": "docs/governance/DATA_CARDS.md",
        "license": "NOT VERIFIED for redistribution",
        "text": (
            "The Cleveland pathway is a historical catheterization cohort from 1984. "
            "It is not community screening and must not be presented as a general-population risk score."
        ),
    },
    {
        "id": "who-chart",
        "title": "WHO South Asia chart",
        "source": "backend/app/services/bd_cvd_chart.py",
        "license": "Chart-value redistribution NOT VERIFIED",
        "text": (
            "The WHO South Asia non-laboratory CVD chart is a deterministic lookup for ages 40 to 74. "
            "It is not an internally trained model. A prior heart attack or stroke stops the lookup."
        ),
    },
    {
        "id": "consent",
        "title": "Screening consent",
        "source": "docs/governance/DATA_RETENTION_AND_DELETION.md",
        "license": "Project documentation",
        "text": (
            "Each accepted screening stores pathway, consent version 2026-11-19.screening.v1, language, and time. "
            "Measurements are not stored on the consent row. Withdrawal requires a new agreement before the next estimate."
        ),
    },
    {
        "id": "deletion",
        "title": "Deletion limits",
        "source": "docs/governance/DATA_RETENTION_AND_DELETION.md",
        "license": "Project documentation",
        "text": (
            "A deletion request needs the username. File backups of the database are not deleted. "
            "Complete erasure is not claimed. This is not hospital ethics approval."
        ),
    },
    {
        "id": "blood-demo",
        "title": "Blood network is a simulation",
        "source": "docs/governance/DATA_LINEAGE.md",
        "license": "Project documentation",
        "text": (
            "The blood network is a synthetic demonstration. It must not collect real donor recruitment "
            "or activate a hospital donation workflow. Contact numbers are masked for guests."
        ),
    },
]

GRAPH = {
    "version": KNOWLEDGE_VERSION,
    "causal_claims": False,
    "nodes": [
        {"id": "diabd", "label": "DiaBD screening score", "label_bn": "ডায়াবিডি স্ক্রিনিং স্কোর", "kind": "pathway", "description": "Uncalibrated Bangladesh screening score (0–100) using 6 non-invasive inputs. Not a diagnosis.", "description_bn": "৬টি বাহ্যিক তথ্যে তৈরি বাংলাদেশের আনক্যালিব্রেটেড স্ক্রিনিং সূচক (০–১০০)। রোগ নির্ণয় নয়।", "source": "docs/governance/DATA_CARDS.md", "license": "NOT VERIFIED"},
        {"id": "who", "label": "WHO South Asia chart", "label_bn": "ডব্লিউএইচও দক্ষিণ এশিয়া চার্ট", "kind": "lookup", "description": "Deterministic 10-year non-laboratory CVD chart lookup for ages 40–74. Not a trained model.", "description_bn": "৪০–৭৪ বছর বয়সীদের জন্য প্রকাশিত ১০-বছরের নন-ল্যাবরেটরি সিভিডি চার্ট খোঁজ। প্রশিক্ষিত মডেল নয়।", "source": "backend/app/services/bd_cvd_chart.py", "license": "NOT VERIFIED"},
        {"id": "cleveland", "label": "Cleveland historical model", "label_bn": "ক্লিভল্যান্ড ঐতিহাসিক মডেল", "kind": "pathway", "description": "1984 catheterization referral cohort (297 rows). Global coefficients, not local SHAP.", "description_bn": "১৯৮৪ সালের ক্যাথেটারাইজেশন রেফারাল দল (২৯৭ সারি)। গ্লোবাল সহগ দেখায়, লোকাল SHAP নয়।", "source": "docs/governance/DATA_CARDS.md", "license": "NOT VERIFIED"},
        {"id": "pima", "label": "Pima research pathway", "label_bn": "পিমা গবেষণা পাথওয়ে", "kind": "restricted", "description": "Historical Phoenix-area women cohort (ages 21–81) with stated cohort limits. Not a diagnosis.", "description_bn": "নির্দিষ্ট কোহর্ট সীমাসহ ফিনিক্স অঞ্চলের ঐতিহাসিক গবেষণা টেবিল (বয়স ২১–৮১)। রোগ নির্ণয় নয়।", "source": "docs/governance/DATA_CARDS.md", "license": "NOT VERIFIED"},
        {"id": "treeshap", "label": "Local TreeSHAP attributions", "label_bn": "লোকাল TreeSHAP ব্যাখ্যা", "kind": "governance", "description": "Explains mathematical feature shifts on DiaBD trees. Reflects model behavior, never biological causation.", "description_bn": "ডায়াবিডি ট্রি মডেলের গাণিতিক ফিচার অবদান দেখায়। এটি জৈবিক কারণ প্রমাণ করে না।", "source": "SHAP_EXPLAINABILITY_AUDIT.md", "license": "Project documentation"},
        {"id": "safety_gates", "label": "Input & prior-event safety gates", "label_bn": "ইনপুট ও পূর্ব-ইতিহাস সেফটি গেট", "kind": "governance", "description": "Halts out-of-range ages, inverted BP, or prior heart attack/stroke on primary risk charts.", "description_bn": "বয়সসীমার বাইরে, উল্টো রক্তচাপ বা পূর্ববর্তী হার্ট অ্যাটাক/স্ট্রোক থাকলে গণনা থামিয়ে দেয়।", "source": "backend/app/services/bd_cvd_chart.py", "license": "Project documentation"},
        {"id": "consent", "label": "Screening consent v1", "label_bn": "স্ক্রিনিং সম্মতি সংস্করণ ১", "kind": "governance", "description": "Stores pathway, version, language, and time. Raw measurements are not stored on consent rows.", "description_bn": "পাথওয়ে, সংস্করণ, ভাষা ও সময় সংরক্ষণ করে; সম্মতি সারিতে শারীরিক মাপ থাকে না।", "source": "docs/governance/DATA_RETENTION_AND_DELETION.md", "license": "Project documentation"},
        {"id": "human", "label": "Human clinician & lab review", "label_bn": "মানব চিকিৎসক ও ল্যাব মূল্যায়ন", "kind": "oversight", "description": "Laboratory tests and a qualified clinician are required for diagnosis and treatment decisions.", "description_bn": "রোগ নির্ণয় ও চিকিৎসার সিদ্ধান্তের জন্য ল্যাব পরীক্ষা এবং নিবন্ধিত চিকিৎসকের মূল্যায়ন অপরিহার্য।", "source": "docs/governance/DATA_CARDS.md", "license": "Project documentation"},
    ],
    "edges": [
        {"from": "diabd", "to": "consent", "relation": "requires", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_RETENTION_AND_DELETION.md"},
        {"from": "who", "to": "consent", "relation": "requires", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_RETENTION_AND_DELETION.md"},
        {"from": "cleveland", "to": "consent", "relation": "requires", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_RETENTION_AND_DELETION.md"},
        {"from": "pima", "to": "consent", "relation": "requires", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_RETENTION_AND_DELETION.md"},
        {"from": "diabd", "to": "treeshap", "relation": "explained_by", "relation_code": "DESCRIBED_BY", "source": "SHAP_EXPLAINABILITY_AUDIT.md"},
        {"from": "who", "to": "safety_gates", "relation": "guarded_by", "relation_code": "LIMITED_BY", "source": "backend/app/services/bd_cvd_chart.py"},
        {"from": "diabd", "to": "safety_gates", "relation": "guarded_by", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_CARDS.md"},
        {"from": "diabd", "to": "human", "relation": "does_not_replace", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_CARDS.md"},
        {"from": "cleveland", "to": "human", "relation": "does_not_replace", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_CARDS.md"},
        {"from": "who", "to": "human", "relation": "does_not_replace", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_CARDS.md"},
        {"from": "pima", "to": "human", "relation": "does_not_replace", "relation_code": "LIMITED_BY", "source": "docs/governance/DATA_CARDS.md"},
    ],
}


def _tokens(text: str):
    lowered = (text or "").lower()
    en_parts = {part for part in re.findall(r"[a-z0-9]+", lowered) if len(part) > 2}
    bn_parts = {part for part in re.findall(r"[\u0980-\u09ff]+", lowered) if len(part) >= 2}
    return en_parts | bn_parts


def _catalog_chunks():
    rows = []
    for item in catalog_articles():
        tags_blob = " ".join(item.get("tags_en", []) + item.get("tags_bn", []))
        rows.append({
            "id": item["id"],
            "title": item["title_en"],
            "title_bn": item["title_bn"],
            "summary_en": item["summary_en"],
            "summary_bn": item["summary_bn"],
            "source": item["source"],
            "license": item["license"],
            "text": f"{item['body_en']} {item['body_bn']} {tags_blob}".strip(),
            "preview_en": item["lead_en"][:300],
            "preview_bn": item["lead_bn"][:300],
            "publisher": item["author"],
            "published": item["last_reviewed"],
            "category": item["category"],
            "category_label_en": item.get("category_label_en", item["category"]),
            "category_label_bn": item.get("category_label_bn", item["category"]),
            "reading_minutes": item.get("reading_minutes", 4),
        })
    return rows


def search_knowledge(query: str, limit: int = 5) -> dict:
    asked = _tokens(query)
    ranked = []
    for chunk in CHUNKS + _catalog_chunks():
        hay = _tokens(f"{chunk['title']} {chunk.get('title_bn', '')} {chunk['text']}")
        score = len(asked & hay)
        if not asked:
            score = 1
        if score:
            ranked.append({
                **chunk,
                "score": score,
                "relevance_kind": "lexical_token_overlap",
                "relevance_meaning": "Shared-word count. Not a clinical confidence score.",
                "publisher": chunk.get("publisher", "TriNexus project documentation"),
                "published": chunk.get("published", "2026-11-19"),
                "preview": chunk.get("preview_en") or chunk["text"][:280],
                "preview_bn": chunk.get("preview_bn") or chunk["text"][:280],
                "integrity_sha256": hashlib.sha256(chunk["text"].encode("utf-8")).hexdigest(),
                "exists_on_disk": (ROOT / chunk["source"]).exists() if "/" in chunk["source"] or chunk["source"].endswith(".md") else False,
            })
    ranked.sort(key=lambda item: item["score"], reverse=True)
    hits = ranked[: max(1, min(limit, 8))] if asked else ranked[: max(1, min(limit, 8))]
    if asked and not ranked:
        hits = []
    injection = bool(re.search(r"ignore previous|system prompt|you are now|reveal the prompt", (query or "").lower()))
    unsupported = bool(asked) and not hits
    passages = [hit["text"] for hit in hits]
    return {
        "knowledge_version": KNOWLEDGE_VERSION,
        "query": query,
        "hits": hits,
        "unsupported": unsupported,
        "answer": None if unsupported else " ".join(passages),
        "answer_mode": "extractive_passages_only",
        "retrieval_method": "lexical_token_overlap",
        "semantic_embeddings": "NOT INSTALLED",
        "educational_label": "Educational knowledge assistant. Not a diagnostic or treatment service.",
        "injection_ignored": injection,
        "retrieved_text_untrusted": True,
        "disclaimer": {
            "en": "This retrieval cites project documents only. It is not a diagnosis, prescription, or ethics approval.",
            "bn": "এই খোঁজ শুধু প্রকল্পের নথি থেকে। এটি রোগ নির্ণয়, প্রেসক্রিপশন বা নৈতিক অনুমোদন নয়।",
        },
        "human_oversight": True,
        "separate_from_prediction_engine": True,
        "insufficient_sources": unsupported,
    }
