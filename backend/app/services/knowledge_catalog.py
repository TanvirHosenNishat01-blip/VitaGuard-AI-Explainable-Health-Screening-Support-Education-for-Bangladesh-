"""Educational articles stored in code. They are not a clinical guideline library."""

CATEGORIES = [
    ("diabetes", "Diabetes", "ডায়াবেটিস"),
    ("cardiovascular", "Cardiovascular Health", "হৃদযন্ত্রের স্বাস্থ্য"),
    ("blood-pressure", "Blood Pressure", "রক্তচাপ"),
    ("heart-disease", "Heart Disease", "হৃদরোগ"),
    ("nutrition", "Nutrition and Diet", "পুষ্টি ও খাদ্যাভ্যাস"),
    ("activity", "Physical Activity", "শারীরিক কাজ"),
    ("prevention", "Preventive Healthcare", "প্রতিরোধমূলক স্বাস্থ্য"),
    ("screening", "Screening and Risk Assessment", "স্ক্রিনিং ও ঝুঁকি মূল্যায়ন"),
    ("womens-health", "Women's Health", "নারীর স্বাস্থ্য"),
    ("mens-health", "Men's Health", "পুরুষের স্বাস্থ্য"),
    ("elderly", "Elderly Health", "প্রবীণ স্বাস্থ্য"),
    ("medication", "Medication Safety", "ওষুধের নিরাপত্তা"),
    ("explainability", "Understanding AI and Explainability", "এআই ও ব্যাখ্যা"),
    ("bangladesh", "Healthcare Awareness in Bangladesh", "বাংলাদেশে স্বাস্থ্য সচেতনতা"),
]

_CATEGORY_MAP = {cid: (en, bn) for cid, en, bn in CATEGORIES}

_DISCLAIMER_EN = "Educational information. Not a diagnosis, prescription, dose, or substitute for a clinician."
_DISCLAIMER_BN = "শিক্ষামূলক তথ্য। রোগ নির্ণয়, প্রেসক্রিপশন, ডোজ বা চিকিৎসকের বিকল্প নয়।"


def _article(
    article_id,
    category,
    title_en,
    title_bn,
    summary_en,
    summary_bn,
    body_en,
    body_bn,
    *,
    popular=False,
    faq=False,
    featured=False,
    article_type="guide",
    reading_minutes=4,
    key_points_en=None,
    key_points_bn=None,
    sections=None,
    myth_vs_fact=None,
    when_to_seek_care_en="",
    when_to_seek_care_bn="",
    doctor_questions_en=None,
    doctor_questions_bn=None,
    tags_en=None,
    tags_bn=None,
    related_pathway=None,
):
    cat_en, cat_bn = _CATEGORY_MAP.get(category, (category, category))
    structured_sections = sections or []
    extra_en = " ".join(
        f"{sec.get('heading_en', '')}. {sec.get('content_en', '')}" for sec in structured_sections
    ).strip()
    extra_bn = " ".join(
        f"{sec.get('heading_bn', '')}। {sec.get('content_bn', '')}" for sec in structured_sections
    ).strip()
    full_body_en = f"{body_en} {extra_en}".strip() if extra_en else body_en
    full_body_bn = f"{body_bn} {extra_bn}".strip() if extra_bn else body_bn

    return {
        "id": article_id,
        "category": category,
        "category_label_en": cat_en,
        "category_label_bn": cat_bn,
        "title_en": title_en,
        "title_bn": title_bn,
        "summary_en": summary_en,
        "summary_bn": summary_bn,
        "lead_en": body_en,
        "lead_bn": body_bn,
        "body_en": full_body_en,
        "body_bn": full_body_bn,
        "language": "en+bn",
        "source": "TriNexus educational note",
        "author": "TriNexus Health Literacy & Governance Documentation",
        "last_reviewed": "2026-11-25",
        "license": "Project documentation",
        "popular": popular,
        "faq": faq,
        "featured": featured,
        "article_type": article_type,
        "reading_minutes": reading_minutes,
        "key_points_en": key_points_en or [],
        "key_points_bn": key_points_bn or [],
        "sections": structured_sections,
        "myth_vs_fact": myth_vs_fact,
        "when_to_seek_care_en": when_to_seek_care_en,
        "when_to_seek_care_bn": when_to_seek_care_bn,
        "doctor_questions_en": doctor_questions_en or [],
        "doctor_questions_bn": doctor_questions_bn or [],
        "tags_en": tags_en or [],
        "tags_bn": tags_bn or [],
        "related_pathway": related_pathway,
        "status": "published_in_code",
        "disclaimer_en": _DISCLAIMER_EN,
        "disclaimer_bn": _DISCLAIMER_BN,
    }


