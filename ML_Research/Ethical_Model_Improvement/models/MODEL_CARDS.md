# Versioned Research Candidate Model Cards (`PART 13` Governance Specification)

**Governance Authority:** TriNexus — VitaGuard AI Research & Model Safety Board  
**Program ID:** `VITAGUARD-ETHICAL-ML-2026-V1`  
**Binding Status Across All Candidates Below:**
- `RESEARCH ONLY`
- `INTERNAL VALIDATION ONLY`
- `EXTERNAL VALIDATION REQUIRED`
- `NOT APPROVED FOR PRODUCTION`

> [!IMPORTANT]
> None of the candidate models documented below has clinical regulatory approval or independent external cohort validation. None replaces `backend/app/ml_models/bd_diabetes.joblib` (`SHA-256: d9a921af71c27bafa9bace696b9c590c28dbad82e8ce2935ccdc64eb0c1f38d7`).

---

## Candidate Card 1 — Cross-Fitted Platt-Calibrated Baseline XGBoost (`v1.0.0-research`)

| Field # | Governance Field | Verified Specification |
| ---: | --- | --- |
| **1** | **Model Name & Version** | `c0_platt_calibrated_research_v1` (`v1.0.0-research`, saved at `models/c0_platt_calibrated_research_v1.joblib`) |
| **2** | **Research Experiment ID** | `VITAGUARD-ETHICAL-ML-2026-V1 :: C0_platt_sigmoid` |
| **3** | **Intended Use** | Research evaluation of calibrated non-laboratory community diabetes triage risk estimation for adults aged `21–80` in Bangladesh to prioritize confirmatory venous `FPG` / `HbA1c` testing. |
| **4** | **Prohibited Use** | Clinical diagnosis of diabetes; initiating, titrating, or stopping insulin or oral hypoglycemic therapy; treating a low score as medical clearance (`false reassurance`); pediatric (`<21`) or gestational diabetes screening. |
| **5** | **Target Population** | Non-pregnant community adults aged `21–80` in Bangladesh without prior laboratory test results at triage. |
| **6** | **Dataset Provenance** | `DiaBD: A Diabetes Dataset for Enhanced Risk Analysis and Research in Bangladesh` (Mendeley Data DOI `10.17632/m8cgwxs9s6`); `5,288` raw rows -> `5,119` clean physiologically valid rows (`324` positives = `6.33%`). Fitted strictly on the `80%` stratified training partition (`n = 4,095`, `259` positives = `6.32%`). CSV lacks union/site/date columns; independent site clustering cannot be verified from the CSV. |
| **7** | **Feature List (8 Tier-1 Non-Lab)** | `age` (years), `sex` (`0=Female, 1=Male`), `bmi` ($\text{kg/m}^2$), `systolic_bp` (`mmHg`), `diastolic_bp` (`mmHg`), `family_diabetes` (`0/1`), `pulse_pressure` (`systolic_bp - diastolic_bp`), `high_bp` (`SBP >= 140` or `DBP >= 90`). |
| **8** | **Excluded Features** | `glucose` (target-entangled diagnostic biomarker), `pulse_rate`, `hypertensive` (post-diagnosis history), `family_hypertension`, `cardiovascular_disease`, `stroke`. |
| **9** | **Label Definition** | Binary `diabetic` (`Yes = 1`, `No = 0`) as recorded in DiaBD smart-health-camp records (`259 / 4,095` positives in training split). Exact mix of fasting vs. random capillary glucose vs. prior physician diagnosis is not disaggregated per row in source metadata. |
| **10** | **Missing-Data Handling** | Physiological range filtering applied deterministically (`0` missing values across the `4,095` clean training records; inference schema rejects out-of-range inputs rather than silently guessing). |
| **11** | **Validation Methodology** | `5×5` nested stratified cross-validation on `n = 4,095` training rows (`seed = 42`; multi-seed stability repeats `42, 1042, 2042`) with fold-local cross-fitted Platt (`sigmoid`) calibration; locked test set (`n = 1,024`) completely untouched during candidate fitting and calibration. |
| **12** | **Performance Metrics (`n = 4,095` OOF)** | Base `C0` (`cutoff 0.51`): `Sensitivity = 62.93%` (`TP=163, FN=96`), `Specificity = 70.15%` (`TN=2,691, FP=1,145`), `PPV = 12.46%`, `NPV = 96.56%`, `F1 = 0.2080`, `Accuracy = 69.69%` (majority-class always-negative baseline = `93.68%`), `Balanced Accuracy = 66.54%`, `ROC-AUC = 0.7210` (`0.7255` cross-fitted Platt ensemble), `PR-AUC (AP) = 0.1463` (`Trapezoidal = 0.1438`). At calibrated Bayes `15:1` threshold (`p >= 0.0625`): `Sensitivity = 73.75%`, `Specificity = 61.05%`, `PPV = 11.34%`. |
| **13** | **Confidence Intervals** | Wilson 95% CIs (`cutoff 0.51`): Sensitivity `56.90%–68.59%`, Specificity `68.68%–71.58%`, PPV `10.78%–14.36%`, NPV `95.81%–97.17%`, Accuracy `68.27%–71.08%`. Stratified 2,000-bootstrap 95% CIs: `ROC-AUC 0.6889–0.7518`, `PR-AUC (AP) 0.1249–0.1762`. |
| **14** | **Calibration Evidence** | Uncalibrated `scale_pos_weight=14.81` output has mean `0.3806` vs observed `0.0632`, `Brier = 0.1871`, `LogLoss = 0.5455`, `10-bin ECE = 0.3173`. Cross-fitted Platt scaling reduces `Brier` to **`0.0568`**, `LogLoss` to **`0.2171`**, `ECE` to **`0.0050`**, with mean predicted probability **`0.0627`** vs observed **`0.0632`** (`slope = 1.1590`, slightly above `1.15` upper gate). Positive Net Benefit across $p_t \in [0.04, 0.15]$. |
| **15** | **Subgroup Results (`n = 4,095` OOF)** | Ages `21–40` (`n=1,796, pos=53`): `Sens = 32.08%` (`21.09%–45.48%`), `PR-AUC = 0.0745`, `Platt Brier = 0.0283`; Ages `41–60` (`n=1,756, pos=154`): `Sens = 70.13%`, `PR-AUC = 0.1636`; Ages `61–80` (`n=543, pos=52`): `Sens = 73.08%`, `PR-AUC = 0.1586`. `Female` (`n=2,850, pos=166`): `Sens = 58.43%`; `Male` (`n=1,245, pos=93`): `Sens = 70.97%`. `age_21_40_male` (`n=400, pos=8`): **`INSUFFICIENT EVIDENCE`** (`pos < 15`). |
| **16** | **Known Limitations** | Weak empirical non-laboratory separability in young adults (`21–40` training OOF BMI Cohen's $d = 0.2301$ vs excluded glucose $d = 1.8688$; note that `diabd_raw.csv` lacks waist/body-composition columns, so visceral adiposity remains an unverified hypothesis); modest Brier Skill Score over constant `6.32%` prevalence (`BSS = +4.10%`, `Brier 0.05682` vs `0.05925` null); absence of geographic cluster IDs; calibrated probabilities require external recalibration/validation before clinical interpretation. |
| **17** | **External Validation Status** | **NONE (`INTERNAL VALIDATION ONLY`)** — Awaiting registered-access external validation on `WHO Bangladesh STEPS 2018 (BGD_2018_STEPS_v01)` and `BDHS` biomarker microdata. |
| **18** | **Licensing & Data-Use Status** | Source Mendeley Data DOI `10.17632/m8cgwxs9s6` (CC BY 4.0 attribution required; commercial/clinical weight redistribution requires formal legal sign-off — marked `REQUIRES LEGAL SIGN-OFF BEFORE COMMERCIAL CLINICAL DEPLOYMENT`). |
| **19** | **SHA-256 Artifact Hash** | `7720f517a7d07ffb33b1422d604f355ecb09dcab1066011260c39502c3e67b64` (`1,162,945` bytes) |
| **20** | **Production Promotion Status** | `RESEARCH ONLY` · `INTERNAL VALIDATION ONLY` · `EXTERNAL VALIDATION REQUIRED` · `NOT APPROVED FOR PRODUCTION` |

---

## Candidate Card 2 — Cross-Fitted Platt-Calibrated Spline Additive GAM Logistic (`v1.0.0-research`)

| Field # | Governance Field | Verified Specification |
| ---: | --- | --- |
| **1** | **Model Name & Version** | `c3_spline_gam_platt_research_v1` (`v1.0.0-research`, saved at `models/c3_spline_gam_platt_research_v1.joblib`) |
| **2** | **Research Experiment ID** | `VITAGUARD-ETHICAL-ML-2026-V1 :: C3_spline_gam_logistic` |
| **3** | **Intended Use** | Smooth, Glass-Box Generalized Additive non-laboratory diabetes screening candidate designed to eliminate tree step-function discontinuities across continuous `age`, `bmi`, and blood pressure. |
| **4** | **Prohibited Use** | Clinical diagnosis, medication dosing, medical clearance, or deployment without external cohort validation. |
| **5** | **Target Population** | Community adults aged `21–80` in Bangladesh (`Tier-1` non-laboratory triage). |
| **6** | **Dataset Provenance** | DiaBD (`DOI: 10.17632/m8cgwxs9s6`), `n = 4,095` stratified training partition (`259` positives). |
| **7** | **Feature List** | Cubic B-splines (`degree=3, include_bias=False`) on `age, bmi, systolic_bp, diastolic_bp, pulse_pressure` + binary passthrough on `sex, family_diabetes, high_bp`, followed by fold-local `StandardScaler` and L2 `LogisticRegression`. |
| **8** | **Excluded Features** | `glucose`, `pulse_rate`, `hypertensive`, `family_hypertension`, `cardiovascular_disease`, `stroke`. |
| **9** | **Label Definition** | DiaBD binary `diabetic` (`1 = Yes`, `0 = No`). |
| **10** | **Missing-Data Handling** | Clean physiological range gate (`0` missing values in `n = 4,095` training partition). |
| **11** | **Validation Methodology** | `5×5` nested stratified CV (`inner GridSearchCV` over `n_knots in {4, 5}`, `C in {0.1, 0.5}` scored by `average_precision`; inner-OOF recall-floor threshold selection; outer-fold cross-fitted Platt & Isotonic calibration). |
| **12** | **Performance Metrics (`n = 4,095` Nested OOF)** | Highest nested outer-OOF `PR-AUC (AP) = 0.1477` (`Trapezoidal = 0.1454`, `+0.0015` vs `C0`), `ROC-AUC = 0.7200`, `Sensitivity = 67.18%` (`TP=174, FN=85` — `11` fewer missed positives than `C0`), `Specificity = 67.57%` (`TN=2,592, FP=1,244`), `PPV = 12.27%`, `NPV = 96.82%`, `Accuracy = 67.55%` (majority baseline `93.68%`), `Balanced Accuracy = 67.38%`. |
| **13** | **Confidence Intervals** | Sensitivity Wilson 95% CI: `61.25%–72.61%`; PPV Wilson 95% CI: `10.66%–14.08%`; Paired bootstrap ΔPR-AUC vs `C0`: **`-0.0132` to `+0.0184`** (includes `0.0000` — difference is not statistically significant). |
| **14** | **Calibration Evidence** | **Best calibration slope among all candidates:** Cross-fitted Platt scaling achieves `mean_predicted_prob = 0.0628` vs `0.0632` observed, `Brier = 0.0568`, `LogLoss = 0.2184`, `10-bin ECE = 0.0029`, and **`calibration_slope = 1.0532`** (well inside pre-registered `[0.85, 1.15]`). Positive Net Benefit across $p_t \in [0.04, 0.20]$ (`+0.03220` at `pt=0.04`, `+0.02263` at `pt=0.06`). |
| **15** | **Subgroup Results** | Preserves smooth risk progression across age transitions (`39 -> 41`), eliminating tree threshold jumps, though young-adult (`21–40`) discrimination remains bounded by feature overlap (`PR-AUC < 0.10`). |
| **16** | **Known Limitations** | Fails Gate 1 (`ΔPR-AUC = +0.0015 < +0.010` minimum clinically meaningful gain), Gate 3 (`FP = 1,244 > 1,202` cap at inner recall-floor threshold), and Gate 8 (no external cohort validation yet). Also incompatible with `TreeSHAP` (requires linear/additive spline contribution explainer if ever promoted). |
| **17** | **External Validation Status** | **NONE (`INTERNAL VALIDATION ONLY`)** — Top candidate for external evaluation alongside `C0` and `C4` once `WHO STEPS 2018` microdata access is approved. |
| **18** | **Licensing & Data-Use Status** | DiaBD CC BY 4.0 research provenance; clinical weight redistribution unverified. |
| **19** | **SHA-256 Artifact Hash** | `2a6f9d67824cd3216c353c54cfe6b507880c8ad9c425416ec2a03af782fcf91e` (`34,692` bytes) |
| **20** | **Production Promotion Status** | `RESEARCH ONLY` · `INTERNAL VALIDATION ONLY` · `EXTERNAL VALIDATION REQUIRED` · `NOT APPROVED FOR PRODUCTION` |

---

## Candidate Card 3 — Cross-Fitted Platt-Calibrated Monotonic HistGradientBoosting (`v1.0.0-research`)

| Field # | Governance Field | Verified Specification |
| ---: | --- | --- |
| **1** | **Model Name & Version** | `c4_monotonic_histgb_platt_research_v1` (`v1.0.0-research`, saved at `models/c4_monotonic_histgb_platt_research_v1.joblib`) |
| **2** | **Research Experiment ID** | `VITAGUARD-ETHICAL-ML-2026-V1 :: C4_monotonic_histgb` |
| **3** | **Intended Use** | Biologically constrained gradient-boosted screening candidate enforcing non-decreasing risk associations with `age (+1)`, `bmi (+1)`, `systolic_bp (+1)`, and `high_bp (+1)` to prevent paradoxical risk inversions in sparse young-adult cells. |
| **4** | **Prohibited Use** | Clinical diagnosis, autonomous treatment decisions, medical clearance, or unvalidated clinical deployment. |
| **5** | **Target Population** | Community adults aged `21–80` in Bangladesh (`Tier-1` non-laboratory triage). |
| **6** | **Dataset Provenance** | DiaBD (`DOI: 10.17632/m8cgwxs9s6`), `n = 4,095` stratified training partition (`259` positives). |
| **7** | **Feature List** | `age (+1), sex (0), bmi (+1), systolic_bp (+1), diastolic_bp (0), family_diabetes (0), pulse_pressure (0), high_bp (+1)`. |
| **8** | **Excluded Features** | `glucose`, `pulse_rate`, `hypertensive`, `family_hypertension`, `cardiovascular_disease`, `stroke`. |
| **9** | **Label Definition** | DiaBD binary `diabetic` (`1 = Yes`, `0 = No`). |
| **10** | **Missing-Data Handling** | Clean physiological range gate (`0` missing values in `n = 4,095` training partition). |
| **11** | **Validation Methodology** | `5×5` nested stratified CV (`inner GridSearchCV` over `max_leaf_nodes in {7, 15}`, `min_samples_leaf in {30, 60}`, `learning_rate in {0.03, 0.05}`; outer cross-fitted Platt & Isotonic calibration). |
| **12** | **Performance Metrics (`n = 4,095` Nested OOF)** | **Highest nested outer-OOF `ROC-AUC = 0.7254`** (`0.7277` Platt-calibrated), `PR-AUC (AP) = 0.1453` (`0.1472` Platt-calibrated), `Sensitivity = 66.41%` (`TP=172, FN=87`), `Specificity = 66.97%` (`TN=2,569, FP=1,267`), `PPV = 11.95%`, `NPV = 96.72%`, `Accuracy = 66.94%` (majority baseline `93.68%`). |
| **13** | **Confidence Intervals** | Sensitivity Wilson 95% CI: `60.45%–71.88%`; PPV Wilson 95% CI: `10.38%–13.73%`; Paired bootstrap ΔPR-AUC vs `C0`: **`-0.0126` to `+0.0113`** (statistically indistinguishable from `C0`). |
| **14** | **Calibration Evidence** | Cross-fitted Isotonic calibration achieves `Brier = 0.0567`, `LogLoss = 0.2163`, `ECE = 0.0034`, `calibration_slope = 1.0581`; Platt scaling achieves `Brier = 0.0568`, `mean_prob = 0.0627`, `slope = 1.2083`. Positive Net Benefit across $p_t \in [0.04, 0.15]$. |
| **15** | **Subgroup Results** | Improves within-band `PR-AUC (AP)` in young adults aged `21–40` from `0.0745` (`C0`) to **`0.0992`** (`+0.0247`) and in `21–40` females from `0.0756` to **`0.1022`** by eliminating non-monotonic split noise on sparse positive counts (`53` positives), while `age_21_40_male` (`8` positives) remains `INSUFFICIENT EVIDENCE`. |
| **16** | **Known Limitations** | Overall outer-OOF `PR-AUC` (`0.1453`) does not exceed `C0` (`0.1463`) by `>= +0.010` (Gate 1 fail); unregularized default leaf counts overfit (`min_samples_leaf >= 60` required); lacks external cohort validation (Gate 8 fail). |
| **17** | **External Validation Status** | **NONE (`INTERNAL VALIDATION ONLY`)** — Recommended co-primary candidate alongside `C3` for external validation on `WHO Bangladesh STEPS 2018`. |
| **18** | **Licensing & Data-Use Status** | DiaBD CC BY 4.0 research provenance; clinical weight redistribution unverified. |
| **19** | **SHA-256 Artifact Hash** | `c91673dd210ea2997c6878614905e947791ca9441a93ae6edc8f2de1c1c903ff` (`2,748,116` bytes) |
| **20** | **Production Promotion Status** | `RESEARCH ONLY` · `INTERNAL VALIDATION ONLY` · `EXTERNAL VALIDATION REQUIRED` · `NOT APPROVED FOR PRODUCTION` |
