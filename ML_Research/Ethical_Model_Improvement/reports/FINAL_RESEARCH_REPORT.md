# VITAGUARD AI — FINAL ETHICAL MACHINE LEARNING ENGINEERING & RESEARCH REPORT

**Program ID:** `VITAGUARD-ETHICAL-ML-2026-V1`  
**Research Isolation Boundary:** `ML_Research/Ethical_Model_Improvement/`  
**Production Boundary Status:** `STRICT_READ_ONLY` — All 9 baseline ML artifacts (`ML_ARTIFACT_BASELINE.json`) and `backend/vitaguard.db` (`SHA-256: a804e06546d0eda63f71426b35c43c64e6b6d5fb139095c3232a40dd819375c1`) verified `100%` unchanged byte-for-byte.

---

## A. Baseline Reproduction

### A.1 Were the existing DiaBD, Cleveland, Pima, and WHO findings reproduced?
**Yes — 100% reproduced from raw source data and locked production artifacts (`scripts/phase3_reproduce_baselines.py` -> `dia_bd/baseline_reproduction.json`):**

| Pathway | Partition Verified | Exact Reproduced Result | Match vs. Documented Baseline |
| --- | --- | --- | --- |
| **Pathway A — DiaBD Tier-1 Non-Lab** (`bd_diabetes.joblib`, `cutoff 0.51`) | `5,288` raw -> `5,119` clean (`324` pos = `6.33%`); Locked Test `n = 1,024` (`65` pos, `959` neg) | `TN = 669, FP = 290, FN = 27, TP = 38`; `Accuracy = 69.04%` (majority baseline `93.65%` at `0%` recall!), `Sensitivity = 58.46%` (`46.34%–69.64%`), `Specificity = 69.76%` (`66.78%–72.58%`), `PPV = 11.59%`, `NPV = 96.12%`, `ROC-AUC = 0.7038`, `PR-AUC (AP) = 0.1658`, `F1 = 0.1934` | **Exact (`100%` match)** |
| **Pathway A — DiaBD Young-Adult OOF** (`train n = 4,095`, `seed = 42`) | Ages `21–40` (`n = 1,796`, `53` pos = `2.95%`) | `Sensitivity = 32.08%` (`21.09%–45.48%`), within-band `PR-AUC (AP) = 0.0745`, median positive score = `0.3205` (vs `0.6543` in `41–60` and `0.6176` in `61–80`) | **Exact (`100%` match)** |
| **Pathway B — Cleveland Referral CVD** (`cardio_model.joblib` + `cardio_scaler.joblib`) | `297` clean (`237` train / `60` locked test: `28` pos, `32` neg) | `TN = 32, FP = 0, FN = 5, TP = 23`; `Accuracy = 91.67%`, `Sensitivity = 82.14%` (`64.41%–92.12%`), `Specificity = 100.00%` (`89.28%–100.00%`), `PPV = 100.00%`, `ROC-AUC = 0.9542`, `F1 = 0.9020` | **Exact (`100%` match)** |
| **Pathway C — WHO South Asia CVD Lookup** | Deterministic cell grid (`ages 40–74`, sex, smoking, SBP, BMI) | `700 / 700` published risk cells matched (`100%`); out-of-range ages (`39`, `75`) and prior MI/stroke properly refused | **Exact (`100%` match)** |
| **Pathway D — Pima Historical Research** | `768` total -> `614` train 5-fold OOF (`LogisticRegression C=0.3`, in-fold median imputer) | `PR-AUC (AP) = 0.7166`, `Brier = 0.1627`, `ROC-AUC = 0.8399`; historical `87.66%` target-conditional imputation figure quarantined; external Pabna (`n = 465`) refused (`scored = False`) | **Exact (`100%` match)** |