ARTICLES = [
    # =========================================================================
    # 1. SCREENING & RISK ASSESSMENT (screening)
    # =========================================================================
    _article(
        "screening-not-diagnosis",
        "screening",
        "A screening score is not a clinical diagnosis",
        "স্ক্রিনিং স্কোর কখনোই চূড়ান্ত রোগ নির্ণয় নয়",
        "Why risk indices, historical tables, and chart lookups start clinical conversations rather than confirming or ruling out disease.",
        "কেন ঝুঁকি সূচক, ঐতিহাসিক গবেষণা টেবিল এবং চার্ট লুকআপ কেবল চিকিৎসকের সাথে আলোচনার শুরু করে—রোগ নিশ্চিত বা বাতিল করে না।",
        "VitaGuard keeps four pathways strictly separate: DiaBD is an uncalibrated Bangladesh screening index (0–100), Pima runs a historical model only on synthetic examples, Cleveland is a 1984 catheterization referral model, and the WHO South Asia tool is a published 10-year non-laboratory chart lookup. None of these outputs is a clinical diagnosis, prescription, or dose.",
        "ভিটাগার্ড চারটি পথকে সম্পূর্ণ আলাদা রাখে: ডায়াবিডি হলো বাংলাদেশের একটি আনক্যালিব্রেটেড স্ক্রিনিং সূচক (০–১০০), পিমা শুধু পূর্বনির্ধারিত কৃত্রিম উদাহরণে চলে, ক্লিভল্যান্ড ১৯৮৪ সালের ক্যাথেটারাইজেশন রেফারাল মডেল, এবং ডব্লিউএইচও দক্ষিণ এশিয়া টুল হলো প্রকাশিত ১০ বছরের নন-ল্যাবরেটরি চার্ট খোঁজ। এর কোনোটিই রোগ নির্ণয়, প্রেসক্রিপশন বা ওষুধের মাত্রা নয়।",
        popular=True,
        featured=True,
        article_type="pathway_explainer",
        reading_minutes=5,
        key_points_en=[
            "High sensitivity screening intentionally flags many healthy people (false positives) so fewer true cases are missed.",
            "A low screening score never guarantees the absence of diabetes or heart disease (false negatives can still occur).",
            "Clinical diagnosis requires laboratory blood tests, physical examination, and medical history reviewed by a licensed doctor.",
        ],
        key_points_bn=[
            "উচ্চ সংবেদনশীল স্ক্রিনিং ইচ্ছাকৃতভাবে বেশি মানুষকে সতর্ক করে (ফলস পজিটিভ), যাতে প্রকৃত ঝুঁকিপূর্ণ ব্যক্তি কম বাদ পড়েন।",
            "কম স্ক্রিনিং স্কোর মানেই শরীর সম্পূর্ণ রোগমুক্ত—এমন নিশ্চয়তা নেই (ফলস নেগেটিভ হতে পারে)।",
            "চূড়ান্ত রোগ নির্ণয়ের জন্য নিবন্ধিত চিকিৎসকের তত্ত্বাবধানে ল্যাব পরীক্ষা, শারীরিক পরীক্ষা ও পূর্ণ ইতিহাস প্রয়োজন।",
        ],
        sections=[
            {
                "heading_en": "How screening differs from diagnostic testing",
                "heading_bn": "স্ক্রিনিং এবং ডায়াগনস্টিক পরীক্ষার মূল পার্থক্য",
                "content_en": "Public-health screening uses simple measurements such as age, blood pressure, body mass index, and family history to highlight who may benefit from a proper laboratory evaluation. Diagnostic testing, by contrast, measures direct biological markers—such as venous fasting plasma glucose, HbA1c, lipid panels, or electrocardiograms—interpreted alongside clinical symptoms.",
                "content_bn": "জনস্বাস্থ্য স্ক্রিনিংয়ে বয়স, রক্তচাপ, বিএমআই এবং পারিবারিক ইতিহাসের মতো সহজ তথ্য ব্যবহার করে বোঝা হয় কার ল্যাব পরীক্ষা করানো উপকারী হতে পারে। অন্যদিকে ডায়াগনস্টিক পরীক্ষায় রক্তের ফাস্টিং গ্লুকোজ, এইচবিএ১সি (HbA1c), লিপিড প্রোফাইল বা ইসিজি সরাসরি পরিমাপ করে উপসর্গের সাথে মিলিয়ে চিকিৎসক সিদ্ধান্ত নেন।",
            },
            {
                "heading_en": "Understanding DiaBD precision and recall trade-offs",
                "heading_bn": "ডায়াবিডি মডেলে প্রিসিশন ও রিকলের ভারসাম্য বোঝা",
                "content_en": "On the locked 1,024-row test split of cleaned DiaBD records, recall is 58.46% while precision is 11.59% (290 false positives and 27 false negatives at cutoff 0.51). That low precision means most flagged screens will NOT turn out to have diabetes upon lab testing—and the 27 missed cases show why symptoms or family concern always warrant seeing a clinician regardless of score.",
                "content_bn": "পরিষ্কার করা ডায়াবিডি ডেটার ১,০২৪টি লকড টেস্ট রেকর্ডে রিকল ৫৮.৪৬% এবং প্রিসিশন ১১.৫৯% (কাটঅফ ০.৫১-এ ২৯০টি ফলস পজিটিভ ও ২৭টি ফলস নেগেটিভ)। কম প্রিসিশন বোঝায় যে সতর্কতা পাওয়া অনেকেরই ল্যাব পরীক্ষায় ডায়াবেটিস ধরা পড়বে না—আবার ২৭টি মিস হওয়া কেস মনে করিয়ে দেয় যে উপসর্গ থাকলে স্কোর কম হলেও চিকিৎসকের পরামর্শ নেওয়া জরুরি।",
            },
            {
                "heading_en": "Why the four pathways cannot be mixed into one score",
                "heading_bn": "কেন চারটি পথকে একীভূত করে একটি স্কোর বানানো হয়নি",
                "content_en": "Combining models trained on different countries, decades, and clinical settings creates misleading confidence. Keeping DiaBD, Pima, Cleveland, and the WHO South Asia chart separate lets you see exact input limits and cohort boundaries transparently.",
                "content_bn": "ভিন্ন দেশ, ভিন্ন দশক ও ভিন্ন ক্লিনিক্যাল পরিবেশের ডেটায় তৈরি মডেল একসাথে মেশালে বিভ্রান্তিকর আত্মবিশ্বাস তৈরি হয়। তাই ডায়াবিডি, পিমা, ক্লিভল্যান্ড এবং ডব্লিউএইচও দক্ষিণ এশিয়া চার্টকে আলাদা রাখা হয়েছে যাতে প্রতিটির সীমা স্পষ্টভাবে বোঝা যায়।",
            },
        ],
        myth_vs_fact={
            "myth_en": "A screening score of 72 means I have a 72% personal probability of having diabetes today.",
            "myth_bn": "স্ক্রিনিং স্কোর ৭২ মানে আমার আজ ডায়াবেটিস থাকার ব্যক্তিগত সম্ভাবনা ৭২ শতাংশ।",
            "fact_en": "DiaBD outputs an uncalibrated screening index (0–100), not a calibrated personal probability or clinical diagnosis.",
            "fact_bn": "ডায়াবিডি ০–১০০ স্কেলে একটি আনক্যালিব্রেটেড স্ক্রিনিং সূচক দেয়; এটি ব্যক্তিগত শতাংশ সম্ভাবনা বা রোগ নির্ণয় নয়।",
        },
        when_to_seek_care_en="Seek prompt clinical care if you experience excessive thirst, frequent urination, unexplained weight loss, blurred vision, chest discomfort, or fainting—even if a screening tool shows a low tier.",
        when_to_seek_care_bn="অতিরিক্ত পিপাসা, ঘন ঘন প্রস্রাব, হঠাৎ ওজন কমে যাওয়া, ঝাপসা দেখা, বুকে চাপ বা মাথা ঘোরার মতো উপসর্গ থাকলে স্ক্রিনিং স্কোর কম হলেও দ্রুত চিকিৎসকের পরামর্শ নিন।",
        doctor_questions_en=[
            "Based on my age, blood pressure, and family history, which laboratory blood sugar or lipid tests do you recommend?",
            "How often should I repeat routine screening if today's laboratory results are normal?",
            "What blood pressure or weight goals make the most sense for my overall health profile?",
        ],
        doctor_questions_bn=[
            "আমার বয়স, রক্তচাপ ও পারিবারিক ইতিহাস অনুযায়ী কোন ল্যাব রক্ত পরীক্ষা (যেমন Fasting Glucose বা HbA1c) করানো উপযুক্ত?",
            "আজকের ল্যাব রিপোর্ট স্বাভাবিক থাকলে কতদিন পর পুনরায় রুটিন পরীক্ষা করানো উচিত?",
            "আমার সামগ্রিক স্বাস্থ্যের জন্য রক্তচাপ ও ওজনের নিরাপদ লক্ষ্যমাত্রা কী হওয়া উচিত?",
        ],
        tags_en=["screening", "diagnosis", "DiaBD", "false positive", "false negative"],
        tags_bn=["স্ক্রিনিং", "রোগ নির্ণয়", "ডায়াবিডি", "ফলস পজিটিভ", "ঝুঁকি মূল্যায়ন"],
        related_pathway={"route": "/bangladesh", "label_en": "Explore Bangladesh Screening Workspace", "label_bn": "বাংলাদেশ স্ক্রিনিং পাতা দেখুন"},
    ),
    _article(
        "faq-empty-search",
        "screening",
        "Why a knowledge search can return empty — and how extractive retrieval works",
        "খোঁজ খালি কেন আসতে পারে এবং এক্সট্রাক্টিভ সার্চ কীভাবে কাজ করে",
        "VitaGuard cites verified passages from project notes instead of inventing medical answers when no lexical overlap exists.",
        "তালিকায় শব্দের মিল না থাকলে ভিটাগার্ড কাল্পনিক উত্তর বানায় না; শুধুমাত্র যাচাইকৃত অনুচ্ছেদ উদ্ধৃত করে।",
        "Ask with words that appear in these notes, such as screening, DiaBD, blood pressure, pulse pressure, SHAP, consent, or blood simulation. When a question asks about an unrelated topic or an unindexed drug, no supported passage matches, so the answer intentionally stays empty to prevent medical hallucination.",
        "স্ক্রিনিং, ডায়াবিডি, রক্তচাপ, পালস প্রেশার, SHAP, সম্মতি বা ব্লাড সিমুলেশনের মতো শব্দ ব্যবহার করে খুঁজুন। তালিকার বাইরের কোনো ওষুধ বা অপ্রাসঙ্গিক বিষয়ে প্রশ্ন করলে সমর্থিত অনুচ্ছেদ পাওয়া যায় না, তাই ভুল তথ্য বা হ্যালুসিনেশন রোধে উত্তর ইচ্ছাকৃতভাবে খালি রাখা হয়।",
        faq=True,
        article_type="faq",
        reading_minutes=3,
        key_points_en=[
            "Search uses transparent lexical word overlap over curated bilingual notes and governance documents.",
            "Generative free-text medical advice is intentionally disabled so the assistant cannot invent unsupported clinical claims.",
            "Every returned hit displays its source file or catalog origin, review date, and SHA-256 text integrity hash.",
        ],
        key_points_bn=[
            "এই সার্চ অনুমোদিত দ্বিভাষিক নিবন্ধ ও গভর্নেন্স নথির ওপর স্বচ্ছ শব্দ-মিল (lexical overlap) পদ্ধতিতে কাজ করে।",
            "নিজে থেকে বানানো চিকিৎসা পরামর্শ বন্ধ রাখা হয়েছে যাতে এআই ভুল বা অসমর্থিত তথ্য তৈরি করতে না পারে।",
            "প্রতিটি ফলাফলের সাথে উৎস নথি, পর্যালোচনার তারিখ এবং টেক্সট হ্যাশ দেখানো হয়।",
        ],
        sections=[
            {
                "heading_en": "Why silence is safer than guessing in healthcare software",
                "heading_bn": "স্বাস্থ্য সফটওয়্যারে অনুমানের চেয়ে নীরব থাকা কেন নিরাপদ",
                "content_en": "Open-ended language models can sound fluent while stating inaccurate thresholds or unsafe medication ideas. By restricting search to extractive passages written and reviewed in code, VitaGuard guarantees that every sentence shown comes verbatim from a known project document.",
                "content_bn": "উন্মুক্ত ভাষা মডেল অনেক সময় আত্মবিশ্বাসী ভাষায় ভুল মাত্রা বা অনিরাপদ তথ্য দিতে পারে। শুধুমাত্র কোডে সংরক্ষিত যাচাইকৃত অনুচ্ছেদ দেখানোর ফলে ভিটাগার্ড নিশ্চিত করে যে প্রতিটি বাক্য পরিচিত উৎস থেকে এসেছে।",
            },
            {
                "heading_en": "Tips for searching in English or Bangla",
                "heading_bn": "বাংলা বা ইংরেজিতে কার্যকরভাবে খোঁজার কৌশল",
                "content_en": "Use concise health concepts like 'diabetes', 'blood pressure', 'WHO chart', 'TreeSHAP', 'consent', or Bangla terms such as 'ডায়াবেটিস', 'রক্তচাপ', 'স্ক্রিনিং', 'হৃদরোগ', or browse directly using the 14 topic filters above.",
                "content_bn": "সংক্ষিপ্ত মূল শব্দ যেমন 'ডায়াবেটিস', 'রক্তচাপ', 'স্ক্রিনিং', 'হৃদরোগ', 'সম্মতি' অথবা ইংরেজিতে 'diabetes', 'blood pressure', 'TreeSHAP', 'WHO chart' লিখে খুঁজুন, কিংবা উপরের ১৪টি বিষয়ভিত্তিক ট্যাব ব্যবহার করুন।",
            },
        ],
        tags_en=["search", "extractive", "hallucination prevention", "governance"],
        tags_bn=["সার্চ", "খোঁজ", "নিরাপদ এআই", "গভর্নেন্স"],
    ),
    _article(
        "informed-screening-consent",
        "screening",
        "How informed screening consent and privacy controls work on VitaGuard",
        "ভিটাগার্ডে স্ক্রিনিং সম্মতি এবং গোপনীয়তা নিয়ন্ত্রণ যেভাবে কাজ করে",
        "Understanding what agreement metadata is recorded, how withdrawal works, and what stays only in your browser.",
        "কোন সম্মতির তথ্য সংরক্ষিত হয়, কীভাবে সম্মতি প্রত্যাহার করা যায় এবং কোন তথ্য শুধু আপনার ব্রাউজারেই থাকে তা জানুন।",
        "Before running research-table pathways or saving account records, VitaGuard asks for explicit screening consent acknowledging that outputs are educational estimates rather than medical diagnoses. Knowledge Hub bookmarks and topic interests stay in local browser storage and are not uploaded to the server.",
        "গবেষণা-টেবিল ভিত্তিক স্ক্রিনিং চালানো বা অ্যাকাউন্টে তথ্য সংরক্ষণের আগে ভিটাগার্ড স্পষ্ট সম্মতি নেয় যে ফলাফলগুলো শিক্ষামূলক অনুমান, রোগ নির্ণয় নয়। জ্ঞান হাবের বুকমার্ক ও পছন্দের বিষয় কেবল আপনার ব্রাউজারেই থাকে, সার্ভারে পাঠানো হয় না।",
        faq=True,
        article_type="faq",
        reading_minutes=4,
        key_points_en=[
            "Recorded consent logs pathway name, consent version, language, and timestamp—not raw clinical measurements on the consent row.",
            "Signed-in patients can withdraw consent from the Health Notice / Privacy controls, requiring fresh consent before future runs.",
            "Browser bookmarks and recent Knowledge Hub history can be cleared anytime with one click.",
        ],
        key_points_bn=[
            "সম্মতি রেকর্ডে কেবল পাথওয়ের নাম, সংস্করণ, ভাষা ও সময় থাকে—সম্মতি সারিতে শারীরিক মাপ জমা থাকে না।",
            "লগইন করা ব্যবহারকারী প্রাইভেসি পাতা থেকে সম্মতি প্রত্যাহার করতে পারেন; এরপর নতুন অনুমানের আগে পুনরায় সম্মতি লাগে।",
            "ব্রাউজারে থাকা বুকমার্ক ও সাম্প্রতিক দেখার তালিকা এক ক্লিকেই মুছে ফেলা যায়।",
        ],
        sections=[
            {
                "heading_en": "Guest exploration vs. signed-in history",
                "heading_bn": "অতিথি মোড বনাম অ্যাকাউন্ট ইতিহাস",
                "content_en": "Guests can explore public educational notes and consented screening forms without creating an account. Signed-in accounts add optional longitudinal history, appointment requests, and privacy management while keeping clinical limitations visible.",
                "content_bn": "অতিথি ব্যবহারকারীরা অ্যাকাউন্ট খোলা ছাড়াই পাবলিক নিবন্ধ ও সম্মতি-ভিত্তিক স্ক্রিনিং দেখতে পারেন। লগইন করা অ্যাকাউন্টে পূর্ববর্তী স্ক্রিনিং ইতিহাস ও প্রাইভেসি নিয়ন্ত্রণ যুক্ত হয়।",
            },
            {
                "heading_en": "Honest deletion boundaries",
                "heading_bn": "তথ্য মুছে ফেলার বাস্তব সীমাবদ্ধতা",
                "content_en": "Submitting a privacy deletion request removes active application rows tied to your account, while offline file backups of local development databases are not automatically rewritten—a limit stated transparently in project governance.",
                "content_bn": "প্রাইভেসি ডিলিট অনুরোধ সক্রিয় অ্যাপ্লিকেশন সারি মুছে দেয়, তবে অফলাইন ডেটাবেজ ব্যাকআপ ফাইল স্বয়ংক্রিয়ভাবে পরিবর্তিত হয় না—যা প্রকল্পের গভর্নেন্স নথিতে স্পষ্টভাবে উল্লেখ আছে।",
            },
        ],
        tags_en=["consent", "privacy", "bookmarks", "data retention"],
        tags_bn=["সম্মতি", "গোপনীয়তা", "বুকমার্ক", "তথ্য সুরক্ষা"],
        related_pathway={"route": "/privacy-notice", "label_en": "Review Health & Privacy Notice", "label_bn": "স্বাস্থ্য ও গোপনীয়তা বিজ্ঞপ্তি দেখুন"},
    ),

    # =========================================================================
    # 2. DIABETES (diabetes)
    # =========================================================================
    _article(
        "diabetes-education",
        "diabetes",
        "Understanding diabetes, pre-diabetes, and how clinicians confirm diagnosis",
        "ডায়াবেটিস, প্রি-ডায়াবেটিস এবং চিকিৎসকের মাধ্যমে রোগ নির্ণয়ের সঠিক পদ্ধতি",
        "High blood glucose over time requires laboratory confirmation by a clinician; non-invasive screening scores only flag who should get tested.",
        "দীর্ঘমেয়াদী উচ্চ রক্তের গ্লুকোজ নিশ্চিত করতে চিকিৎসকের ল্যাব পরীক্ষা অপরিহার্য; নন-ইনভেসিভ স্ক্রিনিং কেবল কাদের পরীক্ষা করানো উচিত তার ধারণা দেয়।",
        "A laboratory blood test ordered and interpreted by a qualified clinician is the standard way diabetes or pre-diabetes is diagnosed. The Bangladesh DiaBD pathway on this site uses six non-invasive inputs—without blood glucose—to return an uncalibrated screening index, not a personal probability or treatment plan.",
        "যোগ্য চিকিৎসকের নির্দেশিত ও বিশ্লেষিত ল্যাবরেটরি রক্ত পরীক্ষাই ডায়াবেটিস বা প্রি-ডায়াবেটিস নির্ণয়ের স্বীকৃত উপায়। এই সাইটের বাংলাদেশ ডায়াবিডি পাথওয়ে রক্তের গ্লুকোজ ছাড়াই ছয়টি বাহ্যিক তথ্যের ভিত্তিতে একটি আনক্যালিব্রেটেড স্ক্রিনিং স্কোর দেয়—ব্যক্তিগত সম্ভাবনা বা চিকিৎসা পরিকল্পনা নয়।",
        popular=True,
        featured=True,
        article_type="guide",
        reading_minutes=5,
        key_points_en=[
            "Type 2 diabetes often develops gradually over years with mild or unnoticed symptoms in its early stages.",
            "Clinicians rely on venous Fasting Plasma Glucose, HbA1c (3-month average), or Oral Glucose Tolerance Tests (OGTT)—not fingerstick guesses alone.",
            "DiaBD intentionally omits glucose so people without lab access can explore non-invasive risk factors before visiting a clinic.",
        ],
        key_points_bn=[
            "টাইপ-২ ডায়াবেটিস সাধারণত কয়েক বছর ধরে নীরবে তৈরি হয় এবং প্রাথমিক পর্যায়ে তেমন কোনো লক্ষণ নাও থাকতে পারে।",
            "চিকিৎসকগণ শিরার রক্ত থেকে Fasting Glucose, HbA1c (৩ মাসের গড়) অথবা OGTT পরীক্ষার মাধ্যমে রোগ নির্ণয় করেন।",
            "ডায়াবিডি পাথওয়েতে গ্লুকোজ ইনপুট রাখা হয়নি, যাতে ল্যাব পরীক্ষার আগেই সাধারণ মাপ দিয়ে প্রাথমিক সচেতনতা তৈরি হতে পারে।",
        ],
        sections=[
            {
                "heading_en": "What happens in chronic hyperglycemia",
                "heading_bn": "রক্তে দীর্ঘমেয়াদী অতিরিক্ত শর্করা শরীরে কী প্রভাব ফেলে",
                "content_en": "Insulin helps move glucose from bloodstream into muscle and organ cells for energy. When cells become less responsive to insulin (insulin resistance) and pancreatic beta cells cannot keep up, blood glucose stays elevated—gradually stressing small blood vessels in the eyes, kidneys, nerves, and heart if left unmanaged.",
                "content_bn": "ইনসুলিন হরমোন রক্তের গ্লুকোজকে শরীরের কোষে শক্তি হিসেবে পৌঁছাতে সাহায্য করে। কোষে ইনসুলিনের কার্যকারিতা কমে গেলে (ইনসুলিন রেজিস্ট্যান্স) রক্তে শর্করার মাত্রা বেড়ে যায়, যা দীর্ঘদিন অনিয়ন্ত্রিত থাকলে চোখ, কিডনি, স্নায়ু ও হৃদযন্ত্রের সূক্ষ্ম রক্তনালীর ওপর চাপ সৃষ্টি করে।",
            },
            {
                "heading_en": "Common clinical laboratory tests explained",
                "heading_bn": "প্রচলিত ল্যাবরেটরি রক্ত পরীক্ষাগুলোর পরিচিতি",
                "content_en": "Clinicians commonly order Fasting Plasma Glucose (after 8–12 hours without caloric intake), a 2-hour 75g Oral Glucose Tolerance Test (especially valuable in South Asian populations where post-meal spikes appear early), or HbA1c, which reflects average glycated hemoglobin over roughly 8 to 12 weeks.",
                "content_bn": "চিকিৎসকেরা সাধারণত ৮–১২ ঘণ্টা খালি পেটে থাকার পর ফাস্টিং প্লাজমা গ্লুকোজ, ৭৫ গ্রাম গ্লুকোজ পানের ২ ঘণ্টা পর OGTT (দক্ষিণ এশীয়দের ক্ষেত্রে খাবারের পর সুগার বৃদ্ধি ধরতে বিশেষভাবে কার্যকর), অথবা বিগত ৮–১২ সপ্তাহের গড় শর্করা বোঝার জন্য HbA1c পরীক্ষা করানোর পরামর্শ দেন।",
            },
            {
                "heading_en": "Why pre-diabetes awareness matters",
                "heading_bn": "প্রি-ডায়াবেটিস পর্যায়ে সচেতনতা কেন গুরুত্বপূর্ণ",
                "content_en": "Pre-diabetes means blood sugar is higher than normal lab reference ranges but below the threshold for diabetes. Identifying it early with a doctor allows structured lifestyle adjustments and regular monitoring before complications arise.",
                "content_bn": "প্রি-ডায়াবেটিস মানে রক্তের শর্করা স্বাভাবিকের চেয়ে কিছুটা বেশি, কিন্তু ডায়াবেটিসের পূর্ণ মাত্রায় পৌঁছায়নি। শুরুতেই চিকিৎসকের মাধ্যমে এটি শনাক্ত হলে খাদ্যাভ্যাস, হাঁটাচলা ও নিয়মিত ফলোআপের মাধ্যমে জটিলতা কমানো সহজ হয়।",
            },
        ],
        myth_vs_fact={
            "myth_en": "If I feel energetic and have no frequent urination, I definitely do not need a blood sugar check.",
            "myth_bn": "শরীরে ক্লান্তি বা ঘন ঘন প্রস্রাব না থাকলে রক্তের সুগার পরীক্ষা করার কোনো প্রয়োজন নেই।",
            "fact_en": "Early Type 2 diabetes and pre-diabetes frequently have zero noticeable symptoms for years; routine lab screening is the only reliable check.",
            "fact_bn": "প্রাথমিক টাইপ-২ ডায়াবেটিস ও প্রি-ডায়াবেটিস বহু বছর কোনো বাহ্যিক লক্ষণ ছাড়াই থাকতে পারে; কেবল ল্যাব পরীক্ষাতেই তা নিশ্চিতভাবে বোঝা যায়।",
        },
        when_to_seek_care_en="Seek urgent medical attention for extreme thirst, confusion, fruity-smelling breath, persistent vomiting, rapid breathing, or non-healing foot sores.",
        when_to_seek_care_bn="তীব্র পিপাসা, মাথা ঝিমঝিম বা অসংলগ্ন ভাব, বমি ভাব, দ্রুত শ্বাসপ্রশ্বাস অথবা পায়ে না শুকানো ক্ষত দেখা দিলে দেরি না করে জরুরি চিকিৎসা নিন।",
        doctor_questions_en=[
            "Should I do both Fasting Glucose and OGTT or HbA1c given South Asian post-meal glucose patterns?",
            "Do any of my current conditions like anemia or hemoglobin variants affect how HbA1c is interpreted?",
            "What warning symptoms mean I should return to the clinic earlier than scheduled?",
        ],
        doctor_questions_bn=[
            "দক্ষিণ এশীয়দের খাবারের পর শর্করা বাড়ার প্রবণতা বিবেচনায় আমার কি Fasting-এর পাশাপাশি OGTT বা HbA1c করানো উচিত?",
            "রক্তস্বল্পতা বা হিমোগ্লোবিনের কোনো তারতম্য থাকলে কি HbA1c রিপোর্ট বুঝতে বিশেষ সতর্কতা লাগে?",
            "কোন লক্ষণগুলো দেখা দিলে নির্ধারিত সময়ের আগেই আবার চেম্বারে আসা জরুরি?",
        ],
        tags_en=["diabetes", "HbA1c", "OGTT", "fasting glucose", "pre-diabetes"],
        tags_bn=["ডায়াবেটিস", "এইচবিএ১সি", "ওজিটিটি", "রক্তের শর্করা", "প্রি-ডায়াবেটিস"],
        related_pathway={"route": "/bangladesh", "label_en": "Open DiaBD Non-Invasive Screening", "label_bn": "ডায়াবিডি নন-ইনভেসিভ স্ক্রিনিং দেখুন"},
    ),
    _article(
        "diabetes-south-asia-bmi",
        "diabetes",
        "Metabolic risk in Bangladesh & South Asia: BMI, waist size, and family history",
        "বাংলাদেশ ও দক্ষিণ এশিয়ায় মেটাবলিক ঝুঁকি: বিএমআই, পেটের মেদ ও পারিবারিক ইতিহাস",
        "Why South Asian adults can develop insulin resistance at younger ages and lower BMI values than Western textbook averages.",
        "কেন পশ্চিমা মানদণ্ডের তুলনায় কম বিএমআই এবং কম বয়সেই দক্ষিণ এশীয় ও বাংলাদেশিদের মধ্যে ইনসুলিন রেজিস্ট্যান্স দেখা দিতে পারে।",
        "Epidemiological studies across South Asia show higher visceral fat around abdominal organs even when overall body weight looks moderate. Family history in parents or siblings and elevated blood pressure add important context during preventive checkups.",
        "দক্ষিণ এশিয়ার জনস্বাস্থ্য গবেষণায় দেখা গেছে, শরীরের মোট ওজন মাঝারি মনে হলেও পেটের ভেতরের অঙ্গের চারপাশে চর্বি (ভিসেরাল ফ্যাট) জমার প্রবণতা বেশি থাকে। মা-বাবা বা ভাইবোনের ডায়াবেটিস এবং উচ্চ রক্তচাপ এক্ষেত্রে বাড়তি সতর্কতার সংকেত দেয়।",
        article_type="prevention_brief",
        reading_minutes=4,
        key_points_en=[
            "Central abdominal adiposity (waist circumference) often signals metabolic strain earlier than body weight alone.",
            "First-degree family history reflects both shared genetics and shared household lifestyle patterns.",
            "Younger adults aged 21–40 in DiaBD showed lower out-of-fold training recall (~32%), so young adults with risk factors should never rely solely on a low model score.",
        ],
        key_points_bn=[
            "শুধু শরীরের ওজনের চেয়ে পেটের মাপ বা কোমরের মেদ অনেক সময় আগেভাগেই মেটাবলিক ঝুঁকির ইঙ্গিত দেয়।",
            "মা-বাবা বা ভাইবোনের ডায়াবেটিস বংশগত প্রবণতা ও পারিবারিক জীবনযাত্রা—উভয় কারণেই গুরুত্বপূর্ণ।",
            "ডায়াবিডি প্রশিক্ষণ বিশ্লেষণে ২১–৪০ বছর বয়সীদের ক্ষেত্রে রিকল তুলনামূলক কম (~৩২%) দেখা গেছে, তাই ঝুঁকি থাকলে কম স্কোর দেখেই নিশ্চিন্ত হওয়া উচিত নয়।",
        ],
        sections=[
            {
                "heading_en": "The thin-outside, fat-inside metabolic pattern",
                "heading_bn": "বাহ্যিকভাবে স্বাভাবিক ওজন কিন্তু অভ্যন্তরীণ মেদের প্রভাব",
                "content_en": "Visceral adipose tissue around the liver and pancreas releases free fatty acids and inflammatory signals that interfere with insulin action. Because BMI divides weight by height squared without distinguishing muscle from abdominal fat, clinicians often check waist circumference and blood pressure alongside BMI.",
                "content_bn": "লিভার ও অগ্ন্যাশয়ের চারপাশে জমা ভিসেরাল ফ্যাট ইনসুলিনের স্বাভাবিক কাজে বাধা সৃষ্টি করে। যেহেতু বিএমআই শুধু উচ্চতা ও ওজনের অনুপাত হিসাব করে এবং পেশি ও পেটের মেদের পার্থক্য বোঝে না, তাই চিকিৎসকেরা প্রায়ই কোমরের মাপ ও রক্তচাপ একসাথে মূল্যায়ন করেন।",
            },
            {
                "heading_en": "Why family history is one of DiaBD's six inputs",
                "heading_bn": "কেন পারিবারিক ইতিহাস ডায়াবিডির ছয়টি ইনপুটের একটি",
                "content_en": "Having a parent, brother, or sister diagnosed with diabetes increases lifetime metabolic susceptibility. Sharing that history accurately with your physician helps tailor when routine lab screening should begin.",
                "content_bn": "মা-বাবা বা আপন ভাইবোনের ডায়াবেটিস থাকলে ভবিষ্যতে শর্করা বিপাকজনিত ঝুঁকি বৃদ্ধি পায়। চিকিৎসককে এই পারিবারিক তথ্য সঠিকভাবে জানালে কত বছর বয়স থেকে নিয়মিত ল্যাব পরীক্ষা শুরু করা উচিত তা নির্ধারণ করা সহজ হয়।",
            },
        ],
        tags_en=["Bangladesh", "South Asia", "BMI", "family history", "visceral fat"],
        tags_bn=["বাংলাদেশ", "বিএমআই", "পারিবারিক ইতিহাস", "পেটের মেদ", "মেটাবলিক ঝুঁকি"],
        related_pathway={"route": "/bangladesh", "label_en": "Check DiaBD Inputs & Limits", "label_bn": "ডায়াবিডি ইনপুট ও সীমা দেখুন"},
    ),
    _article(
        "diabetes-lab-preparation",
        "diabetes",
        "How to prepare accurately for a clinical blood glucose test",
        "ল্যাবরেটরিতে রক্তের শর্করা পরীক্ষার আগে সঠিক প্রস্তুতি কীভাবে নেবেন",
        "Practical preparation habits so fasting or post-meal laboratory numbers give your clinician clean, reliable information.",
        "ফাস্টিং বা খাবারের পরের রক্তের ল্যাব রিপোর্ট যেন নির্ভুল আসে, সেজন্য পরীক্ষার আগের জরুরি ব্যবহারিক নিয়মাবলি।",
        "Small preparation mistakes—such as sweet tea during a fast, unusual strenuous exercise that morning, or skipping usual routine details—can distort a single blood glucose reading. Confirm exact fasting instructions with the ordering doctor or laboratory.",
        "ছোটখাটো ভুল—যেমন ফাস্টিং অবস্থায় দুধ-চিনি চা খাওয়া, পরীক্ষার সকালে হঠাৎ অতিরিক্ত পরিশ্রম করা, বা নিয়মিত ওষুধের তথ্য ল্যাবকে না জানানো—রক্তের গ্লুকোজ রিপোর্টকে প্রভাবিত করতে পারে। তাই সর্বদা চিকিৎসক বা ল্যাবের নির্দেশনা জেনে নিন।",
        faq=True,
        article_type="clinical_prep",
        reading_minutes=4,
        key_points_en=[
            "Fasting blood glucose typically requires 8–12 hours of no food, tea, coffee with milk/sugar, or juice; plain water is generally permitted unless told otherwise.",
            "Acute fever, infection, or severe sleep deprivation can temporarily raise blood glucose—mention recent illness to your doctor.",
            "Never stop or double prescribed morning medicines on test day without asking your prescribing clinician beforehand.",
        ],
        key_points_bn=[
            "ফাস্টিং পরীক্ষার জন্য সাধারণত ৮–১২ ঘণ্টা কোনো খাবার, চা, দুধ-কফি বা জুস না খেয়ে থাকতে হয়; চিকিৎসক নিষেধ না করলে সাধারণ পানি পান করা যায়।",
            "হঠাৎ জ্বর, সংক্রমণ বা তীব্র ঘুমের ঘাটতি সাময়িকভাবে রক্তের শর্করা বাড়াতে পারে—সাম্প্রতিক অসুস্থতার কথা চিকিৎসককে জানান।",
            "চিকিৎসকের পরামর্শ ছাড়া পরীক্ষার দিন সকালের নিয়মিত ওষুধ নিজে থেকে বন্ধ বা পরিবর্তন করবেন না।",
        ],
        sections=[
            {
                "heading_en": "Home glucometer strips vs. venous laboratory plasma",
                "heading_bn": "ঘরোয়া গ্লুকোমিটার বনাম ল্যাবের শিরার রক্ত পরীক্ষা",
                "content_en": "Capillary fingerstick glucometers are helpful for day-to-day tracking in people already diagnosed, but strip storage, humidity, hematocrit, and meter tolerances vary. Initial clinical diagnosis relies on accredited venous plasma laboratory assays.",
                "content_bn": "আঙুলের ডগার গ্লুকোমিটার ইতিমধ্যে শনাক্ত রোগীদের দৈনন্দিন পর্যবেক্ষণে সহায়ক হলেও আর্দ্রতা, স্ট্রিপ সংরক্ষণ ও যন্ত্রভেদে কিছুটা তারতম্য হতে পারে। তাই প্রাথমিক রোগ নির্ণয়ে স্বীকৃত ল্যাবে শিরার রক্ত পরীক্ষাই প্রামাণ্য ধরা হয়।",
            },
        ],
        doctor_questions_en=[
            "How many hours should I fast before my morning blood draw, and should I take my regular morning tablets with water?",
            "If my first test is borderline, when should we repeat confirmatory lab testing?",
        ],
        doctor_questions_bn=[
            "রক্ত দেওয়ার আগে ঠিক কত ঘণ্টা খালি পেটে থাকব এবং সকালের নিয়মিত ওষুধ কি সাধারণ পানি দিয়ে খাব?",
            "প্রথম রিপোর্ট বর্ডারলাইন এলে কতদিন পর পুনরায় নিশ্চিতকরণ পরীক্ষা করানো উচিত?",
        ],
        tags_en=["lab test", "fasting", "glucometer", "clinical preparation"],
        tags_bn=["ল্যাব পরীক্ষা", "ফাস্টিং", "গ্লুকোমিটার", "প্রস্তুতি"],
    ),

    # =========================================================================
    # 3. CARDIOVASCULAR HEALTH (cardiovascular)
    # =========================================================================
    _article(
        "cardio-health",
        "cardiovascular",
        "Understanding cardiovascular health and cumulative risk factors",
        "হৃদযন্ত্রের স্বাস্থ্য এবং সম্মিলিত ঝুঁকির উপাদানগুলো যেভাবে কাজ করে",
        "How blood pressure, cholesterol, blood sugar, tobacco exposure, and age interact over decades—and how screening estimates differ from cardiology workups.",
        "রক্তচাপ, কোলেস্টেরল, রক্তের শর্করা, তামাক ও বয়স কীভাবে দীর্ঘমেয়াদে হৃদযন্ত্রের ওপর প্রভাব ফেলে এবং স্ক্রিনিং অনুমান কেন কার্ডিওলজি পরীক্ষার বিকল্প নয়।",
        "A heart screening on this site is an estimate from a historical table or a published chart cell. Global model coefficients are identical for everyone using that model and do not explain an individual's arteries; active symptoms always require prompt clinical evaluation.",
        "এই সাইটের হৃদযন্ত্র স্ক্রিনিং একটি পুরোনো গবেষণা টেবিলের অনুমান বা প্রকাশিত চার্টের ঘর মাত্র। গ্লোবাল সহগ প্রতিটি ব্যবহারকারীর জন্য একই থাকে এবং কারও ধমনীর ব্যক্তিগত অবস্থা প্রমাণ করে না; যেকোনো উপসর্গে দ্রুত চিকিৎসকের মূল্যায়ন প্রয়োজন।",
        featured=True,
        article_type="guide",
        reading_minutes=5,
        key_points_en=[
            "Cardiovascular risk builds from combined exposure—mildly elevated blood pressure plus smoking or diabetes multiplies vascular strain more than any single number alone.",
            "Modifiable factors include blood pressure control, tobacco cessation, balanced nutrition, physical movement, and restorative sleep.",
            "Non-modifiable factors such as age, biological sex, and early family heart history guide clinicians on how early to check lipid profiles.",
        ],
        key_points_bn=[
            "হৃদরোগের ঝুঁকি একক কোনো সংখ্যার চেয়ে একাধিক উপাদানের সমন্বয়ে বাড়ে—যেমন সামান্য উচ্চ রক্তচাপের সাথে ধূমপান বা ডায়াবেটিস থাকলে ঝুঁকি বহুগুণ বৃদ্ধি পায়।",
            "পরিবর্তনযোগ্য উপাদানের মধ্যে রয়েছে রক্তচাপ নিয়ন্ত্রণ, তামাক বর্জন, সুষম খাদ্য, নিয়মিত হাঁটাচলা ও পর্যাপ্ত ঘুম।",
            "বয়স ও পারিবারিক হৃদরোগের ইতিহাস চিকিৎসককে সিদ্ধান্ত নিতে সাহায্য করে কত আগে লিপিড প্রোফাইল ও হার্ট চেকআপ শুরু করা দরকার।",
        ],
        sections=[
            {
                "heading_en": "Atherosclerosis is a gradual, silent vascular process",
                "heading_bn": "ধমনীতে প্লাক জমা একটি দীর্ঘমেয়াদী ও নীরব প্রক্রিয়া",
                "content_en": "Over many years, high arterial pressure, excess LDL cholesterol, smoking toxins, and elevated glucose irritate the inner lining of blood vessels (endothelium). Plaque buildup narrows vessels gradually without pain until blood flow to heart muscle or brain tissue becomes critically restricted.",
                "content_bn": "বহু বছর ধরে উচ্চ রক্তচাপ, অতিরিক্ত ক্ষতিকর কোলেস্টেরল (LDL), তামাকের বিষাক্ত উপাদান ও অনিয়ন্ত্রিত শর্করা রক্তনালীর ভেতরের দেয়ালে প্রদাহ ও প্লাক তৈরি করে। রক্তপ্রবাহ মারাত্মকভাবে বাধাগ্রস্ত না হওয়া পর্যন্ত অনেক সময় কোনো ব্যথা বোঝা যায় না।",
            },
            {
                "heading_en": "Why non-laboratory charts are only a starting point",
                "heading_bn": "নন-ল্যাবরেটরি ঝুঁকি চার্ট কেন কেবল প্রাথমিক ধারণা দেয়",
                "content_en": "Non-laboratory charts use BMI instead of cholesterol and diabetes lab values when blood tests are not yet available. Once you visit a clinic, adding a fasting lipid panel and blood glucose test gives your doctor a much clearer picture.",
                "content_bn": "যখন হাতের কাছে রক্তের রিপোর্ট থাকে না, তখন নন-ল্যাবরেটরি চার্টে বিএমআই, বয়স, রক্তচাপ ও ধূমপানের তথ্য দিয়ে প্রাথমিক ধারণা নেওয়া হয়। ক্লিনিকে গিয়ে লিপিড প্রোফাইল ও সুগার পরীক্ষা করলে চিকিৎসক অনেক বেশি নির্ভুল চিত্র পান।",
            },
        ],
        when_to_seek_care_en="Seek emergency care immediately for central chest pressure, squeezing, fullness, pain radiating to the left arm, neck, jaw, or back, cold sweats, sudden shortness of breath, or sudden facial drooping/arm weakness.",
        when_to_seek_care_bn="বুকের মাঝখানে চাপ, ভারী ভাব, বাম হাত, ঘাড় বা চোয়ালে ব্যথা ছড়িয়ে পড়া, ঠান্ডা ঘাম, হঠাৎ শ্বাসকষ্ট অথবা মুখ বেঁকে যাওয়া ও হাত অবশ হওয়ার লক্ষণ দেখা দিলে তাৎক্ষণিক জরুরি হাসপাতালে যান।",
        tags_en=["cardiovascular", "cholesterol", "vascular health", "risk factors"],
        tags_bn=["হৃদযন্ত্র", "কোলেস্টেরল", "রক্তনালী", "হৃদরোগের ঝুঁকি"],
        related_pathway={"route": "/bangladesh", "label_en": "View WHO South Asia Non-Lab CVD Chart", "label_bn": "ডব্লিউএইচও দক্ষিণ এশিয়া সিভিডি চার্ট দেখুন"},
    ),
    _article(
        "pulse-pressure-explained",
        "cardiovascular",
        "What pulse pressure means (Systolic minus Diastolic) in screening",
        "পালস প্রেশার (সিস্টোলিক বিয়োগ ডায়াস্টোলিক) কী এবং স্ক্রিনিংয়ে এর ভূমিকা",
        "Understanding why VitaGuard's DiaBD pathway derives pulse pressure on the server and what a widened gap means physiologically.",
        "কেন ভিটাগার্ডের ডায়াবিডি পাথওয়ে স্বয়ংক্রিয়ভাবে পালস প্রেশার হিসাব করে এবং রক্তচাপের দুটি সংখ্যার ব্যবধান কী নির্দেশ করে।",
        "Pulse pressure is the numerical difference between systolic blood pressure and diastolic blood pressure (for example, 128/80 mm Hg gives a pulse pressure of 48 mm Hg). In DiaBD screening, pulse pressure is computed automatically as one of eight model features.",
        "সিস্টোলিক (উপরের) এবং ডায়াস্টোলিক (নিচের) রক্তচাপের পার্থক্যকে পালস প্রেশার বলা হয়—যেমন রক্তচাপ ১২৮/৮০ মিমি পারদ হলে পালস প্রেশার হলো ৪৮। ডায়াবিডি মডেলে এটি স্বয়ংক্রিয়ভাবে একটি ডিরাইভড ফিচার হিসেবে ব্যবহৃত হয়।",
        article_type="pathway_explainer",
        reading_minutes=4,
        key_points_en=[
            "Resting pulse pressure around 40 mm Hg is typical in healthy young adults, though readings vary with measurement technique and context.",
            "With aging or cardiometabolic stiffness, large arteries become less elastic, often raising systolic pressure and widening pulse pressure.",
            "A single wide or narrow pulse pressure reading at home does not diagnose vascular disease; repeat rested measurements with a clinician.",
        ],
        key_points_bn=[
            "বিশ্রাম অবস্থায় স্বাভাবিক প্রাপ্তবয়স্কদের পালস প্রেশার সাধারণত ৪০ মিমি পারদের আশেপাশে থাকে, তবে মাপার পদ্ধতির কারণে ভিন্নতা হতে পারে।",
            "বয়স বৃদ্ধি বা ধমনীর স্থিতিস্থাপকতা কমে গেলে সিস্টোলিক চাপ বেড়ে গিয়ে পালস প্রেশারের ব্যবধান বাড়তে পারে।",
            "বাসায় একবারের মাপে ব্যবধান বেশি বা কম এলেই রোগ নিশ্চিত হয় না; বিশ্রাম নিয়ে পুনরায় মেপে চিকিৎসকের মতামত নেওয়া উচিত।",
        ],
        sections=[
            {
                "heading_en": "Why systolic must always exceed diastolic in valid inputs",
                "heading_bn": "সঠিক ইনপুটে কেন সিস্টোলিক সর্বদা ডায়াস্টোলিকের চেয়ে বেশি হতে হয়",
                "content_en": "Systolic pressure reflects peak arterial force when the heart contracts, whereas diastolic pressure reflects baseline arterial tone while the heart relaxes between beats. VitaGuard blocks swapped or equal numbers so accidental typing errors do not produce misleading risk outputs.",
                "content_bn": "হৃদপিণ্ড সংকোচনের সময় ধমনীতে সর্বোচ্চ চাপ হলো সিস্টোলিক, আর দুই স্পন্দনের মাঝে প্রসারণের সময় সর্বনিম্ন চাপ হলো ডায়াস্টোলিক। টাইপিং ভুলের কারণে উল্টো সংখ্যা দিলে যাতে ভুল ফলাফল তৈরি না হয়, সেজন্য ভিটাগার্ড তাৎক্ষণিকভাবে ইনপুট যাচাই করে।",
            },
        ],
        tags_en=["pulse pressure", "arterial stiffness", "systolic", "diastolic"],
        tags_bn=["পালস প্রেশার", "রক্তচাপ", "সিস্টোলিক", "ডায়াস্টোলিক"],
    ),
    _article(
        "cardio-warning-signs",
        "cardiovascular",
        "Emergency warning signs: when to skip online tools and go straight to care",
        "জরুরি সতর্ক সংকেত: কখন অনলাইন টুল বাদ দিয়ে সরাসরি হাসপাতালে যাবেন",
        "Online screening tools are built only for stable, symptom-free educational review—never for active chest, breathing, or stroke symptoms.",
        "অনলাইন স্ক্রিনিং টুল কেবল উপসর্গহীন অবস্থায় শিক্ষামূলক ধারণার জন্য—বুকে ব্যথা, শ্বাসকষ্ট বা স্ট্রোকের লক্ষণের সময় ব্যবহারের জন্য নয়।",
        "Never spend time filling out an online calculator when someone feels acutely unwell. Heart attacks and strokes are time-critical emergencies where minutes saved in reaching an emergency department protect heart muscle and brain tissue.",
        "কেউ হঠাৎ অসুস্থ বোধ করলে অনলাইন ক্যালকুলেটরে তথ্য বসানোর পেছনে এক মুহূর্তও নষ্ট করবেন না। হার্ট অ্যাটাক ও স্ট্রোক সময়ের সাথে সম্পর্কিত জরুরি অবস্থা—দ্রুত জরুরি বিভাগে পৌঁছানো জীবন ও অঙ্গের ক্ষতি বাঁচাতে পারে।",
        popular=True,
        faq=True,
        article_type="guide",
        reading_minutes=4,
        key_points_en=[
            "Heart symptoms are not always sharp pain—pressure, tightness, indigestion-like heaviness, jaw ache, or sudden breathlessness count.",
            "Remember F.A.S.T. for stroke: Face drooping, Arm weakness, Speech slurring, Time to rush to an emergency hospital capable of brain imaging.",
            "People with diabetes or older adults may experience milder or atypical chest discomfort ('silent ischemia') such as sudden fatigue or sweating.",
        ],
        key_points_bn=[
            "হার্টের সমস্যা মানেই সবসময় তীব্র খোঁচানো ব্যথা নয়—বুকে চাপ, ভারী ভাব, গ্যাস্ট্রিকের মতো অস্বস্তি, চোয়াল ব্যথা বা হঠাৎ শ্বাসকষ্টও হতে পারে।",
            "স্ট্রোক চেনার সহজ সূত্র F.A.S.T.: মুখ একদিকে বেঁকে যাওয়া (Face), এক হাত দুর্বল হওয়া (Arm), কথা জড়িয়ে যাওয়া (Speech), দ্রুত হাসপাতালে নেওয়া (Time)।",
            "ডায়াবেটিস রোগী ও প্রবীণদের ক্ষেত্রে বুকের ব্যথা হালকা হতে পারে—হঠাৎ প্রচণ্ড ঘাম, বমি ভাব বা অস্বাভাবিক দুর্বলতাও জরুরি লক্ষণ হতে পারে।",
        ],
        sections=[
            {
                "heading_en": "Why chest discomfort is often mistaken for gastric acidity",
                "heading_bn": "কেন বুকের চাপকে অনেকে সাধারণ গ্যাস্ট্রিক ভেবে ভুল করেন",
                "content_en": "In Bangladesh and South Asia, cardiac ischemia is frequently self-treated at home as 'gas' or heartburn, delaying hospital arrival by crucial hours. When upper abdominal or chest heaviness comes with sweating, exertion intolerance, dizziness, or radiation to the arm or jaw, urgent medical evaluation is essential.",
                "content_bn": "বাংলাদেশ ও দক্ষিণ এশিয়ায় অনেকেই হৃদযন্ত্রের রক্তস্বল্পতাজনিত বুকের চাপকে সাধারণ 'গ্যাস্ট্রিক' বা বুকজ্বালা ভেবে বাসায় বসে থাকেন, ফলে মূল্যবান সময় নষ্ট হয়। বুকের বা উপরের পেটের ভারী ভাবের সাথে ঘাম, হাঁটলে কষ্ট বা হাত-চোয়ালে ব্যথা থাকলে দ্রুত ইসিজি ও চিকিৎসকের মূল্যায়ন জরুরি।",
            },
        ],
        when_to_seek_care_en="Go to the nearest emergency hospital immediately if chest discomfort lasts more than a few minutes, returns with minimal effort, or is accompanied by fainting, sweating, breathlessness, or neurological changes.",
        when_to_seek_care_bn="বুকের অস্বস্তি কয়েক মিনিটের বেশি স্থায়ী হলে, সামান্য পরিশ্রমে ফিরে এলে, অথবা ঘাম, শ্বাসকষ্ট, মাথা ঘোরা বা কথা জড়িয়ে যাওয়ার লক্ষণ থাকলে তাৎক্ষণিক নিকটস্থ হাসপাতালের জরুরি বিভাগে যান।",
        tags_en=["emergency", "red flags", "stroke FAST", "chest pain", "triage"],
        tags_bn=["জরুরি লক্ষণ", "হার্ট অ্যাটাক", "স্ট্রোক", "বুকে ব্যথা", "সতর্কতা"],
    ),

    # =========================================================================
    # 4. BLOOD PRESSURE (blood-pressure)
    # =========================================================================
    _article(
        "bp-reading",
        "blood-pressure",
        "How to read and measure the two blood pressure numbers accurately",
        "রক্তচাপের দুটি সংখ্যা কীভাবে সঠিকভাবে মাপবেন এবং পড়বেন",
        "Systolic is the upper number, diastolic is the lower number—and cuff posture can shift a home reading by 10 to 15 mm Hg.",
        "সিস্টোলিক উপরের সংখ্যা এবং ডায়াস্টোলিক নিচের সংখ্যা—আর বসার ভঙ্গি বা কাফ বাঁধার ভুলে মাপে ১০–১৫ মিমি পারদ পার্থক্য হতে পারে।",
        "VitaGuard validates that diastolic pressure is strictly lower than systolic before running screening estimates. A single elevated reading after climbing stairs, drinking strong tea/coffee, or feeling anxious does not diagnose hypertension; clinicians evaluate repeated rested readings.",
        "ভিটাগার্ডে স্ক্রিনিং চালানোর আগে নিশ্চিত করা হয় যে ডায়াস্টোলিক চাপ সিস্টোলিকের চেয়ে কম। সিঁড়ি ভেঙে ওঠার পর, চা-কফি খেয়ে বা দুশ্চিন্তার মধ্যে একবার রক্তচাপ বেশি এলেই উচ্চ রক্তচাপ প্রমাণিত হয় না; চিকিৎসক বিশ্রাম অবস্থায় একাধিক দিনের গড় মাপ দেখেন।",
        popular=True,
        article_type="guide",
        reading_minutes=5,
        key_points_en=[
            "Rest quietly for 5 minutes with back supported, feet flat on the floor (legs uncrossed), and an empty bladder before measuring.",
            "Place an appropriately sized upper-arm cuff on bare skin or thin fabric supported at heart level—talking during inflation raises readings.",
            "Take two readings 1 minute apart and record both numbers along with date and time for your doctor.",
        ],
        key_points_bn=[
            "রক্তচাপ মাপার আগে অন্তত ৫ মিনিট পিঠ হেলান দিয়ে, পা মেঝেতে সমান রেখে (পায়ের ওপর পা না তুলে) নীরবে বিশ্রাম নিন।",
            "সঠিক মাপের উপরের বাহুর কাফ হৃদপিণ্ডের সমান্তরালে টেবিলের ওপর রেখে মাপুন এবং মাপার সময় কথা বলবেন না।",
            "১ মিনিট ব্যবধানে পরপর দুবার মেপে তারিখ ও সময়সহ খাতায় লিখে রাখুন যাতে চিকিৎসক ধারা বুঝতে পারেন।",
        ],
        sections=[
            {
                "heading_en": "Common measurement errors at home and pharmacies",
                "heading_bn": "বাসায় বা ফার্মেসিতে রক্তচাপ মাপার সাধারণ ভুলসমূহ",
                "content_en": "Measuring immediately after walking through traffic, letting the arm hang unsupported, wrapping the cuff over thick clothing, or using a wrist monitor held below heart level commonly inflates numbers. Upper-arm validated oscillometric monitors or calibrated clinical cuffs give steadier tracking.",
                "content_bn": "রাস্তা দিয়ে হেঁটে এসেই সাথে সাথে মাপা, হাত ঝুলিয়ে রাখা, মোটা কাপড়ের ওপর কাফ বাঁধা কিংবা ফুল মুত্রথলি নিয়ে মাপলে রক্তচাপ প্রকৃত মাত্রার চেয়ে বেশি দেখাতে পারে। শান্ত পরিবেশে সঠিক নিয়মে মাপাই নির্ভরযোগ্য।",
            },
            {
                "heading_en": "White-coat vs. masked blood pressure patterns",
                "heading_bn": "হোয়াইট-কোট এবং মাস্কড রক্তচাপের ধারণা",
                "content_en": "Some people show higher blood pressure only in busy clinics due to nervousness ('white-coat effect'), while others read normal in clinic yet run higher during daily stress ('masked hypertension'). A calm 7-day home log helps your physician distinguish between them.",
                "content_bn": "অনেকের ক্ষেত্রে ক্লিনিকের ভিড় বা দুশ্চিন্তায় রক্তচাপ সাময়িকভাবে বেড়ে যায় (হোয়াইট-কোট ইফেক্ট), আবার কারও চেম্বারে স্বাভাবিক থাকলেও দৈনন্দিন চাপে বেশি থাকে। ৭ দিনের ঘরোয়া লগ চিকিৎসককে সঠিক চিত্র বুঝতে সহায়তা করে।",
            },
        ],
        myth_vs_fact={
            "myth_en": "High blood pressure always causes neck pain, dizziness, or anger bursts when it goes up.",
            "myth_bn": "রক্তচাপ বাড়লে সবসময় ঘাড় ব্যথা, মাথা ঘোরা বা মেজাজ খিটখিটে হওয়ার লক্ষণ দেখা দেয়।",
            "fact_en": "Most people with elevated blood pressure feel completely normal; neck ache or stress can raise BP temporarily rather than being a reliable gauge of daily hypertension.",
            "fact_bn": "অধিকাংশ ক্ষেত্রে উচ্চ রক্তচাপে কোনো বাহ্যিক উপসর্গই থাকে না; তাই অনুমানের বদলে সঠিক নিয়মে মেপে দেখা জরুরি।",
        },
        when_to_seek_care_en="Seek immediate emergency care if a severely high blood pressure reading (such as >=180/120 mm Hg) occurs alongside chest pain, shortness of breath, vision changes, severe headache, confusion, or weakness.",
        when_to_seek_care_bn="রক্তচাপ অত্যন্ত বেশি (যেমন ১৮০/১২০ বা তার বেশি) হওয়ার পাশাপাশি বুকে ব্যথা, শ্বাসকষ্ট, চোখে ঝাপসা দেখা, তীব্র মাথাব্যথা বা অবশ ভাব থাকলে তাৎক্ষণিক জরুরি চিকিৎসা নিন।",
        tags_en=["blood pressure", "systolic", "diastolic", "cuff posture", "home monitoring"],
        tags_bn=["রক্তচাপ", "সিস্টোলিক", "ডায়াস্টোলিক", "বিপি মাপার নিয়ম"],
        related_pathway={"route": "/bangladesh", "label_en": "Use Rested BP in Screening Tools", "label_bn": "স্ক্রিনিং টুলে রক্তচাপ ব্যবহার করুন"},
    ),
    _article(
        "silent-hypertension-bd",
        "blood-pressure",
        "Why hypertension often goes unnoticed in Bangladesh — and organs it affects",
        "বাংলাদেশে উচ্চ রক্তচাপ কেন নীরবে থাকে এবং শরীরের কোন অঙ্গগুলোকে প্রভাবিত করে",
        "Understanding why asymptomatic high blood pressure deserves routine monitoring to protect kidneys, brain, eyes, and heart.",
        "কোনো লক্ষণ না থাকলেও উচ্চ রক্তচাপ কীভাবে কিডনি, মস্তিষ্ক, চোখ ও হৃদযন্ত্রের ক্ষতি করতে পারে এবং কেন নিয়মিত পর্যবেক্ষণ প্রয়োজন।",
        "National surveys in Bangladesh consistently find that a large share of adults living with elevated blood pressure are either unaware of it or check it only when feeling unwell. Periodic rested checks during routine clinic visits catch sustained elevations early.",
        "বাংলাদেশের জনস্বাস্থ্য জরিপে দেখা যায়, উচ্চ রক্তচাপে আক্রান্ত অনেক প্রাপ্তবয়স্ক মানুষ নিজেরা তা জানেন না অথবা কেবল অসুস্থ বোধ করলেই প্রেশার মাপান। নিয়মিত বিরতিতে বিশ্রাম অবস্থায় রক্তচাপ পরীক্ষা করলে শুরুতেই সতর্ক হওয়া সম্ভব।",
        article_type="prevention_brief",
        reading_minutes=4,
        key_points_en=[
            "Sustained high arterial pressure strains fragile filtering vessels in the kidneys (nephropathy) and small vessels in the retina and brain.",
            "Extra table salt (kancha lobon), salted pickles, packaged chanachur/chips, and processed sauces add substantial daily sodium.",
            "Lifestyle steps and physician-guided care work best consistently over years, not just on days when a headache appears.",
        ],
        key_points_bn=[
            "দীর্ঘদিন অনিয়ন্ত্রিত উচ্চ রক্তচাপ কিডনির ছাঁকনি নালী, চোখের রেটিনা এবং মস্তিষ্কের রক্তনালীর ওপর নীরবে চাপ সৃষ্টি করে।",
            "পাতে বাড়তি কাঁচা লবণ, নোনা আচার, চানাচুর, চিপস ও প্রক্রিয়াজাত সস দৈনন্দিন সোডিয়াম গ্রহণ অনেক বাড়িয়ে দেয়।",
            "মাথাব্যথা হলে প্রেশার মাপা বা এক-দুদিন নিয়ম মানার বদলে ধারাবাহিক জীবনযাত্রা ও চিকিৎসকের ফলোআপই প্রকৃত সুরক্ষা দেয়।",
        ],
        sections=[
            {
                "heading_en": "The kancha lobon (extra table salt) habit",
                "heading_bn": "পাতে বাড়তি কাঁচা লবণ খাওয়ার অভ্যাস ও রক্তচাপ",
                "content_en": "Adding loose salt at the dining table on top of already-seasoned curries can easily push daily sodium intake to double recommended public-health limits. Gradually reducing added table salt allows taste buds to adapt within a few weeks.",
                "content_bn": "রান্নায় লবণ দেওয়ার পরও ভাতের পাতে আলাদা কাঁচা লবণ নেওয়ার অভ্যাসে শরীরের দৈনিক সোডিয়াম গ্রহণ নিরাপদ সীমার দ্বিগুণ ছাড়িয়ে যেতে পারে। ধীরে ধীরে বাড়তি লবণ কমালে কয়েক সপ্তাহের মধ্যেই জিহ্বার স্বাদ মানিয়ে নেয়।",
            },
        ],
        tags_en=["hypertension", "sodium", "table salt", "kidney health", "stroke prevention"],
        tags_bn=["উচ্চ রক্তচাপ", "কাঁচা লবণ", "কিডনি সুরক্ষা", "স্ট্রোক প্রতিরোধ"],
    ),
    _article(
        "bp-home-log-guide",
        "blood-pressure",
        "How to keep a 7-day blood pressure log before a doctor's appointment",
        "চিকিৎসকের কাছে যাওয়ার আগে ৭ দিনের রক্তচাপ চার্ট তৈরি করার নিয়ম",
        "A structured morning-and-evening log gives your clinician far better insight than a single rushed clinic measurement.",
        "চেম্বারে তাড়াহুড়োর মধ্যে একবার মাপার চেয়ে সকাল-সন্ধ্যার ৭ দিনের গোছানো রক্তচাপ তালিকা চিকিৎসককে অনেক স্পষ্ট ধারণা দেয়।",
        "When a screening tool flags elevated blood pressure (`>=140/90` in DiaBD's derived indicator) or when your doctor asks for home tracking, recording rested morning and evening values for one week creates clear, actionable clinical context.",
        "স্ক্রিনিংয়ে রক্তচাপ বেশি ধরা পড়লে বা চিকিৎসক বাসায় পর্যবেক্ষণের পরামর্শ দিলে এক সপ্তাহ সকাল ও সন্ধ্যায় শান্ত অবস্থায় রক্তচাপ লিখে রাখলে তা পরবর্তী পরামর্শে দারুণ কাজে আসে।",
        article_type="clinical_prep",
        reading_minutes=3,
        key_points_en=[
            "Measure at consistent times—for example, morning before breakfast/tea and evening before dinner.",
            "Write down the exact numbers (e.g., 132/84 mm Hg), heart rate, arm used, and brief context notes like poor sleep.",
            "Bring your home blood pressure machine to the clinic once a year so your doctor can check cuff size and accuracy.",
        ],
        key_points_bn=[
            "প্রতিদিন নির্দিষ্ট সময়ে মাপুন—যেমন সকালে নাস্তা বা চায়ের আগে এবং সন্ধ্যায় রাতের খাবারের আগে।",
            "উভয় সংখ্যা (যেমন ১৩২/৮৪), পালস রেট, কোন হাতে মেপেছেন এবং ঘুম কম হওয়া বা বিশেষ কোনো তথ্য পাশে ছোট করে লিখুন।",
            "বছরে অন্তত একবার বাসার প্রেশার মাপার মেশিনটি চেম্বারে নিয়ে চিকিৎসকের মাপের সাথে মিলিয়ে নেওয়া ভালো।",
        ],
        sections=[
            {
                "heading_en": "Avoid obsessive hourly re-checking",
                "heading_bn": "বারবার আতঙ্কিত হয়ে প্রতি ঘণ্টায় প্রেশার মাপা এড়িয়ে চলুন",
                "content_en": "Checking blood pressure ten times in an hour out of worry triggers adrenaline, which pushes readings even higher. Unless you have red-flag emergency symptoms, stick to calm, scheduled readings.",
                "content_bn": "দুশ্চিন্তা করে এক ঘণ্টায় বারবার প্রেশার মাপলে শরীরে অ্যাড্রেনালিন নিঃসরণ বেড়ে রক্তচাপ আরও বেড়ে যেতে পারে। জরুরি উপসর্গ না থাকলে শান্তভাবে নির্ধারিত সময়ে মাপুন।",
            },
        ],
        tags_en=["BP log", "appointment prep", "home monitor"],
        tags_bn=["বিপি চার্ট", "চেম্বার প্রস্তুতি", "ঘরোয়া পর্যবেক্ষণ"],
    ),

    # =========================================================================
    # 5. HEART DISEASE (heart-disease)
    # =========================================================================
    _article(
        "heart-pathways",
        "heart-disease",
        "Two different heart pathways: Cleveland 1984 referral model vs. WHO South Asia chart",
        "হৃদরোগ মূল্যায়নের দুটি আলাদা পথ: ক্লিভল্যান্ড মডেল বনাম ডব্লিউএইচও দক্ষিণ এশিয়া চার্ট",
        "Why a hospital catheterization research dataset and a community 10-year risk lookup answer completely different questions.",
        "কেন হাসপাতালের ক্যাথেটারাইজেশন গবেষণা ডেটাসেট এবং কমিউনিটি ১০-বছরের ঝুঁকি চার্ট সম্পূর্ণ ভিন্ন প্রশ্নের উত্তর দেয়।",
        "The Cleveland tool comes from a 1984 cardiology referral cohort of 297 patients using 13 clinical and exercise-test features, displaying global logistic coefficients. The WHO South Asia non-laboratory chart is a deterministic published lookup for ages 40 to 74 without prior heart attack or stroke. Neither output is a personal diagnosis.",
        "ক্লিভল্যান্ড টুলটি ১৯৮৪ সালের ২৯৭ জন কার্ডিওলজি রেফারাল রোগীর ১৩টি ক্লিনিক্যাল ও এক্সারসাইজ টেস্ট তথ্যের ওপর তৈরি এবং গ্লোবাল সহগ দেখায়। অন্যদিকে ডব্লিউএইচও দক্ষিণ এশিয়া চার্টটি ৪০–৭৪ বছর বয়সীদের (যাঁদের আগে হার্ট অ্যাটাক বা স্ট্রোক হয়নি) জন্য প্রকাশিত একটি নির্দিষ্ট ছক। এর কোনোটিই ব্যক্তিগত রোগ নির্ণয় নয়।",
        popular=True,
        featured=True,
        article_type="pathway_explainer",
        reading_minutes=5,
        key_points_en=[
            "Cleveland requires specialized referral measurements such as fluoroscopy major vessels (`ca`), thallium scan (`thal`), and exercise ST depression (`oldpeak`)—never guess missing hospital values.",
            "WHO South Asia non-lab lookup requires only age (40–74), sex, smoking status, systolic BP, and BMI.",
            "Locked-test accuracy on 60 historical Cleveland rows (91.67%) does NOT generalize to community screening in Bangladesh.",
        ],
        key_points_bn=[
            "ক্লিভল্যান্ড ফর্মে ফ্লুরোস্কোপি (`ca`), থ্যালিয়াম স্ক্যান (`thal`) ও ইটিটি (`oldpeak`)-এর মতো বিশেষায়িত হাসপাতালের রিপোর্ট লাগে—না জানা সংখ্যা কখনোই অনুমান করে বসাবেন না।",
            "ডব্লিউএইচও দক্ষিণ এশিয়া চার্টে কেবল বয়স (৪০–৭৪), লিঙ্গ, ধূমপান, সিস্টোলিক রক্তচাপ ও বিএমআই প্রয়োজন হয়।",
            "ক্লিভল্যান্ডের ৬০টি পুরোনো টেস্ট রেকর্ডের ৯১.৬৭% অ্যাকুরেসি বাংলাদেশের সাধারণ মানুষের কমিউনিটি স্ক্রিনিংয়ের সক্ষমতা প্রমাণ করে না।",
        ],
        sections=[
            {
                "heading_en": "Spectrum bias in referral cohorts",
                "heading_bn": "রেফারাল কোহর্টে স্পেকট্রাম সীমাবদ্ধতা কী",
                "content_en": "Patients referred for coronary angiography in a tertiary hospital already have chest pain or abnormal stress tests. A model trained on such high-prevalence referrals behaves very differently if applied to everyday asymptomatic adults.",
                "content_bn": "যাঁদের করোনারি এনজিওগ্রাফির জন্য বিশেষায়িত হাসপাতালে রেফার করা হয়, তাঁদের মধ্যে আগে থেকেই তীব্র উপসর্গ বা সন্দেহজনক রিপোর্ট থাকে। এমন রোগীদের ডেটায় তৈরি মডেল সাধারণ সুস্থ মানুষের ওপর একইভাবে প্রযোজ্য হয় না।",
            },
            {
                "heading_en": "How deterministic chart verification works",
                "heading_bn": "ডব্লিউএইচও চার্টের নির্ভুলতা কীভাবে যাচাই করা হয়েছে",
                "content_en": "VitaGuard verified 700 out of 700 lookup cells against the encoded WHO South Asia table structure. Table consistency confirms that software lookup matches the chart cells—not that a chart band predicts an individual's exact fate.",
                "content_bn": "ভিটাগার্ডের কোডে ডব্লিউএইচও দক্ষিণ এশিয়া চার্টের ৭০০টি ঘরের মধ্যে ৭০০টিই মিলিয়ে দেখা হয়েছে। এর অর্থ সফটওয়্যার সঠিকভাবে ছকের ঘর খুঁজে বের করে—কিন্তু ছকের শতাংশ কোনো ব্যক্তির নিশ্চিত ভবিষ্যৎবাণী নয়।",
            },
        ],
        tags_en=["Cleveland", "WHO chart", "heart disease", "referral cohort", "model limits"],
        tags_bn=["ক্লিভল্যান্ড", "ডব্লিউএইচও চার্ট", "হৃদরোগ", "মডেলের সীমাবদ্ধতা"],
        related_pathway={"route": "/predict/cardio", "label_en": "Inspect Cleveland Research Form", "label_bn": "ক্লিভল্যান্ড গবেষণা ফর্ম দেখুন"},
    ),
    _article(
        "prior-event-safety-gate",
        "heart-disease",
        "Why a prior heart attack or stroke immediately stops primary risk charts",
        "আগে হার্ট অ্যাটাক বা স্ট্রোক হয়ে থাকলে কেন প্রাথমিক ঝুঁকি চার্ট থেমে যায়",
        "Understanding primary vs. secondary cardiovascular prevention and why VitaGuard blocks false reassurance.",
        "প্রাথমিক ও মাধ্যমিক হৃদরোগ প্রতিরোধের পার্থক্য এবং কেন ভিটাগার্ড বিভ্রান্তিকর কম স্কোর দেখানো থেকে বিরত থাকে।",
        "If someone has already experienced a myocardial infarction (heart attack) or stroke, primary-prevention 10-year risk charts no longer apply. VitaGuard's WHO South Asia lookup immediately halts calculation when prior heart attack or stroke is marked true.",
        "কারও যদি ইতিপূর্বে হার্ট অ্যাটাক বা স্ট্রোক হয়ে থাকে, তবে তাঁর ক্ষেত্রে সাধারণ প্রাথমিক প্রতিরোধের ১০-বছরের চার্ট প্রযোজ্য নয়। তাই ভিটাগার্ডের ডব্লিউএইচও চার্টে পূর্ববর্তী হার্ট অ্যাটাক বা স্ট্রোক নির্বাচন করলে সাথে সাথে হিসাব বন্ধ হয়ে যায়।",
        faq=True,
        article_type="faq",
        reading_minutes=4,
        key_points_en=[
            "Primary prevention estimates first-time event risk in people without established atherosclerotic cardiovascular disease.",
            "Secondary prevention applies to survivors of prior heart attack or stroke, who already require dedicated specialist follow-up regardless of current BP or BMI.",
            "Computing a '5%–10%' chart cell for a heart-attack survivor could create dangerous false reassurance—so a hard safety gate stops the lookup.",
        ],
        key_points_bn=[
            "প্রাথমিক প্রতিরোধ চার্ট তৈরি করা হয়েছে যাঁদের আগে কখনো হার্ট অ্যাটাক বা স্ট্রোক হয়নি তাঁদের প্রথম ঝুঁকির ধারণা দেওয়ার জন্য।",
            "পূর্বে হার্ট অ্যাটাক বা স্ট্রোক হয়ে থাকলে বর্তমান রক্তচাপ বা বিএমআই স্বাভাবিক দেখালেও তিনি উচ্চ-যত্ন বা সেকেন্ডারি প্রিভেনশন পর্যায়ে থাকেন।",
            "এমন ব্যক্তির জন্য চার্টের কম শতাংশ দেখানো মারাত্মক বিভ্রান্তি তৈরি করতে পারে—তাই সেফটি গেট গণনা থামিয়ে চিকিৎসকের তত্ত্বাবধানে থাকার বার্তা দেয়।",
        ],
        sections=[
            {
                "heading_en": "Safety gates are a core Responsible AI principle",
                "heading_bn": "সেফটি গেট কেন দায়িত্বশীল স্বাস্থ্য প্রযুক্তির অপরিহার্য অংশ",
                "content_en": "Responsible health software knows when NOT to output a number. Refusing out-of-scope inputs—whether age 39 on a 40–74 chart or established cardiovascular history—protects users from misinterpreting inapplicable math.",
                "content_bn": "দায়িত্বশীল স্বাস্থ্য সফটওয়্যারের অন্যতম বৈশিষ্ট্য হলো কখন সংখ্যা দেখানো উচিত নয় তা জানা। বয়সের সীমার বাইরে হলে বা পূর্ববর্তী গুরুতর রোগের ইতিহাস থাকলে অনুমান না করে স্পষ্ট সীমা জানানোই নিরাপদ।",
            },
        ],
        tags_en=["safety gate", "secondary prevention", "stroke", "heart attack", "WHO chart"],
        tags_bn=["সেফটি গেট", "হার্ট অ্যাটাক", "স্ট্রোক", "নিরাপত্তা সীমা"],
    ),

    # =========================================================================
    # 6. NUTRITION AND DIET (nutrition)
    # =========================================================================
    _article(
        "nutrition-note",
        "nutrition",
        "Everyday Bangladeshi plate balance — and why this site does not prescribe diets",
        "বাংলাদেশি খাবারের থালায় সুষম ভারসাম্য—এবং কেন এই সাইট ব্যক্তিগত ডায়েট দেয় না",
        "General nutrition literacy around staple carbohydrates, protein, fiber, and why individualized meal plans require a clinician or dietitian.",
        "ভাত, ডাল, মাছ, শাকসবজি ও আঁশযুক্ত খাবারের সাধারণ পুষ্টি ধারণা এবং কেন ব্যক্তিগত খাদ্যতালিকার জন্য চিকিৎসক বা পুষ্টিবিদ প্রয়োজন।",
        "Meal planning depends on a person's medical conditions, kidney function, work schedule, cultural staples, and prescribed medicines. VitaGuard does not invent calorie targets or forbidden food lists, while sharing foundational public-health nutrition literacy.",
        "খাদ্যতালিকা নির্ভর করে একজন মানুষের শারীরিক অবস্থা, কিডনির কার্যকারিতা, দৈনন্দিন শ্রম ও চলমান ওষুধের ওপর। ভিটাগার্ড কোনো নির্দিষ্ট ক্যালোরি চার্ট বা নিষিদ্ধ খাবারের তালিকা দেয় না, তবে সাধারণ জনস্বাস্থ্য পুষ্টি সচেতনতা তুলে ধরে।",
        article_type="guide",
        reading_minutes=4,
        key_points_en=[
            "Balancing plate proportions—pairing moderate rice/roti portions with generous non-starchy vegetables (shak/sobji), lentils (dal), and fish, egg, or legumes—slows post-meal glucose spikes.",
            "Whole fiber from vegetables, pulses, and whole fruits slows digestion far better than sweetened fruit juices.",
            "People with kidney disease, pregnancy, or insulin therapy need tailored dietitian guidance rather than generic internet rules.",
        ],
        key_points_bn=[
            "থালার অর্ধেক শাকসবজি, এক-চতুর্থাংশ মাছ/ডিম/ডালজাতীয় আমিষ এবং বাকি অংশ পরিমিত ভাত বা রুটি রাখলে খাবারের পর শর্করা ধীরে বাড়ে।",
            "ফলের রসের চেয়ে আস্ত ফল, ডাল ও আঁশযুক্ত সবজি হজম প্রক্রিয়াকে ধীর ও স্বাস্থ্যকর রাখে।",
            "কিডনি জটিলতা, গর্ভাবস্থা বা ইনসুলিন গ্রহণকারীদের ক্ষেত্রে সাধারণ নিয়মের বদলে পুষ্টিবিদ বা চিকিৎসকের ব্যক্তিগত পরামর্শ অপরিহার্য।",
        ],
        sections=[
            {
                "heading_en": "Why extreme crash diets backfire",
                "heading_bn": "হঠাৎ কঠোর ক্র্যাশ ডায়েট বা ভাত পুরোপুরি বন্ধ করা কেন ঝুঁকিপূর্ণ হতে পারে",
                "content_en": "Abruptly cutting out staple foods without professional guidance often causes fatigue, nutrient gaps, rebound overeating, or dangerous low blood sugar (hypoglycemia) in people taking glucose-lowering medicines. Sustainable portion balance is safer and more practical.",
                "content_bn": "বিশেষজ্ঞের পরামর্শ ছাড়া হঠাৎ প্রধান খাবার পুরোপুরি বাদ দিলে তীব্র দুর্বলতা, পুষ্টিহীনতা এবং ডায়াবেটিসের ওষুধ গ্রহণকারীদের ক্ষেত্রে রক্তের সুগার বিপজ্জনকভাবে কমে যাওয়ার (হাইপোগ্লাইসেমিয়া) ঝুঁকি থাকে। তাই পরিমিত ও টেকসই ভারসাম্যই নিরাপদ।",
            },
            {
                "heading_en": "Eating order and mindful pacing",
                "heading_bn": "খাবার গ্রহণের ক্রম ও পরিমিত গতি",
                "content_en": "Starting meals with salad, vegetables, and protein alongside or before refined starches helps moderate how rapidly glucose enters the bloodstream and supports natural satiety signals.",
                "content_bn": "খাবারের শুরুতে সালাদ, সবজি ও আমিষজাতীয় পদ গ্রহণ করে ধীরে চিবিয়ে খেলে তৃপ্তি দ্রুত আসে এবং রক্তে শর্করা শোষণের গতি সহনীয় থাকে।",
            },
        ],
        myth_vs_fact={
            "myth_en": "Bitter gourd juice (korola) or herbal teas can cure diabetes and replace clinical care.",
            "myth_bn": "করলার রস বা ভেষজ পানীয় খেলেই ডায়াবেটিস সেরে যায় এবং চিকিৎসকের ফলোআপ লাগে না।",
            "fact_en": "Vegetables like bitter gourd are nutritious foods, but no vegetable or herbal drink replaces laboratory monitoring or prescribed medical care.",
            "fact_bn": "করলা বা শাকসবজি পুষ্টিকর খাবার হিসেবে ভালো, কিন্তু তা কখনোই ল্যাব পরীক্ষা বা চিকিৎসকের চিকিৎসার বিকল্প নয়।",
        },
        tags_en=["nutrition", "Bangladeshi plate", "fiber", "dietitian"],
        tags_bn=["পুষ্টি", "খাদ্যাভ্যাস", "সুষম খাবার", "ডায়েট সচেতনতা"],
    ),
    _article(
        "hidden-salt-sugar-fats",
        "nutrition",
        "Spotting hidden salt, added sugars, and reheated oils in everyday snacks",
        "দৈনন্দিন নাস্তা ও চায়ে লুকানো লবণ, চিনি এবং বারবার পোড়ানো তেলের প্রভাব",
        "How small daily habits—sweetened condensed-milk tea, bakery trans fats, and salty snacks—accumulate over months.",
        "কনডেন্সড মিল্কের চা, বেকারি ও ভাজাপোড়ার ট্রান্স-ফ্যাট এবং অতিরিক্ত লবণ কীভাবে নীরবে হৃদযন্ত্র ও মেটাবলিক ঝুঁকি বাড়ায়।",
        "Cardiometabolic strain rarely comes from one festive meal; it usually accumulates through small, repeated daily habits such as multiple cups of heavily sweetened tea, deep-fried street snacks cooked in reheated oil, and high-sodium packaged foods.",
        "হৃদযন্ত্র বা শর্করার ঝুঁকি সাধারণত একদিনের উৎসবের খাবার থেকে তৈরি হয় না; বরং প্রতিদিন কয়েক কাপ অতিরিক্ত মিষ্টি চা, বারবার পোড়ানো তেলে ভাজা নাস্তা এবং প্যাকেটজাত নোনা খাবারের নিয়মিত অভ্যাস থেকেই ধীরে ধীরে বাড়ে।",
        article_type="prevention_brief",
        reading_minutes=4,
        key_points_en=[
            "Repeatedly reheated frying oil generates oxidized lipids and trans fatty acids that adversely affect LDL/HDL cholesterol balance.",
            "Sweetened beverages, soft drinks, and condensed-milk teas deliver rapid liquid sugar with zero dietary fiber.",
            "Reading nutrition labels for sodium, added sugars, and partially hydrogenated oils builds everyday awareness.",
        ],
        key_points_bn=[
            "একই তেল বারবার গরম করে ভাজাপোড়া করলে ট্রান্স-ফ্যাট তৈরি হয়, যা রক্তের ক্ষতিকর কোলেস্টেরল (LDL) বাড়ায় এবং উপকারী কোলেস্টেরল (HDL) কমায়।",
            "কোমল পানীয়, প্যাকেট জুস ও অতিরিক্ত চিনি বা কনডেন্সড মিল্কের চায়ে কোনো আঁশ না থাকায় রক্তে দ্রুত শর্করা বাড়ায়।",
            "খাবারের প্যাকেটের গায়ে সোডিয়াম, বাড়তি চিনি ও হাইড্রোজেনেটেড তেলের তথ্য দেখার অভ্যাস সচেতনতা বাড়ায়।",
        ],
        sections=[
            {
                "heading_en": "Practical swaps that respect local taste",
                "heading_bn": "দেশীয় স্বাদ বজায় রেখে সহজ স্বাস্থ্যকর অভ্যাস",
                "content_en": "Stepping down sugar in tea gradually over two weeks, choosing roasted chickpeas (chola), nuts, cucumber, or seasonal local fruits (guava, hog plum/amra, jamun) over deep-fried snacks, and cooking at home with measured oil make everyday nutrition gentler on blood vessels.",
                "content_bn": "চায়ে চিনির পরিমাণ ধাপে ধাপে কমানো, ডুবো তেলে ভাজা সিঙ্গারা-পুরির বদলে ছোলা, বাদাম, শসা বা দেশি মৌসুমি ফল (পেয়ারা, আমড়া, জাম) বেছে নেওয়া এবং রান্নায় পরিমিত তেল ব্যবহার রক্তনালীর সুস্থতায় সহায়ক।",
            },
        ],
        tags_en=["trans fat", "added sugar", "sodium", "tea habits", "heart-healthy cooking"],
        tags_bn=["ট্রান্স ফ্যাট", "চিনি", "ভাজাপোড়া", "স্বাস্থ্যকর নাস্তা"],
    ),
    _article(
        "nutrition-fasting-hydration",
        "nutrition",
        "Hydration, meal timing, and discussing religious fasting safely with your doctor",
        "পর্যাপ্ত পানি পান, খাবারের সময় এবং রোজা বা উপবাসের আগে চিকিৎসকের পরামর্শ",
        "Why hydration and pre-fasting medical planning matter for adults managing blood pressure or blood sugar.",
        "রক্তচাপ বা ডায়াবেটিস থাকলে পর্যাপ্ত পানি পান এবং রোজা শুরুর আগে চিকিৎসকের সাথে ওষুধ ও খাবারের সময় সমন্বয় করা কেন জরুরি।",
        "In Bangladesh's warm, humid climate—and especially during Ramadan fasting—fluid balance and meal timing strongly influence blood pressure stability, kidney hydration, and blood glucose swings.",
        "বাংলাদেশের উষ্ণ ও আর্দ্র আবহাওয়ায়—বিশেষ করে পবিত্র রমজান মাসে রোজা রাখার সময়—পানি পানের ভারসাম্য ও খাবারের ব্যবধান রক্তচাপ, কিডনি এবং রক্তের শর্করার ওঠানামায় বড় ভূমিকা রাখে।",
        article_type="clinical_prep",
        reading_minutes=4,
        key_points_en=[
            "Dehydration in hot weather can cause dizziness, concentrated urine, blood pressure drops, or false tiredness.",
            "Anyone taking diabetes or blood pressure tablets should consult their doctor weeks before Ramadan to review safe fasting risk and timing.",
            "Breaking a fast gently with water and balanced whole foods avoids abrupt glycemic surges caused by heavy syrups and deep-fried platters.",
        ],
        key_points_bn=[
            "গরমে পানিশূন্যতা হলে মাথা ঘোরা, প্রস্রাব গাঢ় হওয়া, রক্তচাপ কমে যাওয়া বা অতিরিক্ত ক্লান্তি দেখা দিতে পারে।",
            "ডায়াবেটিস বা প্রেশারের ওষুধ গ্রহণকারীদের রমজানের কয়েক সপ্তাহ আগেই চিকিৎসকের সাথে পরামর্শ করে নিরাপদ পরিকল্পনা নেওয়া উচিত।",
            "ইফতারে অতিরিক্ত শরবত ও ভাজাপোড়ার বদলে পানি ও সুষম খাবার দিয়ে শুরু করলে হঠাৎ সুগার ও অ্যাসিডিটির চাপ কমে।",
        ],
        sections=[
            {
                "heading_en": "Knowing when medical safety requires breaking a fast",
                "heading_bn": "কখন শারীরিক নিরাপত্তার স্বার্থে দ্রুত চিকিৎসা ও সতর্কতা জরুরি",
                "content_en": "Clinicians educate patients on recognizing tremors, cold sweat, confusion, faintness, or severe dehydration—situations where health safety comes first and prompt medical guidance is essential.",
                "content_bn": "হাত-পা কাঁপা, ঠান্ডা ঘাম, মাথা ঘুরে পড়ে যাওয়া বা তীব্র পানিশূন্যতার লক্ষণ দেখা দিলে জীবন ও স্বাস্থ্যের নিরাপত্তা সবার আগে—এ বিষয়ে আগে থেকেই চিকিৎসকের কাছ থেকে স্পষ্ট নির্দেশনা জেনে রাখা প্রয়োজন।",
            },
        ],
        doctor_questions_en=[
            "Is prolonged fasting medically safe for my current kidney, heart, or glucose status?",
            "What symptoms mean I must stop fasting immediately and check my health?",
        ],
        doctor_questions_bn=[
            "আমার বর্তমান কিডনি, হার্ট বা শর্করার অবস্থায় দীর্ঘ সময় না খেয়ে থাকা কি শারীরিকভাবে নিরাপদ?",
            "কোন লক্ষণ দেখা দিলে সাথে সাথে সতর্ক হতে হবে এবং পরীক্ষা করাতে হবে?",
        ],
        tags_en=["hydration", "Ramadan", "fasting safety", "meal timing"],
        tags_bn=["পানি পান", "রমজান ও স্বাস্থ্য", "খাবারের সময়"],
    ),

    # =========================================================================
    # 7. PHYSICAL ACTIVITY (activity)
    # =========================================================================
    _article(
        "activity-note",
        "activity",
        "Everyday movement is beneficial — and why this site does not prescribe exercise doses",
        "নিয়মিত হাঁটাচলার উপকারিতা—এবং কেন এই সাইট ব্যায়ামের প্রেসক্রিপশন দেয় না",
        "How muscle activity supports insulin sensitivity and vascular health, alongside safety limits that require clinical clearance.",
        "শারীরিক সচলতা কীভাবে ইনসুলিনের কার্যকারিতা ও রক্তনালীর স্বাস্থ্যে সহায়তা করে এবং কখন চিকিৎসকের অনুমতি ছাড়া ব্যায়াম করা বিপজ্জনক।",
        "VitaGuard does not assign workout intensities or exercise doses. Safe movement depends on cardiac history, joint health, blood pressure control, and vision/foot status. Chest pain, severe breathlessness, or dizziness is a reason to stop immediately and seek clinical care.",
        "ভিটাগার্ড কোনো নির্দিষ্ট ব্যায়ামের মাত্রা বা ডোজ নির্ধারণ করে না। নিরাপদ শারীরিক পরিশ্রম নির্ভর করে হৃদযন্ত্রের ইতিহাস, অস্থিসন্ধি, রক্তচাপ ও পায়ের অবস্থার ওপর। বুকে ব্যথা, তীব্র শ্বাসকষ্ট বা মাথা ঘোরা শুরু হলে তাৎক্ষণিক থেমে চিকিৎসকের শরণাপন্ন হতে হবে।",
        popular=True,
        article_type="guide",
        reading_minutes=4,
        key_points_en=[
            "Contracting skeletal muscles absorb glucose from blood even with lower insulin demand, helping post-meal glycemic balance.",
            "Gradual consistency—such as gentle daily walking—is far safer for beginners than sudden intense weekend exertion.",
            "People with uncontrolled hypertension, chest discomfort, retinopathy, or foot numbness should get a doctor's clearance before vigorous routines.",
        ],
        key_points_bn=[
            "হাঁটাচলার সময় পেশি রক্ত থেকে গ্লুকোজ গ্রহণ করে, যা খাবারের পর শর্করার ভারসাম্য রক্ষায় প্রাকৃতিকভাবে সহায়তা করে।",
            "অভ্যাস না থাকলে হঠাৎ একদিন ভারী ব্যায়ামের চেয়ে প্রতিদিন স্বস্তিদায়ক গতিতে নিয়মিত হাঁটা অনেক বেশি নিরাপদ।",
            "অনিয়ন্ত্রিত রক্তচাপ, বুকে অস্বস্তি, চোখের রেটিনার সমস্যা বা পায়ে অবশ ভাব থাকলে ভারী ব্যায়ামের আগে অবশ্যই চিকিৎসকের পরামর্শ নিন।",
        ],
        sections=[
            {
                "heading_en": "Why post-meal light walking gets clinical attention",
                "heading_bn": "খাবারের পর হালকা হাঁটা কেন স্বাস্থ্য সচেতনতায় গুরুত্ব পায়",
                "content_en": "Even 10 to 15 minutes of unhurried walking around the home or courtyard after main meals engages large leg muscles while digestion is underway, reducing prolonged sedentary spikes without requiring gym equipment.",
                "content_bn": "প্রধান খাবারের পর ঘরে বা বারান্দায় ১০–১৫ মিনিট স্বাভাবিক গতিতে হাঁটলেও পায়ের বড় পেশিগুলো সচল হয় এবং একটানা বসে থাকার জড়তা কাটে—এর জন্য কোনো জিম বা যন্ত্রের প্রয়োজন হয় না।",
            },
            {
                "heading_en": "Footwear and hydration precautions",
                "heading_bn": "হাঁটার সময় জুতা ও পানিশূন্যতা বিষয়ে সতর্কতা",
                "content_en": "Wearing comfortable, well-fitting closed footwear prevents blisters and unnoticed skin injuries—especially important for anyone with elevated blood sugar. Avoid outdoor exertion during peak midday heatwaves.",
                "content_bn": "হাঁটার সময় নরম ও সঠিক মাপের জুতা পরা পায়ের ফোসকা বা ক্ষত রোধে জরুরি, বিশেষত যাঁদের রক্তে শর্করার ঝুঁকি আছে। তীব্র রোদ ও দাবদাহের দুপুরে বাইরে পরিশ্রম এড়িয়ে সকাল বা বিকেলের সহনীয় সময় বেছে নিন।",
            },
        ],
        when_to_seek_care_en="Stop activity immediately and seek urgent medical evaluation if you notice chest tightness, jaw/arm discomfort, unusual shortness of breath, palpitations, lightheadedness, or sudden weakness.",
        when_to_seek_care_bn="হাঁটা বা কাজের সময় বুকে চাপ, হাত-চোয়ালে ব্যথা, অস্বাভাবিক শ্বাসকষ্ট, বুক ধড়ফড় বা মাথা ঘোরার লক্ষণ দেখা দিলে সাথে সাথে থেমে জরুরি চিকিৎসকের পরামর্শ নিন।",
        tags_en=["physical activity", "walking", "insulin sensitivity", "exercise safety"],
        tags_bn=["শারীরিক কাজ", "হাঁটাচলা", "ইনসুলিন সংবেদনশীলতা", "নিরাপদ ব্যায়াম"],
    ),
    _article(
        "urban-bangladesh-movement",
        "activity",
        "Staying active in crowded urban routines without a gym",
        "শহরের ব্যস্ত জীবনে জিম ছাড়াই শরীর সচল রাখার বাস্তবসম্মত উপায়",
        "Breaking long hours of traffic and desk sitting in cities like Dhaka, Chattogram, and Sylhet.",
        "ঢাকা বা চট্টগ্রামের মতো ব্যস্ত শহরে দীর্ঘক্ষণ বসে কাজ ও যানজটের জড়তা কাটানোর সহজ দৈনন্দিন অভ্যাস।",
        "Limited sidewalk space, monsoon rain, traffic, and long office or shop hours make formal workouts challenging in many Bangladeshi cities. Small movement breaks woven into home and work hours still count meaningfully toward reducing sedentary strain.",
        "ফুটপাতের স্বল্পতা, বর্ষার বৃষ্টি, যানজট ও দীর্ঘ কর্মঘণ্টার কারণে বাংলাদেশের শহরগুলোতে নিয়মিত মাঠে যাওয়া অনেকের পক্ষেই কঠিন। তবু বাসা ও কর্মক্ষেত্রে ছোট ছোট সচলতার অভ্যাস একটানা বসে থাকার ক্ষতি কমাতে কার্যকর ভূমিকা রাখে।",
        article_type="prevention_brief",
        reading_minutes=4,
        key_points_en=[
            "Standing up and stretching or walking for 2–3 minutes every 45–60 minutes of desk or shop sitting improves circulation.",
            "Indoor hallway/rooftop walking, household chores, and taking 1–2 flights of stairs (if knees and heart permit) build steady daily volume.",
            "Consistency across the week matters more than expensive fitness memberships.",
        ],
        key_points_bn=[
            "ডেস্কে বা দোকানে একটানা বসে না থেকে প্রতি ৪৫–৬০ মিনিট পর ২–৩ মিনিট দাঁড়ানো বা হাঁটা রক্তসঞ্চালন সচল রাখে।",
            "বৃষ্টি বা ভিড়ের দিনে ঘরের করিডোর বা ছাদে হাঁটা এবং হাঁটু ও হার্ট সুস্থ থাকলে এক-দুই তলা সিঁড়ি ব্যবহার করা ভালো বিকল্প।",
            "দামি জিমের চেয়ে সপ্তাহজুড়ে নিয়মিত সচল থাকার ধারাবাহিকতাই বেশি ফলপ্রসূ।",
        ],
        sections=[
            {
                "heading_en": "Prolonged sitting is an independent metabolic stressor",
                "heading_bn": "দীর্ঘসময় একটানা বসে থাকা কেন স্বতন্ত্র ঝুঁকি তৈরি করে",
                "content_en": "Sitting motionless for 8 to 10 hours slows muscle lipoprotein lipase activity and pools blood in the lower legs. Frequent micro-breaks keep metabolic signaling active throughout the day.",
                "content_bn": "দিনে ৮–১০ ঘণ্টা নড়াচড়া ছাড়া বসে থাকলে পেশির বিপাকীয় গতি ধীর হয়ে পড়ে। কাজের ফাঁকে সংক্ষিপ্ত বিরতি নিয়ে হাঁটাচলা করলে শরীর দিনভর সক্রিয় থাকে।",
            },
        ],
        tags_en=["urban health", "sedentary lifestyle", "indoor walking", "desk breaks"],
        tags_bn=["শহুরে জীবন", "বসে কাজ", "ঘরোয়া হাঁটা", "সচল থাকা"],
    ),
    _article(
        "activity-safety-redflags",
        "activity",
        "Questions to ask a clinician before starting new physical routines",
        "নতুন শারীরিক পরিশ্রম বা হাঁটার রুটিন শুরুর আগে চিকিৎসককে কী জিজ্ঞাসা করবেন",
        "When joint pain, uncontrolled blood pressure, or long inactivity means checking with a doctor first.",
        "দীর্ঘদিন নিষ্ক্রিয় থাকা, হাঁটুব্যথা বা অনিয়ন্ত্রিত রক্তচাপ থাকলে রুটিন শুরুর আগে কেন চিকিৎসকের পরামর্শ নেওয়া বুদ্ধিমানের কাজ।",
        "If you have been inactive for a long period, live with chronic conditions, or are an older adult, a brief conversation at your next clinic visit helps set comfortable, safe boundaries before increasing physical effort.",
        "দীর্ঘদিন শারীরিক পরিশ্রমের অভ্যাস না থাকলে, দীর্ঘমেয়াদী রোগ থাকলে বা বয়স বেশি হলে পরিশ্রম বাড়ানোর আগে চিকিৎসকের সাথে সংক্ষিপ্ত আলোচনা করে নিরাপদ সীমা জেনে নেওয়া উত্তম।",
        article_type="clinical_prep",
        reading_minutes=3,
        key_points_en=[
            "Ask whether your current blood pressure or heart history requires keeping exertion mild until stabilized.",
            "Mention knee osteoarthritis, back pain, dizziness, or foot tingling so low-impact movements can be chosen.",
            "Build pace slowly over weeks rather than competing with someone else's step count.",
        ],
        key_points_bn=[
            "আপনার বর্তমান রক্তচাপ বা হৃদযন্ত্রের অবস্থায় কী ধরনের হালকা গতি নিরাপদ তা চিকিৎসকের কাছ থেকে জেনে নিন।",
            "হাঁটু বা কোমরের ব্যথা, মাথা ঘোরা কিংবা পায়ের ঝিনঝিন ভাব থাকলে তা আগেভাগেই উল্লেখ করুন।",
            "অন্যের স্টেপ কাউন্টের সাথে তুলনা না করে নিজের শরীরের সক্ষমতা অনুযায়ী ধীরে ধীরে অভ্যস্ত হোন।",
        ],
        sections=[
            {
                "heading_en": "The conversational 'talk test' for comfortable pacing",
                "heading_bn": "স্বস্তিদায়ক গতি বোঝার সহজ 'টক টেস্ট' ধারণা",
                "content_en": "During moderate everyday walking, a person can generally speak a full sentence comfortably without gasping for air. Gasping, dizziness, or chest pressure signals immediately excessive strain.",
                "content_bn": "স্বাভাবিক মাঝারি গতির হাঁটার সময় সাধারণত হাঁপিয়ে না উঠে একটি পূর্ণ বাক্যে কথা বলা যায়। কথা বলতে কষ্ট হওয়া, মাথা ঘোরা বা বুকে চাপ লাগা মানে শরীর অতিরিক্ত চাপ নিচ্ছে—তখনই থামা উচিত।",
            },
        ],
        doctor_questions_en=[
            "Are there any blood pressure, heart, eye, or joint precautions I should follow when walking daily?",
            "Should I check my feet or pulse in any specific way if I have borderline blood sugar?",
        ],
        doctor_questions_bn=[
            "প্রতিদিন হাঁটার ক্ষেত্রে আমার রক্তচাপ, চোখ, হার্ট বা হাঁটুর জন্য কোনো বিশেষ সতর্কতা আছে কি?",
            "রক্তের শর্করার ঝুঁকি থাকলে পায়ের যত্ন কীভাবে নেওয়া উচিত?",
        ],
        tags_en=["clinical clearance", "joint safety", "pacing"],
        tags_bn=["চিকিৎসকের পরামর্শ", "হাঁটুর যত্ন", "নিরাপদ গতি"],
    ),

    # =========================================================================
    # 8. PREVENTIVE HEALTHCARE (prevention)
    # =========================================================================
    _article(
        "prevention-note",
        "prevention",
        "Preventive checkups start a conversation — they never replace clinical care",
        "প্রতিরোধমূলক স্ক্রিনিং কেবল আলোচনার সূচনা করে—চিকিৎসকের বিকল্প হয় না",
        "Understanding regulatory status, why low scores do not prove absence of disease, and how routine preventive visits work.",
        "প্রকল্পের অনুমোদন সীমা, কেন কম স্কোর রোগমুক্তির সনদ নয় এবং নিয়মিত স্বাস্থ্য পরীক্ষার গুরুত্ব।",
        "No BMRC or DGHS approval is claimed for VitaGuard. Screening tools can organize basic risk questions before a clinic appointment, but a low score never proves the absence of disease and a high score never confirms illness without clinical evaluation.",
        "ভিটাগার্ডের জন্য বিএমআরসি (BMRC) বা ডিজিএইচএস (DGHS) অনুমোদনের কোনো দাবি করা হয় না। স্ক্রিনিং টুল চেম্বারে যাওয়ার আগে সচেতনতা তৈরি করতে পারে, কিন্তু কম স্কোর রোগ না থাকার প্রমাণ নয় এবং বেশি স্কোরও চিকিৎসকের পরীক্ষা ছাড়া রোগ নিশ্চিত করে না।",
        popular=True,
        article_type="guide",
        reading_minutes=4,
        key_points_en=[
            "Preventive care spots silent trends—blood pressure creep, rising waist size, borderline glucose—years before complications develop.",
            "Governance status of this repository is explicitly NOT SUBMITTED, NOT APPROVED, and NO RECRUITMENT AUTHORIZED.",
            "Keep copies of past lab reports and clinic prescriptions in a single folder so doctors can compare multi-year trends.",
        ],
        key_points_bn=[
            "প্রতিরোধমূলক চেকআপের মূল লক্ষ্য হলো জটিলতা তৈরির বহু আগেই রক্তচাপ, ওজন বা শর্করার নীরব পরিবর্তন শনাক্ত করা।",
            "এই প্রকল্পের গভর্নেন্স স্ট্যাটাস স্পষ্টভাবে: জমা দেওয়া হয়নি, অনুমোদিত নয় এবং রোগী বা রক্তদাতা নিয়োগের অনুমতি নেই।",
            "পুরোনো ল্যাব রিপোর্ট ও প্রেসক্রিপশন একটি ফাইলে গুছিয়ে রাখলে চিকিৎসক কয়েক বছরের পরিবর্তনের ধারা সহজে তুলনা করতে পারেন।",
        ],
        sections=[
            {
                "heading_en": "Why trend lines matter more than one isolated number",
                "heading_bn": "একটি বিচ্ছিন্ন সংখ্যার চেয়ে সময়ের সাথে পরিবর্তনের ধারা কেন গুরুত্বপূর্ণ",
                "content_en": "A fasting glucose shifting from 4.9 to 5.4 to 5.9 mmol/L over three years, or blood pressure creeping from 118/76 to 134/86 mm Hg, tells a physician a meaningful preventive story even before diagnostic cutoffs are crossed.",
                "content_bn": "টানা তিন বছরে রক্তচাপ ১১৮/৭৬ থেকে ধীরে ধীরে ১৩৪/৮৬ হওয়া কিংবা ফাস্টিং সুগার ক্রমান্বয়ে বাড়তে থাকা—রোগের সীমা পার হওয়ার আগেই চিকিৎসককে গুরুত্বপূর্ণ প্রতিরোধমূলক ইঙ্গিত দেয়।",
            },
        ],
        tags_en=["prevention", "governance", "BMRC", "DGHS", "health records"],
        tags_bn=["প্রতিরোধমূলক স্বাস্থ্য", "গভর্নেন্স", "নিয়মিত চেকআপ", "স্বাস্থ্য নথি"],
    ),
    _article(
        "tobacco-betel-sleep-stress",
        "prevention",
        "Smoking, smokeless tobacco (zarda/gul), sleep debt, and chronic stress",
        "ধূমপান, ধোঁয়াবিহীন তামাক (জর্দা-গুল), ঘুমের ঘাটতি ও দীর্ঘমেয়াদী মানসিক চাপ",
        "Overlooked everyday habits in Bangladesh that directly influence blood vessels, blood pressure, and metabolic balance.",
        "সিগারেট-বিড়ির পাশাপাশি পানের সাথে জর্দা-গুল, অপর্যাপ্ত ঘুম ও মানসিক চাপ কীভাবে হৃদযন্ত্র ও রক্তচাপে প্রভাব ফেলে।",
        "While cigarette and bidi smoking are widely recognized risks in cardiovascular charts, smokeless tobacco (zarda, sadapata, gul with betel quid), chronic short sleep, and sustained stress also place significant load on heart rate, blood vessels, and glucose regulation.",
        "হৃদরোগের চার্টে ধূমপানের ঝুঁকি সবাই জানলেও পানের সাথে জর্দা, সাদাপাতা বা গুল ব্যবহার, দীর্ঘদিনের ঘুমের ঘাটতি এবং মানসিক চাপও রক্তনালী, রক্তচাপ ও শর্করা নিয়ন্ত্রণে গভীর প্রভাব ফেলে।",
        article_type="prevention_brief",
        reading_minutes=4,
        key_points_en=[
            "Nicotine in both smoked tobacco and smokeless zarda/gul constricts blood vessels, raises heart rate, and damages oral and vascular tissues.",
            "Sleeping fewer than 6 hours chronically elevates cortisol and sympathetic tone, making blood pressure and appetite harder to regulate.",
            "Quitting tobacco at any age starts improving vascular function rapidly—ask a physician about structured cessation support.",
        ],
        key_points_bn=[
            "সিগারেট-বিড়ি এবং পানের জর্দা বা গুল—উভয়ের নিকোটিন রক্তনালী সংকুচিত করে, হৃদস্পন্দন বাড়ায় এবং মুখগহ্বর ও ধমনীর ক্ষতি করে।",
            "নিয়মিত পর্যাপ্ত ঘুম না হলে স্ট্রেস হরমোন (কর্টিসল) বেড়ে রক্তচাপ ও রক্তের শর্করা নিয়ন্ত্রণ কঠিন হয়ে পড়ে।",
            "যেকোনো বয়সে তামাক ছাড়লে রক্তনালীর উপকার শুরু হয়—প্রয়োজনে তামাক ছাড়তে চিকিৎসকের সহায়তা নিন।",
        ],
        sections=[
            {
                "heading_en": "Why smokeless tobacco is not a 'safe alternative' to smoking",
                "heading_bn": "পানের জর্দা বা সাদাপাতা কেন ধূমপানের নিরাপদ বিকল্প নয়",
                "content_en": "Many adults quit cigarettes only to increase betel quid with zarda, unaware that systemic nicotine absorption remains high and continues elevating cardiovascular and oral cancer risks. Mention all forms of tobacco honestly to your clinician.",
                "content_bn": "অনেকেই সিগারেট ছেড়ে পানের সাথে জর্দা বাড়িয়ে দেন, কিন্তু এতেও রক্তে প্রচুর নিকোটিন শোষিত হয় যা হৃদযন্ত্র ও মুখের ক্যান্সারের ঝুঁকি বাড়ায়। তাই চিকিৎসককে ধূমপানের পাশাপাশি জর্দা-গুলের অভ্যাসও খোলাখুলি জানানো জরুরি।",
            },
        ],
        tags_en=["tobacco", "zarda", "smoking cessation", "sleep", "stress"],
        tags_bn=["ধূমপান", "জর্দা ও তামাক", "ঘুম", "মানসিক চাপ"],
    ),
    _article(
        "annual-preventive-checklist",
        "prevention",
        "Preparing for a routine adult preventive health checkup",
        "প্রাপ্তবয়স্কদের রুটিন স্বাস্থ্য পরীক্ষার আগে একটি গোছানো প্রস্তুতি তালিকা",
        "How to organize your family history, measurements, and questions so a 10-minute clinic consultation delivers maximum clarity.",
        "মাত্র ১০ মিনিটের চেম্বার ভিজিট থেকে সর্বোচ্চ উপকার পেতে পারিবারিক ইতিহাস, পুরোনো রিপোর্ট ও প্রশ্ন কীভাবে গুছিয়ে নেবেন।",
        "Clinic consultations are often brief. Arriving with organized notes—your rested blood pressure log, current medicine strips, family health history, and top three questions—helps your physician focus directly on your priorities.",
        "চিকিৎসকের চেম্বারে সময় অনেক সময় সংক্ষিপ্ত থাকে। বাসা থেকেই রক্তচাপের নোট, চলমান ওষুধের পাতা, পারিবারিক রোগের ইতিহাস এবং প্রধান তিনটি প্রশ্ন লিখে নিয়ে গেলে অল্প সময়েই স্পষ্ট দিকনির্দেশনা পাওয়া যায়।",
        article_type="clinical_prep",
        reading_minutes=3,
        key_points_en=[
            "Bring original laboratory sheets and actual medicine blister strips rather than trying to recall tablet colors from memory.",
            "Note approximate ages at which parents or siblings developed diabetes, high blood pressure, stroke, or heart disease.",
            "Write down any new symptoms with when they started and what makes them better or worse.",
        ],
        key_points_bn=[
            "ওষুধের রঙ মনে করে বলার চেয়ে সরাসরি ওষুধের পাতা/খাপ এবং পুরোনো ল্যাব রিপোর্ট সাথে নিয়ে যান।",
            "মা-বাবা বা ভাইবোনের কত বছর বয়সে ডায়াবেটিস, উচ্চ রক্তচাপ বা হৃদরোগ ধরা পড়েছিল তা জেনে রাখুন।",
            "নতুন কোনো শারীরিক অসুবিধা কবে থেকে শুরু হয়েছে এবং কখন বাড়ে বা কমে তা সংক্ষেপে নোট করে নিন।",
        ],
        sections=[
            {
                "heading_en": "Don't wait only for severe pain to schedule a checkup",
                "heading_bn": "শুধু তীব্র অসুস্থতার অপেক্ষায় না থেকে রুটিন পরামর্শের অভ্যাস",
                "content_en": "Preventive medicine works best when you feel fine. Checking blood pressure, weight, and clinician-recommended blood panels periodically establishes your personal baseline.",
                "content_bn": "সুস্থ থাকা অবস্থাতেই রুটিন পরীক্ষা করানো প্রতিরোধমূলক স্বাস্থ্যের মূল কথা। এতে আপনার শরীরের স্বাভাবিক বেসলাইন জানা থাকে এবং সামান্য বিচ্যুতি দ্রুত ধরা পড়ে।",
            },
        ],
        tags_en=["checkup checklist", "clinic visit", "preventive care"],
        tags_bn=["চেকআপ তালিকা", "ডাক্তার দেখানোর প্রস্তুতি", "প্রতিরোধ"],
    ),

    # =========================================================================
    # 9. WOMEN'S HEALTH (womens-health)
    # =========================================================================
    _article(
        "womens-note",
        "womens-health",
        "Why the historical Pima table is not a women's health or pregnancy service",
        "পিমা গবেষণা টেবিল কেন নারীর স্বাস্থ্যসেবা বা গর্ভকালীন সেবা নয়",
        "Understanding the narrow 1960s–1980s Arizona research origin of the Pima dataset and why pregnancy requires dedicated obstetric care.",
        "পিমা ডেটাসেটের ঐতিহাসিক সীমাবদ্ধতা এবং কেন গর্ভধারণ বা নারীর স্বাস্থ্যের জন্য বিশেষায়িত প্রসূতি ও স্ত্রীরোগ বিশেষজ্ঞ অপরিহার্য।",
        "The Pima cohort consists of 768 women aged 21 to 81 from a Native American community near Phoenix, Arizona. Recording a historical pregnancy count column does NOT make that model an obstetrics tool or a model validated for women in Bangladesh. Never guess laboratory values you do not have.",
        "পিমা কোহর্টটি যুক্তরাষ্ট্রের অ্যারিজোনার ফিনিক্সের কাছে একটি নেটিভ আমেরিকান কমিউনিটির ২১ থেকে ৮১ বছর বয়সী ৭৬৮ জন নারীর পুরোনো গবেষণা ডেটা। সেখানে গর্ভধারণ সংখ্যার একটি কলাম থাকা মানেই এটি বাংলাদেশের গর্ভকালীন সেবা বা নারীর স্বাস্থ্য মডেল নয়। অজানা ল্যাব সংখ্যা কখনোই অনুমান করে লিখবেন না।",
        article_type="pathway_explainer",
        reading_minutes=4,
        key_points_en=[
            "Pima cannot be generalized to pregnant patients, men, children, or Bangladeshi clinical care.",
            "An older repository accuracy claim (87.66%) was invalidated after audit revealed label-conditioned insulin imputation leakage; clean out-of-fold PR-AUC is 0.7166.",
            "Pregnant women should NEVER use general adult BMI or historical diabetes calculators—antenatal care uses specific pregnancy protocols.",
        ],
        key_points_bn=[
            "পিমা মডেল গর্ভবতী নারী, পুরুষ, শিশু বা বাংলাদেশের সাধারণ রোগীদের জন্য প্রযোজ্য নয়।",
            "পূর্বের ৮৭.৬৬% অ্যাকুরেসি অডিটে বাতিল করা হয়েছে কারণ সেখানে ইনসুলিন পূরণে ডেটা লিকেজ ছিল; লিকেজ-মুক্ত PR-AUC হলো ০.৭১৬৬।",
            "গর্ভাবস্থায় কখনোই সাধারণ বিএমআই বা অনলাইন ডায়াবেটিস ক্যালকুলেটর ব্যবহার করা উচিত নয়—এর জন্য গাইনোকোলজিস্টের বিশেষ প্রোটোকল রয়েছে।",
        ],
        sections=[
            {
                "heading_en": "Why cohort provenance matters for women's health",
                "heading_bn": "নারীর স্বাস্থ্যে ডেটাসেটের উৎস ও প্রেক্ষাপট কেন এত গুরুত্বপূর্ণ",
                "content_en": "Genetics, nutrition, maternal care access, and diagnostic cutoffs differ substantially across populations and decades. VitaGuard accepts only a fixed example identifier because the outcome label influenced insulin imputation during training.",
                "content_bn": "জনগোষ্ঠী, খাদ্যাভ্যাস, মাতৃস্বাস্থ্য সেবা এবং রোগ নির্ণয়ের মানদণ্ড দেশ ও দশকভেদে ভিন্ন হয়। প্রশিক্ষণের সময় রোগের লেবেল দিয়ে অনুপস্থিত ইনসুলিনের মান পূরণ করা হয়েছিল। তাই পিমায় শুধু কৃত্রিম উদাহরণ চালানো যায়।",
            },
        ],
        tags_en=["Pima", "women's health", "cohort limits", "data leakage audit"],
        tags_bn=["পিমা", "নারীর স্বাস্থ্য", "কোহর্ট সীমা", "গর্ভকালীন সতর্কতা"],
        related_pathway={"route": "/predict/diabetes", "label_en": "View Pima Research Pathway Limits", "label_bn": "পিমা গবেষণা পাথওয়ে ও সীমা দেখুন"},
    ),
    _article(
        "gestational-glucose-awareness",
        "womens-health",
        "Gestational blood sugar & blood pressure awareness: lifelong follow-up matters",
        "গর্ভকালীন শর্করা ও রক্তচাপের ইতিহাস থাকলে পরবর্তী জীবনে নিয়মিত ফলোআপ কেন জরুরি",
        "How gestational diabetes or pregnancy-induced hypertension signals important long-term cardiometabolic follow-up after delivery.",
        "গর্ভাবস্থায় ডায়াবেটিস (GDM) বা উচ্চ রক্তচাপ দেখা দিলে প্রসবের পর সুস্থ মনে হলেও ভবিষ্যতে কেন নিয়মিত পরীক্ষা করানো প্রয়োজন।",
        "Pregnancy acts as a natural metabolic stress test. Women who experience gestational diabetes or elevated blood pressure (such as preeclampsia) during pregnancy often return to normal numbers after delivery, yet carry a significantly higher lifetime risk of Type 2 diabetes and hypertension later on.",
        "গর্ভাবস্থা শরীরের বিপাকক্রিয়ার জন্য একটি প্রাকৃতিক পরীক্ষার মতো। গর্ভকালে যাঁদের রক্তে শর্করা বৃদ্ধি (GDM) বা উচ্চ রক্তচাপ (প্রি-একলাম্পসিয়া) দেখা দেয়, সন্তান জন্মের পর রিপোর্ট স্বাভাবিক হয়ে গেলেও পরবর্তী জীবনে তাঁদের টাইপ-২ ডায়াবেটিস ও হৃদরোগের ঝুঁকি বেশি থাকে।",
        article_type="prevention_brief",
        reading_minutes=4,
        key_points_en=[
            "Obstetricians typically recommend a follow-up oral glucose test 6 to 12 weeks after delivery following gestational diabetes, then periodic checks over future years.",
            "Always mention past pregnancy complications (gestational diabetes, preeclampsia, preterm delivery, PCOS) even to general medicine or cardiology doctors years later.",
            "During active pregnancy, rely exclusively on your antenatal clinician—not online BMI or risk tools.",
        ],
        key_points_bn=[
            "গর্ভকালীন ডায়াবেটিসের ইতিহাস থাকলে প্রসবের ৬–১২ সপ্তাহ পর এবং পরবর্তী বছরগুলোতে নিয়মিত বিরতিতে চিকিৎসকের পরামর্শে সুগার পরীক্ষা করানো জরুরি।",
            "বহু বছর পরেও জেনারেল ফিজিশিয়ান বা কার্ডিওলজিস্ট দেখালে গর্ভকালীন উচ্চ রক্তচাপ, ডায়াবেটিস বা PCOS-এর ইতিহাস অবশ্যই উল্লেখ করুন।",
            "গর্ভাবস্থা চলাকালে যেকোনো পরীক্ষার জন্য শুধুমাত্র প্রসূতি বিশেষজ্ঞের নির্দেশনা অনুসরণ করুন।",
        ],
        sections=[
            {
                "heading_en": "Closing the postpartum follow-up gap in families",
                "heading_bn": "সন্তান জন্মের পর মায়ের নিজের স্বাস্থ্য ফলোআপে অবহেলা এড়ানো",
                "content_en": "In many households, once the baby arrives safely, all medical attention shifts to newborn care while the mother's 6-week and annual metabolic follow-ups are forgotten. Supporting mothers to attend postpartum checkups protects long-term family health.",
                "content_bn": "অনেক পরিবারেই সন্তান জন্মের পর নবজাতকের যত্নে সবাই ব্যস্ত হয়ে পড়েন এবং মায়ের ৬ সপ্তাহ পরের ও বার্ষিক ফলোআপ পরীক্ষা বাদ পড়ে যায়। মায়ের দীর্ঘমেয়াদী সুস্থতার জন্য এই ফলোআপ অত্যন্ত গুরুত্বপূর্ণ।",
            },
        ],
        tags_en=["gestational diabetes", "postpartum", "preeclampsia", "PCOS", "maternal follow-up"],
        tags_bn=["গর্ভকালীন ডায়াবেটিস", "মাতৃস্বাস্থ্য", "প্রসব-পরবর্তী ফলোআপ"],
    ),
    _article(
        "womens-heart-symptom-awareness",
        "womens-health",
        "Recognizing atypical heart and metabolic symptoms in women",
        "নারীদের হৃদরোগ ও মেটাবলিক উপসর্গগুলো কেন অনেক সময় ভিন্নভাবে প্রকাশ পায়",
        "Why jaw pain, unusual fatigue, breathlessness, or upper back discomfort in women should never be dismissed as mere exhaustion.",
        "কেন নারীদের ক্ষেত্রে অস্বাভাবিক ক্লান্তি, শ্বাসকষ্ট, পিঠ বা চোয়ালের ব্যথাকে শুধুই সংসারের খাটুনি ভেবে অবহেলা করা উচিত নয়।",
        "While chest pressure remains common across sexes, women more frequently report accompanying or standalone symptoms such as sudden unexplained exhaustion, shortness of breath, nausea, upper back pressure, or jaw discomfort—and risk rises notably after menopause.",
        "বুকে চাপ লাগা নারী-পুরুষ উভয়ের প্রধান লক্ষণ হলেও নারীদের ক্ষেত্রে অনেক সময় হঠাৎ তীব্র ক্লান্তি, শ্বাসকষ্ট, বমি ভাব, পিঠের উপরের দিকে চাপ বা চোয়াল ব্যথার মতো লক্ষণ বেশি দেখা যায়—এবং মেনোপজের পর এই ঝুঁকি উল্লেখযোগ্যভাবে বাড়ে।",
        article_type="guide",
        reading_minutes=4,
        key_points_en=[
            "Estrogen shifts after menopause often bring unfavorable changes in LDL cholesterol, central fat distribution, and blood pressure.",
            "Anemia and thyroid disorders are also common causes of fatigue and palpitations in women—proper clinical workup differentiates them.",
            "Women's symptoms deserve timely ECG and lab evaluation rather than delay at home.",
        ],
        key_points_bn=[
            "মেনোপজের পর হরমোনের পরিবর্তনের কারণে নারীদের কোলেস্টেরল, রক্তচাপ ও পেটের মেদ বাড়ার প্রবণতা দেখা দেয়।",
            "রক্তস্বল্পতা ও থাইরয়েডের সমস্যার কারণেও বুক ধড়ফড় বা ক্লান্তি হতে পারে—চিকিৎসকের পরীক্ষাতেই সঠিক কারণ ধরা পড়ে।",
            "নারীদের শারীরিক অস্বস্তিকে 'কাজের ক্লান্তি' ভেবে ফেলে না রেখে সময়মতো ইসিজি ও ল্যাব পরীক্ষা করানো জরুরি।",
        ],
        sections=[
            {
                "heading_en": "Prioritizing timely clinic visits for women in the household",
                "heading_bn": "পরিবারের নারীদের স্বাস্থ্য পরীক্ষায় দেরি না করার সচেতনতা",
                "content_en": "Social habits sometimes lead women to delay mentioning symptoms until household duties are finished. Encouraging prompt routine checkups and immediate care for warning signs saves lives.",
                "content_bn": "পারিবারিক ব্যস্ততা বা সংকোচের কারণে অনেক নারী নিজের উপসর্গ লুকিয়ে রাখেন বা ডাক্তার দেখাতে দেরি করেন। শুরুতেই সচেতন হয়ে পরীক্ষা করালে বড় জটিলতা এড়ানো সহজ হয়।",
            },
        ],
        tags_en=["women's heart health", "menopause", "atypical symptoms"],
        tags_bn=["নারীর হৃদস্বাস্থ্য", "মেনোপজ", "হৃদরোগের লক্ষণ"],
    ),

    # =========================================================================
    # 10. MEN'S HEALTH (mens-health)
    # =========================================================================
    _article(
        "mens-note",
        "mens-health",
        "Sex codes in research tables are not a men's health checkup",
        "গবেষণা টেবিলের লিঙ্গ কোড পুরুষের পূর্ণাঙ্গ স্বাস্থ্য পরীক্ষা নয়",
        "How biological sex is coded inside DiaBD, Cleveland, and WHO charts—and what clinical care covers beyond screening forms.",
        "ডায়াবিডি, ক্লিভল্যান্ড ও ডব্লিউএইচও চার্টে লিঙ্গ তথ্য কীভাবে ব্যবহৃত হয় এবং কেন কোনো স্কোরই পুরুষের সুস্থতার সনদ নয়।",
        "Cleveland recorded binary sex in its 1984 referral cohort, DiaBD recorded sex as coded in the Bangladesh table, and the WHO South Asia chart separates male and female lookup columns. None of these encodings acts as a comprehensive men's clinic assessment.",
        "ক্লিভল্যান্ড ১৯৮৪ সালের ডেটায় এবং ডায়াবিডি বাংলাদেশের গবেষণা টেবিলে কোড অনুযায়ী লিঙ্গ তথ্য রেখেছে, আর ডব্লিউএইচও চার্টে নারী ও পুরুষের জন্য আলাদা কলাম রয়েছে। কিন্তু এর কোনোটিই পুরুষের পূর্ণাঙ্গ ক্লিনিক্যাল মূল্যায়ন নয়।",
        article_type="pathway_explainer",
        reading_minutes=3,
        key_points_en=[
            "Binary table columns reflect historical dataset collection and cannot capture full individual clinical context.",
            "In WHO South Asia non-lab charts, male smokers with elevated systolic BP enter higher risk bands earlier in midlife.",
            "A screening form omits lipid profiles, kidney creatinine, liver health, mental well-being, and urological health.",
        ],
        key_points_bn=[
            "গবেষণা টেবিলের কলাম কেবল পুরোনো ডেটা সংগ্রহের কাঠামো দেখায়; এটি ব্যক্তির সামগ্রিক শারীরিক অবস্থার বিকল্প নয়।",
            "ডব্লিউএইচও দক্ষিণ এশিয়া চার্টে ধূমপায়ী ও উচ্চ রক্তচাপযুক্ত পুরুষদের মধ্যবয়সেই উচ্চ ঝুঁকির ঘরে পড়তে দেখা যায়।",
            "স্ক্রিনিং ফর্মে লিপিড প্রোফাইল, কিডনি, ফ্যাটি লিভার বা মানসিক স্বাস্থ্যের পরীক্ষা অন্তর্ভুক্ত থাকে না।",
        ],
        sections=[
            {
                "heading_en": "Why men often discover hypertension or diabetes late",
                "heading_bn": "পুরুষদের ক্ষেত্রে উচ্চ রক্তচাপ ও ডায়াবেটিস কেন প্রায়ই দেরিতে ধরা পড়ে",
                "content_en": "Working-age men frequently skip preventive clinic visits for a decade or more because work hours conflict with daytime chambers, discovering severe hypertension or diabetes only when a complication forces hospital admission.",
                "content_bn": "কর্মজীবী অনেক পুরুষ কর্মব্যস্ততার অজুহাতে বছরের পর বছর রুটিন স্বাস্থ্য পরীক্ষা করান না; ফলে জটিলতা নিয়ে হাসপাতালে ভর্তি হওয়ার পর প্রথমবার উচ্চ রক্তচাপ বা ডায়াবেটিস ধরা পড়ে।",
            },
        ],
        tags_en=["men's health", "sex coding", "midlife screening"],
        tags_bn=["পুরুষের স্বাস্থ্য", "মধ্যবয়সী চেকআপ", "স্ক্রিনিং সীমা"],
    ),
    _article(
        "mens-smoking-cvd-checkup",
        "mens-health",
        "Early midlife heart & metabolic awareness for working men in South Asia",
        "দক্ষিণ এশিয়ার কর্মজীবী পুরুষদের কম বয়সে হৃদরোগ ও মেটাবলিক ঝুঁকি সচেতনতা",
        "Addressing the combination of smoking, occupational stress, late-night meals, and skipped checkups in men aged 30–55.",
        "৩০ থেকে ৫৫ বছর বয়সী পুরুষদের মধ্যে ধূমপান, কর্মক্ষেত্রের চাপ, রাত করে খাওয়া ও চেকআপ এড়িয়ে চলার সম্মিলিত ঝুঁকি।",
        "Clinicians in Bangladesh regularly treat men in their late 30s and 40s for premature coronary artery disease—roughly a decade earlier than averages seen in Western Europe or North America. Tobacco use, untreated hypertension, dyslipidemia, and central obesity drive much of this gap.",
        "বাংলাদেশে ৩০-এর শেষ বা ৪০-এর কোঠাতেই অনেক পুরুষ অকাল হৃদরোগে আক্রান্ত হন—যা পশ্চিমা দেশগুলোর গড় বয়সের তুলনায় প্রায় এক দশক আগে। ধূমপান, অনির্ণীত উচ্চ রক্তচাপ, রক্তে অতিরিক্ত চর্বি ও পেটের মেদ এর অন্যতম প্রধান কারণ।",
        article_type="prevention_brief",
        reading_minutes=4,
        key_points_en=[
            "Adults aged 30–39 are younger than the WHO 40–74 chart range, yet still benefit greatly from clinician-guided blood pressure, glucose, and lipid checks if risk factors exist.",
            "Stopping cigarettes, bidis, and smokeless tobacco is the single highest-impact vascular step a smoker can take.",
            "Shift workers and night-duty drivers face disrupted sleep rhythms—prioritize periodic rested BP and metabolic reviews.",
        ],
        key_points_bn=[
            "৩০–৩৯ বছর বয়সীরা ডব্লিউএইচও ৪০–৭৪ চার্টের সীমার নিচে হলেও ধূমপান বা পারিবারিক ইতিহাস থাকলে চিকিৎসকের পরামর্শে প্রেশার, সুগার ও লিপিড পরীক্ষা করানো অত্যন্ত উপকারী।",
            "ধূমপান ও তামাকজাত দ্রব্য বর্জন রক্তনালী রক্ষায় সবচেয়ে কার্যকর পদক্ষেপ।",
            "নাইট ডিউটি বা দীর্ঘ কর্মঘণ্টায় ঘুমের ছন্দ নষ্ট হলে নিয়মিত রক্তচাপ ও স্বাস্থ্য পর্যবেক্ষণে বাড়তি মনোযোগ দিন।",
        ],
        sections=[
            {
                "heading_en": "Why waiting until age 50 for a first checkup is too late",
                "heading_bn": "প্রথম চেকআপের জন্য ৫০ বছর বয়স পর্যন্ত অপেক্ষা করা কেন ঝুঁকিপূর্ণ",
                "content_en": "Because DiaBD accepts ages 21 to 80 while the WHO chart begins at 40, younger men should understand that vascular plaque accumulates silently in one's 20s and 30s. Early baseline lab checks with a physician set a protective trajectory.",
                "content_bn": "রক্তনালীতে চর্বি জমার প্রক্রিয়া ২০ ও ৩০-এর কোঠা থেকেই নীরবে শুরু হতে পারে। তাই মধ্যবয়সের আগেই চিকিৎসকের পরামর্শে বেসলাইন রক্তচাপ ও রক্ত পরীক্ষা করিয়ে নেওয়া দীর্ঘমেয়াদী সুরক্ষা দেয়।",
            },
        ],
        tags_en=["premature heart disease", "smoking", "men's checkup", "shift work"],
        tags_bn=["অকাল হৃদরোগ", "ধূমপান বর্জন", "কর্মজীবী স্বাস্থ্য"],
    ),

    # =========================================================================
    # 11. ELDERLY HEALTH (elderly)
    # =========================================================================
    _article(
        "elderly-note",
        "elderly",
        "Age limits in screening tools are dataset boundaries — not care exclusions",
        "স্ক্রিনিং টুলের বয়সসীমা কেবল ডেটাসেটের সীমা—স্বাস্থ্যসেবার অপ্রয়োজনীয়তা নয়",
        "Why DiaBD stops at age 80 and the WHO South Asia chart stops at 74 rather than extrapolating outside their tables.",
        "কেন ডায়াবিডি ৮০ বছরে এবং ডব্লিউএইচও চার্ট ৭৪ বছরে থেমে যায় এবং সীমার বাইরের বয়সে অনুমান না করে চিকিৎসকের মূল্যায়ন কেন জরুরি।",
        "Each pathway refuses ages outside its underlying research table or published chart: DiaBD uses ages 21 to 80, the Pima demonstration uses synthetic examples only, and the WHO South Asia chart covers 40 to 74. Refusing an out-of-range age means the software will not guess—never that an older adult lacks important care needs.",
        "প্রতিটি পাথওয়ে তার নিজস্ব গবেষণা টেবিল বা চার্টের বাইরের বয়স গ্রহণ করে না: ডায়াবিডি ২১–৮০ বছর, পিমায় শুধু কৃত্রিম উদাহরণ চলে এবং ডব্লিউএইচও চার্ট ৪০–৭৪ বছর পর্যন্ত সীমাবদ্ধ। সীমার বাইরে গণনা না করার অর্থ সফটওয়্যার আন্দাজে সংখ্যা বানাবে না—এর মানে কখনোই এই নয় যে প্রবীণ ব্যক্তির চিকিৎসা প্রয়োজন নেই।",
        article_type="pathway_explainer",
        reading_minutes=4,
        key_points_en=[
            "Extrapolating statistical formulas to ages 82 or 88 where training rows did not exist creates unreliable estimates.",
            "In older adults, clinicians balance blood pressure and glucose targets carefully against frailty, kidney function, and fall risk.",
            "Direct geriatric or internal medicine consultation is always superior to population risk charts in advanced age.",
        ],
        key_points_bn=[
            "যে বয়সের ডেটা প্রশিক্ষণে ছিল না (যেমন ৮২ বা ৮৮ বছর), সেখানে গাণিতিক সূত্র জোর করে প্রয়োগ করলে ভুল অনুমান তৈরি হয়।",
            "প্রবীণদের ক্ষেত্রে চিকিৎসকেরা শারীরিক সক্ষমতা, কিডনির অবস্থা ও মাথা ঘুরে পড়ে যাওয়ার ঝুঁকি বিবেচনা করে ব্যক্তিগত লক্ষ্যমাত্রা ঠিক করেন।",
            "বয়োজ্যেষ্ঠদের স্বাস্থ্য মূল্যায়নে সাধারণ চার্টের চেয়ে সরাসরি মেডিসিন বা জেরিয়াট্রিক চিকিৎসকের পরামর্শই সর্বোত্তম।",
        ],
        sections=[
            {
                "heading_en": "Why geriatric targets are individualized by doctors",
                "heading_bn": "প্রবীণদের চিকিৎসার লক্ষ্যমাত্রা কেন চিকিৎসক ব্যক্তিভেদে আলাদা করেন",
                "content_en": "Overly aggressive lowering of blood pressure or blood glucose in frail seniors can trigger dizziness, hypoglycemia, or hip-fracture falls. Physicians tailor targets to preserve daily independence, cognition, and safety.",
                "content_bn": "বয়োজ্যেষ্ঠদের রক্তচাপ বা শর্করা হঠাৎ অতিরিক্ত কমিয়ে ফেললে মাথা ঘোরা, হাইপোগ্লাইসেমিয়া বা পড়ে গিয়ে হাড় ভাঙার ঝুঁকি তৈরি হতে পারে। তাই চিকিৎসক দৈনন্দিন স্বচ্ছন্দ ও নিরাপত্তা বজায় রেখে চিকিৎসা সাজান।",
            },
        ],
        tags_en=["elderly health", "age limits", "geriatric care", "extrapolation"],
        tags_bn=["প্রবীণ স্বাস্থ্য", "বয়সসীমা", "বয়োজ্যেষ্ঠ সেবা"],
    ),
    _article(
        "elderly-bp-dizziness-falls",
        "elderly",
        "Standing dizziness, hydration, and fall prevention in older adults",
        "প্রবীণদের হঠাৎ দাঁড়ালে মাথা ঘোরা, পানিশূন্যতা ও পড়ে যাওয়া প্রতিরোধে সচেতনতা",
        "Understanding postural blood pressure drops, polypharmacy reviews, and home safety for senior family members.",
        "শোয়া বা বসা থেকে ওঠার সময় রক্তচাপ কমে মাথা ঘোরা, একাধিক ওষুধের সমন্বয় এবং ঘরের নিরাপত্তা বিষয়ে পারিবারিক সচেতনতা।",
        "When older adults stand up quickly from bed or prayer, blood pressure can dip briefly (orthostatic hypotension), causing lightheadedness or falls. Dehydration, multiple medicines, and neuropathy increase this vulnerability.",
        "বিছানা, চেয়ার বা নামাজ থেকে হঠাৎ উঠে দাঁড়ানোর সময় অনেক প্রবীণের রক্তচাপ সাময়িকভাবে কমে গিয়ে (অর্থোস্ট্যাটিক হাইপোটেনশন) মাথা ঘোরা বা ভারসাম্যহীনতা দেখা দেয়। পানিশূন্যতা, একাধিক ওষুধ এবং পায়ের স্নায়ুর দুর্বলতা এই ঝুঁকি বাড়ায়।",
        article_type="prevention_brief",
        reading_minutes=4,
        key_points_en=[
            "Pause for 30–60 seconds sitting at the edge of the bed before standing up, especially at night or early morning.",
            "Keep pathways to the bathroom well-lit, dry, and free of loose rugs or thresholds.",
            "Report any dizziness, near-falls, or confusion promptly to the treating physician so lying-and-standing BP can be checked.",
        ],
        key_points_bn=[
            "শোয়া থেকে সরাসরি না দাঁড়িয়ে বিছানার কিনারায় ৩০–৬০ সেকেন্ড বসে থেকে ধীরে উঠুন—বিশেষত রাতে বা ভোরে।",
            "ঘর ও বাথরুমের পথ পর্যাপ্ত আলোকিত, শুকনো এবং পিচ্ছিল কার্পেটমুক্ত রাখুন।",
            "মাথা ঘোরা বা পড়ে যাওয়ার উপক্রম হলে চিকিৎসককে জানান, যাতে তিনি শোয়া ও দাঁড়ানো উভয় অবস্থায় রক্তচাপ পরীক্ষা করতে পারেন।",
        ],
        sections=[
            {
                "heading_en": "Reviewing multiple prescriptions together (polypharmacy)",
                "heading_bn": "একাধিক চিকিৎসকের প্রেসক্রিপশন একসাথে পর্যালোচনা করানো",
                "content_en": "Seniors often visit separate specialists for heart, diabetes, joints, and sleep—accumulating overlapping prescriptions. Bringing every medicine bag to one coordinating physician prevents duplicate classes or interactions.",
                "content_bn": "প্রবীণরা অনেক সময় হার্ট, ডায়াবেটিস, বাত ও ঘুমের জন্য আলাদা চিকিৎসক দেখান, ফলে একই গোত্রের একাধিক ওষুধ জমা হতে পারে। সব ওষুধের ব্যাগ একসাথে দেখিয়ে নিলে ওষুধের আন্তঃপ্রতিক্রিয়া এড়ানো সহজ হয়।",
            },
        ],
        tags_en=["fall prevention", "orthostatic hypotension", "polypharmacy", "seniors"],
        tags_bn=["পড়ে যাওয়া প্রতিরোধ", "মাথা ঘোরা", "প্রবীণ যত্ন"],
    ),
    _article(
        "family-caregiver-visit-prep",
        "elderly",
        "A practical guide for family caregivers accompanying older relatives to clinics",
        "প্রবীণ অভিভাবককে চিকিৎসকের কাছে নেওয়ার সময় পরিবারের সদস্যদের করণীয়",
        "How caregivers in Bangladeshi multi-generational homes can track symptoms, lab trends, and clear follow-up instructions.",
        "যৌথ বা পারিবারিক পরিবেশে মা-বাবা ও প্রবীণদের চেম্বার ভিজিট, রিপোর্ট সংরক্ষণ ও ফলোআপ নির্দেশনা গুছিয়ে রাখার নির্দেশিকা।",
        "In Bangladesh, sons, daughters, and spouses play a vital caregiving role during medical visits. Preparing a concise one-page summary of current medicines, allergies, home BP/glucose logs, and recent changes in appetite, sleep, or memory helps clinicians provide safer care.",
        "বাংলাদেশে প্রবীণ মা-বাবার চিকিৎসায় পরিবারের সদস্যদের ভূমিকা অত্যন্ত গুরুত্বপূর্ণ। চেম্বারে যাওয়ার আগে চলমান ওষুধের তালিকা, অ্যালার্জি, বাসার বিপি/সুগার চার্ট এবং ক্ষুধা, ঘুম বা স্মৃতিশক্তির সাম্প্রতিক পরিবর্তন এক পাতায় লিখে নিলে চিকিৎসক দ্রুত ও নিরাপদ সিদ্ধান্ত নিতে পারেন।",
        article_type="clinical_prep",
        reading_minutes=3,
        key_points_en=[
            "Write instructions down during the visit—ask the doctor to clarify morning vs. night timing and before/after meal rules.",
            "Watch for subtle infection or metabolic signs in seniors, which may show up as sudden drowsiness or confusion rather than high fever.",
            "Respect the older adult's voice and comfort during the consultation rather than speaking entirely over them.",
        ],
        key_points_bn=[
            "চেম্বারে চিকিৎসকের নির্দেশনা খাতায় লিখে নিন—কোন ওষুধ খাবার আগে বা পরে এবং কতদিন চলবে তা স্পষ্ট করে বুঝে নিন।",
            "প্রবীণদের ক্ষেত্রে সংক্রমণ বা লবণের তারতম্য অনেক সময় জ্বরের বদলে হঠাৎ ঝিমুনি বা অসংলগ্ন কথাবার্তার মাধ্যমে প্রকাশ পায়—এমন হলে দ্রুত চিকিৎসক দেখান।",
            "পরামর্শের সময় প্রবীণ সদস্যকে নিজের অসুবিধার কথা বলার সুযোগ দিন এবং তাঁকে আশ্বস্ত রাখুন।",
        ],
        sections=[
            {
                "heading_en": "Keeping an emergency summary card at home",
                "heading_bn": "বাসায় ও মানিব্যাগে জরুরি স্বাস্থ্য কার্ড রাখা",
                "content_en": "Keeping a folded card listing the senior's full name, blood group (laboratory verified), chronic diagnoses, current prescriptions, drug allergies, and family phone numbers saves critical time in emergencies.",
                "content_bn": "প্রবীণ সদস্যের নাম, ল্যাব-যাচাইকৃত রক্তের গ্রুপ, দীর্ঘমেয়াদী রোগ, চলমান ওষুধের নাম, অ্যালার্জি ও পরিবারের জরুরি নম্বর লেখা একটি কার্ড সাথে রাখলে জরুরি মুহূর্তে দারুণ সহায়তা পাওয়া যায়।",
            },
        ],
        tags_en=["caregiver", "family support", "clinic summary", "emergency card"],
        tags_bn=["পারিবারিক যত্ন", "কেয়ারগিভার", "জরুরি স্বাস্থ্য কার্ড"],
    ),

    # =========================================================================
    # 12. MEDICATION SAFETY (medication)
    # =========================================================================
    _article(
        "medication-note",
        "medication",
        "Why this site never names a medicine or dose — and why scores never change prescriptions",
        "এই সাইট কেন ওষুধের নাম বা ডোজ দেয় না—এবং স্ক্রিনিং দেখে কেন ওষুধ বদলানো বিপজ্জনক",
        "Medication decisions require a licensed prescriber reviewing kidneys, allergies, labs, and interactions—never an app score.",
        "ওষুধ নির্ধারণ ও মাত্রা পরিবর্তনের জন্য কিডনি, লিভার, অ্যালার্জি ও ল্যাব রিপোর্ট দেখে নিবন্ধিত চিকিৎসকের সিদ্ধান্ত প্রয়োজন—অ্যাপের স্কোর নয়।",
        "No page in VitaGuard recommends starting, stopping, splitting, or changing any medicine. A low screening score is NEVER an instruction to stop prescribed blood pressure or diabetes tablets, and a high score is NEVER a reason to buy prescription drugs over the counter without a doctor.",
        "ভিটাগার্ডের কোনো পাতাই কোনো ওষুধ শুরু করা, বন্ধ করা, কমানো বা পরিবর্তনের পরামর্শ দেয় না। কম স্ক্রিনিং স্কোর দেখে কখনোই চিকিৎসকের দেওয়া প্রেশার বা ডায়াবেটিসের ওষুধ বন্ধ করবেন না, এবং বেশি স্কোর দেখে চিকিৎসকের প্রেসক্রিপশন ছাড়া দোকান থেকে ওষুধ কিনে খাবেন না।",
        popular=True,
        faq=True,
        article_type="faq",
        reading_minutes=4,
        key_points_en=[
            "Normal blood pressure while taking antihypertensive tablets usually means the medicine is working—stopping abruptly can trigger dangerous rebound spikes.",
            "Sharing a relative's or neighbor's diabetes or heart tablet is unsafe because kidney clearance, heart rhythm, and drug interactions differ person to person.",
            "Always consult your prescribing clinician or pharmacist if cost, side effects, or complex schedules make adherence hard.",
        ],
        key_points_bn=[
            "ওষুধ চলাকালে রক্তচাপ স্বাভাবিক থাকার অর্থ ওষুধটি কাজ করছে—চিকিৎসককে না জানিয়ে হঠাৎ বন্ধ করলে রক্তচাপ বিপজ্জনকভাবে বেড়ে স্ট্রোকের ঝুঁকি তৈরি হতে পারে।",
            "আত্মীয় বা প্রতিবেশীর প্রেশার বা সুগারের ওষুধ নিজের শরীরের জন্য খাওয়া বিপজ্জনক, কারণ প্রত্যেকের কিডনি ও শারীরিক অবস্থা ভিন্ন।",
            "ওষুধের পার্শ্বপ্রতিক্রিয়া বা খরচের সমস্যা হলে নিজে থেকে বন্ধ না করে চিকিৎসকের সাথে খোলাখুলি কথা বলে বিকল্প জেনে নিন।",
        ],
        sections=[
            {
                "heading_en": "The danger of over-the-counter self-medication",
                "heading_bn": "চিকিৎসকের পরামর্শ ছাড়া নিজে থেকে ওষুধ কেনার ঝুঁকি",
                "content_en": "In many communities, purchasing blood pressure, glucose, or pain tablets directly from a pharmacy counter without clinical assessment masks underlying causes or harms kidney and stomach health—for example, frequent NSAID painkillers can worsen blood pressure and renal function.",
                "content_bn": "চিকিৎসকের পরীক্ষা ছাড়া ফার্মেসি থেকে সরাসরি প্রেশার, সুগার বা ব্যথার ওষুধ কিনে খাওয়ার প্রবণতায় মূল রোগ আড়ালে পড়ে যায়; যেমন ঘন ঘন ব্যথানাশক ওষুধ রক্তচাপ বাড়াতে ও কিডনির ক্ষতি করতে পারে।",
            },
        ],
        myth_vs_fact={
            "myth_en": "Once my blood pressure or sugar reads normal for a month, my condition is cured and I can stop my daily medicine.",
            "myth_bn": "টানা এক মাস প্রেশার বা সুগার নরমাল আসলেই রোগ পুরোপুরি ভালো হয়ে গেছে, তাই ওষুধ বন্ধ করে দেওয়া যায়।",
            "fact_en": "Chronic conditions stay controlled BECAUSE of ongoing lifestyle and prescribed therapy; any dose adjustment must be supervised by your physician.",
            "fact_bn": "নিয়মিত চিকিৎসা ও জীবনযাত্রার কারণেই দীর্ঘমেয়াদী রোগ নিয়ন্ত্রণে থাকে; মাত্রা কমানো বা পরিবর্তনের সিদ্ধান্ত কেবল চিকিৎসকই নিতে পারেন।",
        },
        tags_en=["medication safety", "adherence", "no self-medication", "rebound hypertension"],
        tags_bn=["ওষুধের নিরাপত্তা", "প্রেসক্রিপশন", "স্ব-চিকিৎসা পরিহার"],
    ),
    _article(
        "medication-safety-habits",
        "medication",
        "Practical habits for safe prescription tracking at home",
        "বাসায় নিরাপদে প্রেসক্রিপশন ও ওষুধের হিসাব রাখার ব্যবহারিক অভ্যাস",
        "How keeping generic names, storage away from heat/humidity, and clear schedules reduces everyday medication mix-ups.",
        "ওষুধের জেনেরিক নাম চেনা, রোদ ও আর্দ্রতা থেকে দূরে সংরক্ষণ এবং ডোজের ভুল এড়ানোর সহজ উপায়।",
        "When brands change or multiple doctors prescribe tablets with different trade names, accidental double-dosing of the same active ingredient can happen. Organizing a simple medicine list protects you and your family.",
        "ভিন্ন ব্র্যান্ড নামের কারণে অনেক সময় দুটি আলাদা মোড়কের ওষুধে একই মূল উপাদান (জেনেরিক) থেকে যায়, ফলে অজান্তেই ডাবল ডোজ হয়ে যেতে পারে। একটি পরিষ্কার ওষুধের তালিকা এই ঝুঁকি কমায়।",
        faq=True,
        article_type="clinical_prep",
        reading_minutes=3,
        key_points_en=[
            "Look at the smaller generic ingredient name printed under the brand name on blister strips—show all strips to your doctor.",
            "Store medicines in a cool, dry cabinet out of children's reach—not on sunny windowsills or damp bathroom shelves.",
            "Check expiry dates periodically and ask your doctor ahead of time what to do if a single dose is accidentally missed.",
        ],
        key_points_bn=[
            "ওষুধের পাতায় বড় ব্র্যান্ড নামের নিচে ছোট অক্ষরে লেখা জেনেরিক নাম খেয়াল করুন এবং চেম্বারে সব পাতা দেখান।",
            "ওষুধ রোদ, চুলার তাপ ও বাথরুমের আর্দ্রতা থেকে দূরে ঠান্ডা-শুষ্ক স্থানে এবং শিশুদের নাগালের বাইরে রাখুন।",
            "মেয়াদোত্তীর্ণের তারিখ নিয়মিত পরীক্ষা করুন এবং ভুলবশত এক বেলা ওষুধ বাদ পড়লে করণীয় কী তা আগেই চিকিৎসকের কাছ থেকে জেনে রাখুন।",
        ],
        sections=[
            {
                "heading_en": "Mention herbal supplements and pain relievers too",
                "heading_bn": "ভেষজ বড়ি, ভিটামিন বা ব্যথার ওষুধের কথাও চিকিৎসককে জানান",
                "content_en": "Herbal powders, traditional preparations, effervescent antacids (often high in sodium), and occasional pain tablets can interact with heart and diabetes prescriptions. Complete honesty helps your doctor keep you safe.",
                "content_bn": "ভেষজ গুঁড়া, কবিরাজি বড়ি, লবণযুক্ত অ্যান্টাসিড বা মাঝেমধ্যে খাওয়া ব্যথার ওষুধও হার্ট ও ডায়াবেটিসের ওষুধের সাথে বিক্রিয়া করতে পারে। তাই সব তথ্য চিকিৎসককে জানানো নিরাপদ।",
            },
        ],
        doctor_questions_en=[
            "Do any two of my current brand-name tablets contain the same generic ingredient?",
            "What should I do if I forget a dose—skip it or take it within a certain window?",
        ],
        doctor_questions_bn=[
            "আমার বর্তমান প্রেসক্রিপশনের ভিন্ন ব্র্যান্ডের ওষুধে কি একই জেনেরিক উপাদান দুবার আছে?",
            "কোনো কারণে এক বেলার ডোজ ভুলে গেলে করণীয় কী হবে?",
        ],
        tags_en=["generic names", "medicine storage", "drug interactions"],
        tags_bn=["জেনেরিক নাম", "ওষুধ সংরক্ষণ", "নিরাপদ ব্যবহার"],
    ),

    # =========================================================================
    # 13. UNDERSTANDING AI AND EXPLAINABILITY (explainability)
    # =========================================================================
    _article(
        "explainability-note",
        "explainability",
        "How AI explainability works on VitaGuard: TreeSHAP, global weights, and charts",
        "ভিটাগার্ডে এআই ব্যাখ্যা কীভাবে কাজ করে: TreeSHAP, গ্লোবাল সহগ এবং চার্ট",
        "Why DiaBD computes per-request TreeSHAP, Cleveland shows global logistic weights, and the WHO chart needs no SHAP model.",
        "কেন ডায়াবিডি প্রতিটি ইনপুটের জন্য লোকাল TreeSHAP দেখায়, ক্লিভল্যান্ড গ্লোবাল সহগ দেখায় এবং ডব্লিউএইচও চার্টে কোনো SHAP মডেল নেই।",
        "VitaGuard matches explanation methods strictly to model types: DiaBD runs local `shap.TreeExplainer` on its tree model, Cleveland displays standardized global Logistic Regression coefficients, and the WHO South Asia tool performs a direct table lookup with no hidden weights. A feature contribution is never a biological cause.",
        "ভিটাগার্ড মডেলের ধরন অনুযায়ী সঠিক ব্যাখ্যা পদ্ধতি ব্যবহার করে: ডায়াবিডিতে লোকাল `shap.TreeExplainer`, ক্লিভল্যান্ডে লজিস্টিক রিগ্রেশনের গ্লোবাল সহগ, এবং ডব্লিউএইচও দক্ষিণ এশিয়া টুলে সরাসরি প্রকাশিত ছক ব্যবহৃত হয়। কোনো ফিচারের গাণিতিক অবদান শারীরিক রোগের সরাসরি কারণ নয়।",
        faq=True,
        featured=True,
        article_type="pathway_explainer",
        reading_minutes=5,
        key_points_en=[
            "Local TreeSHAP shows how YOUR specific six inputs pushed the DiaBD tree ensemble higher or lower relative to its baseline.",
            "Global logistic coefficients in Cleveland show overall feature weightings learned on the 1984 dataset—not personalized local SHAP.",
            "Knowledge Hub search uses deterministic lexical overlap (`semantic_embeddings: NOT INSTALLED`) so retrieval never fabricates hidden links.",
        ],
        key_points_bn=[
            "লোকাল TreeSHAP দেখায় আপনার দেওয়া নির্দিষ্ট ইনপুটগুলো কীভাবে ডায়াবিডি মডেলের বেসলাইনের তুলনায় স্কোর বাড়িয়েছে বা কমিয়েছে।",
            "ক্লিভল্যান্ডের গ্লোবাল সহগ ১৯৮৪ সালের ডেটাসেট থেকে শেখা সামগ্রিক গুরুত্ব দেখায়—ব্যক্তিগত লোকাল SHAP নয়।",
            "জ্ঞান হাবের সার্চে স্বচ্ছ শব্দ-মিল পদ্ধতি ব্যবহৃত হয় (কোনো এমবেডিং ইনস্টল নেই), যাতে অদৃশ্য বা কাল্পনিক সংযোগ তৈরি না হয়।",
        ],
        sections=[
            {
                "heading_en": "Local explanations vs. global model summaries",
                "heading_bn": "লোকাল ব্যাখ্যা বনাম গ্লোবাল মডেল সারাংশের পার্থক্য",
                "content_en": "Think of a global weight as saying 'Across the whole historical dataset, variable X generally carried strong weight.' A local TreeSHAP value says 'For the exact numbers typed right now, age added +0.18 while normal blood pressure subtracted -0.09 from this tree model's score.' Keeping these two concepts clearly labeled prevents over-interpretation.",
                "content_bn": "গ্লোবাল সহগ বলে যে পুরো ঐতিহাসিক ডেটাসেটে কোন তথ্যের গুরুত্ব গড়ে বেশি ছিল। অন্যদিকে লোকাল TreeSHAP বলে যে এই মুহূর্তে দেওয়া নির্দিষ্ট সংখ্যাগুলোর কারণে মডেলের স্কোর কোন দিকে কতটুকু সরেছে। এই পার্থক্য স্পষ্ট রাখলে ভুল ব্যাখ্যা এড়ানো যায়।",
            },
        ],
        tags_en=["TreeSHAP", "explainability", "global coefficients", "XAI"],
        tags_bn=["এআই ব্যাখ্যা", "TreeSHAP", "গ্লোবাল সহগ", "স্বচ্ছতা"],
        related_pathway={"route": "/ai/explain", "label_en": "Open AI Explainability Center", "label_bn": "এআই ব্যাখ্যা কেন্দ্র খুলুন"},
    ),
    _article(
        "correlation-not-causation-ai",
        "explainability",
        "Why a positive SHAP bar shows model behavior — never biological causation",
        "পজিটিভ SHAP বার কেবল মডেলের গাণিতিক আচরণ দেখায়—রোগের জৈবিক কারণ নয়",
        "Understanding why machine learning feature attributions cannot tell you what caused an illness or what treatment will reverse it.",
        "মেশিন লার্নিংয়ের ফিচার অবদান কেন রোগের প্রকৃত কারণ বা চিকিৎসার উপায় নির্দেশ করে না তা সহজ উদাহরণে বুঝুন।",
        "When a SHAP chart shows a positive bar next to Age, BMI, or Pulse Pressure, it explains how the mathematical tree split on statistical correlations in its training table. Observational tables cannot prove cause-and-effect biology.",
        "যখন কোনো SHAP চার্টে বয়স, বিএমআই বা পালস প্রেশারের পাশে ধনাত্মক বার দেখা যায়, তখন তা কেবল বোঝায় যে প্রশিক্ষণ ডেটার পরিসংখ্যানগত সম্পর্কের ভিত্তিতে মডেল কীভাবে সংখ্যাটি হিসাব করেছে। পর্যবেক্ষণমূলক টেবিল থেকে রোগের জৈবিক কারণ প্রমাণিত হয় না।",
        article_type="guide",
        reading_minutes=4,
        key_points_en=[
            "Models learn patterns present in historical rows—including measurement quirks, referral habits, and unmeasured confounders.",
            "Changing one input slider on screen changes the model's arithmetic output, NOT automatically your real-world clinical prognosis.",
            "VitaGuard's Knowledge Graph explicitly marks `causal_claims: false` across every node and edge.",
        ],
        key_points_bn=[
            "মডেল কেবল পুরোনো ডেটায় থাকা পরিসংখ্যানগত সম্পর্ক শেখে, যার ভেতর অজানা বাহ্যিক প্রভাবও থাকতে পারে।",
            "স্ক্রিনে একটি সংখ্যা বদলে স্কোর কমালেই বাস্তবে শরীরের ঝুঁকি সাথে সাথে কমে যায় না—বাস্তব স্বাস্থ্য পরিবর্তন চিকিৎসকের তত্ত্বাবধানে ঘটে।",
            "ভিটাগার্ডের নলেজ গ্রাফে প্রতিটি সংযোগে `causal_claims: false` স্পষ্টভাবে উল্লেখ করা আছে।",
        ],
        sections=[
            {
                "heading_en": "How clinicians and engineers use explainability responsibly",
                "heading_bn": "প্রকৌশলী ও চিকিৎসকেরা ব্যাখ্যাযোগ্য এআই যেভাবে দায়িত্বশীলভাবে ব্যবহার করেন",
                "content_en": "Explainability helps audit whether a model is relying on sensible physiological inputs or spurious artifacts—such as catching when swapped blood pressures or leaked imputed columns distort predictions. It is an audit lens, not a diagnostic stethoscope.",
                "content_bn": "মডেলটি যৌক্তিক তথ্যের ওপর ভর করছে নাকি ভুল ডেটা বা আর্টিফ্যাক্ট ব্যবহার করছে—তা যাচাই করতেই এক্সপ্লেইনেবিলিটি সবচেয়ে বেশি কাজে লাগে। এটি সফটওয়্যার অডিটের হাতিয়ার, চিকিৎসকের স্টেথোস্কোপ নয়।",
            },
        ],
        tags_en=["causation vs correlation", "SHAP", "model audit", "knowledge graph"],
        tags_bn=["কারণ বনাম সম্পর্ক", "মডেল অডিট", "নলেজ গ্রাফ"],
        related_pathway={"route": "/knowledge/graph", "label_en": "Inspect Interactive Concept Graph", "label_bn": "ইন্টারেকটিভ কনসেপ্ট গ্রাফ দেখুন"},
    ),
    _article(
        "data-leakage-calibration-literacy",
        "explainability",
        "What data leakage and probability calibration mean in health AI",
        "স্বাস্থ্য এআই-তে ডেটা লিকেজ এবং প্রোবাবিলিটি ক্যালিব্রেশন বলতে কী বোঝায়",
        "Plain-language guide to why VitaGuard audited its own models, invalidated a leaked 87.66% Pima metric, and labels DiaBD uncalibrated.",
        "সহজ ভাষায় জানুন কেন ভিটাগার্ড নিজস্ব মডেল অডিট করে পিমার লিকেজযুক্ত ৮৭.৬৬% অ্যাকুরেসি বাতিল করেছে এবং ডায়াবিডিকে আনক্যালিব্রেটেড হিসেবে চিহ্নিত করেছে।",
        "High accuracy numbers in student or research notebooks frequently hide subtle bugs like target leakage or class-imbalance illusions. Honest AI governance means auditing pipelines rigorously and reporting limitations openly.",
        "অনেক গবেষণায় বা প্রজেক্টে আকর্ষণীয় উচ্চ অ্যাকুরেসি সংখ্যার আড়ালে ডেটা লিকেজ বা অসম ডেটার ত্রুটি লুকিয়ে থাকে। সৎ এআই গভর্নেন্সের কাজ হলো কঠোর অডিটের মাধ্যমে প্রকৃত সীমাবদ্ধতা প্রকাশ্যে তুলে ধরা।",
        faq=True,
        article_type="guide",
        reading_minutes=5,
        key_points_en=[
            "Data leakage happens when information from the outcome label sneaks into feature preprocessing—such as filling missing insulin values separately by diabetes class, which inflated an older Pima score to 87.66%.",
            "Leakage-free out-of-fold Pima evaluation yielded PR-AUC 0.7166 and Brier score 0.1627—honest metrics kept in documentation.",
            "Calibration asks whether 'score 60' truly corresponds to 60 out of 100 similar people having the condition; DiaBD is explicitly labeled uncalibrated.",
        ],
        key_points_bn=[
            "ডেটা লিকেজ ঘটে যখন ফলাফলের তথ্য অজান্তে প্রি-প্রসেসিংয়ে ঢুকে পড়ে—যেমন ডায়াবেটিস আছে কি নেই তা দেখে শূন্য ইনসুলিন পূরণ করায় পুরোনো পিমা অ্যাকুরেসি কৃত্রিমভাবে ৮৭.৬৬% হয়েছিল।",
            "লিকেজ দূর করার পর আউট-অফ-ফোল্ড মূল্যায়নে PR-AUC দাঁড়িয়েছে ০.৭১৬৬ এবং Brier score ০.১৬২৭—যা স্বচ্ছভাবে নথিবদ্ধ করা হয়েছে।",
            "ক্যালিব্রেশন যাচাই করে যে ৬০ স্কোর পাওয়া ১০০ জনের মধ্যে আসলেই ৬০ জনের রোগ আছে কি না; ডায়াবিডি ক্যালিব্রেটেড নয় বলে স্পষ্টভাবে জানানো হয়েছে।",
        ],
        sections=[
            {
                "heading_en": "Why accuracy alone misleads on imbalanced datasets",
                "heading_bn": "অসম ডেটাসেটে শুধু Accuracy সংখ্যা কেন বিভ্রান্তিকর হতে পারে",
                "content_en": "In cleaned DiaBD data, only about 6.3% of rows (324 of 5,119) are positive. A trivial rule that predicts 'negative' for everyone would score 93.7% accuracy while catching zero cases! That is why VitaGuard reports precision (11.59%), recall (58.46%), false positives, and false negatives side by side.",
                "content_bn": "পরিষ্কার করা ডায়াবিডি ডেটায় মাত্র ৬.৩% (৫,১১৯টির মধ্যে ৩২৪টি) পজিটিভ রেকর্ড রয়েছে। কোনো মডেল যদি সবাইকে চোখ বন্ধ করে 'নেগেটিভ' বলে দেয়, তবুও তার অ্যাকুরেসি হবে ৯৩.৭%, অথচ একজন রোগীও শনাক্ত হবে না! এজন্যই ভিটাগার্ডে অ্যাকুরেসির পাশাপাশি প্রিসিশন, রিকল, ফলস পজিটিভ ও ফলস নেগেটিভ স্পষ্টভাবে দেখানো হয়।",
            },
        ],
        tags_en=["data leakage", "calibration", "Brier score", "PR-AUC", "class imbalance"],
        tags_bn=["ডেটা লিকেজ", "ক্যালিব্রেশন", "অ্যাকুরেসি বনাম রিকল", "মডেল মূল্যায়ন"],
        related_pathway={"route": "/evaluation", "label_en": "Review Model Evaluation & Audit Metrics", "label_bn": "মডেল মূল্যায়ন ও অডিট মেট্রিক্স দেখুন"},
    ),

    # =========================================================================
    # 14. HEALTHCARE AWARENESS IN BANGLADESH (bangladesh)
    # =========================================================================
    _article(
        "bangladesh-awareness",
        "bangladesh",
        "What VitaGuard does and does not claim in Bangladesh",
        "বাংলাদেশে ভিটাগার্ড কী করে এবং কী দাবি করে না",
        "Transparent boundaries around local screening, unverified hospital listings, simulated blood coordination, and regulatory status.",
        "স্থানীয় স্ক্রিনিং, হাসপাতালের ডিরেক্টরি সীমা, সিমুলেটেড ব্লাড নেটওয়ার্ক এবং প্রাতিষ্ঠানিক অনুমোদনের স্বচ্ছ ঘোষণা।",
        "VitaGuard is an educational and screening-support workspace—not a live hospital network or emergency service. The hospital directory provides publicly listed addresses and hotlines for navigation without live hospital booking integration; the blood network is strictly synthetic; and governance status is NOT SUBMITTED and NOT APPROVED.",
        "ভিটাগার্ড একটি শিক্ষামূলক ও স্ক্রিনিং-সহায়ক প্ল্যাটফর্ম—কোনো লাইভ হাসপাতাল বুকিং নেটওয়ার্ক বা জরুরি সেবা নয়। হাসপাতাল ডিরেক্টরিতে জনস্বার্থে প্রকাশিত ঠিকানা ও হটলাইন দেওয়া আছে (কোনো র‍্যাঙ্কিং বা সরাসরি অ্যাপয়েন্টমেন্ট সংযোগ নয়), ব্লাড নেটওয়ার্কটি সম্পূর্ণ সিমুলেশন, এবং গভর্নেন্স স্ট্যাটাস জমা দেওয়া হয়নি ও অনুমোদিত নয়।",
        popular=True,
        faq=True,
        featured=True,
        article_type="guide",
        reading_minutes=4,
        key_points_en=[
            "No BMRC ethics clearance, DGHS regulatory approval, or real hospital partnership is claimed anywhere in this project.",
            "The multi-branch Bangladesh hospital directory lists public addresses and hotlines across all 8 divisions without ranking hospitals or claiming live doctor rosters.",
            "Public blood donor profiles are synthetic demonstrations; real patient contact details are never exposed publicly.",
        ],
        key_points_bn=[
            "এই প্রকল্পে বিএমআরসি (BMRC), ডিজিএইচএস (DGHS) অনুমোদন বা কোনো হাসপাতালের সাথে অংশীদারিত্বের দাবি নেই।",
            "হাসপাতাল ডিরেক্টরিতে ৮টি বিভাগের শাখাগুলোর প্রকাশিত ঠিকানা ও হটলাইন সংযুক্ত আছে, তবে কোনো র‍্যাঙ্কিং বা লাইভ ডাক্তার সিরিয়াল দাবি করা হয় না।",
            "পাবলিক ব্লাড ডোনার তালিকা সম্পূর্ণ সিন্থেটিক ডেমো; প্রকৃত ব্যবহারকারীর ফোন বা ইমেইল প্রকাশ্যে দেখানো হয় না।",
        ],
        sections=[
            {
                "heading_en": "Why honest limits build stronger health-tech foundations",
                "heading_bn": "স্বচ্ছ সীমাবদ্ধতা স্বীকার করা কেন স্বাস্থ্য প্রযুক্তিতে আস্থার ভিত্তি",
                "content_en": "In healthcare prototypes, pretending a student or hackathon database is an active emergency blood bank or verified hospital booking portal can delay real care. Explicitly marking simulations and unverified fields keeps users safe while demonstrating clean software architecture.",
                "content_bn": "হ্যাকাতন বা গবেষণা প্রোটোটাইপকে লাইভ ইমার্জেন্সি ব্লাড ব্যাংক বা ভেরিফায়েড হাসপাতাল বুকিং হিসেবে প্রচার করলে জরুরি মুহূর্তে মানুষ বিভ্রান্ত হতে পারে। তাই সিমুলেশন ও অযাচাইকৃত অংশগুলো স্পষ্টভাবে চিহ্নিত রাখা নিরাপদ ও নৈতিক।",
            },
        ],
        tags_en=["Bangladesh", "governance", "hospital directory", "blood simulation"],
        tags_bn=["বাংলাদেশ", "গভর্নেন্স", "হাসপাতাল তালিকা", "ব্লাড সিমুলেশন"],
        related_pathway={"route": "/hospitals", "label_en": "Browse Curated Bangladesh Hospital Names", "label_bn": "বাংলাদেশের হাসপাতালের তালিকা দেখুন"},
    ),
    _article(
        "bd-primary-referral-navigation",
        "bangladesh",
        "Navigating primary clinics, diagnostic labs, and specialist care in Bangladesh",
        "বাংলাদেশে প্রাথমিক চিকিৎসক, ডায়াগনস্টিক ল্যাব ও বিশেষজ্ঞ সেবার সঠিক সমন্বয়",
        "How starting with a qualified MBBS general physician helps coordinate targeted lab tests before jumping between multiple specialists.",
        "একাধিক বিশেষজ্ঞের কাছে বিচ্ছিন্নভাবে না ঘুরে একজন নিবন্ধিত এমবিবিএস চিকিৎসকের মাধ্যমে ধারাবাহিক পরীক্ষা ও রেফারাল নেওয়ার সুফল।",
        "Many families in Bangladesh go directly to sub-specialists or diagnostic centers based on neighbor advice, accumulating duplicate tests without a unified medical record. Starting routine non-emergency evaluations with an MBBS physician or internal medicine clinic brings structure and continuity.",
        "বাংলাদেশে অনেকেই প্রতিবেশীর কথায় সরাসরি বিভিন্ন বিশেষজ্ঞ বা ল্যাবে চলে যান, ফলে অপ্রয়োজনীয় বা পুনরাবৃত্তি পরীক্ষা হয় কিন্তু সমন্বিত রেকর্ড থাকে না। জরুরি অবস্থা ছাড়া প্রথমে একজন নিবন্ধিত এমবিবিএস বা মেডিসিন চিকিৎসকের পরামর্শ নিলে সঠিক পথে পরীক্ষা ও রেফারাল পাওয়া সহজ হয়।",
        article_type="guide",
        reading_minutes=4,
        key_points_en=[
            "Verify that your clinician holds valid BMDC medical registration when seeking medical diagnosis and prescriptions.",
            "Keep a chronological file of blood sugar, lipid, creatinine, and ECG reports so new doctors do not have to repeat recent tests unnecessarily.",
            "In medical emergencies, go directly to a hospital with 24/7 emergency care rather than waiting for an evening chamber serial.",
        ],
        key_points_bn=[
            "রোগ নির্ণয় ও প্রেসক্রিপশনের জন্য সর্বদা বিএমডিসি (BMDC) নিবন্ধিত চিকিৎসকের পরামর্শ নিন।",
            "সুগার, লিপিড প্রোফাইল, ক্রিয়েটিনিন ও ইসিজি রিপোর্ট তারিখ অনুযায়ী ফাইলে রাখলে বারবার একই পরীক্ষা করানোর খরচ ও ভোগান্তি কমে।",
            "বুকে ব্যথা বা স্ট্রোকের মতো জরুরি অবস্থায় সন্ধ্যার চেম্বার সিরিয়ালের অপেক্ষায় না থেকে সরাসরি ২৪ ঘণ্টার হাসপাতালের জরুরি বিভাগে যান।",
        ],
        sections=[
            {
                "heading_en": "Understanding BMDC registration notes on VitaGuard",
                "heading_bn": "ভিটাগার্ডে চিকিৎসকের বিএমডিসি নম্বর সংক্রান্ত সতর্কবার্তা বোঝা",
                "content_en": "Even inside VitaGuard's signed-in doctor directory, admin review checks typed registration text locally without live government registry API verification—so the interface explicitly reminds users that app status is not an official government seal.",
                "content_bn": "ভিটাগার্ডের ভেতরের ডাক্তার ডিরেক্টরিতেও অ্যাডমিন কেবল লিখিত নিবন্ধন তথ্য পর্যালোচনা করেন, সরকারি সার্ভারের সাথে লাইভ যাচাই হয় না—তাই অ্যাপে স্পষ্ট লেখা থাকে যে এটি সরকারি সিল নয়।",
            },
        ],
        tags_en=["BMDC", "primary care", "referral pathway", "Bangladesh healthcare"],
        tags_bn=["বিএমডিসি", "প্রাথমিক চিকিৎসা", "রেফারাল", "স্বাস্থ্য সচেতনতা"],
    ),
    _article(
        "community-health-myths-bd",
        "bangladesh",
        "Six everyday diabetes and blood pressure myths heard in households",
        "ডায়াবেটিস ও উচ্চ রক্তচাপ নিয়ে পরিবারে প্রচলিত ৬টি ভ্রান্ত ধারণা ও প্রকৃত তথ্য",
        "Addressing common misconceptions about insulin, sour foods, thin body frames, and symptom-based medicine skipping.",
        "ইনসুলিন ভীতি, টক খাবার, চিকন শরীর এবং লক্ষণ না থাকলে ওষুধ বাদ দেওয়া নিয়ে প্রচলিত ভুল ধারণাগুলোর যুক্তিনিষ্ঠ ব্যাখ্যা।",
        "Well-meaning advice at family gatherings often mixes folklore with medical terms. Separating everyday myths from physiological facts helps families support loved ones during clinical care.",
        "পারিবারিক আড্ডা বা চায়ের আড্ডায় অনেক সময় সদিচ্ছা থেকেই স্বাস্থ্য বিষয়ে নানা ভুল ধারণা ছড়ায়। কোনটি প্রচলিত ভুল ধারণা আর কোনটি বৈজ্ঞানিক বাস্তবতা তা জানা থাকলে পরিবারের সদস্যদের সঠিক যত্ন নেওয়া সহজ হয়।",
        faq=True,
        article_type="faq",
        reading_minutes=5,
        key_points_en=[
            "Myth 1: 'Only overweight people get Type 2 diabetes.' Fact: Lean South Asian adults can still have visceral insulin resistance.",
            "Myth 2: 'Starting insulin means the kidneys have failed or it's the final stage.' Fact: Doctors prescribe insulin safely for many clinical reasons, including pregnancy, illness, or beta-cell rest.",
            "Myth 3: 'Eating sour tamarind or lemon instantly cures a dangerous blood pressure spike.' Fact: Severe BP spikes or symptoms require medical evaluation, not sour foods poured on the head or tongue.",
        ],
        key_points_bn=[
            "ভুল ধারণা ১: 'শুধু মোটা মানুষদেরই ডায়াবেটিস হয়।' সঠিক তথ্য: ছিপছিপে গড়নের দক্ষিণ এশীয় প্রাপ্তবয়স্কদেরও ভিসেরাল ফ্যাট ও বংশগত কারণে ডায়াবেটিস হতে পারে।",
            "ভুল ধারণা ২: 'ইনসুলিন নেওয়া মানেই রোগের শেষ পর্যায় বা কিডনি নষ্ট হওয়া।' সঠিক তথ্য: গর্ভাবস্থা, অস্ত্রোপচার বা শর্করা সুরক্ষিত রাখতে চিকিৎসক যেকোনো উপযুক্ত পর্যায়ে নিরাপদে ইনসুলিন দিতে পারেন—এটি কিডনি নষ্ট করে না বরং অনিয়ন্ত্রিত সুগার থেকে কিডনি বাঁচাতে সাহায্য করে।",
            "ভুল ধারণা ৩: 'প্রেশার খুব বেড়ে গেলে তেঁতুল পানি খাওয়ালে বা মাথায় পানি ঢাললেই ঝুঁকি কেটে যায়।' সঠিক তথ্য: তীব্র উচ্চ রক্তচাপ বা উপসর্গ দেখা দিলে ঘরোয়া টোটকায় সময় নষ্ট না করে দ্রুত চিকিৎসকের শরণাপন্ন হওয়া জরুরি।",
        ],
        sections=[
            {
                "heading_en": "Three more everyday myths to retire",
                "heading_bn": "আরও তিনটি প্রচলিত ভুল ধারণা যা জানা জরুরি",
                "content_en": "(4) 'Jaggery (gur) or honey doesn't raise blood sugar like white sugar' — both contain concentrated simple sugars that raise blood glucose. (5) 'Young adults under 35 cannot get heart disease' — premature coronary disease occurs in South Asian 30-somethings, especially smokers. (6) 'Once lab tests normalize, lifelong follow-up is over' — ongoing periodic monitoring keeps numbers in range.",
                "content_bn": "(৪) 'চিনির বদলে গুড় বা মধু খেলে ডায়াবেটিসে সুগার বাড়ে না'—গুড় ও মধুতেও ঘন শর্করা থাকে যা রক্তের গ্লুকোজ বাড়ায়। (৫) '৩৫ বছরের নিচে হার্টের সমস্যা হয় না'—ধূমপান ও বংশগত ঝুঁকিতে কম বয়সেও হৃদরোগ দেখা দিতে পারে। (৬) 'একবার রিপোর্ট নরমাল এলে আর ফলোআপ লাগে না'—নিয়মিত পর্যবেক্ষণই দীর্ঘমেয়াদী সুস্থতা ধরে রাখে।",
            },
        ],
        tags_en=["health myths", "Bangladesh", "insulin myth", "gur honey", "sour food BP myth"],
        tags_bn=["ভ্রান্ত ধারণা", "স্বাস্থ্য সচেতনতা", "ইনসুলিন ভীতি", "তেঁতুল ও প্রেশার মিথ"],
    ),
]


