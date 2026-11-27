# TriNexus — VitaGuard AI: Final Competition Readiness & Scientific Validation Report

**Document Version:** `2.0.0-validated` (`2026-11-26`)  
**Scope:** Defensible scientific, statistical, ethical, and governance dossier for **TriNexus — VitaGuard AI** (Bilingual Non-Diagnostic Diabetes & Cardiovascular Risk Screening Support for Bangladesh).  
**Production Integrity Status:** **100% Immutable (`PASSED_100_PERCENT_BYTE_IDENTICAL`)** — Verified in `PRODUCTION_PROTECTION_VERIFICATION.json`.

---

## 1. Project Architecture & Four Strictly Separated Prediction Pathways

VitaGuard AI enforces **pathway isolation** so incompatible populations, endpoints, and input schemas are never combined into a single model or leaderboard:

| Pathway | Production / Research Role | Source Cohort / Specification | Input Schema | Output Semantics & Guardrails |
| --- | --- | --- | --- | --- |
| **Pathway A — Bangladesh Non-Lab Diabetes Triage (`DiaBD`)** | Primary non-laboratory community diabetes screening support (`backend/app/ml_models/bd_diabetes.joblib`, `XGBClassifier`, cutoff `0.51`) | `DiaBD` (`DOI: 10.17632/m8cgwxs9s6`), `5,288` raw -> `5,119` clean adults (`21–80` yrs), `324` positives (`6.33%`); `4,095` train / `1,024` locked test | **8 Tier-1 non-lab features:** `age, sex, bmi, systolic_bp, diastolic_bp, family_diabetes, pulse_pressure, high_bp` (`glucose` & post-dx flags excluded) | **`Uncalibrated Screening Index`** (never individual disease probability); local `TreeSHAP` association explanations (non-causal); explicit young-adult (`21–40`) sensitivity warning |
| **Pathway B — Historical Referral Cardiovascular Benchmark (`Cleveland`)** | Tertiary cardiology workup benchmark (`cardio_model.joblib` + `cardio_scaler.joblib`, `LogisticRegression`, cutoff `0.50`) | 1984 Cleveland Clinic catheterization referral cohort (`n = 297` clean, `137` positives = `46.13%`; `237` train / `60` locked test) | **13 cardiology referral inputs:** `age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal` | Historical US catheterization stenosis benchmark (`>= 50%` narrowing) — **never presented as valid Bangladesh primary-care screening** |
| **Pathway C — WHO South Asia Non-Lab CVD Risk Chart** | Published deterministic epidemiological lookup (`backend/app/services/bd_cvd_chart.py`) | WHO CVD Risk Chart Working Group (*Lancet Global Health*, 2019), South Asia non-lab chart (`700` cells) | `age (40–74), sex, smoking, systolic_bp, bmi` | **Deterministic published lookup (NOT a trained ML model)**; refuses ages `< 40` or `> 74`; halts if prior MI or stroke |
| **Pathway D — Historical Pima Research & External Schema Governance** | Methodological leakage-prevention & schema-refusal benchmark (quarantined from Bangladesh claims) | 1988 Phoenix-area Akimel O'odham women (`n = 768`, `268` positives = `34.90%`, ages `21–81`) | 8 Pima clinical/OGTT variables (with fold-local median imputation on biological-zero `NaN`s) | Historical `87.66%` target-conditional insulin imputation result **permanently quarantined**; mismatched `Pabna` hospital table (`n = 465`) **refused (`scored = False`)** |

---

## 2. Dataset Provenance & Structural Limitations

1. **DiaBD (`ML_Research/Phase06B/DiaBD/diabd_raw.csv`, SHA-256 `d9f868c9...75741a`):**
   - While published documentation describes smart-health-kit screening across 63 unions in Bangladesh, **the CSV itself contains zero union, clinic, household, participant, fasting-state, medication, or date columns**. Cluster-robust variance, site-level external validation, and temporal validation are therefore impossible from the in-repository CSV.
   - Licensing is reported as CC BY 4.0 in the *Data in Brief* descriptor, but commercial/clinical weight redistribution rights remain marked **`UNVERIFIED`** pending formal legal review.
