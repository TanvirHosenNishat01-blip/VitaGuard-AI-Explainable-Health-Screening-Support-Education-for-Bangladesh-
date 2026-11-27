# Clinical & Epidemiological Diabetes Label Definition Protocol (`Section 4`)

**Status:** `PRE-REGISTERED OUTCOME & PREDICTOR SEPARATION PROTOCOL (EXPERIMENTS D1 & D2)`  
**Core Clinical Principle:** A single cross-sectional survey blood-glucose measurement (`venous FPG` in STEPS 2018 or `capillary HemoCue FPG` in BDHS 2022) **does NOT establish a formal clinical diagnosis of diabetes mellitus** in an asymptomatic person (which requires confirmatory repeat venous `FPG >= 7.0 mmol/L`, `2-hour 75g OGTT >= 11.1 mmol/L`, or standardized `HbA1c >= 6.5%` per WHO / BADAS guidelines). All survey labels represent **epidemiological screening endpoints**, never autonomous clinical diagnoses.

---

## 1. Why Undiagnosed Hyperglycaemia Must Be Separated From Previously Diagnosed Diabetes

In `BGD_2018_STEPS_v01`, our official DDI audit revealed:
- `5,799 / 8,185` (`70.85%`) adults had **never** had their blood glucose measured (`h6 == 2`).
- `538` adults reported prior clinician-diagnosed raised blood glucose (`h7a == 1`), of whom `307` took oral hypoglycemic drugs in the past 2 weeks (`h8 == 1`), `109` used insulin (`h9 == 1`), `644+` took antihypertensives (`h3 / m7`), and up to `1,911` received medical lifestyle/diet/weight counseling (`h20b–h20g`).

**Confounding & Reverse-Causation Mechanism:**
1. **Pharmacological Masking:** A treated diabetic taking metformin/insulin may have `b5 = 105 mg/dL` (`< 126 mg/dL`) on survey morning. Defining the outcome purely as `b5 >= 126 mg/dL` across the whole sample **misclassifies controlled treated diabetics as healthy negatives (`Label = 0`)**!
2. **Post-Diagnosis Behavior & Vital Modification:** Conversely, including known treated diabetics (`h7a == 1`) in a **community triage screening evaluation** inflates or distorts non-laboratory feature relationships because post-diagnosis patients actively take antihypertensives (`lowering SBP/DBP`), statins, and weight/diet counseling — whereas VitaGuard AI's **intended clinical use** is **triaging adults who do NOT yet know they have diabetes**!

Therefore, we pre-specify **two strictly separated outcome definitions (`L1` Primary Screening Endpoint vs. `L2` Secondary Epidemiological Endpoint)** and **never mix incompatible definitions silently**:

---

## 2. Pre-Specified Outcome Definitions (`STEPS 2018` & `BDHS 2022`)

| Label ID | Formal Name | Eligible Denominator (Inclusion / Exclusion) | Exact Mathematical Definition (`STEPS 2018` / `BDHS 2022`) | Scientific Role |
| --- | --- | --- | --- | --- |
| **`Label L1` *(Primary for Experiment D1)*** | **Undiagnosed Fasting Hyperglycaemia (`Screening Target`)** | Non-pregnant adults (`STEPS m8 != 1`; `BDHS not pregnant`), **verified overnight fast** (`STEPS b1 == 2` [ate/drank nothing 12h]; `BDHS >= 8h fast`), valid glucose (`STEPS 30 <= b5 <= 600 mg/dL`), **EXCLUDING previously diagnosed or currently medicated diabetics** (`h7a == 1` or `h8 == 1` or `h9 == 1` or `b6 == 1`) | **STEPS 2018:** `1` if `b5 >= 126.0 mg/dL` (`7.0 mmol/L`), `0` if `b5 < 126.0 mg/dL`  <br>**BDHS 2022:** `1` if plasma-equivalent `FPG >= 7.0 mmol/L`, `0` if `< 7.0 mmol/L` | **Primary External Validation Endpoint for Tier-1 Community Screening:** Directly measures how well non-lab predictors detect *unrecognized* dysglycemia requiring confirmatory venous testing. |
| **`Label L2` *(Secondary Sensitivity Analysis)*** | **Composite Prevalent Diabetes (`Epidemiological Burden`)** | Non-pregnant adults (`m8 != 1`) who either have valid `12h`-fasted `FPG` OR documented current prescribed diabetes pharmacotherapy (`h8 == 1` or `h9 == 1`) | `1` if (`fasted FPG >= 7.0 mmol/L` [`126 mg/dL`]) **OR** (`current prescribed oral/insulin diabetes medication == 1`); `0` otherwise *(Sensitivity variant `L2b` also includes unmedicated `h7a == 1`, reported separately because self-report without meds has higher recall noise)* | **Comparability Benchmark vs. DiaBD & National Survey Tables:** Enables comparison against published STEPS (`8.3%`) and BDHS (`~14–16%`) prevalence reports while disclosing medication-modified BP/BMI confounding. |
| **`Label L3` *(Exploratory Dysglycemia — Separate Research Only)*** | **Undiagnosed Impaired Fasting Glucose + Diabetes (`IFG / Dysglycemia`)** | Same undiagnosed fasted non-pregnant denominator as `Label L1` | `1` if `b5 >= 110.0 mg/dL` (`WHO IFG >= 6.1 mmol/L`; ADA `100 mg/dL` reported only as note); `0` if `< 110.0 mg/dL` | **Separate Research Endpoint Only (`Decision Gate B`):** Never compared against DiaBD `diabetic` label; used only to study early cardiometabolic risk in young adults (`18–40`). |

