# PHASE 13 — FINAL RESEARCH DECISION & GOVERNANCE DETERMINATION

**Project:** TriNexus — VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Research)  
**Phase:** Phase 13 — Final Scientific Integrity, Implementation Verification & Reproducibility Audit  
**Isolation Directory:** `ML_Research/Phase13_Final_Audit/`  
**Final Phase 13 Research Status:** **`PASS WITH LIMITATIONS`**

---

## 1. Explicit Answers to the 12 Mandatory Phase 13 Audit Questions (`Section 12`)

### Question 1: Is the Phase 11/12 7-feature harmonized model implementation technically valid?
- **Answer:** **YES, WITH DOCUMENTED REFINEMENTS IN PHASE 13 (`v2`).**
- **Evidence:** The frozen Phase 11 `v1` artifact (`d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`, SHA-256 `f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d`) was trained exclusively on the `n = 4,095` DiaBD training split (`259` positives) using the exact 7 STEPS/BDHS-compatible non-laboratory features (`age, sex, bmi, systolic_bp, diastolic_bp, pulse_pressure, high_bp`), with the `n = 1,024` locked test set strictly excluded. Paired 25-fold Wilcoxon signed-rank tests confirm zero loss in discrimination or calibration when dropping `family_diabetes` (`ROC-AUC p = 0.3957`, `PR-AUC p = 0.8532`, `Brier p = 0.5602`). To address two minor architectural limitations in `v1` (pre-computed `scale_pos_weight = 14.81081` across the 5 internal `CalibratedClassifierCV` folds and the absence of a standalone 100%-train uncalibrated `XGBClassifier` object), Phase 13 created an audited `v2` research artifact inside `ML_Research/Phase13_Final_Audit/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib`.

### Question 2: Is the `CalibratedClassifierCV` uncalibrated vs. calibrated score extraction implementation valid?
- **Answer:** **YES FOR RUNTIME MECHANICS; PHASE 12'S IN-SAMPLE `x7_train` SUMMARY WAS IDENTIFIED AND SEPARATED FROM PURE OUT-OF-FOLD EVALUATION.**
- **Evidence:** Under `scikit-learn 1.9.1`, `cal_model.calibrated_classifiers_` contains 5 `_CalibratedClassifier` objects where `cc.estimator` is the fitted `XGBClassifier` and `cc.calibrators[0]` is `_SigmoidCalibration` ($p_k(x) = [1 + \exp(a_k f_k(x) + b_k)]^{-1}$). `cc.estimator.predict_proba(X)[:, 1]` returns valid 1-D positive-class probabilities (`classes_ == [0, 1]`), and $\frac{1}{5}\sum_{k=0}^4 \text{cc}_k.\text{predict\_proba}(X)[:, 1]$ equals `cal_model.predict_proba(X)[:, 1]` to `0.0` double-precision difference. However, evaluating `cal_model` directly on `x7_train` (`n = 4,095`) in Phase 12's `PHASE12_PRODUCTION_PROTECTION.json` mixed 80% in-sample and 20% out-of-fold predictions (`count_ge_0_51 = 1,279`, calibrated `[0.0145, 0.2321]`), whereas pure out-of-fold evaluation has `count_ge_0_51 = 1,309` (calibrated `[0.0169, 0.2144]`). Both are now explicitly separated and documented (`DISC-01`, `DISC-02`).

### Question 3: Is the `0.51` cutoff scientifically justified for the 7-feature model, or only an inherited research cutoff?
- **Answer:** **ONLY AN INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR THE 7-FEATURE MODEL.**
- **Evidence:** Forensic inspection of `backend/train_bd_diabetes.py` (`best_point()`, lines 89–110) proved that `0.51` was selected on 5-fold out-of-fold predictions of the **8-feature** model by maximizing training-fold accuracy (`0.7040`) subject to `recall >= 0.648` (`168/259 = 0.6486`). When applied to the **7-feature** uncalibrated OOF predictions, `0.51` achieves `recall = 0.6293` (`163/259` in `1x5` sorted OOF) or `0.6371` (`165/259` in `5x5` repeated OOF), whereas re-running `best_point(recall_floor=0.648)` on the 7-feature model selects `0.50` (`recall = 0.6486`). Furthermore, `0.51` is completely invalid on the Platt-calibrated probability scale (`max = 0.2321`, yielding `0%` sensitivity). Thus, `0.51` is formally labeled: **`INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F`**.