2. **Cleveland (`dataset/raw/heart_cleveland_upload.csv`, SHA-256 `386015be...ed82d9f`):**
   - Small sample (`n = 297`, locked test `n = 60`), 1984 US tertiary referral population (`46.67%` test prevalence), dependent on fluoroscopy (`ca`), nuclear thallium (`thal`), and treadmill exercise ECG.
3. **Pima (`pima_canonical_raw.csv`) & Pabna (`pabna_external.json`):**
   - Pima (`48.7%` missing `Insulin`, `29.6%` missing `SkinThickness`) represents a specific North American Indigenous cohort (`34.9%` prevalence) and does not generalize to Bangladesh. Forcing the `465`-woman Pabna hospital table into Pima was rightly refused due to incompatible measurement scales (`glucose 5–45`, `skin_thickness 29–406`).

---

## 3. Verified Baseline Reproduction (`dia_bd/baseline_reproduction.md`)

Single-shot verification of locked partitions (`zero` hyperparameter, threshold, or calibration tuning on test sets):

| Pathway & Partition | $N$ (`Pos` / `Neg`) | Confusion Matrix (`TN, FP, FN, TP`) | Sensitivity `[Wilson 95% CI]` | Specificity `[Wilson 95% CI]` | PPV `[Wilson 95% CI]` | ROC-AUC `[Boot 95% CI]` | PR-AUC (AP) `[Boot 95% CI]` | Accuracy *(vs Majority Baseline)* |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **DiaBD Locked Test (`0.51`)** | `1,024` (`65` / `959`) | `669, 290, 27, 38` | `58.46%` `[46.34%–69.64%]` | `69.76%` `[66.78%–72.58%]` | `11.59%` `[8.56%–15.50%]` | `0.7038` `[0.6397–0.7624]` | `0.1658` `[0.1153–0.2557]` | `69.04%` *(vs `93.65%` at `0%` recall)* |
| **Cleveland Locked Test (`0.50`)** | `60` (`28` / `32`) | `32, 0, 5, 23` | `82.14%` `[64.41%–92.12%]` | `100.00%` `[89.28%–100.00%]` | `100.00%` `[85.69%–100.00%]` | `0.9542` `[0.8940–0.9978]` | `0.9626` `[0.9173–0.9975]` | `91.67%` *(vs `53.33%`)* |
| **Pima 5-Fold Train OOF (`C=0.3`)** | `614` (`214` / `400`) | `312, 88, 59, 155` | `72.43%` `[66.09%–77.98%]` | `78.00%` `[73.68%–81.78%]` | `63.79%` `[57.57%–69.57%]` | `0.8399` `[0.8077–0.8721]` | `0.7166` `[0.6615–0.7836]` | `76.06%` *(Brier `0.1627`)* |
| **WHO South Asia Lookup** | `700` deterministic cells | N/A (Non-ML chart) | `700 / 700` cells matched | Age `39` & `75` refused | Prior MI/stroke halted | — | — | Deterministic table |

---

## 4. Verified & Corrected Nested `5×5` Cross-Validation Findings (`DiaBD Train n = 4,095`)

Evaluated strictly on identical outer folds (`StratifiedKFold(n_splits=5, shuffle=True, random_state=42)`) with fold-local `StandardScaler`/`SplineTransformer`, fold-local `scale_pos_weight`, inner-fold `GridSearchCV`, and independent inner-fold threshold selection (`NESTED_CV_INTEGRITY_AUDIT.md`):

