# Nested Cross-Validation Integrity Audit (`Section 5`)

**Audit Date:** `2026-11-26`  
**Scripts Audited:** `scripts/phase6_run_experiments.py` (original) and `scripts/phase10_validation_and_corrections.py` (corrected).  
**Historical Table Preserved:** `dia_bd/nested_cv_results.csv`  
**Corrected Table Written Separately:** `validation/nested_cv_corrected_results.csv`

---

## 1. Seven-Point Nested CV Integrity Checklist

| Audit Criterion | `phase6_run_experiments.py` Status | Issue Found (If Any) & Correction in `phase10_validation_and_corrections.py` | Final Verified Status |
| --- | --- | --- | --- |
| **1. Outer folds used strictly for evaluation** | **VERIFIED** | `outer_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)` on `n = 4,095` training rows; `x_va, y_va` never passed into `fit()`. Locked test (`n = 1,024`) completely excluded. | **PASS** |
| **2. Hyperparameter selection strictly inside inner folds** | **VERIFIED in `phase6`; DEFECT in `phase9`** | `phase6` used inner `GridSearchCV(cv=inner_cv, scoring='average_precision')` strictly on `x_tr, y_tr`. However, `phase9_statistical_audit.py` evaluated fixed post-hoc hyperparameters (`C3`, `C4`) across outer folds; corrected in `phase10` so all calibration & DCA evaluations also select hyperparameters strictly inside `outer_train`. | **CORRECTED & PASS** |
| **3. Fold-local preprocessing, class weighting & calibration** | **MINOR DEFECT FOUND** | `StandardScaler` and `SplineTransformer` were cleanly inside `Pipeline`. However, `phase6` line 729 computed `pos_weight = 3836 / 259 = 14.8108` on all `4,095` training rows before `outer_cv.split`. Corrected in `phase10` (`make_xgb_fold_local`) so `scale_pos_weight` is recomputed inside every outer/inner training split (`14.7500` to `14.8261`). | **CORRECTED & PASS** |
| **4. Zero validation/test contamination in threshold selection** | **MINOR DEFECT FOUND** | `phase6` never touched `x_va` for thresholds, **but**: (a) reused `search.best_estimator_` on the same `inner_cv` split to pick `chosen_t`, and (b) searched `[0.15, 0.85]` with fallback `0.50`, causing `C7_gaussian_nb` (whose extreme NB probabilities require `t < 0.15` for `64%` recall) to default to `t = 0.50` (`27.03%` recall). Corrected in `phase10` using an independent inner split (`seed + 999`) and quantile-augmented grid `[0.005..0.95]`. | **CORRECTED & PASS** |
| **5. Identical outer-fold splits across all models** | **VERIFIED** | Deterministic `StratifiedKFold(n_splits=5, shuffle=True, random_state=42)` produced bitwise identical `(tr_i, va_i)` index arrays across `C0`–`C7`. | **PASS** |
| **6. Paired statistical comparisons aligned by observation** | **VERIFIED** | `oof_prob[va_i] = va_scores` aligned every outer prediction to its exact training row index `0..4,094`; paired bootstrap resampled identical observation indices across candidate and baseline. | **PASS** |
| **7. Convergence & numerical conditioning (`C2` ElasticNet)** | **STRUCTURAL COLLINEARITY DIAGNOSED** | `task-599.log` showed two `saga` `ConvergenceWarning` messages and deprecated `penalty='elasticnet'`. Removing deprecated `penalty` and raising `max_iter=10000` eliminated all but one boundary warning caused by **exact linear collinearity (`pulse_pressure = systolic_bp - diastolic_bp`, feature matrix rank `7` of `8`)**, where coordinate descent oscillates along the nullspace `[+1, -1, -1]` at weak L1 penalty. Outer `PR-AUC` (`0.1408` vs `0.1408`) was unaffected to 4 decimal places. | **DIAGNOSED & VERIFIED** |

---

## 2. Old vs. Corrected `5×5` Nested CV Results (`n = 4,095` DiaBD Train)

