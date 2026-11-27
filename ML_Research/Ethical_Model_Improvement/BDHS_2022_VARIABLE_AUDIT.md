# Official Variable, Subsample & Protocol Audit — Bangladesh DHS 2022 (`BDHS 2022` / `FR386`)

**Official Publication Source:** National Institute of Population Research and Training (**NIPORT**) and ICF (January 2024), *Bangladesh Demographic and Health Survey 2022: Final Report (`FR386`)* (`https://dhsprogram.com/pubs/pdf/FR386/FR386.pdf`, Chapter 1 & Chapter 14: *"Blood Pressure and Diabetes"*).  
**Microdata File Access Status:** **RESTRICTED BEHIND DHS PROGRAM REGISTERED RESEARCHER LOGIN (`NOT DOWNLOADED`)** — Requires formal project registration and approval at `https://dhsprogram.com/data/`. Zero participant-level records were downloaded or fabricated.

---

## 1. Survey Architecture, Multi-Stage Subsampling & Temporal Independence

- **Fieldwork Window:** June – December 2022 (**4.5 years after STEPS 2018**, capturing post-pandemic urbanization and rising cardiometabolic prevalence in Bangladesh).
- **Sampling Frame:** Two-stage stratified probability sample drawn from the Bangladesh Bureau of Statistics (BBS) frame across all **8 administrative divisions** (`Barishal, Chattogram, Dhaka, Khulna, Mymensingh, Rajshahi, Rangpur, Sylhet`) and urban/rural strata:
  - **Stage 1:** `675` Enumeration Areas / clusters selected (`674` completed; `1` rural cluster excluded due to security).
  - **Stage 2:** `30,330` households selected (`45` per cluster); **`30,018` households successfully interviewed**.
- **CRITICAL SUBSAMPLE RULE (Do Not Assume All Respondents Have Biomarkers!):**
  - Unlike core demographic interviews, **adult NCD biomarkers (`blood pressure`, `fasting blood glucose`, and extended adult `height/weight`) were collected ONLY in a systematic household subsample** (`~1/4` to `1/6` subsample tier, `~5,392` biomarker households), yielding **`7,727` eligible women aged `18+` and `6,253` eligible men aged `18+` (`13,980` eligible adults; `~13,760` with completed biomarker records)**.
  - Roughly `75%–82%` of individuals in the full Household Member Recode (`BDPR81FL`) have **structural missingness (by design)** on blood glucose and blood pressure and **must be filtered via the biomarker subsample eligibility flag**, never imputed!

---

## 2. Variable & Measurement Protocol Audit (`BDPR81FL` Household Member Recode)