| Candidate ID | Model Family | Sensitivity `[Wilson 95% CI]` | Specificity | PPV `[Wilson 95% CI]` | Outer `ROC-AUC` | Outer `PR-AUC (AP)` `± SD` | Paired `ΔPR-AUC` vs `C0` `[95% CI]` | Promotion Gate 1 |
| --- | --- | --- | ---: | --- | ---: | --- | --- | --- |
| **`C0_baseline_xgb`** | Fold-Local Baseline XGBoost (`0.51`) | `62.93%` `[56.90%–68.59%]` | `70.05%` | `12.42%` `[10.75%–14.32%]` | `0.7213` | `0.1468 ± 0.0233` | `0.0000` *(Ref)* | Baseline |
| `C1_l2_logistic` | Regularized L2 Logistic | `63.32%` `[57.30%–68.96%]` | `67.78%` | `11.71%` `[10.13%–13.50%]` | `0.7203` | `0.1409 ± 0.0269` | `-0.0059` `[-0.0287, +0.0152]` | **FAIL** |
| `C2_elasticnet_logistic` | ElasticNet Logistic (`saga`) | `63.32%` `[57.30%–68.96%]` | `67.75%` | `11.71%` `[10.13%–13.50%]` | `0.7203` | `0.1408 ± 0.0266` | `-0.0061` `[-0.0278, +0.0147]` | **FAIL** |
| **`C3_spline_gam_logistic`** | Cubic B-Spline GAM Logistic | `64.48%` `[58.48%–70.06%]` | `69.37%` | `12.44%` `[10.78%–14.32%]` | `0.7200` | **`0.1477 ± 0.0517`** | **`+0.0009`** `[-0.0149, +0.0175]` | **FAIL** |
| **`C4_monotonic_histgb`** | Monotonic HistGradientBoosting | `65.64%` `[59.66%–71.15%]` | `67.15%` | `11.89%` `[10.31%–13.67%]` | **`0.7254`** | `0.1453 ± 0.0236` | `-0.0015` `[-0.0138, +0.0116]` | **FAIL** |
| `C5_balanced_rf` | Balanced Random Forest | `65.25%` `[59.27%–70.79%]` | `68.20%` | `12.17%` `[10.55%–13.99%]` | `0.7244` | `0.1410 ± 0.0277` | `-0.0059` `[-0.0199, +0.0068]` | **FAIL** |
| `C6_extra_trees` | Balanced Extra Trees | `64.48%` `[58.48%–70.06%]` | `67.28%` | `11.74%` `[10.17%–13.52%]` | `0.7186` | `0.1401 ± 0.0359` | `-0.0068` `[-0.0265, +0.0098]` | **FAIL** |
| `C7_gaussian_nb` | Gaussian Naive Bayes | `64.48%` `[58.48%–70.06%]` | `67.26%` | `11.74%` `[10.17%–13.51%]` | `0.7123` | `0.1380 ± 0.0370` | `-0.0088` `[-0.0354, +0.0180]` | **FAIL** |

**Verified Conclusion:** All 8 families hit an information ceiling at `ROC-AUC ≈ 0.71–0.73` and `PR-AUC ≈ 0.14–0.15`; **every paired 95% bootstrap CI for `ΔPR-AUC` crosses zero**.

---

## 5. Calibration Comparison, Prevalence Baseline & Limitations (`CALIBRATION_VALIDATION_RESULTS.md`)

Evaluated on the exact same `n = 4,095` outer-fold predictions against a **zero-feature Constant Fold-Prevalence Baseline (`p ≈ 0.0632`)**:

| Model & Calibration Strategy | Mean $\hat{p}$ (Obs `0.0632`) | Brier Score `[i.i.d. 95% CI]` | `ΔBrier` vs Null `[Paired 95% CI]` | **Brier Skill Score (`BSS`) `[95% CI]`** | Cox MLE Intercept | Cox MLE Slope | Decile `ECE` *(Equal-Width `ECE`)* |
| --- | ---: | --- | --- | --- | ---: | ---: | --- |
| **Constant Fold-Prevalence Baseline** | `0.0632` | **`0.05925`** `[0.05306–0.06543]` | `0.00000` *(Ref)* | **`0.00%`** *(Ref)* | `0.0000` | `N/A` | `0.0222` *(`0.0000`)* |
| **`C0` Uncalibrated (`scale_pos_weight`)** | `0.3805` | `0.18693` `[0.18127–0.19237]` | `+0.12768` `[+0.11980, +0.13585]` | **`-215.51%`** `[-252.8%, -185.2%]` | `-2.5385` | `0.7973` | `0.3172` *(`0.3172`)* |
| **`C0` + Properly Nested 5-Fold Platt** | `0.0634` | **`0.05682`** `[0.05099–0.06270]` | `-0.00243` `[-0.00328, -0.00160]` | **`+4.10%`** `[+2.80%, +5.31%]` | **`-0.0033`** | **`1.1379`** | **`0.0091`** *(`0.0042`)* |
| `C1` L2 Logistic + Nested 5-Fold Platt | `0.0633` | `0.05702` `[0.05107–0.06291]` | `-0.00222` `[-0.00316, -0.00131]` | `+3.75%` `[+2.32%, +5.19%]` | `-0.0017` | **`1.0491`** | `0.0079` *(`0.0044`)* |
| `C3` Spline GAM + Nested 5-Fold Platt | `0.0635` | `0.05688` `[0.05101–0.06279]` | `-0.00237` `[-0.00327, -0.00155]` | `+4.00%` `[+2.74%, +5.31%]` | `-0.0048` | **`1.0850`** | `0.0099` *(`0.0031`)* |
| `C4` Monotonic + Nested 5-Fold Platt | `0.0635` | `0.05682` `[0.05091–0.06271]` | `-0.00243` `[-0.00319, -0.00172]` | `+4.11%` `[+3.03%, +5.16%]` | `-0.0043` | `1.2436` *(>1.15)* | `0.0140` *(`0.0095`)* |

**Key Interpretation:** While nested Platt scaling removes massive `scale_pos_weight` prior distortion (`0.18693 -> 0.05682`), **predictive skill beyond predicting constant `6.32%` prevalence is modest (`BSS ≈ +4.1%`)**, max predicted probabilities plateau near `~22%`, and external cohort prevalence shifts would invalidate the intercept. Hence production `bd_diabetes.joblib` rightly remains labeled **`Uncalibrated Screening Index`**.

---

## 6. Decision Curve Analysis (DCA) Findings & Interpretation (`DCA_VALIDATION_RESULTS.md`)

- **Unvalidated / Illustrative Thresholds Only:** Threshold probabilities $p_t \in [0.02, 0.20]$ are **illustrative screening-support sensitivity points**, **not** clinically approved diagnostic or referral cutoffs.
- **Verified Net Benefit (`n = 4,095` Outer OOF):**
  - Uncalibrated `C0` scores fail on probability thresholds $p_t \ge 0.08$ (`NB = -15.65` to `-107.20` per `1,000` screened).
  - Properly nested Platt-calibrated `C0`, `C1`, `C3`, and `C4` provide **statistically positive Net Benefit over both `Test All` and `Test None` across $p_t \in [0.03, 0.12]$** (e.g., at illustrative $p_t = 0.06$: `+22.04 / 1,000 [95% CI: 15.65–28.33]` vs `+3.46 / 1,000` for `Test All`, avoiding `291.1` unnecessary referrals per `1,000`; at $p_t = 0.10$: `+10.64 / 1,000 [5.13–16.09]` vs `-40.84 / 1,000` for `Test All`).
  - At $p_t \ge 0.15$, bootstrap 95% CIs cross zero (`[-1.05, +5.59] / 1,000` at $p_t = 0.15$) — providing no statistically reliable gain over `Test None`.

---

## 7. Young-Adult (`Ages 21–40`) Subgroup Limitations (`DiaBD Train OOF n = 4,095` — Separate from Locked Test)

