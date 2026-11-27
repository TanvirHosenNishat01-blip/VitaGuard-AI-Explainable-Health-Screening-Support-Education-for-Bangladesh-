# Label, Biomarker & Measurement Harmonization Audit (`Section 8`)

**Status:** `VERIFIED CODEBOOK & CLINICAL HARMONIZATION SPECIFICATION`  
**Core Clinical Rule:** A single survey fasting blood glucose measurement (`venous FPG` in STEPS 2018 or `capillary HemoCue FPG` in BDHS 2022) **never establishes a confirmed clinical diagnosis of diabetes mellitus** in an asymptomatic individual. All survey outcomes are **epidemiological screening endpoints**.

---

## 1. Biomarker & Assay Comparison Across `DiaBD`, `STEPS 2018`, and `BDHS 2022`

| Measurement Dimension | `DiaBD` (`In-Repo Baseline`, `n = 5,119`) | `WHO STEPS 2018` (`BGD_2018_STEPS_v01`, `n = 7,057` Step 3) | `BDHS 2022` (`FR386`, `~13,760` Biomarker Subsample) | Harmonization & Modeling Consequence |
| --- | --- | --- | --- | --- |
| **Biological Matrix & Analyzer** | Community smart-health-kit glucometer (`mmol/L` scale in `glucose` column) | **Venous blood draw analysed in laboratory** (`b5` in **`mg/dL`**, `mean = 99.58 mg/dL`) | **Capillary whole blood (finger-prick)** on **HemoCue Glucose 201 RT / 201+**, converted (`× 1.11`) to **plasma-equivalent `mmol/L`** | **Do NOT assume direct numerical identity between STEPS venous plasma and BDHS capillary HemoCue!** Capillary PoC analyzers exhibit wider analytical CV (`~3–6%`) and slight positive bias vs venous lab plasma, contributing to higher apparent prevalence in BDHS 2022. |
| **Unit Conversion to Standard Scale** | `glucose` already on `mmol/L` scale (**excluded** from Tier-1 predictors) | Divide `b5` (`mg/dL`) by **`18.0182`** -> `mmol/L` (`126.0 mg/dL == 7.0 mmol/L`); strip `b5 < 30` (`min=0` invalid codes) | Divide DHS integer recode by `10` -> `mmol/L` (`70 -> 7.0 mmol/L`); strip `>= 990` missing codes | Never apply a `7.0` cutoff to raw STEPS `b5` (`mg/dL`) or a `126` cutoff to BDHS (`mmol/L`). |
| **Fasting Eligibility Verification** | **UNVERIFIED PER ROW** (CSV lacks fasting-duration column; mix of fasting & random capillary readings possible) | **Explicit 12-hour fast verified (`b1 == 2`)**: Question `B1` asks *"During the past 12 hours have you had anything to eat or drink, other than water?"* (`2:no = 7,056` true 12h fast) | **Explicit overnight fast requested & logged** prior to morning biomarker visit | **Critical `b1` Coding Guard:** In `bgd2018`, `b1 == 2` means **fasted (`No` intake)**, despite the truncated DDI label `"fasting for past 12 hrs"`. |
| **Prior Diagnosis & Medication History** | **UNRECORDED IN CSV** (`diabetic` Yes/No conflates newly detected and known treated cases) | **Explicitly recorded:** `h6` ever tested (`2,386 yes / 5,799 no`), `h7a` ever told high glucose (`538 yes`), `h8` oral DM meds past 2w (`307 yes`), `h9` insulin (`109 yes`), `b6` insulin today (`332 yes`) | **Explicitly recorded (`sh` module):** prior clinician diabetes diagnosis and current prescription glucose-lowering medication | Enables strict separation of **`Label L1` (Undiagnosed Fasting Hyperglycaemia)** from **`Label L2` (Composite Prevalent Diabetes)**. |
| **Blood Pressure Protocol** | Single recorded `systolic_bp` / `diastolic_bp` reading (`mmHg`) | **3 automated readings (`m4a/b`, `m5a/b`, `m6a/b`)** + `m7` BP meds (`834 yes`). R1 mean (`124.5/80.9`) is `+3.5/+1.4 mmHg` higher than R2/R3 (`121.1/79.5`)! | **3 automated readings (`UA-767F/FAC`)** at `~10`-min intervals + BP med flag | Use **mean of Readings 2 & 3** (`0.5*(m5a+m6a)`, `0.5*(m5b+m6b)`) after stripping `>= 777` refusal sentinels (`m4a/b max = 888`). Note that 3-reading survey BP has lower white-coat elevation than single-reading camp BP. |
| **Anthropometry & Pregnancy** | `height` (`m`), `weight` (`kg`), `bmi` (`kg/m²`); pregnancy not flagged in CSV | `m11` height (`cm`), `m12` weight (`kg`), `m14` waist (`cm`), `m15` hip (`cm`) (`valid = 8,018`; **`max = 888` sentinel!**); **`m8 == 1` flags `139` pregnant women** | Height & weight measured in `18+` biomarker subsample (`men 18+, women 15–49, never-married women 18+, women 50+`); pregnancy flagged | Exclude pregnant women (`m8 == 1`) and strip `>= 777` sentinels **before** computing `BMI = weight_kg / (height_cm / 100)^2` or `WHtR = m14 / m11`. |

