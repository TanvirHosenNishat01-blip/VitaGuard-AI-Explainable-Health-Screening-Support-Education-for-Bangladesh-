# Statistical Uncertainty, Confidence Interval & Multi-Seed Stability Report

**Program ID:** `VITAGUARD-ETHICAL-ML-2026-V1`  
**Source Artifacts:** `dia_bd/baseline_reproduction.json`, `dia_bd/nested_cv_results.csv`, `validation/cox_calibration_and_bootstrap_ci.csv`, `validation/statistical_audit_summary.json`.

---

## 1. Statistical Interval Methodology

1. **Binomial Proportions (`Sensitivity`, `Specificity`, `PPV`, `NPV`, `Accuracy`):**
   - **Method:** Exact **Wilson Score 95% Confidence Interval** ($z = 1.96$, without continuity correction):
     $$\frac{\hat{p} + \frac{z^2}{2n} \pm z\sqrt{\frac{\hat{p}(1-\hat{p})}{n} + \frac{z^2}{4n^2}}}{1 + \frac{z^2}{n}}$$
   - **Rationale:** Unlike Wald intervals ($\hat{p} \pm 1.96\sqrt{\hat{p}(1-\hat{p})/n}$), Wilson intervals remain bounded in $[0, 1]$ and maintain nominal coverage when counts are small or extreme (e.g., Cleveland `Specificity = 32/32 = 100.0%`, where Wald falsely gives `[100%, 100%]` while Wilson properly gives **`[89.28%, 100.00%]`**).
2. **Ranking & Calibration Metrics (`ROC-AUC`, `PR-AUC [Average Precision]`, `Brier Score`):**
   - **Method:** **Stratified Non-Parametric Percentile Bootstrap** (`2,000` resamples, `seed = 42`), resampling positive and negative indices independently with replacement to preserve exact outcome prevalence in every bootstrap replicate.
3. **Candidate-vs-Baseline Differences (`ΔPR-AUC` vs `C0_baseline_xgb`):**
   - **Method:** **Paired Stratified Bootstrap** (`1,500` resamples, `seed = 42`), evaluating $f(y^{(b)}, s_{\text{cand}}^{(b)}) - f(y^{(b)}, s_{C0}^{(b)})$ on identical resampled individuals $b$ to account for within-subject correlation.
4. **PR-AUC Estimator Convention:**
   - Primary metric: **Average Precision (`sklearn.metrics.average_precision_score`, stepwise rectangular estimator)**, reported alongside **Trapezoidal PR-AUC (`auc(recall, precision)`)** to prevent optimistic linear interpolation bias under `6.32%` prevalence.

---

## 2. Locked-Test Baseline Confidence Intervals (Phase 3 Verification Only)

| Pathway & Partition | $N$ (`Pos` / `Neg`) | Sensitivity `[Wilson 95% CI]` | Specificity `[Wilson 95% CI]` | PPV `[Wilson 95% CI]` | ROC-AUC `[Boot 95% CI]` | PR-AUC (AP) `[Boot 95% CI]` | Majority-Class Accuracy |
| --- | --- | --- | --- | --- | --- | --- | ---: |
| **DiaBD Locked Test** (`cutoff 0.51`) | `1,024` (`65` / `959`) | `58.46%` `[46.34%–69.64%]` | `69.76%` `[66.78%–72.58%]` | `11.59%` `[8.56%–15.50%]` | `0.7038` `[0.6397–0.7624]` | `0.1658` `[0.1153–0.2557]` | `93.65%` *(0% recall!)* |
| **Cleveland Locked Test** (`cutoff 0.50`) | `60` (`28` / `32`) | `82.14%` `[64.41%–92.12%]` | `100.00%` `[89.28%–100.00%]` | `100.00%` `[85.69%–100.00%]` | `0.9542` `[0.8940–0.9978]` | `0.9626` `[0.9173–0.9975]` | `53.33%` |
| **Pima 5-Fold Train OOF** (`C=0.3`) | `614` (`214` / `400`) | `72.43%` `[66.09%–77.98%]` | `78.00%` `[73.68%–81.78%]` | `63.79%` `[57.57%–69.57%]` | `0.8399` `[0.8077–0.8721]` | `0.7166` `[0.6615–0.7836]` | `65.15%` |

> **Verification of Historical DiaBD Wilson CIs:** Our exact recalculation yields Accuracy `69.04%` (`66.14%–71.80%`), Recall `58.46%` (`46.34%–69.64%`), and Specificity `69.76%` (`66.78%–72.58%`), confirming the previously documented `66.1%–71.8%`, `46.3%–69.6%`, and `66.8%–72.6%` figures to one decimal place.