All subgroup diagnostics below come strictly from **DiaBD Training 5-Fold OOF (`n = 4,095`)**, kept separate from the `n = 1,024` locked test set (`dia_bd/subgroup_audit.csv`):
- **`age_21_40` (`n = 1,796`, `53` positives = `2.95%` prevalence):** Sensitivity at `0.51` is **`32.08%` `[21.09%–45.48%]`**, within-band `PR-AUC = 0.0745` (`0.0992` under `C4`), median positive score `0.3205` (vs `70.13%` recall in `41–60` [`n=1,756, pos=154`] and `73.08%` in `61–80` [`n=543, pos=52`]).
- **`age_21_40_male` (`n = 400`, `8` positives = `2.00%`):** Strictly flagged **`INSUFFICIENT EVIDENCE`** (`positives < 15`).
- **Threshold Trade-Off Burden:** Lowering the `21–40` cutoff to `0.32` catches `+10` true positives at the cost of **`+358` extra false positives** (`incremental PPV = 2.72%`, or `35.8` false referrals per case detected) — rejected as an unsafe operational burden without clinical authorization.
- **Strict Separation of Observation vs. Hypothesis:** Empirical BMI separation in `21–40` is weak (`Cohen's d = 0.2301`). Because `diabd_raw.csv` has **no** waist circumference or body-composition columns, attributing this gap to South Asian visceral adiposity (*"thin-fat" phenotype*) is strictly an **unverified research hypothesis**.

---

## 8. Cleveland, Pima & WHO Pathway Generalization Boundaries

- **Cleveland (`Pathway B`):** Removing the 8 specialist hospital/exercise-ECG/fluoroscopy (`ca`)/thallium (`thal`) variables on the training split (`n = 237`) collapses 5-fold OOF `ROC-AUC` from **`0.8741` to `0.6634` (`-0.2107`)** and `PR-AUC` from **`0.8523` to `0.5982`**. Combined with `46.67%` referral prevalence, Cleveland **cannot** support Bangladesh primary-care CVD claims (`cardiovascular/CLEVELAND_GENERALIZATION_LIMITATIONS.md`).
- **Pima (`Pathway D`):** Restricted to historical research benchmarking; the leaked `87.66%` result remains quarantined, and `Pabna` (`n = 465`) remains refused.
- **WHO South Asia Chart (`Pathway C`):** Preserved strictly as a non-ML published lookup for ages `40–74` without prior MI/stroke.

---

## 9. External Validation Gaps, Ethics & Governance Limitations

1. **External Validation Incomplete (`Gate 8` Not Met):** Although `WHO Bangladesh STEPS 2018 (BGD_2018_STEPS_v01)` and `BDHS 2017–18 / 2022` were cataloged as suitable registered-access surveys, **neither dataset has been accessed or scored in this repository**. Internal cross-validation and the internal `20%` DiaBD split **do not establish Bangladesh population generalizability**.
2. **No Clinical Trial, BMRC/IRB Approval, or Diagnostic Authorization:** VitaGuard AI is an educational and pre-clinical triage-support prototype, not a certified medical device (`SaMD`). Confirmatory laboratory testing (`venous FPG` / `HbA1c`) in Bangladesh carries out-of-pocket cost (`~100–1,200 BDT`) and travel/wage burden.
3. **Incorporation Bias Blocks DiaBD Tier-2 Training:** Adding DiaBD `glucose` raises training OOF `ROC-AUC` to `0.8233`, but because smart-kit glucose likely informed the `diabetic` label, training a Tier-2 model on DiaBD would commit circular target-entanglement bias.

---

## 10. Epistemic Classification Table (Verified vs. Corrected vs. Hypothesis vs. Future Work)