### A.2 Were any discrepancies or methodological subtleties discovered?
1. **Minor OOF Recall Configuration Difference Explained (`62.93%` vs `64.86%`):** In historical summaries, `64.86%` training OOF recall reflected fold-recalculated `scale_pos_weight` (`~14.81` varying slightly per fold), whereas fixing `scale_pos_weight = 14.8108` identically across `5-fold StratifiedKFold(seed=42)` gives `62.93%` (`163 / 259`). Both fall well within the Wilson 95% CI (`56.90%–68.59%`).
2. **PR-AUC Estimator Convention Documented:** `0.1658` (locked test) and `0.1463` (train OOF) correspond specifically to **stepwise Average Precision (`average_precision_score`)**, whereas trapezoidal `auc(recall, precision)` is `0.1603` and `0.1438` respectively. Both are now reported side-by-side across all tables.
3. **Calibration-in-the-Large Formula Audit:** Computing `logit(mean(y)) - mean(logit(p))` introduces ~`+0.25` Jensen's inequality bias at `6.3%` prevalence; solving the exact **Cox-logistic offset Maximum Likelihood equation** ($\frac{1}{N}\sum \sigma(\alpha + \text{logit}(\hat{p}_i)) = \bar{y}$) confirms Platt-calibrated `C0` and `C3` have near-zero calibration-in-the-large (`+0.0086` and `+0.0081`).
4. **Provenance Honesty Verified:** `diabd_raw.csv` contains **zero** geographic, union, clinic, or timestamp columns; union-level provenance (`63 unions`) comes solely from the external Mendeley/journal narrative (`DOI: 10.17632/m8cgwxs9s6`) and cannot be audited for cluster correlation inside the CSV.

---

## B. Data Strategy & Bangladesh Cohort Feasibility

### B.1 Verified Bangladesh & South Asian Datasets (`data_audit/BANGLADESH_DATA_FEASIBILITY.md`)
Eight cohorts were audited against 20 governance criteria:
1. **DiaBD (`DOI: 10.17632/m8cgwxs9s6`)** — *Open Data (CC BY 4.0 attribution; commercial clinical weight redistribution unverified)*: `5,288` raw / `5,119` clean adults (`21–80`). Supports internal non-lab research; lacks waist circumference, HbA1c, fasting verification, and cluster IDs.
2. **WHO Bangladesh STEPS 2018 (`BGD_2018_STEPS_v01`, WHO NCD Microdata Repository)** — *Registered-Access*: Nationally representative multi-stage cluster survey (`n = 8,185` Step 1/2 physical measurements; **`n = 7,056` Step 3 venous fasting glucose & total cholesterol**; ages `18–69`). **Includes standardized waist circumference, hip circumference, 3-reading BP, BMI, smoking/smokeless tobacco, and venous FPG.**
3. **Bangladesh Demographic and Health Survey (`BDHS 2017–18` & `BDHS 2022` Biomarker Modules, DHS Program)** — *Registered-Access*: Nationally representative across all 8 administrative divisions (`n > 12,000` adults `18+` with blood pressure, BMI, and fasting blood glucose). Ideal for **geographic external validation** across urban/rural divisions.
4. **CARRS Cardiometabolic Cohort (`NHLBI BioLINCC HLB01581717a`)** — *Controlled-Access (IRB + DUA)*: Longitudinal South Asian urban cohort (`n > 16,000`, Delhi/Chennai/Karachi) with HbA1c, FPG, lipids, waist, and **incident cardiovascular events** — the strongest verified dataset for training/validating a primary-care South Asian CVD risk model.
5. **NIHR South Asia Biobank (Bangladesh Surveillance Sites)** — *Controlled Institutional Collaboration*: Large-scale Bangladesh/South Asia phenotyping (`HbA1c`, central adiposity, retinal/ECG markers); requires institutional consortium agreement.
6. **UCI Early-Stage Diabetes (`Sylhet Diabetes Hospital`, `n = 520`)** — *Open Data, Unsuitable for Community Triage*: Hospital symptom checklist (`polyuria`, `polydipsia`, `sudden weight loss`) with `61.5%` positive prevalence; incompatible with asymptomatic Tier-1 anthropometric screening.
7. **Pabna Diabetes Hospital Cohort (`n = 465` women)** — *Incompatible / Refused for Pima Scoring*: Hospital registry with mismatched variable definitions (`0-hr FPG` vs Pima `2-hr OGTT`, missing skinfold/pedigree); properly refused by schema guard.
8. **icddr,b Matlab HDSS NCD Sub-Studies** — *Restricted Institutional Access*: Rural longitudinal benchmark requiring icddr,b Data Centre & ERC approval.