| Variable Domain | Availability in `BDHS 2022` | Measurement Protocol & DHS Recode Conventions | Compatibility With `DiaBD` & `STEPS 2018` |
| --- | --- | --- | --- |
| **Age & Sex** | **Available (`18+` yrs)** | Household roster age (`hv105`, `18–95+`, covering DiaBD's full `21–80` range!) and sex (`hv104`: `1 = Male`, `2 = Female` -> recode `Female=0, Male=1`). | **`A / B` (Compatible)** — Unlike STEPS (`18–69`), BDHS 2022 also validates ages **`70–80`**! |
| **Height, Weight & BMI** | **Available in Biomarker Subsample (`18+` men & women)** | Extended in the biomarker subsample to all men `18+`, never-married women `18+`, and ever-married women `50+` (alongside women `15–49`). Stored in DHS `PR` files with implied decimal scaling (`÷ 10` for `cm`/`kg`, `÷ 100` for `kg/m²`), excluding flagged implausible values (`>= 9990`) and currently pregnant women. | **`B` (Compatible after decimal scaling & pregnancy exclusion)**. |
| **Blood Pressure (`SBP`, `DBP`)** | **Available in Biomarker Subsample (`18+`)** | Measured **three times** at `~10`-minute intervals using automated upper-arm monitors (**LIFE SOURCE `UA-767F/FAC` Plus** with small/medium/large cuffs). Final analysis `SBP` and `DBP` equal the **mean of Reading 2 and Reading 3** (falling back to Reading 3 or 2 only if one is missing, excluding Reading 1). | **`B` (Compatible)** — Matches STEPS 2018 3-reading protocol; derive `pulse_pressure` and `high_bp` identically. |
| **Fasting Blood Glucose (`FPG`)** | **Available in Biomarker Subsample (`18+`)** | Capillary whole blood from middle/ring finger after overnight fast, measured on **HemoCue Glucose 201 RT / 201+** and **automatically converted (`× 1.11`) to plasma-equivalent `mmol/L`** (stored in DHS recode with 1 implied decimal; diabetes threshold **`>= 7.0 mmol/L`** [`126 mg/dL`]). | **`B` (Methodological difference vs STEPS!)** — STEPS 2018 `b5` used **venous lab plasma (`mg/dL`)**, whereas BDHS 2022 used **point-of-care capillary whole blood converted to plasma-equivalent (`mmol/L`)**. |
| **Prior Diagnosis & Medication** | **Available (`sh`-prefixed NCD block)** | Self-reported prior physician/health-worker diagnosis of hypertension or diabetes, plus current prescribed antihypertensive medication and oral/insulin glucose-lowering medication. | **`B` (Compatible)** — Allows clean separation of **Undiagnosed Fasting Hyperglycaemia** vs **Previously Treated Diabetes**. |
| **Survey Weights & Clusters** | **Available (`hv001`, `hv022`, biomarker weight)** | Cluster/PSU (`hv001`: `1..675`), Stratum (`hv022`), Urban/Rural (`hv025`: `1=Urban, 2=Rural`), Division (`hv024`: `8` divisions), and biomarker subsample weight (divide integer DHS weight by **`1,000,000`**!). | **`C` (Mandatory for population prevalence & weighted calibration; group-split by `hv001`)**. |
| **Family History of Diabetes** | **NOT COLLECTED (`E`)** | Absent from `BDHS 2022` household and biomarker questionnaires. | **`E` (Unavailable)** — Requires scoring with the **7-feature harmonized DiaBD model (`D1-7F`)**, identical to STEPS 2018. |
| **Waist Circumference & WHtR** | **NOT COLLECTED (`E`)** | Waist and hip circumference were **not measured** in `BDHS 2022`. | **`E` (Unavailable)** — Cannot validate waist-based STEPS models on BDHS 2022. |
| **Lipids, Physical Activity, Adult Salt/Diet, CVD History** | **NOT COLLECTED (`E`)** | No serum cholesterol/triglycerides/HDL, no GPAQ physical activity module, no adult salt intake/urinary sodium, and no prior MI/stroke history. Tobacco questions in `IR`/`MR` do not cover all older `50–80` biomarker adults uniformly. | **`E` (Unavailable)** — BDHS 2022 cannot support lipid Tier-2 or CVD endpoint modeling. |

---

## 3. Suitability Verdict: Can BDHS 2022 Serve as a Second Independent Temporal External Validation Cohort?

**YES — With High Epidemiological Value and Clear Schema Boundaries (`Decision Gate A` for 7-Feature Non-Lab Diabetes Triage, Pending Authorized DHS Access):**
1. **Genuine Temporal & Sampling-Frame Independence:** Collected in **late 2022** (`4.5` years after STEPS 2018 and independent of DiaBD's smart-health-kit camps) across `674` national clusters and all `8` divisions (`~13,760` tested adults aged `18–80+`, including young adults `18–30` and older adults `70–80`).
2. **Severe Temporal Prevalence Shift Stress-Test:** National adult diabetes prevalence rose substantially between STEPS 2018 (`~8.3%`) and BDHS 2022 (`~14%–16%+` overall depending on age standardization / capillary HemoCue protocol, vs `6.33%` in DiaBD). Scoring frozen DiaBD models on BDHS 2022 will directly test **discrimination stability under temporal drift** and quantify **calibration-in-the-large shift** (`intercept recalibration need`).
3. **Strict Compatibility Boundary:** BDHS 2022 can validate **only** the core **7-feature non-laboratory anthropometric + blood-pressure model (`age, sex, bmi, systolic_bp, diastolic_bp, pulse_pressure, high_bp`)** — it **cannot** evaluate `family_diabetes`, `waist_circumference`, `physical_activity`, `lipids`, or cardiovascular outcomes.
