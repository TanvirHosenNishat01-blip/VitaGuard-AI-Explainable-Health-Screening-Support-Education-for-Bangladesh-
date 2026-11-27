# Track C — BDHS 2022 Independent Temporal External Validation Results (`Section 7`)

**Execution Status:** **`NOT EXECUTED — ACCESS PENDING`** (`Blocked Pending Approved DHS Program Researcher Project Request for BDPR81FL`)  
**Protocol & Temporal Drift Specification Status:** **`COMPLETED FROM OFFICIAL FR386 REPORT`**

---

## 1. Role of `BDHS 2022` in the Three-Cohort Validation Hierarchy

To eliminate circular model selection and preserve a truly untouched final benchmark, Phase 12 enforces a **strict three-way role separation** between `DiaBD`, `WHO STEPS 2018`, and `BDHS 2022`:

| Evaluation / Development Track | Dataset Role | Permitted Actions | Prohibited Actions (Firewall) |
| --- | --- | --- | --- |
| **1. `STEPS 2018` External Evaluation of Frozen `D1-7F` (`Track A`)** | First geographic & sampling-frame external validation (`March–May 2018`, `495` PSUs, ages `21–69`) | Score frozen DiaBD-trained `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` **once** on `Label L1` and `Label L2` | Zero refitting, zero hyperparameter tuning, zero feature selection, zero threshold optimization |
| **2. `STEPS 2018` Extended Waist/Lifestyle Development (`Track B`)** | Separate exploratory model derivation (`5×5` PSU-grouped nested CV on `bgd2018`) | Fit & cross-validate `7F + waist (m14) + WHtR + tobacco (t1, t12) + PA` inside `STEPS 2018` PSUs | **Cannot** call `STEPS 2018` an "untouched external validation cohort" for any model selected or refitted on `STEPS 2018`; **cannot** claim `BDHS 2022` validates waist (`BDHS 2022` has no waist!) |
| **3. `BDHS 2022` Temporal External Validation (`Track C`)** | **Permanent untouched temporal holdout (`June–Dec 2022`, `674` clusters, ages `21–80` / `18+`)** | Score frozen `7-Feature` models (`DiaBD-derived D1-7F` and, if justified later, `STEPS-derived 7F`) **once** without modification | **NEVER** use `BDHS 2022` for feature selection, hyperparameter tuning, model fitting, calibration fitting, or threshold selection |

---

## 2. Documented `BDHS 2022` (`FR386`) Biomarker Cohort Parameters & Measurement Differences

| Parameter | Verified `BDHS 2022` (`FR386`) Specification | Methodological Difference vs. `DiaBD` & `STEPS 2018` |
| --- | --- | --- |
| **Collection Period** | June – December 2022 | **+4.5 years after STEPS 2018**; captures post-2020 demographic and metabolic shift. |
| **Cluster & Household Frame** | `674` completed clusters (`out of 675`) across all `8` divisions (`Urban & Rural`), `30,018` interviewed households | Biomarkers collected **only in the designated `~1/4–1/6` household subsample** (`~5,392` households) — non-subsampled households must be excluded by design flag, never imputed. |
| **Eligible Biomarker Sample (`Age 18+`)** | **`7,727` eligible women aged `18+`** and **`6,253` eligible men aged `18+`** (`13,980` eligible; `~13,760` tested) | Covers DiaBD's full **`21–80` age range** (including `70–80`, which STEPS `18–69` omits) plus young adults `18–20`. |
| **7 Compatible Non-Lab Predictors** | `age (hv105)`, `sex (hv104 -> 0=Female, 1=Male)`, `bmi` (measured height/weight extended to all biomarker adults `18+`), `systolic_bp` & `diastolic_bp` (mean of 2nd & 3rd `UA-767F/FAC` readings), `pulse_pressure`, `high_bp` | **100% compatible with frozen `D1-7F` schema.** Missing `family_diabetes`, `waist_circumference`, `lipids`, `GPAQ`, and `CVD history`. |
| **Glycemic Assay & Outcome (`L1` / `L2`)** | Finger-prick **capillary whole blood** after overnight fast analysed on **HemoCue Glucose 201 RT / 201+**, converted (`× 1.11`) to **plasma-equivalent `mmol/L`** (`threshold >= 7.0 mmol/L`) | **Assay & Prevalence Shift:** Capillary `HemoCue` plasma-equivalent readings + temporal rise yield substantially higher overall adult diabetes prevalence (`~14%–16%+` in 2022 vs `8.3%` venous lab in STEPS 2018 and `6.33%` in DiaBD). |

---

## 3. Temporal External Validation Results Table (`Track C`)

**Status:** **`NOT EXECUTED — ACCESS PENDING`** (No `BDPR81FL` microdata file is present in the workspace; zero numbers fabricated).

| Evaluation Slice (`BDHS 2022` `BDPR81FL`) | Weighting & Variance Estimator | Frozen Candidate | Target Outcome | Eligible $N$ *(Expected)* | Sensitivity `[95% CI]` | Specificity `[95% CI]` | PPV `[95% CI]` | `ROC-AUC` `[95% CI]` | `PR-AUC` `[95% CI]` | Brier / Cox Intercept & Slope | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Track C1:** Adults `21–80` (DiaBD Age Match) | Unweighted sample (`674`-cluster bootstrap CI) | `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1` | `L1` Undiagnosed (`FPG >= 7.0 mmol/L`, no prior dx/meds) | `~11,500` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | **`NOT EXECUTED — ACCESS PENDING`** |
| **Track C2:** Adults `21–80` (Population Estimate) | DHS Biomarker Weight (`weight / 10^6`) + Cluster Bootstrap | `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1` | `L1` Undiagnosed (`FPG >= 7.0 mmol/L`, no prior dx/meds) | `~11,500` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` *(Expected positive intercept $\hat{\alpha} > 0$ due to higher 2022 prevalence)* | **`NOT EXECUTED — ACCESS PENDING`** |
| **Track C3:** Adults `21–80` (Composite Burden) | DHS Biomarker Weight (`weight / 10^6`) + Cluster Bootstrap | `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1` | `L2` Composite (`FPG >= 7.0 mmol/L` OR current DM meds) | `~12,800` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | **`NOT EXECUTED — ACCESS PENDING`** |
| **Track C4:** Young Adults `18–30` & `31–40` | Unweighted & Weighted + Cluster Bootstrap | `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1` | `L1` & `L2` | `~4,500` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | `PENDING` | **`NOT EXECUTED — ACCESS PENDING`** |
