# Executive Summary — VitaGuard AI Ethical ML Research & Engineering Program

**Program ID:** `VITAGUARD-ETHICAL-ML-2026-V1`  
**Scope:** Leakage-free model improvement, cross-fitted probability calibration, young-adult error diagnosis, two-tier screening architecture, and Bangladesh cardiovascular generalization.  
**Production Safety Status:** **Zero production files modified.** All 9 baseline ML artifacts (`ML_ARTIFACT_BASELINE.json`) and `backend/vitaguard.db` retain exact baseline SHA-256 hashes; locked test sets (`DiaBD n=1,024`, `Cleveland n=60`) were never used for model, calibrator, or threshold selection.

---

## Key Scientific Findings at a Glance

1. **Four-Pathway Baselines Reproduced `100%` (`dia_bd/baseline_reproduction.md`):**
   - **Pathway A (`DiaBD`, `n=1,024` locked test):** `Sensitivity = 58.46%` (`46.34%–69.64%`), `Specificity = 69.76%` (`66.78%–72.58%`), `PPV = 11.59%`, `ROC-AUC = 0.7038`, `PR-AUC (AP) = 0.1658`, `Accuracy = 69.04%` (properly contextualized against the `93.65%` zero-recall majority baseline).
   - **Pathway B (`Cleveland`, `n=60` locked test):** `Accuracy = 91.67%`, `Recall = 82.14%` (`64.41%–92.12%`), `ROC-AUC = 0.9542` — confirmed as a high-prevalence (`46.67%`) tertiary catheterization benchmark whose discrimination drops by **`-0.2107` ROC-AUC** (`0.8741 -> 0.6634`) on training OOF when fluoroscopy, thallium, and stress-ECG tests are removed.
   - **Pathway C (`WHO South Asia CVD Lookup`):** `700/700` deterministic cells verified; ages `<40` and `>74` refused.
   - **Pathway D (`Pima` & `Pabna`):** Leakage-free 5-fold OOF `PR-AUC = 0.7166`, `Brier = 0.1627`; quarantined `87.66%` figure remains blocked; mismatched `Pabna` (`n=465`) refused (`scored = False`).

2. **Algorithmic Plateau Proven Across 8 Leakage-Free Model Families (`dia_bd/nested_cv_results.csv`):**
   - Across `5×5` nested stratified CV on DiaBD training data (`n = 4,095`), all 8 bounded families (`XGBoost`, `L2 Logistic`, `ElasticNet`, `Cubic Spline GAM`, `Monotonic HistGB`, `Random Forest`, `Extra Trees`, `GaussianNB`) clustered within **`ROC-AUC = 0.7123–0.7254`** and **`PR-AUC = 0.1380–0.1477`**.
   - Every paired bootstrap 95% CI for `ΔPR-AUC` vs baseline `C0` straddled zero (`C3 Spline GAM`: `+0.0015 [-0.0132, +0.0184]`). Optimizing accuracy (`GaussianNB`: `85.74%` accuracy) caused catastrophic missed cases (`27.03%` sensitivity, `189/259` positives missed) and was rejected under Clinical Safety Rule `0.2`.

3. **Why Young-Adult (`21–40`) Non-Lab Screening Struggles (`DiaBD Training 5-Fold OOF n = 4,095`, Distinct from Locked Test `n = 1,024`):**
   - Among `1,796` training-partition adults aged `21–40`, only `53` are diabetic (`2.95%` prevalence; `8` positives in `400` young men = `INSUFFICIENT EVIDENCE`), and empirical **BMI separation drops (`Cohen's d = 0.2301` vs `0.5494` in ages `41–60`)**. Because `diabd_raw.csv` lacks waist or body-composition data, visceral adiposity (*"thin-fat" phenotype*) remains an **unverified research hypothesis** rather than an established cause.
   - Lowering the `21–40` score threshold from `0.51` to `0.32` yields `35.8` false alarms for every extra case caught (`incremental PPV = 2.72%`). **Testing whether central-adiposity anthropometrics (`waist circumference`, `waist-to-height ratio`) improve detection requires future approved access to measured cohorts (`WHO STEPS 2018` / `BDHS` — not yet completed).**

4. **Internal Calibration Rescaling vs. Constant-Prevalence Baseline (`CALIBRATION_VALIDATION_RESULTS.md`):**
   - Properly nested 5-fold **Platt (`sigmoid`) calibration** removed `scale_pos_weight = 14.81` prior inflation (`mean score 0.3805 -> 0.0634` vs `0.0632` prevalence; `Cox intercept = -0.0033`, `slope = 1.1379` on `C0`; `slope = 1.0850` on `C3`), reducing Brier score from `0.18693` to **`0.05682` (`i.i.d. 95% CI: 0.05099–0.06270`)**. However, relative to a zero-feature **Constant-Prevalence Baseline (`Brier_null = 0.05925`)**, predictive calibration gain is **modest (`ΔBrier = -0.00243`, `Brier Skill Score = +4.10%`)**, and positive Decision Curve Net Benefit holds internally across illustrative referral probabilities $p_t \in [0.03, 0.12]$ (not clinically approved cutoffs).

---

## Final Governance Decision

- **Selected Outcome (`PART 14.F`):** **`B — Candidate improves some internal metrics but does not meet all promotion criteria. Keep research-only.`**
- **Production Action:** **`NO PRODUCTION MODEL REPLACEMENT RECOMMENDED.`** Retain current `bd_diabetes.joblib` (`Uncalibrated Screening Index`, cutoff `0.51`) untouched; preserve `c0_platt_calibrated_research_v1`, `c3_spline_gam_platt_research_v1`, and `c4_monotonic_histgb_platt_research_v1` in `models/` (`16/16` leakage & SHA-256 tests passing) for blinded external validation on **WHO Bangladesh STEPS 2018 (`BGD_2018_STEPS_v01`)** and **BDHS Biomarker** microdata.