### Question 4: Are all internal DiaBD OOF metrics reproducible from code?
- **Answer:** **YES — 100% REPRODUCIBLE FROM DETERMINISTIC SOURCE SCRIPTS.**
- **Evidence:** All 11 executed rows of `EXTERNAL_VALIDATION_METRICS.csv` (`TN + FP + FN + TP = N`, Sensitivity, Specificity, PPV, NPV, Accuracy, F1, Wilson 95% CIs, ROC-AUC, PR-AUC, Brier, BSS, Cox intercept/slope) and all rows of `bangladesh_7f_vs_8f_harmonization_ablation.csv` and `diabd_fine_grained_age_subgroup_audit.csv` were reproduced deterministically and reconciled cell-by-cell in `METRIC_RECONCILIATION_AUDIT.md`.

### Question 5: Were any leakage sources found?
- **Answer:** **ZERO LOCKED-TEST (`n = 1,024`) OR OUTER-FOLD TARGET LEAKAGE FOUND; ONE MINOR INNER-FOLD `scale_pos_weight` PRE-COMPUTATION AND ONE IN-SAMPLE SUMMARY MIXTURE IDENTIFIED AND REMEDIATED.**
- **Evidence:**
  1. The locked test set (`n = 1,024`, `65` positives) and excluded biomarker/diagnosis columns (`glucose`, `pulse_rate`, `hypertensive`, `family_hypertension`, `cardiovascular_disease`, `stroke`) were never leaked into feature selection, calibration, or threshold selection.
  2. In Phase 11's `save_harmonized_research_model()`, `scale_pos_weight = 3836 / 259 = 14.81081` was computed on the full `n = 4,095` training set before passing into `CalibratedClassifierCV(cv=5)` instead of recomputing `14.82609` / `14.75000` per inner 4/5 fold. Phase 13's `DynamicPosWeightXGBClassifier` (`v2` artifact) computes `scale_pos_weight` strictly inside each inner fold (confirming `< 0.00001` Brier impact).

### Question 6: How compatible are DiaBD labels with STEPS 2018 `Label L1`?
- **Answer:** **`PARTIALLY COMPATIBLE` (RELATED EPIDEMIOLOGICAL TARGET — TRANSPORTABILITY EVALUATION ONLY, NOT STRICT SAME-LABEL REPLICATION).**
- **Evidence:** Empirical audit of `diabd_raw.csv` ($N_{\text{clean}} = 5,119$) proved that `80 / 324` (`24.69%`) of `diabetic == Yes` rows have point-of-care `glucose < 7.0 mmol/L` (representing previously diagnosed/medicated diabetics), while `2,239 / 4,795` (`46.69%`) of `diabetic == No` rows have `glucose >= 7.0 mmol/L` (representing non-fasting daytime camp capillary fingerstick readings), and DiaBD lacks per-row fasting duration, medication, prior diagnosis, and pregnancy columns. By contrast, STEPS 2018 `Label L1` enforces a verified 12-hour fast (`b1 == 2`), excludes prior diagnosis (`h7a == 1`), medication (`h8/h9/b6 == 1`), and pregnancy (`m8 == 1`), and thresholds laboratory plasma-equivalent fasting glucose at `b5 >= 126 mg/dL` (`7.0 mmol/L`).

### Question 7: Does the 7-feature model pass internal calibration criteria?
- **Answer:** **YES UNDER TRUE `5x5` REPEATED NESTED CV (`Cox slope = 1.1081 <= 1.15`); BORDERLINE ON SINGLE-PASS `1x5` SORTED CV (`Cox slope = 1.1568`), WITH WIDE 95% BOOTSTRAP CI (`[0.9317, 1.3071]`) SPANNING `1.00` AND `1.15`.**
- **Evidence:** On `n = 4,095` (`259` positives, $\text{Brier}_{\text{null}} = 0.05925$), nested Platt calibration reduces Brier score from `0.18421` (`BSS = -210.92%`, `ECE = 0.3154`) to **`0.05688` (`95% CI: [0.05079, 0.06287]`, `BSS = +3.99% [+2.70%, +5.19%]`, `ECE = 0.0005`, `Cox intercept = -0.0025 [-0.1379, +0.1190]`)**. Under true `5x5` `RepeatedStratifiedKFold`, the Cox calibration slope is **`1.1081` (`95% CI: [0.9317, 1.3071]`)**, passing Gate 4 (`[0.85, 1.15]`).