---

## 3. Strict Predictor Firewall (`Experiment D1` vs. `Experiment D2`)

### Experiment D1 — Non-Laboratory Bangladesh Screening (`Pathway A Validation & Research`)
- **D1-Core (7-Feature Harmonized DiaBD Schema — External Validation):**
  - Permitted inputs: `age`, `sex`, `bmi`, `systolic_bp`, `diastolic_bp`, `pulse_pressure`, `high_bp`.
  - `family_diabetes` is omitted via our pre-registered 7-feature refit (`d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`) because neither `STEPS 2018` nor `BDHS 2022` collected family history (`see bangladesh_7f_vs_8f_harmonization_ablation.csv`: zero loss of DiaBD discrimination, `ROC-AUC = 0.7230` vs `0.7213`).
- **D1-Extended (Separate STEPS Non-Lab Feature Research — `Decision Gate B`):**
  - Evaluates adding `waist_circumference_cm (m14)`, `waist_to_height_ratio (m14/m11)`, `smokeless_tobacco (t12)`, `current_smoking (t1)`, and `GPAQ physical activity (p1–p16b)` on PSU-grouped nested CV inside STEPS 2018 (if STEPS is used for training `D1-Extended`, STEPS can **no longer** be called an untouched external validation set for `D1-Extended`; `BDHS 2022` cannot validate `m14` waist because BDHS lacks waist).
- **Strictly Forbidden in D1:** `b5` (`fasting glucose`), `b8/b16/b17/ldl` (`lipids`), `b14/b15` (`urinary biomarkers`), `h6/h7a/h7b/h8/h9/hx5/b6` (`glucose testing or diabetes diagnosis/medication`), `m7/h2a/h3` (`post-diagnosis hypertension treatment`), `h17/h18/h19` (`CVD history/aspirin/statins`), and `h20a–h20g` (`doctor lifestyle advice`, which is post-clinical-contact!).

### Experiment D2 — Separate Laboratory-Assisted Pathway (`Kept 100% Separate from D1 & Production`)
- **Critical Anti-Circularity Rule:** In `STEPS 2018` and `BDHS 2022`, **only one glycemic biomarker (`FPG`) was measured (`no HbA1c` and `no 2-hour OGTT` exist in either survey!)**.
- **Consequence:** If `Label L1` is defined as `b5 >= 126 mg/dL`, putting `b5` (`fasting glucose`) into a `D2` model to predict `b5 >= 126 mg/dL` is a **degenerate circular identity (`100%` incorporation bias — a tree split at `b5 = 126` trivially gets `ROC-AUC = 1.000` by rediscovering the threshold rule!)**.
- **When Is Experiment D2 Scientifically Valid?**
  1. **On `STEPS 2018`:** `D2` may **not** use `b5` to predict a `b5`-defined label. At most, `STEPS 2018` supports a **Lipid + Anthropometric Metabolic Research Model** (e.g., testing whether point-of-care `triglycerides [b16]` and `HDL [b17]` / `TG:HDL` ratio improve detection of `Label L1` when glucose strip is unavailable), **or** descriptive glycemic-lipid stratification.
  2. **True Point-of-Care Glucose `Tier-2` Calibration (`Capillary Glucometer -> Venous HbA1c / OGTT Adjudication`):** Requires an external cohort containing **two independent glycemic measurements** (such as **`CARRS` `HLB01581717a`**, which measured **both venous `FPG` and `HbA1c`**!). Never train a `glucose -> glucose_threshold` tautology and call it ML improvement.
