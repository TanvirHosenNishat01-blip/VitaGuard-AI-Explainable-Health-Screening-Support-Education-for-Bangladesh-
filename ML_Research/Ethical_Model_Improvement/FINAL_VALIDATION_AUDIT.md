# Independent Final Validation & Software Quality Audit (`Sections 1–10`)

**Audit Date:** `2026-11-26`  
**Audit Scope:** Complete code, formula, statistical, ethical, and production-boundary audit of `ML_Research/Ethical_Model_Improvement/`.  
**Verification Script:** `scripts/phase10_validation_and_corrections.py`  
**Protection Proof:** `PRODUCTION_PROTECTION_VERIFICATION.json` (`PASSED_100_PERCENT_BYTE_IDENTICAL`)

---

## 1. Executive Audit Summary: What Was Found & Corrected

| Audit Domain | Defect / Weakness Identified in Prior Implementation | Exact Correction Applied | Impact on Scientific Conclusions |
| --- | --- | --- | --- |
| **1. Calibration Fitting (`Section 2`)** | `phase6_run_experiments.py` fitted a single Platt sigmoid regressor on un-averaged inner-fold OOF predictions, then evaluated it on the **arithmetic mean of 5 inner models' probabilities**, shrinking variance and inflating calibration slope (`1.159` on `C0`, `1.208` on `C4`). Meanwhile `phase9` fixed post-hoc hyperparameters outside outer folds. | Replaced with **properly nested 5-fold `CalibratedClassifierCV(method='sigmoid')`** strictly inside each outer training fold (plus an `80/20` single-model split-Platt sensitivity check), preserving inner hyperparameter selection inside outer folds. Old and corrected CSVs stored separately. | Corrected `C0 + Nested Platt` slope improved from `1.1590` to **`1.1379`** (`Cox intercept = -0.0033`), and `C3 + Nested Platt` achieved `slope = 1.0850` (`intercept = -0.0048`). |
| **2. Intercept Formula (`Section 2`)** | `dia_bd/calibration_results.csv` used `logit(mean(y)) - mean(logit(p))` (`+0.2523` on `C0 Platt`), which is biased by Jensen's inequality when `p ≈ 0.06`. | Standardized on exact **Cox-logistic offset Maximum Likelihood** solving $\frac{1}{N}\sum \sigma(\alpha + \text{logit}(\hat{p}_i)) = \bar{y}$ (`-0.0033` on `C0 Nested Platt`). | Eliminated false contradiction between `calibration_results.csv` and Cox MLE audit. |
| **3. Brier Baseline & CI (`Section 3`)** | Missing **Constant-Prevalence Null Baseline (`Brier_null = 0.05925`)** and **Brier Skill Score (`BSS`)** caused earlier drafts to overstate the `0.1871 -> 0.0568` Brier drop; stratified bootstrap also suppressed prevalence variance in absolute Brier CIs (`[0.0562, 0.0575]`). | Added fold-local Constant-Prevalence Null Baseline (`0.05925`), `ΔBrier vs Null`, `BSS`, unconditional i.i.d. bootstrap 95% CIs (`[0.05099, 0.06270]`), paired bootstrap `BSS` CIs, and both equal-width & equal-frequency decile reliability tables (`CALIBRATION_VALIDATION_RESULTS.md`). | Clarified that `98.1%` of the raw Brier drop simply undoes `scale_pos_weight` inflation; true predictive skill over constant prevalence is **modest (`BSS = +4.10%`, `ΔBrier = -0.00243`)**. |
| **4. Decision Curve Analysis (`Section 4`)** | Earlier DCA lacked paired bootstrap 95% CIs, `ΔNB vs Test All/None`, per-`1,000` scaling, and claimed positive net benefit up to `pt = 0.15`. | Independently verified DCA formulas and added `2,000`-resample paired bootstrap CIs (`DCA_VALIDATION_RESULTS.md`, `validation/dca_corrected_results.csv`) + explicit non-approved threshold disclaimers. | Narrowed the statistically supported internal Net Benefit window from `[0.04, 0.15]` to **`[0.03, 0.12]`** (since `pt = 0.15` 95% CI `[-1.05, +5.59] / 1,000` crosses zero). |
| **5. Nested CV Details (`Section 5`)** | `phase6` computed `scale_pos_weight = 14.8108` once on all `4,095` train rows; `C2` (`saga`) had 2 convergence warnings & deprecated `penalty`; `C7` NB fell back to `t = 0.50` (`27%` recall) due to `[0.15, 0.85]` threshold grid truncation; inner threshold reused `GridSearchCV` split. | Recomputed fold-local `scale_pos_weight`, removed deprecated `penalty`, diagnosed exact rank-deficiency (`pulse_pressure = systolic_bp - diastolic_bp`), used an independent inner threshold split + quantile grid `[0.005..0.95]` (`NESTED_CV_INTEGRITY_AUDIT.md`). | Outer `PR-AUC` & `ROC-AUC` across `C1`–`C7` changed by `0.0000` (`C0` `+0.0005` to `0.1468`), **re-confirming zero statistically reliable candidate superiority (`all paired 95% CIs cross zero`)**. |
| **6. Statistical Claims (`Section 6`)** | Earlier prose linked weak young-adult BMI separation (`Cohen's d = 0.2301`) directly to South Asian visceral adiposity (*"thin-fat" phenotype*). | Corrected across all reports (`STATISTICAL_CLAIM_CORRECTIONS.md`): visceral adiposity is strictly an **unverified research hypothesis** because `diabd_raw.csv` has no waist or body-composition columns; training-OOF subgroup findings separated from locked-test findings; external validation marked incomplete. | Restored strict alignment between empirical evidence and causal/biological claims. |

