# PHASE 14 — CHANGELOG & PRODUCTION IMMUTABILITY LOG

**Project:** TriNexus — VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Research)  
**Phase:** Phase 14 — Final Statistical Correction, Validation & Research Freeze  
**Isolation Directory:** `ML_Research/Phase14_Final_Statistical_Correction/`  
**Governance Status:** **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**

---

## 1. Summary of All New Files Created in Phase 14

All new scripts, statistical audit CSVs, reproducibility manifests, diagnostic figures, unit test suites, and reports were created **exclusively inside `ML_Research/Phase14_Final_Statistical_Correction/`**:

| # | Relative Path | File Type | Purpose in Phase 14 |
| :-: | :--- | :---: | :--- |
| **1** | `ML_Research/Phase14_Final_Statistical_Correction/PHASE14_FINAL_AUDIT_REPORT.md` | Markdown Report | Comprehensive final audit report covering Executive Summary, Audits A–D, Methods, Results, Statistical Corrections, Remaining Limitations, and Final Research Status (`PASS WITH LIMITATIONS`). |
| **2** | `ML_Research/Phase14_Final_Statistical_Correction/ece_consistency_audit.csv` | CSV Table | Audit A output: exact original & recomputed 10-bin equal-width ECE point estimates (`0.000500`), bootstrap mean (`0.004416`), median (`0.004141`), 95% CI (`[0.0010, 0.0096]`), theoretical folded-normal $L_1$ noise floor (`0.004505`), 10-bin equal-frequency decile comparison, and signed unfolded control (`mean_p - mean_y`). |
| **3** | `ML_Research/Phase14_Final_Statistical_Correction/cv_inference_audit.csv` | CSV Table | Audit B output: all 25 dependent fold-level paired differences (`7F minus 8F`) across `5x5` `RepeatedStratifiedKFold`, exact training/validation overlap percentages (`75.0%` within-repeat training, `80.0%` between-repeat training, `20.0%` between-repeat validation), descriptive statistics, paired observation-level bootstrap 95% CIs on $N = 4,095$, and inferential validity classification. |
| **4** | `ML_Research/Phase14_Final_Statistical_Correction/threshold_provenance_audit.csv` | CSV Table | Audit C output: exhaustive provenance trace of all thresholds (`0.51`, `0.50`, `0.05`, `0.0632`, `0.08`, `0.04..0.30`, `0.35`, `0.60`), their score scale, original purpose, validation status, and permitted interpretation. |
| **5** | `ML_Research/Phase14_Final_Statistical_Correction/score_distribution_comparison.csv` | CSV Table | Audit C output: 11-way comparison of pure OOF uncalibrated scores, 100%-train in-sample uncalibrated scores, 80/20 bagged uncalibrated scores, locked-test uncalibrated scores, pure OOF calibrated probabilities, 80/20 in-sample mixture calibrated probabilities, and locked-test calibrated probabilities across sample size, mean, SD, quantiles (`q01`–`q99`), and threshold crossing counts. |
| **6** | `ML_Research/Phase14_Final_Statistical_Correction/reproducibility_audit.json` | JSON Manifest | Audit D output: dataset SHA-256 hashes, all 9 protected ML artifact hashes, database pre/post hashes, Phase 11 `v1` and Phase 13 `v2` artifact hashes, environment versions, deterministic random seeds, and cell-by-cell metric reproduction checks. |
| **7** | `ML_Research/Phase14_Final_Statistical_Correction/PHASE14_TEST_RESULTS.md` | Markdown Report | Summary of all automated verification tests executed in Phase 14 (`10/10` passed across Phase 14 & production readiness suites; `26/28` passed across legacy read-only Phase 11–13 suites, with the 2 pre-Phase-14 historical DB byte-size assertions documented). |
| **8** | `ML_Research/Phase14_Final_Statistical_Correction/PHASE14_CHANGELOG.md` | Markdown Report | This changelog documenting every new file, zero modified existing files, research-only scope, and production immutability verification. |
| **9** | `ML_Research/Phase14_Final_Statistical_Correction/figures/phase14_audit_diagnostics.svg` | Vector Figure | Three-panel diagnostic visualization of (A) ECE folded-normal $L_1$ bootstrap bias, (B) 25 dependent fold-level paired differences (`7F - 8F`), and (C) OOF vs. in-sample full-training vs. calibrated score distributions. |
| **10** | `ML_Research/Phase14_Final_Statistical_Correction/scripts/phase14_statistical_correction_audit.py` | Python Script | Deterministic verification and deliverable generation script for Audits A–D. |
| **11** | `ML_Research/Phase14_Final_Statistical_Correction/tests/test_phase14_statistical_correction.py` | Python Test Suite | Isolated `unittest` suite verifying all 8 deliverables and all 4 statistical audits. |

---