---

## 2. Exact Mathematical Specification of Pre-Registered External Outcomes (`L1` vs. `L2`)

### Outcome `L1` — Undiagnosed Fasting Hyperglycaemia *(Primary Community Screening Target)*
- **Target Population (Denominator):** Non-pregnant adults (`STEPS m8 != 1`), verified overnight fast (`STEPS b1 == 2`), valid fasting blood glucose (`30 <= b5 <= 600 mg/dL`), **with NO prior diabetes diagnosis and NO current diabetes pharmacotherapy** (`(h6 == 2 OR h7a == 2) AND h8 != 1 AND h9 != 1 AND b6 != 1`; in `bgd2018`, `7,057 - 538 ≈ 6,519` undiagnosed fasted biochemical participants).
- **Binary Label Rule:**
  $$Y_{L1} = \mathbb{I}\left(\text{FPG}_{\text{fasted}} \ge 126.0\text{ mg/dL } [7.0\text{ mmol/L}]\right)$$
- **Why `L1` Is Primary:** Community non-laboratory triage exists to identify **undiagnosed** individuals who need confirmatory laboratory testing. Excluding the `538` already-diagnosed patients prevents post-diagnosis weight loss, dietary modification (`h20b–h20g`), and antihypertensive/statin co-medication (`m7, h19`) from distorting screening evaluation.

### Outcome `L2` — Composite Prevalent Diabetes *(Secondary Epidemiological Burden Target)*
- **Target Population (Denominator):** Non-pregnant adults (`m8 != 1`) with valid `12h`-fasted `FPG` (`b1 == 2`, `30 <= b5 <= 600`) **or** documented current prescribed diabetes medication (`h8 == 1` or `h9 == 1` or `b6 == 1`; `n ≈ 7,057` in STEPS 2018).
- **Binary Label Rule:**
  $$Y_{L2} = \mathbb{I}\left(\text{FPG}_{\text{fasted}} \ge 126.0\text{ mg/dL } [7.0\text{ mmol/L}] \;\lor\; \text{Current\_DM\_Meds} == 1\right)$$
  *(Note: Unmedicated self-reported prior diagnosis `h7a == 1` with normal `b5 < 126` is reported only as a sensitivity check `L2b`, because self-report without active treatment or hyperglycaemia carries recall noise.)*

---

## 3. Anti-Leakage & Anti-Circularity Firewalls

1. **Zero Glucose-in-Predictor Circularity:** Neither `b5` (`STEPS FPG`) nor `BDHS HemoCue FPG` may ever enter predictor matrix $X$ when evaluating `L1` or `L2`.
2. **Zero Diagnosis-Derived Predictor Leakage:** Variables recorded downstream of clinical contact or diagnosis (`h6` ever glucose tested, `h7a/h7b` told high glucose, `h8/h9/hx5/b6` diabetes drugs, `h2a/h3/m7` hypertension diagnosis/drugs, `h12–h19` cholesterol/CVD history/statins/aspirin, and `h20a–h20g` doctor lifestyle advice) are **strictly banned from predictor matrix $X$**.