def categories():
    counts = {}
    for item in ARTICLES:
        counts[item["category"]] = counts.get(item["category"], 0) + 1
    return [
        {
            "id": item[0],
            "label_en": item[1],
            "label_bn": item[2],
            "count": counts.get(item[0], 0),
        }
        for item in CATEGORIES
    ]


def articles():
    return ARTICLES


def article_by_id(article_id: str):
    for item in ARTICLES:
        if item["id"] == article_id:
            same_category = [
                {
                    "id": other["id"],
                    "category": other["category"],
                    "category_label_en": other["category_label_en"],
                    "category_label_bn": other["category_label_bn"],
                    "title_en": other["title_en"],
                    "title_bn": other["title_bn"],
                    "summary_en": other["summary_en"],
                    "summary_bn": other["summary_bn"],
                    "reading_minutes": other["reading_minutes"],
                }
                for other in ARTICLES
                if other["category"] == item["category"] and other["id"] != item["id"]
            ]
            other_popular = [
                {
                    "id": other["id"],
                    "category": other["category"],
                    "category_label_en": other["category_label_en"],
                    "category_label_bn": other["category_label_bn"],
                    "title_en": other["title_en"],
                    "title_bn": other["title_bn"],
                    "summary_en": other["summary_en"],
                    "summary_bn": other["summary_bn"],
                    "reading_minutes": other["reading_minutes"],
                }
                for other in ARTICLES
                if other["category"] != item["category"] and other["popular"]
            ]
            related = (same_category + other_popular)[:4]
            return {**item, "related": related}
    return None


def suggestions(query: str, limit: int = 8, lang: str = "en"):
    use_bn = (lang or "").lower().startswith("bn")
    title_key = "title_bn" if use_bn else "title_en"
    text = (query or "").strip().lower()
    if len(text) < 2:
        return [item[title_key] for item in ARTICLES if item["popular"]][:limit]
    has_bn_chars = any("\u0980" <= ch <= "\u09ff" for ch in text)
    pick_key = "title_bn" if (use_bn or has_bn_chars) else "title_en"
    found = []
    for item in ARTICLES:
        hay = " ".join([
            item["title_en"],
            item["title_bn"],
            item["summary_en"],
            item["summary_bn"],
            " ".join(item.get("tags_en", [])),
            " ".join(item.get("tags_bn", [])),
        ]).lower()
        if text in hay and item[pick_key] not in found:
            found.append(item[pick_key])
    return found[:limit]