---

## 2. Ten-Point Acceptance Gate Verification (`Section 10`)

| # | Acceptance Condition | Verification Evidence | Status |
| ---: | --- | --- | --- |
| **1** | Calibration implementation audited & corrected where needed | `CALIBRATION_VALIDATION_RESULTS.md`, `scripts/phase10_validation_and_corrections.py` | **COMPLETED & VERIFIED** |
| **2** | Brier score compared against constant-prevalence baseline (`BSS` reported) | `validation/calibration_brier_skill_corrected.csv` (`Brier_null = 0.05925`, `C0 Platt BSS = +4.10%`) | **COMPLETED & VERIFIED** |
| **3** | DCA calculations independently checked with uncertainty & caveats | `DCA_VALIDATION_RESULTS.md`, `validation/dca_corrected_results.csv` | **COMPLETED & VERIFIED** |
| **4** | Nested CV integrity verified & minor defects corrected | `NESTED_CV_INTEGRITY_AUDIT.md`, `validation/nested_cv_corrected_results.csv` | **COMPLETED & VERIFIED** |
| **5** | Unsupported statistical & biological claims corrected | `STATISTICAL_CLAIM_CORRECTIONS.md` + edits to `FINAL_RESEARCH_REPORT.md`, `EXECUTIVE_SUMMARY.md`, `TIER2_DATA_REQUIREMENTS.md`, `BANGLADESH_DATA_FEASIBILITY.md`, `MODEL_CARDS.md` | **COMPLETED & VERIFIED** |
| **6** | All automated leakage, reproducibility & readiness tests pass | `tests/test_leakage_and_reproducibility.py` (`18/18 OK`) & `backend/tests/test_phase_f_readiness.py` (`4/4 OK`) | **COMPLETED & VERIFIED** |
| **7** | Production hashes and `backend/vitaguard.db` unchanged | `PRODUCTION_PROTECTION_VERIFICATION.json` (`9/9` ML artifacts + `ML_ARTIFACT_BASELINE.json` + `vitaguard.db` `360,448` bytes match `100%`) | **COMPLETED & VERIFIED** |
| **8** | No production model promoted; `bd_diabetes.joblib` (`0.51`) kept as `Uncalibrated Screening Index` | `reports/PRODUCTION_PROMOTION_DECISION.md` (`NO PRODUCTION MODEL REPLACEMENT RECOMMENDED`) | **COMPLETED & VERIFIED** |
| **9** | No external validation, population generalizability, or ethics/IRB approval falsely claimed | Explicitly marked **`UNVERIFIED / FUTURE WORK`** across all reports | **COMPLETED & VERIFIED** |
| **10** | No Git commit or push performed | Verified via `git log -1` & `git status` (`HEAD` unchanged at `8c4e9747fd72d706405bb237ce6157ed608c0b3a`) | **COMPLETED & VERIFIED** |
