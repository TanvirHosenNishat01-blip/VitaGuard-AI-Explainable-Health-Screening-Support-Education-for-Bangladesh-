# Tier-2 & Anthropometric Feature Engineering Specification (`PART 2.3` & `PART 3`)

**Status:** `RESEARCH SPECIFICATION — REQUIRES NEW / REGISTERED-ACCESS COHORT DATA BEFORE FITTING`

---

## 1. Evaluation of Candidate Anthropometric Features for Tier-1 v2 & Tier-2

**Unverified Research Hypothesis (Not Established by DiaBD):** Published South Asian cardiometabolic literature describes higher central/visceral adiposity at normal BMI (`21–24 kg/m²`), sometimes termed a *"thin-fat"* or metabolically obese normal-weight hypothesis. However, **`diabd_raw.csv` contains zero waist circumference, waist-to-height ratio, or body-composition imaging measurements**. Therefore, the weak young-adult (`ages 21–40`, training OOF `n = 1,796`, `53` positives) BMI difference observed in DiaBD (`Cohen's d = 0.2301`) **cannot** establish visceral adiposity or a thin-fat phenotype; it may equally reflect small positive sample size, convenience-camp selection bias, or undocumented fasting vs. random capillary label noise. Whether central-adiposity anthropometrics improve young-adult screening in Bangladesh remains a **testable research hypothesis** requiring measured waist/height data.

| Proposed Feature | Clinical Rationale (South Asian Literature) | Standardized Measurement Protocol (WHO STEPS) | Equipment & Cost in BD | CHCP Training & Repeatability | Missingness & Cultural Feasibility | Pre-Lab Collection? |
| --- | --- | --- | --- | --- | --- | --- |
| **Waist Circumference (`waist_cm`)** | Directly proxies visceral adiposity and hepatic insulin resistance; South Asian risk rises sharply at `≥ 90 cm` (men) and `≥ 80 cm` (women) even when `BMI < 23`. | Standing upright, feet `25–30 cm` apart, measured horizontally at the midpoint between the lower margin of the last palpable rib and the top of the iliac crest at the end of a normal expiration. | Non-stretch fiberglass measuring tape (`৳30–100`) | ~30 minutes structured practice; inter-observer TEM `~1.0–1.5 cm` when landmarks are taught (higher error if measured over thick clothing or at navel). | **Moderate cultural sensitivity**: requires private corner / same-sex health worker or measurement over a single thin cotton layer with documented adjustment rule. | **Yes (Tier-1 eligible)** |
| **Waist-to-Height Ratio (`WHtR = waist_cm / height_cm`)** | Age- and sex-agnostic central-obesity index (`cutoff >= 0.50`); outperforms BMI in South Asian cardiometabolic meta-analyses, especially in adults `< 40` years. | Derived deterministically from WHO STEPS `waist_cm` and stadiometer `height_cm` (no extra physical step). | Same tape + stadiometer | High repeatability; unitless ratio cancels proportional frame-size differences. | Same privacy requirement as waist measurement. | **Yes (Tier-1 eligible)** |
| **Waist-to-Hip Ratio (`WHR = waist_cm / hip_cm`)** | Captures gluteofemoral vs. abdominal fat partitioning (INTERHEART / South Asian diabetes studies). | Hip measured at maximum circumference over the buttocks, parallel to floor. | Non-stretch tape | Lower repeatability than `WHtR` (two tape measurements compound error) and **higher cultural discomfort** for hip measurement in rural/conservative Bangladesh clinics. | **Higher refusal/missingness risk** in community booths; recommended only for clinical rooms, **not** mandatory Tier-1 self-screening. | Optional clinic only |
| **Neck Circumference (`neck_cm`)** | Emerging upper-body subcutaneous fat proxy correlated with insulin resistance and obstructive sleep apnea. | Measured just below the laryngeal prominence (Adam's apple) perpendicular to the long axis of the neck. | Non-stretch tape | Fast (`< 30 sec`) and culturally acceptable without disrobing, **but** lacks standardized South Asian cutoffs in WHO STEPS / BDHS. | Very low refusal risk; requires new prospective validation before adoption. | Exploratory research only |

**Rule Enforcement**: None of these anthropometric variables may be imputed or synthesized onto `diabd_raw.csv`. Their incremental ΔPR-AUC and ΔSensitivity (over `age + sex + BMI + BP`) must first be measured on **`WHO Bangladesh STEPS 2018 (BGD_2018_STEPS_v01)`**, where `waist_cm`, `hip_cm`, `height_cm`, `weight_cm`, `BP`, and venous `FPG` were co-measured on `7,056` Bangladeshi adults.

---

## 2. Prospective Data-Collection & Ethics Requirements for Closing the Young-Adult (`21–40`) Gap

If a future institutional study is commissioned to build a calibrated Bangladesh Tier-1 v2 + Tier-2 cohort:
1. **Target Population & Sampling**: Adults aged `18–80` across urban, peri-urban, and rural clusters in all 8 divisions, **deliberately oversampling ages `21–40`** (where positive prevalence is `~3%`, requiring at least `n >= 5,000` young adults to capture `~150` young positive events for narrow subgroup confidence intervals).
2. **Pre-Specified Reference Standard (Avoiding Incorporation Bias)**:
   - Every participant in the validation sample receives **both** standardized non-lab anthropometrics (`BP`, `BMI`, `waist_cm`, `WHtR`) **and** an independent venous reference panel (`venous FPG` after verified `8–12h` fast **plus** `NGSP-standardized HPLC HbA1c`, with haemoglobinopathy/anaemia flag recorded for `Hb-E` / thalassaemia).
   - Participants already taking insulin or oral hypoglycemic agents must be flagged separately (`known_treated_diabetes = 1`) and **excluded from undiagnosed-screening training** so treatment effects on BP/glucose/weight do not distort new-case detection!
3. **Mandatory Governance Gate**: Written approval from **BMRC (Bangladesh Medical Research Council)** or an accredited institutional ERC, bilingual written/thumbprint informed consent, and strict de-identification prior to modeling.