| Category | Specific Item in VitaGuard AI Research Program |
| --- | --- |
| **Verified Findings** | Exact reproduction of DiaBD (`TN=669, FP=290, FN=27, TP=38`), Cleveland (`TN=32, FP=0, FN=5, TP=23`), WHO (`700/700` cells), Pima leakage-free OOF (`PR-AUC=0.7166`), and Pabna refusal; `5×5` nested CV plateau (`ROC-AUC 0.712–0.725`, all `ΔPR-AUC` 95% CIs crossing zero); Cleveland non-fluoroscopy drop (`-0.2107` ROC-AUC); `18/18` automated leakage & SHA-256 protection checks passing. |
| **Corrected Findings** | Replaced variance-shrunk pooled Platt & biased `logit(mean(y)) - mean(logit(p))` intercept with nested `CalibratedClassifierCV` + exact Cox MLE (`C0 intercept = -0.0033, slope = 1.1379`); added Constant-Prevalence Null Baseline (`Brier_null = 0.05925`) showing `BSS = +4.10%` is modest; replaced stratified Brier CIs with unconditional i.i.d. CIs; narrowed supported DCA window to `pt = 0.03–0.12`; downgraded visceral-adiposity prose to a research hypothesis. |
| **Unverified Claims** | Exact union-by-union sampling distribution inside `diabd_raw.csv` (absent from CSV); commercial/clinical redistribution license scope for derived weights; calibration intercept stability outside DiaBD's `6.32%` sample prevalence; national Bangladesh population generalizability. |
| **Research Hypotheses** | Whether adding `waist_circumference_cm` and `waist_to_height_ratio` improves young-adult (`21–40`) non-lab screening; whether visceral adiposity (*"thin-fat" phenotype*) explains weak young-adult BMI separation; whether sequential `Tier-1 -> Optional PoC Tier-2` reduces unnecessary venous lab referrals. |
| **Future Work** | Institutional DUA requests for `WHO Bangladesh STEPS 2018 (BGD_2018_STEPS_v01)`, `BDHS 2022`, and `CARRS (HLB01581717a)`; blinded external geographical validation & intercept recalibration; BMRC-approved prospective validation of Tier-2 point-of-care workflows. |

---

## 11. Production Protection Verification & Final Promotion Decision

- **Pre- & Post-Execution Checksums (`PRODUCTION_PROTECTION_VERIFICATION.json`):**
  - All **9 protected ML artifacts** match `ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json` (`SHA-256: fc6e00d620819f47e513742281dfec2746f6a425046fe9c3c9db963f065ba0c6`) byte-for-byte (`bd_diabetes.joblib` = `d9a921af...f38d7`, `cardio_model.joblib` = `d6a97562...04f5f`, `cardio_scaler.joblib` = `7cd6c5cc...737a4`, etc.).
  - Production SQLite database `backend/vitaguard.db` (`360,448` bytes, `SHA-256: a804e06546d0eda63f71426b35c43c64e6b6d5fb139095c3232a40dd819375c1`) is **100% untouched**.
  - Zero production routes, scalers, thresholds, or auth policies modified; zero Git commits or pushes executed.
- **Final Model Promotion Decision:**
  > **`NO PRODUCTION MODEL REPLACEMENT RECOMMENDED.`**  
  > Keep `backend/app/ml_models/bd_diabetes.joblib` (`cutoff = 0.51`) unchanged in production and continue presenting its score strictly as an **`Uncalibrated Screening Index`** with transparent subgroup and non-diagnostic disclaimers. Retain all Phase 6/10 candidates strictly as **`RESEARCH ONLY — INTERNAL VALIDATION ONLY — EXTERNAL VALIDATION REQUIRED`**.
- **Preliminary Competition Submission Readiness Verdict:**
  > **`READY FOR PRELIMINARY COMPETITION SUBMISSION`** — *specifically because* all metrics are reproducible from raw files, leakage bugs are quarantined and guarded by automated unit tests, negative and null results (`ΔPR-AUC ≈ 0`, modest `4.1%` Brier Skill Score, `32.1%` young-adult OOF recall, external validation gap) are transparently disclosed rather than concealed, and production artifacts remain cryptographically locked.