| Candidate ID | Old Outer `PR-AUC` (`phase6`) | **Corrected Outer `PR-AUC` (`phase10`)** | Corrected Outer `ROC-AUC` | Old Sensitivity (`FP`) | **Corrected Sensitivity `[Wilson 95% CI]` (`FP`)** | Corrected Paired `ΔPR-AUC` vs `C0` `[95% Boot CI]` | Gate 1 (`ΔPR-AUC >= +0.010`) |
| --- | ---: | ---: | ---: | --- | --- | --- | --- |
| **`C0_baseline_xgb`** | `0.1463` | **`0.1468`** | `0.7213` | `62.93%` (`1,145`) | **`62.93%`** `[56.90%–68.59%]` (`1,149`) | `0.0000` `[Reference]` | Baseline |
| `C1_l2_logistic` | `0.1409` | **`0.1409`** | `0.7203` | `63.71%` (`1,265`) | **`63.32%`** `[57.30%–68.96%]` (`1,236`) | `-0.0059` `[-0.0287, +0.0152]` | **FAIL** |
| `C2_elasticnet_logistic` | `0.1408` | **`0.1408`** | `0.7203` | `63.32%` (`1,259`) | **`63.32%`** `[57.30%–68.96%]` (`1,237`) | `-0.0061` `[-0.0278, +0.0147]` | **FAIL** |
| **`C3_spline_gam_logistic`** | `0.1477` | **`0.1477`** | `0.7200` | `67.18%` (`1,244`) | **`64.48%`** `[58.48%–70.06%]` (`1,175`) | **`+0.0009`** `[-0.0149, +0.0175]` | **FAIL** |
| **`C4_monotonic_histgb`** | `0.1453` | **`0.1453`** | **`0.7254`** | `66.41%` (`1,267`) | **`65.64%`** `[59.66%–71.15%]` (`1,260`) | `-0.0015` `[-0.0138, +0.0116]` | **FAIL** |
| `C5_balanced_rf` | `0.1410` | **`0.1410`** | `0.7244` | `67.95%` (`1,274`) | **`65.25%`** `[59.27%–70.79%]` (`1,220`) | `-0.0059` `[-0.0199, +0.0068]` | **FAIL** |
| `C6_extra_trees` | `0.1401` | **`0.1401`** | `0.7186` | `64.48%` (`1,285`) | **`64.48%`** `[58.48%–70.06%]` (`1,255`) | `-0.0068` `[-0.0265, +0.0098]` | **FAIL** |
| `C7_gaussian_nb` | `0.1380` | **`0.1380`** | `0.7123` | `27.03%` (`395`)* | **`64.48%`** `[58.48%–70.06%]` (`1,256`) | `-0.0088` `[-0.0354, +0.0180]` | **FAIL** |

*\*Note on `C7_gaussian_nb`: At default `cutoff = 0.50` (`phase6` fallback), `GaussianNB` yields `85.74%` accuracy by missing `72.97%` of diabetics (`sensitivity = 27.03%`); when thresholded via the corrected inner quantile grid for `>= 64%` recall (`phase10`), it achieves `64.48%` sensitivity with `1,256` false positives — confirming its threshold-free ranking (`PR-AUC = 0.1380`, `ROC-AUC = 0.7123`) is the weakest among all 8 families.*

---

## 3. Nested CV Audit Verdict

1. **Ranking Metrics Are 100% Invariant to Thresholding & Fold-Weight Refinements:** Outer `PR-AUC` and `ROC-AUC` across `C1`–`C7` were unchanged to `4` decimal places (`C0` shifted by `+0.0005` `PR-AUC` from `0.1463` to `0.1468` under exact fold-local `scale_pos_weight`).
2. **Core Negative Scientific Finding Confirmed:** No candidate model family achieves a statistically reliable or clinically meaningful nested discrimination improvement over `C0_baseline_xgb` (`max ΔPR-AUC = +0.0009` for `C3_spline_gam_logistic`, with all 7 paired 95% bootstrap confidence intervals crossing zero).
3. **Zero Model Promotion Warranted:** In full compliance with pre-registered `PROMOTION_CRITERIA.md`, **zero** candidates pass `Gate 1`, and the production `bd_diabetes.joblib` model + `0.51` cutoff remain untouched.