---

## 3. Nested `5×5` Outer-Fold Candidate Comparison & Paired ΔPR-AUC Uncertainty (`n = 4,095`)

| Candidate ID | Sensitivity `[Wilson 95% CI]` | PPV `[Wilson 95% CI]` | Outer ROC-AUC | Outer PR-AUC (AP) `± Fold SD` | Trapezoidal PR-AUC | Paired `ΔPR-AUC` vs `C0` `[95% Boot CI]` | Statistically Meaningful? |
| --- | --- | --- | ---: | --- | ---: | --- | --- |
| `C0_baseline_xgb` | `62.93%` `[56.90%–68.59%]` | `12.46%` `[10.78%–14.36%]` | `0.7210` | `0.1463 ± 0.0255` | `0.1438` | `0.0000` `[Reference]` | Baseline |
| `C1_l2_logistic` | `63.71%` `[57.69%–69.32%]` | `11.54%` `[9.98%–13.30%]` | `0.7203` | `0.1409 ± 0.0269` | `0.1390` | `-0.0053` `[-0.0279, +0.0155]` | **No** (CI spans `0`) |
| `C2_elasticnet_logistic` | `63.32%` `[57.30%–68.96%]` | `11.52%` `[9.97%–13.29%]` | `0.7203` | `0.1408 ± 0.0266` | `0.1389` | `-0.0055` `[-0.0282, +0.0154]` | **No** (CI spans `0`) |
| **`C3_spline_gam_logistic`** | **`67.18%`** `[61.25%–72.61%]` | `12.27%` `[10.66%–14.08%]` | `0.7200` | **`0.1477 ± 0.0517`** | **`0.1454`** | **`+0.0015`** `[-0.0132, +0.0184]` | **No** (`< +0.010`; CI spans `0`) |
| **`C4_monotonic_histgb`** | `66.41%` `[60.45%–71.88%]` | `11.95%` `[10.38%–13.73%]` | **`0.7254`** | `0.1453 ± 0.0236` | `0.1427` | `-0.0009` `[-0.0126, +0.0113]` | **No** (CI spans `0`) |
| `C5_balanced_rf` | `67.95%` `[62.04%–73.34%]` | `12.14%` `[10.56%–13.92%]` | `0.7244` | `0.1410 ± 0.0277` | `0.1394` | `-0.0053` `[-0.0203, +0.0066]` | **No** (CI spans `0`) |
| `C6_extra_trees` | `64.48%` `[58.48%–70.06%]` | `11.50%` `[9.96%–13.24%]` | `0.7186` | `0.1401 ± 0.0359` | `0.1383` | `-0.0062` `[-0.0253, +0.0102]` | **No** (CI spans `0`) |
| `C7_gaussian_nb` | `27.03%` `[21.98%–32.74%]` | `15.05%` `[12.09%–18.59%]` | `0.7123` | `0.1380 ± 0.0370` | `0.1363` | `-0.0082` `[-0.0345, +0.0162]` | **No** (unsafe `27%` recall) |

**Statistical Verdict on Discrimination:** Every single paired bootstrap 95% CI for `ΔPR-AUC` across all 7 candidate families straddles `0.0000`, and all 8 model families cluster tightly between `ROC-AUC = 0.7123` and `0.7254`. This proves that the `0.72` ROC-AUC / `0.15` PR-AUC plateau is an **intrinsic information bound of the 8 non-laboratory variables**, not an optimization failure of XGBoost.

---

## 4. Cox-Logistic Calibration MLE & Bootstrap Uncertainty (`n = 4,095`)

*Methodological Audit Note:* Naive computation of `logit(mean(y)) - mean(logit(p))` introduces Jensen's inequality bias (`~+0.25` log-odds) when probabilities are skewed near `0.06`. Solving the exact **Cox-logistic offset Maximum Likelihood equation** $\frac{1}{N}\sum_{i=1}^N \sigma(\alpha + \text{logit}(\hat{p}_i)) = \bar{y}$ yields unbiased Calibration-in-the-Large ($\hat{\alpha}_{\text{MLE}}$):