## 2. Modified or Deleted Existing Files

- **Modified Existing Files:** **`NONE (0 files modified)`**
- **Deleted Existing Files:** **`NONE (0 files deleted)`**
- **Overwritten Phase 11, Phase 12, or Phase 13 Artifacts:** **`NONE (0 files overwritten)`**

---

## 3. Explanation of Research-Only Statistical Corrections

1. **Resolution of the Phase 13 ECE Point Estimate (`0.0005`) vs. Bootstrap CI (`[0.0010, 0.0096]`) Discrepancy (`Audit A`):**
   - Proved that the point estimate (`0.000500`) and 2,000-resample bootstrap CI (`[0.0010, 0.0096]`) used the **exact same estimator (`compute_ece_10bin`) and the exact same $N = 4,095$ pooled OOF records**.
   - Established the mathematical root cause: because 99.9% of Platt-calibrated probabilities on DiaBD (`6.32%` prevalence) fall in `[0.0169, 0.2144]`, 7 of the 10 equal-width `[0, 1]` bins (`[0.3, 1.0]`) are empty, and inside the populated bins (`Bin 1 [0.0, 0.1): n = 3,219`, `Bin 2 [0.1, 0.2): n = 861`, `Bin 3 [0.2, 0.3): n = 15`), nested Platt calibration achieves near-zero sample bin residuals ($|\bar{y}_b - \bar{p}_b| \approx 0.0005$). Under bootstrap resampling with replacement, each bin acquires Binomial resampling standard error $\sigma_b = \sqrt{\bar{y}_b(1-\bar{y}_b)/n_b}$ (`~0.0033` in Bin 1, `~0.0119` in Bin 2), and the convex $L_1$ absolute-value operator $|\bar{y}^*_b - \bar{p}^*_b|$ folds both negative and positive deviations onto $(0, \infty)$ with theoretical folded-normal expectation $\sum_b w_b \sqrt{2/\pi}\,\sigma_b = \mathbf{0.004505} \gg 0.000500$.
   - Corrected the research interpretation: naive percentile bootstrap CIs on plugin $L_1$ ECE are upwards-biased by the folded-normal resampling noise floor whenever true calibration error is near zero; calibration inference must rely on **Brier Score (`0.05688`, 95% CI `[0.05079, 0.06287]`), Brier Skill Score (`+3.99%`, 95% CI `[+2.70%, +5.19%]`), Signed Calibration-in-the-Large (`+0.00010`, 95% CI `[-0.0072, +0.0074]`), and Cox Calibration Intercept (`-0.0025`, 95% CI `[-0.1379, +0.1190]`) & Slope (`1.1081`, 95% CI `[0.9317, 1.3071]`)**.
2. **Correction of Repeated Cross-Validation Inference (`Audit B`):**
   - Reclassified the 25-fold Wilcoxon signed-rank $p$-values (`ROC-AUC p = 0.3957`, `PR-AUC p = 0.8532`, `Brier p = 0.5602`) from inferential equivalence claims to **descriptive exploratory summaries only**, documenting the exact training overlap (`75.0%` within each 5-fold repeat, `80.0%` across repeats) and validation overlap (`20.0%` across repeats) across the 25 non-independent folds.
3. **Correction of Threshold & Probability-Tier Governance (`Audit C`):**
   - Enforced the formal status `0.51 = INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F — NOT A CLINICAL THRESHOLD` and labeled all exploratory calibrated probability tiers (`0.05`, `0.0632`, `0.08`, etc.) as `EXPLORATORY ONLY — NOT CLINICALLY VALIDATED — NOT FOR DEPLOYMENT`.
   - Quantified the severe in-sample overfitting of the standalone 100%-training model when scored on its own training set (`sensitivity at 0.51 artificially inflates from 63.71% OOF to 80.31% in-sample`), proving that only genuinely out-of-fold (`5x5 OOF`) or unseen out-of-sample distributions track out-of-sample behavior.

---

## 4. Explicit Production Immutability Statement

1. **Zero Production Model Changes:** All 9 protected ML artifacts listed in [`ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json) (`SHA-256: fc6e00d620819f47e513742281dfec2746f6a425046fe9c3c9db963f065ba0c6`) have identical SHA-256 hashes and byte sizes before and after Phase 14 execution.
2. **Zero Database Changes During Phase 14:** `backend/vitaguard.db` (`364,544` bytes, SHA-256 `48dede66e0a38c3efb3d1a531b42be341e9af02d4903922b9fb0a7f61037e2b5`) remained byte-for-byte identical before and after Phase 14 execution.
3. **Zero Application or API Changes:** No file in `backend/`, `frontend/`, or `ML_Model/` was touched during Phase 14.
4. **Zero Git State Mutations:** No `git add`, `git commit`, `git push`, `git reset`, `git checkout`, or `git stash` was executed.