### B.2 Root-Cause Diagnosis of the Young-Adult (`21–40`) Evidence Gap
Our quantitative feature-overlap audit on DiaBD training data (`dia_bd/experiment_summary.json` & `subgroup_audit.csv`) reveals **three compounding causes** — none of which can be fixed by switching tree hyperparameters:
1. **Severe Prevalence & Positive-Count Scarcity:** Although adults aged `21–40` make up `43.9%` of the training cohort (`n = 1,796`), only **`53` are positive (`2.95%` prevalence)** — and among young men (`age_21_40_male`, `n = 400`), only **`8` positive cases (`2.00%`)** exist (`INSUFFICIENT EVIDENCE` under our `pos >= 15` minimum-count rule).
2. **Weak Empirical BMI Separation in Ages `21–40` (Cause Unverified in DiaBD):** Between ages `41–60` (DiaBD training 5-fold OOF), BMI shows moderate separation between positives (`23.94`) and negatives (`21.97`, **Cohen's $d = 0.5494$**). Inside ages `21–40` (`n = 1,796`, `53` positives — **training OOF partition, distinct from the `n = 1,024` locked test**), BMI separation drops to **Cohen's $d = 0.2301$** (`23.72` vs `22.82` $\text{kg/m}^2$), while blood pressure shows modest separation (`SBP` $d = 0.5256$, `DBP` $d = 0.5278$) and `age` within-band has $d = 0.2966$. By contrast, excluded `glucose` has **Cohen's $d = 1.8688$** in `21–40`. **Important Statistical Caution:** Because `diabd_raw.csv` contains **no** waist circumference, waist-to-height ratio, or visceral/hepatic body-composition measurements, BMI differences alone **cannot** establish visceral adiposity or a *"thin-fat"* phenotype; whether central-adiposity anthropometrics explain or improve young-adult screening in Bangladesh is strictly a **research hypothesis** alongside alternative explanations (small positive count `n=53`, camp selection bias, or undocumented random-vs-fasting glucose label noise).
3. **Score Compression Below Global Cutoff:** Because `age` is a dominant risk predictor across `21–80`, young positives receive a median uncalibrated score of `0.3205` (`Platt calibrated mean prob = 0.0380`), falling below the global `0.51` cutoff (`Sensitivity = 32.08%`). Yet lowering the `21–40` cutoff to `0.32` adds `358` false alarms for just `10` true positives (`incremental PPV = 2.72%`).

### B.3 What Additional Data Would Address the Young-Adult Gap?
1. **Immediate Registered-Access Acquisition (Zero New Recruitment):** Apply for `WHO Bangladesh STEPS 2018 (BGD_2018_STEPS_v01)` and `BDHS 2017–18 / 2022` biomarker microdata to test incremental PR-AUC and recall of **Waist Circumference (`WC`)** and **Waist-to-Height Ratio (`WHtR >= 0.50`)** in Bangladeshi adults aged `21–40`.
2. **Future Prospective Protocol (Only Under IRB/BMRC Approval — Not Authorized Here):** Multi-site community sampling oversampling ages `21–40` (`>= 250` verified young-adult cases via paired `HbA1c >= 6.5%` + `8-hour venous FPG >= 7.0 mmol/L`), capturing standardized WHO midpoint `waist_circumference_cm`, smokeless/smoked tobacco, physical activity, gestational diabetes history (women), and cluster IDs.

---

## C. Model Improvement, Calibration & Subgroup Results

### C.1 Pre-Registered Candidates & Validation Design
- **Pre-Registration:** `preregistration/EXPERIMENT_PREREGISTRATION.yaml` locked **before** candidate execution.
- **Validation Architecture:** Leakage-free **`5×5` Nested Stratified Cross-Validation** strictly on DiaBD training rows (`n = 4,095`), fold-local `StandardScaler` / `SplineTransformer`, inner-OOF recall-floor threshold selection (`target recall >= 0.640`), cross-fitted outer-train `Platt (sigmoid)` and `Isotonic` calibration, and `16/16` automated leakage guards (`tests/test_leakage_and_reproducibility.py`).
- **8 Bounded Candidates Tested (`dia_bd/nested_cv_results.csv`):**
  - `C0_baseline_xgb` (Published XGBoost baseline)
  - `C1_l2_logistic` (Regularized L2 Logistic Regression)
  - `C2_elasticnet_logistic` (ElasticNet `saga` Logistic Regression)
  - `C3_spline_gam_logistic` (Cubic B-Spline Generalized Additive Logistic Model)
  - `C4_monotonic_histgb` (Biologically Monotonic `HistGradientBoostingClassifier`)
  - `C5_balanced_rf` (Balanced Shallow Random Forest)
  - `C6_extra_trees` (Balanced Extra Trees)
  - `C7_gaussian_nb` (Gaussian Naive Bayes benchmark)

### C.2 Summary of Experimental Answers (`n = 4,095` Outer OOF)
- **Did Recall Improve?** Yes internally under inner recall-floor thresholding: `C5_balanced_rf` (`67.95%`), `C3_spline_gam_logistic` (`67.18%`, `+11` true positives vs `C0`), and `C4_monotonic_histgb` (`66.41%`, `+9` true positives) exceeded `C0` (`62.93%`). However, every recall gain came via moving along the same operating curve (`+99` to `+129` extra false positives, violating Gate 3's `1.05×` FP cap).
- **Did Precision (PPV) Improve?** No at non-inferior sensitivity: PPV stayed `11.50%–12.46%` across `C0–C6`. Only `C7_gaussian_nb` reached `15.05%` PPV (`85.74%` accuracy), by collapsing sensitivity to an **unsafe `27.03%`** (`189 / 259` diabetics missed!) — a textbook demonstration of why optimizing accuracy or precision alone under `6.32%` prevalence is clinically dangerous.
- **Did PR-AUC or ROC-AUC Improve?** Only marginally and **not statistically significantly**:
  - `C3_spline_gam_logistic` achieved the highest nested `PR-AUC (AP) = 0.1477` vs `0.1463` (`Δ = +0.0015`, paired 95% bootstrap CI `[-0.0132, +0.0184]`, below Gate 1's `+0.010` threshold) and highest 3-seed regularized mean `PR-AUC = 0.1486 ± 0.0020` vs `C0` `0.1412 ± 0.0047`.
  - `C4_monotonic_histgb` achieved the highest nested `ROC-AUC = 0.7254` vs `0.7210` and improved young-adult (`21–40`) within-band `PR-AUC` from `0.0745` to **`0.0992`**.
- **Did Calibration Improve?** **Prior-inflation bias was removed, while predictive skill over constant prevalence remained modest (`CALIBRATION_VALIDATION_RESULTS.md`, `validation/calibration_brier_skill_corrected.csv`):**
  - Predicting the constant fold-training prevalence (`~0.0632`) with zero features already achieves **`Brier_null = 0.05925`** (`i.i.d. 95% CI: 0.05306–0.06543`). Uncalibrated `C0` (`scale_pos_weight ~ 14.81`) has `Brier = 0.18693` (`BSS = -215.5%`) solely because class weighting inflates mean score to `0.3805`.
  - Properly nested 5-fold `CalibratedClassifierCV(method='sigmoid')` on `C0` aligns mean predicted probability (`0.0634` vs `0.0632` observed; `Cox MLE intercept = -0.0033`, `slope = 1.1379`, `10-bin decile ECE = 0.0091`) and yields **`Brier = 0.05682` (`i.i.d. 95% CI: 0.05099–0.06270`)** — a **numerically small / modest improvement over the constant-prevalence baseline (`ΔBrier = -0.00243`, `Brier Skill Score BSS = +4.10% [95% CI: +2.80% to +5.31%]`)**. Nested `C1` (`slope = 1.0491`, `BSS = +3.75%`) and `C3` (`slope = 1.0850`, `BSS = +4.00%`) perform similarly, while `C4` Platt shows upper-tail under-dispersion (`slope = 1.2436 > 1.15`). No external calibration validation exists yet.
- **Did Decision Net Benefit Improve?** **Yes on internal OOF across illustrative referral probabilities $p_t \in [0.03, 0.12]$ (`DCA_VALIDATION_RESULTS.md`):** Properly nested Platt models (`C0`, `C1`, `C3`, `C4`) convert negative uncalibrated Net Benefit (`-33.43 / 1,000` at `pt = 0.10`) into statistically positive Net Benefit (`+22.04 / 1,000` at `pt = 0.06`, `+10.64 / 1,000` at `pt = 0.10`, paired 95% CI `> 0` vs both `Test All` and `Test None` for `0.03 <= pt <= 0.12`; indistinguishable from `Test None` at `pt >= 0.15`). Note: values like `6%` or `10%` are illustrative sensitivity-analysis points, **not** clinically approved decision thresholds.
- **Were Subgroup Concerns Identified?** Yes (`dia_bd/subgroup_audit.csv`):
  1. `age_21_40` sensitivity at `0.51` is `32.08%` (`21.09%–45.48%`) vs `70.13%` (`41–60`) and `73.08%` (`61–80`).
  2. `sex_female` sensitivity (`58.43%`, `n = 2,850`, prevalence `5.82%`) is lower than `sex_male` (`70.97%`, `n = 1,245`, prevalence `7.47%`), partly confounded by age composition (`1,396 / 2,850 = 49.0%` of women in DiaBD are aged `21–40` vs `400 / 1,245 = 32.1%` of men!).
  3. `age_21_40_male` (`n = 400, pos = 8`) is formally flagged **`INSUFFICIENT EVIDENCE`**.

---

## D. Two-Tier Screening Architecture (`tiered_screening/`)

- **Is Tier-2 Scientifically Justified?** Yes **only as a strictly separated, optional confirmatory/device-assisted pathway** (`Tier-1 Non-Lab Community Triage` -> `Optional Tier-2 Point-of-Care / Lab Assessment` -> `Physician Confirmation`), never as a replacement or leaderboard competitor to Tier-1.
- **Required Variables & Protocol:** `Tier-1` anthropometrics/BP + `waist_circumference_cm` + explicit point-of-care / venous glycemic input (`fasting_plasma_glucose_mmol_l` with verified `>= 8h` fasting flag, or NGSP-certified `hba1c_percent`) + optional lipid panel.
- **Target-Entanglement / Incorporation-Bias Proof (`experiment_summary.json`):** Adding DiaBD `glucose` to a separate training-only check jumps OOF `ROC-AUC` from `0.7210` to **`0.8233`** and `PR-AUC` from `0.1463` to **`0.2683`**. However, because smart-health-camp `glucose` readings were likely used to assign the `diabetic` label in DiaBD, training on `glucose` introduces circular **incorporation bias**.
- **What Validation Data Are Missing & What Remains Research-Only:** Tier-2 requires a dataset where predictor biomarkers and reference diagnostic endpoints (`venous HbA1c` / `2-hr OGTT`) are independently ascertained and pre-treatment status (`antidiabetic_medication`) is recorded. Until validated on `WHO STEPS 2018` / `CARRS`, Tier-2 remains **100% design-stage / research-only**.

---

## E. Cardiovascular Generalization (`cardiovascular/`)

- **Is a Primary-Care CVD Model Feasible with Verified Data?** Not from in-repository files (`Cleveland n = 297` is a 1984 US catheterization cohort; `WHO Lookup` is a deterministic chart, not individual event data), **yes** via controlled/registered access to **`CARRS` (`NHLBI BioLINCC HLB01581717a`)** paired with **`WHO Bangladesh STEPS 2018`**.
- **Defensible Endpoint:** Verified **incident fatal/non-fatal myocardial infarction or stroke** over longitudinal follow-up (never cross-sectional angiographic stenosis or synthetic regression against WHO lookup cells).
- **Can It Avoid Specialist-Only Variables?** Our Cleveland training ablation (`n = 237`, `CLEVELAND_GENERALIZATION_LIMITATIONS.md`) proves that stripping fluoroscopy (`ca`), nuclear thallium (`thal`), and stress-ECG variables from Cleveland collapses `ROC-AUC` from **`0.8741` to `0.6634` (`-0.2107`)** and `PR-AUC` from **`0.8523` to `0.5982` (`-0.2541`)**. Therefore, primary-care CVD screening must be trained natively on primary-care variables (`age, sex, systolic_bp, bmi, waist_circumference, smoking + smokeless tobacco, verified diabetes, optional total cholesterol`), while keeping Pathway B (`Cleveland`) strictly for referral benchmarks and Pathway C (`WHO South Asia Lookup`) strictly within ages `40–74`.
- **What Remains Unknown:** True 10-year CVD incidence calibration in rural Bangladeshi adults aged `< 40` and `> 74`, where WHO South Asia charts rightly refuse extrapolation.

---

## F. Final Decision

Selected Decision (exactly one per `PART 14 Section F`):

> **B — Candidate improves some internal metrics but does not meet all promotion criteria. Keep research-only.**

### Binding Production Verdict
**`NO PRODUCTION MODEL REPLACEMENT RECOMMENDED.`**

### Evidence Supporting Decision B
1. **Genuine Internal Improvements Achieved (`models/`):**
   - Cross-fitted Platt calibration (`c0_platt_calibrated_research_v1`, `c3_spline_gam_platt_research_v1`) resolved severe `scale_pos_weight` probability distortion on internal `5×5` CV (`Brier` reduced from `0.1871` to `0.0568`, `Cox MLE intercept` `+0.0081..+0.0086`, `C3 slope = 1.0585`), unlocking positive Decision Curve Net Benefit across $p_t \in [0.04, 0.15]$.
   - Regularized Spline GAM (`C3`) improved multi-seed stability (`PR-AUC 0.1486 ± 0.0020`) and smooth age continuity, while Monotonic HistGB (`C4`) eliminated non-monotonic split artifacts and raised young-adult (`21–40`) within-band `PR-AUC` from `0.0745` to `0.0992`.
2. **Why Candidates Fail Mandatory Promotion Gates (`reports/PRODUCTION_PROMOTION_DECISION.md`):**
   - **Gate 1 (Discrimination Superiority) — NOT MET:** Outer-fold `ΔPR-AUC` (`+0.0015`, 95% CI `[-0.0132, +0.0184]`) is below the pre-registered `+0.010` threshold because the 8 non-lab variables reach an intrinsic information ceiling (`ROC-AUC ~ 0.72`).
   - **Gate 3 (False-Positive Cap) — NOT MET:** Achieving `>= 64%` OOF recall required `1,244–1,274` false positives (`> 1,202` cap).
   - **Gate 8 (Independent External Cohort Validation) — NOT MET:** Internal cross-validation or internal holdout testing on DiaBD alone cannot establish geographic or prevalence calibration across Bangladesh; external validation on `WHO Bangladesh STEPS 2018` and `BDHS` biomarker microdata is required.
   - **Gate 9 (Commercial/Clinical Weight Redistribution License) — PENDING LEGAL SIGN-OFF.**
3. **Immediate Safe Preservation of Production:** Current production `bd_diabetes.joblib` (`cutoff 0.51`, explicitly labeled **`Uncalibrated Screening Index`**, paired with young-adult sensitivity disclosure and `TreeSHAP` association explanations) remains intact, honest, and unmodified while versioned research artifacts (`models/*.joblib`) are preserved for external STEPS/BDHS validation.