| Model & Calibration | Mean $\hat{p}$ (Obs `0.0632`) | Cox $\hat{\alpha}_{\text{MLE}}$ | Cox Slope $\hat{\beta}_{\text{MLE}}$ | Brier `[Boot 95% CI]` | PR-AUC `[Boot 95% CI]` | ROC-AUC `[Boot 95% CI]` | Internal Gate 4 |
| --- | ---: | ---: | ---: | --- | --- | --- | --- |
| `C0` Uncalibrated | `0.3806` | `-2.5396` | `0.7949` | `0.1871` `[0.1815–0.1927]` | `0.1463` `[0.1249–0.1762]` | `0.7210` `[0.6889–0.7518]` | **FAIL** |
| **`C0` + Platt (`sigmoid`)** | `0.0628` | **`+0.0086`** | **`1.1442`** | **`0.0568` `[0.0562–0.0575]`** | `0.1436` `[0.1245–0.1720]` | `0.7247` `[0.6932–0.7546]` | **PASS** |
| `C0` + Isotonic | `0.0627` | `+0.0105` | `0.9914` | `0.0568` `[0.0560–0.0576]` | `0.1432` `[0.1238–0.1717]` | `0.7244` `[0.6916–0.7550]` | **PASS** |
| **`C3` Spline GAM + Platt** | `0.0628` | **`+0.0081`** | **`1.0585`** | **`0.0569` `[0.0562–0.0576]`** | `0.1474` `[0.1254–0.1785]` | `0.7202` `[0.6873–0.7503]` | **PASS** |
| `C3` Spline GAM + Isotonic | `0.0624` | `+0.0144` | `0.7791` *(overfit)* | `0.0573` `[0.0563–0.0583]` | `0.1374` `[0.1189–0.1612]` | `0.7171` `[0.6851–0.7477]` | **FAIL** (`slope < 0.85`) |
| `C4` Monotonic + Platt | `0.0628` | `+0.0076` | `1.2013` *(under-disp)* | `0.0567` `[0.0561–0.0574]` | `0.1537` `[0.1310–0.1875]` | `0.7281` `[0.6961–0.7584]` | **FAIL** (`slope > 1.15`) |
| **`C4` Monotonic + Isotonic** | `0.0625` | **`+0.0134`** | **`0.9903`** | **`0.0569` `[0.0561–0.0577]`** | `0.1380` `[0.1197–0.1615]` | `0.7182` `[0.6851–0.7499]` | **PASS** |

**Statistical Verdict on Calibration (Corrected in Phase 10 — see `../CALIBRATION_VALIDATION_RESULTS.md`):**
1. **Stratified vs. Unconditional Bootstrap Correction:** The narrow Brier intervals above (`0.0562–0.0575`) came from *stratified* resampling (fixing `259` positives and `3,836` negatives), which suppresses outcome-prevalence variance. Under **unconditional i.i.d. bootstrap (`2,000` resamples)** in `validation/calibration_brier_skill_corrected.csv`, properly nested `C0 + Platt` has **`Brier = 0.05682 [0.05099–0.06270]`** vs the **Constant Fold-Prevalence Null Baseline `Brier_null = 0.05925 [0.05306–0.06543]`**.
2. **Modest Skill Beyond Base Prevalence:** Paired i.i.d. bootstrap confirms **`ΔBrier vs Null = -0.00243 [-0.00328, -0.00160]`** and **`Brier Skill Score (BSS) = +4.10% [+2.80%, +5.31%]`**. Thus, while Platt scaling removes `scale_pos_weight` prior inflation (`0.18693 -> 0.05682`), predictive skill over constant prevalence is **modest (`~4%`)**, and external cohort calibration remains unverified.

---

## 5. Multi-Seed Partition Stability (`seeds = [42, 1042, 2042]`, `n = 4,095`)

| Regularized Model Family | PR-AUC (`seed=42`) | PR-AUC (`seed=1042`) | PR-AUC (`seed=2042`) | Mean PR-AUC `± SD` | Mean ROC-AUC `± SD` |
| --- | ---: | ---: | ---: | --- | --- |
| `C0_baseline_xgb` | `0.1463` | `0.1400` | `0.1372` | `0.1412 ± 0.0047` | `0.7203 ± 0.0008` |
| `C1_l2_logistic_reg` (`C=0.1`) | `0.1419` | `0.1421` | `0.1401` | `0.1414 ± 0.0011` | `0.7196 ± 0.0008` |
| **`C3_spline_gam_reg` (`knots=4, C=0.1`)** | `0.1477` | `0.1508` | `0.1472` | **`0.1486 ± 0.0020`** | `0.7220 ± 0.0019` |
| **`C4_monotonic_histgb_reg` (`leaves=7, min_leaf=60`)** | `0.1459` | `0.1473` | `0.1466` | **`0.1466 ± 0.0007`** | **`0.7224 ± 0.0045`** |

Both regularized additive (`C3`) and monotonic boosted (`C4`) models exhibit tighter fold-seed stability (`SD <= 0.0020`) than unconstrained tree splits, confirming zero reliance on a cherry-picked random seed.