### Question 8: Has external validation on STEPS 2018 been executed?
- **Answer:** **NO — `BLOCKED_PENDING_AUTHORIZED_MICRODATA`.**
- **Evidence:** Only the official 425-variable WHO STEPS 2018 DDI XML codebook (`bgd_2018_steps_ddi.xml`) is locally present. No participant-level microdata exist locally, and no data were fabricated or simulated.

### Question 9: Has temporal/external validation on BDHS 2022 been executed?
- **Answer:** **NO — `BLOCKED_PENDING_AUTHORIZED_MICRODATA`.**
- **Evidence:** Only the official NIPORT/ICF BDHS 2022 final report (`FR386.pdf`) is locally present. No DHS participant-level recode files (`BDPR81FL`, `BDIR81FL`, `BDMR81FL`) exist locally, and no data were fabricated or simulated.

### Question 10: Has Bangladesh CVD external validation been executed?
- **Answer:** **NO — `BLOCKED_BY_ABSENCE_OF_ADJUDICATED_CVD_ENDPOINTS_IN_PUBLIC_BANGLADESH_SURVEYS`.**
- **Evidence:** Neither WHO STEPS 2018 nor BDHS 2022 contains coronary angiography, adjudicated myocardial infarction/stroke events, or longitudinal cardiovascular follow-up outcomes. The Cleveland 13-feature historical clinical CAD pathway and deterministic WHO South Asia CVD risk chart remain strictly separate and unchanged.

### Question 11: Should any research model be promoted to production now?
- **Answer:** **NO — ZERO PRODUCTION PROMOTION IS PERMITTED.**
- **Evidence:** Pre-registered Promotion Gates (`PROMOTION_CRITERIA.md`) require statistically significant primary endpoint superiority on internal nested CV (`Gate 2`: not met, as 7F and 8F have identical PR-AUC `p = 0.8532`), subgroup non-inferiority across all age strata (`Gate 6`: adults `< 40` have `33.33%` sensitivity at `0.51`), and executed external Bangladesh validation on authorized STEPS 2018 / BDHS 2022 microdata (`External Gate`: pending data access).

### Question 12: What exact conditions must be satisfied before any future production promotion can even be considered?
1. **Authorized External Microdata Execution:** Obtain formal WHO NCD Microdata Repository approval for `BGD_2018_STEPS_v01` and DHS Program biomarker access for `BDHS 2022` (`BDPR81FL`), and execute the locked zero-refit external validation protocol (`Label L1` and `Label L2`, unweighted and complex-survey weighted `wstep3` / `hv005`).
2. **Age-Stratified & Calibrated Threshold Governance:** Replace the single static `0.51` uncalibrated cutoff in research evaluation with clinically validated, prevalence-aware calibrated probability tiers (`0.05` community screening, `0.0632` balanced prevalence-matched, `0.08` outpatient clinic triage) and evaluate age-specific decision thresholds to address low sensitivity (`33.33%`) in adults aged `31–40`.
3. **Separate Clinical Pathway & API Contract Review:** Ensure any future calibrated probability display preserves backward compatibility with the existing production API contract (`screening_score_index`, `triage_screening_index`) and undergoes formal clinical governance sign-off before touching any production file.

---

## 2. Final Phase 13 Audit Determination

$$\boxed{\textbf{FINAL PHASE 13 STATUS: PASS WITH LIMITATIONS}}$$

- **Why `PASS`:** All internal DiaBD datasets, splits, nested cross-validation pipelines, Platt calibration formulas, bootstrap confidence intervals, confusion matrices, and subgroup tables are **100% reproducible, leakage-free with respect to the locked test set, and cryptographically verified**, with all 9 protected production ML artifacts and `backend/vitaguard.db` completely untouched.
- **Why `WITH LIMITATIONS`:**
  1. External validation on WHO STEPS 2018 and BDHS 2022 remains **unexecuted (`BLOCKED_PENDING_AUTHORIZED_MICRODATA`)**.
  2. The `0.51` cutoff on the 7-feature model is an **inherited 8-feature uncalibrated cutoff (`NOT INDEPENDENTLY VALIDATED FOR 7F`)** that exhibits steep age-gradient sensitivity drop-off (`33.33%` in ages `31–40` vs. `84.52%` in ages `51–60`).
  3. DiaBD's binary camp label is only **partially compatible** with STEPS 2018 12-hour-fasted laboratory hyperglycaemia (`Label L1`).
  4. Five minor cross-phase reporting discrepancies (`DISC-01` through `DISC-05`) required formal reconciliation in `PHASE13_DISCREPANCY_LOG.csv` and `ML_Research/Phase13_Final_Audit/`.
