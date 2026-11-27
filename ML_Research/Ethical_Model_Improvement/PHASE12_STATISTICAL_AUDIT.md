# Phase 12 — Independent Statistical & Methodological Audit (`Section 11.9`)

**Audit Date:** `2026-11-26`  
**Auditor Role:** Independent Model Validation Auditor & Biostatistician  
**Verified Metrics File:** `EXTERNAL_VALIDATION_METRICS.csv`  
**Verified Protection File:** `PHASE12_PRODUCTION_PROTECTION.json`

---

## 1. Statistical Audit of the Frozen 7-Feature Candidate (`D1_7F_Harmonized_XGB`)

### 1.1 Internal `7-Feature` vs. `8-Feature` Paired Comparison (`n = 4,095` DiaBD Train `5×5` Outer OOF)
Removing `family_diabetes` (which is unavailable across all `425` variables of `BGD_2018_STEPS_v01` and uncollected in `BDHS 2022`, and showed an anomalous inverse sample correlation `r = -0.0225` in DiaBD) produced the following exact paired results on identical outer folds:

| Metric (`n = 4,095`, `259` Positives) | `D1_8F_Baseline_XGB` (`with family_diabetes`) | `D1_7F_Harmonized_XGB` (`no family_diabetes`) | Exact Paired Difference (`7F - 8F`) `[95% CI]` | Statistical Interpretation |
| --- | --- | --- | --- | --- |
| **Sensitivity (`cutoff 0.51`)** | `62.93%` `[56.90%–68.59%]` (`TP=163, FN=96`) | `62.93%` `[56.90%–68.59%]` (`TP=163, FN=96`) | **`0.00%`** (`0` cases) | Identical true-positive detection |
| **Specificity (`cutoff 0.51`)** | `70.05%` `[68.58%–71.48%]` (`TN=2687, FP=1149`) | `70.13%` `[68.66%–71.55%]` (`TN=2690, FP=1146`) | **`+0.08%`** (`-3` false positives) | Negligible improvement |
| **Precision / PPV (`cutoff 0.51`)** | `12.42%` `[10.75%–14.32%]` | `12.45%` `[10.77%–14.35%]` | `+0.03%` | Identical precision |
| **Outer `ROC-AUC`** | `0.7213` `[0.6882–0.7515]` | **`0.7230`** `[0.6900–0.7532]` | `+0.0017` | Statistically indistinguishable |
| **Outer `PR-AUC (AP)`** | `0.1468` `[0.1251–0.1763]` | **`0.1474`** `[0.1260–0.1770]` | **`+0.0006`** `[-0.0044, +0.0061]` | 95% CI spans `0.0000` (zero loss from dropping `family_diabetes`) |
| **Nested-Platt Brier Score** | `0.05677` *(Null `0.05925`)* | **`0.05677`** *(Null `0.05925`)* | `0.00000` | Identical (`BSS = +4.18%`) |
| **Cox Calibration Intercept & Slope** | `-0.0038`, `1.1577` | `-0.0040`, `1.1568` | `-0.0002`, `-0.0009` | Identical internal calibration |

### 1.2 Audit of the Serialized Artifact (`d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`)
Our programmatic object inspection in `PHASE12_PRODUCTION_PROTECTION.json` verified:
1. **Bitwise Integrity & Isolation:** `1,161,689` bytes, `SHA-256: f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d`; trained exclusively on the `4,095` DiaBD training rows (`0` overlap with the `1,024` locked test rows).
2. **Mandatory Dual-Extraction Protocol for External Scoring:**
   - Because `CalibratedClassifierCV(method='sigmoid', cv=5)` maps raw `scale_pos_weight = 14.81` scores (`[0.0473, 0.8521]`, mean `0.3804`) onto the true DiaBD prevalence scale (`[0.0145, 0.2321]`, mean `0.0633`), **zero observations have calibrated probability `>= 0.51`**.
   - Therefore, when `STEPS 2018` and `BDHS 2022` microdata are scored:
     - **Uncalibrated Screening Index (`cutoff = 0.51` classification metrics):** Must be computed from the mean of the 5 inner base estimators:
       ```python
       raw_score = np.mean([cc.estimator.predict_proba(X_7f)[:, 1] for cc in cal_model.calibrated_classifiers_], axis=0)
       y_pred_051 = (raw_score >= 0.51).astype(int)
       ```
     - **Calibrated Probability Metrics (`Brier`, `BSS`, `Cox Intercept/Slope`, `Reliability Diagrams`, `DCA`):** Must be computed from `cal_prob = cal_model.predict_proba(X_7f)[:, 1]`.

---

## 2. Survey-Design & Cluster-Dependence Audit (`STEPS 2018` & `BDHS 2022`)

1. **Why Simple Random Sample (`SRS`) Formulas Are Invalid on STEPS & BDHS:**
   - `STEPS 2018` sampled `8,185` adults from `495` PSUs (`~16.5` adults/PSU; `~14.3` biochemical adults/PSU), and `BDHS 2022` sampled `~13,760` biomarker adults from `674` clusters (`~20.4` adults/cluster) with multiple household members per household.
   - Standard i.i.d. binomial/bootstrap standard errors underestimate true uncertainty by a factor of $\sqrt{\text{DEFF}}$ (where the design effect $\text{DEFF} = 1 + (\bar{m} - 1)\rho_{\text{ICC}}$ typically ranges from `1.3` to `2.5` for cardiometabolic traits).
   - **Enforced Rule:** All external 95% confidence intervals must use **PSU/cluster-level resampling within geographic strata** (`resampling the 495 PSUs in STEPS or 674 clusters in BDHS`), and all internal STEPS Track-B development folds must use **`StratifiedGroupKFold` grouped by `psu`**.
2. **Weighted vs. Unweighted Divergence:**
   - Unweighted metrics measure raw classifier behavior on the collected sample, whereas `wstep3`-weighted (STEPS) and biomarker-weighted (BDHS) metrics estimate national population screening performance across age, sex, and urban/rural strata (`where STEPS oversampled urban areas 48.9% vs ~35% national census share`). Both must be reported side-by-side.

---

## 3. Audit Conclusion on Unexecuted External Tracks

Because neither `bgd2018` (`STEPS 2018`) nor `BDPR81FL` (`BDHS 2022`) microdata is present in the workspace (`data_access_gate` verified `0` files), **Tracks A, B, and C remain unexecuted on external microdata (`NOT_EXECUTED_ACCESS_PENDING`)**. Zero external metrics were fabricated, and no model promotion is permitted.
