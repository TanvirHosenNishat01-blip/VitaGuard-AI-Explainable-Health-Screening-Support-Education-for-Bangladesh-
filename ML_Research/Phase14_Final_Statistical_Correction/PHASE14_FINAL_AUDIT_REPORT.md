# PHASE 14 — FINAL STATISTICAL CORRECTION, VALIDATION & RESEARCH FREEZE REPORT

**Project:** TriNexus — VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Research)  
**Phase:** Phase 14 — Final Statistical Correction, Validation & Research Freeze  
**Isolation Directory:** `ML_Research/Phase14_Final_Statistical_Correction/`  
**Audited Research Artifact (`v2`):** `ML_Research/Phase13_Final_Audit/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib` (`1,398,848` bytes, SHA-256: `5b5830999f678a838f78db6953b90ef5e834744b029ba844a84127cba3d03f82`)  
**Frozen Phase 11 Artifact (`v1`):** `ML_Research/Ethical_Model_Improvement/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` (`1,161,689` bytes, SHA-256: `f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d`)  
**Governance Status:** **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**  
**Final Phase 14 Status Classification:** **`PASS WITH LIMITATIONS`**

---

## 1. Executive Summary

Phase 14 executed a focused, independent biostatistical and reproducibility correction audit of the VitaGuard AI Bangladesh diabetes and cardiovascular risk screening research pipeline. No new machine learning algorithms, features, datasets, or model architectures were introduced, and all production files (`backend/`, `frontend/`, `ML_Model/`, `backend/vitaguard.db`) as well as all prior research directories (`ML_Research/Ethical_Model_Improvement/`, `ML_Research/Phase13_Final_Audit/`, `ML_Research/Phase06B/`, `ML_Research/Competition_Readiness/`) remained **strictly read-only and byte-for-byte unmodified**.

### Compact Summary of the Four Phase 14 Audits

| Audit ID | Audit Topic | Primary Investigation Question | Core Statistical & Forensic Finding | Audit Outcome |
| :--- | :--- | :--- | :--- | :---: |
| **Audit A** | **ECE Point Estimate vs. Bootstrap CI** (`ece_consistency_audit.csv`) | Why did Phase 13 report `10-bin ECE = 0.0005` while its 2,000-resample 95% bootstrap percentile CI was `[0.0010, 0.0096]`? | Both numbers were computed by the **exact same 10-bin equal-width `[0, 1]` estimator on the exact same $N = 4,095$ pooled OOF records** (`0.000500` vs. `[0.000980, 0.009569]`). Because 99.7% of Platt-calibrated probabilities fall in Bins 1–2 (`[0.0, 0.2)`), leaving 7 of 10 bins empty, and sample bin residuals are near zero (`~0.0005`), bootstrap resampling adds Binomial noise $\sigma_b = \sqrt{\bar{y}_b(1-\bar{y}_b)/n_b}$ that the convex $L_1$ operator $\|\cdot\|$ folds onto $(0, \infty)$ with theoretical folded-normal expectation $\sum w_b \sqrt{2/\pi}\sigma_b = \mathbf{0.004466} \gg 0.000500$. When $\|\cdot\|$ is removed (signed calibration-in-the-large $+0.000144$), the point estimate sits at the **49.5th percentile** of its bootstrap CI `[-0.0072, +0.0074]`. | **RESOLVED (Mathematical Root Cause Proved; Use Brier/BSS/Cox for Inference)** |
| **Audit B** | **Repeated Cross-Validation Inference** (`cv_inference_audit.csv`) | Can the 25-fold Wilcoxon signed-rank $p$-values (`ROC-AUC p = 0.3957`, `PR-AUC p = 0.8532`, `Brier p = 0.5602`) be interpreted as proof of equivalence between 7F and 8F? | **No.** Across `5x5` `RepeatedStratifiedKFold`, folds share **75.0%** of training data within each repeat and **80.0%** of training data (**20.0%** of validation data) across repeats, violating the Wilcoxon i.i.d. independence assumption (Bengio & Grandvalet, 2004; Nadeau & Bengio, 2003). Moreover, $p > 0.05$ never proves equivalence without a pre-registered clinical equivalence margin and TOST procedure. Retained strictly as descriptive exploratory summaries alongside paired observation-level bootstrap CIs. | **CORRECTED (Descriptive Exploratory Only; Non-Equivalence Wording Enforced)** |
| **Audit C** | **Threshold Provenance & Score-Distribution Transferability** (`threshold_provenance_audit.csv`, `score_distribution_comparison.csv`) | Are `0.51` and exploratory probability tiers (`0.05`, `0.0632`, `0.08`) clinically validated, and are OOF and full-training score distributions interchangeable? | **No.** `0.51` was optimized only on 8-feature uncalibrated OOF scores (`backend/train_bd_diabetes.py`), detects `0/259` cases on calibrated probabilities, and is labeled `0.51 = INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F — NOT A CLINICAL THRESHOLD`. Probability tiers `0.05`, `0.0632`, and `0.08` are labeled `EXPLORATORY ONLY — NOT CLINICALLY VALIDATED — NOT FOR DEPLOYMENT`. Scoring the standalone 100%-train model in-sample on `x7_train` artificially inflates sensitivity at `0.51` from `63.71%` (`5x5` OOF) to `80.31%` (`208/259`), proving in-sample full-training scores are not interchangeable with OOF scores. | **CORRECTED & ENFORCED** |
| **Audit D** | **Final Reproducibility & Production Protection** (`reproducibility_audit.json`) | Are all Phase 13 dataset hashes, model artifact hashes, OOF metrics, confusion matrices, and subgroup counts 100% reproducible without touching production? | **Yes.** All 16 deterministic metric checks (`N_train = 4,095`, `Pos = 259`, `N_test = 1,024`, `Pos = 65`, `5x5` OOF and `1x5` sorted OOF confusion matrices, ROC-AUC, PR-AUC, Brier, BSS, ECE, Cox intercept/slope) reproduced exactly. All 9 protected ML artifacts and `backend/vitaguard.db` (`364,544` bytes, SHA-256 `48dede66...`) remained bit-for-bit identical before and after Phase 14. | **PASS (16/16 Checks Reproduced; 100% Immutable)** |

---

## 2. Methods

1. **Read-Only Isolation Architecture:**
   - All Phase 14 scripts, data tables, figures, and tests operate exclusively inside `ML_Research/Phase14_Final_Statistical_Correction/`.
   - Pre-execution and post-execution SHA-256 checksums and byte sizes were verified for [`ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json), all 9 protected ML artifacts, [`backend/vitaguard.db`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/vitaguard.db), raw CSV datasets, the Phase 11 `v1` artifact, and the Phase 13 `v2` audited artifact.
2. **Deterministic Cohort & Cross-Validation Specification:**
   - Raw DiaBD (`5,288` rows, SHA-256 `d9f868c9ce8eefe545294156ed1626f60fdb33f507f9ca021fd34fa4b575741a`) cleaned deterministically to $N_{\text{clean}} = 5,119$ (`324` positives, `6.3294%` prevalence).
   - Stratified 80/20 split (`train_test_split(..., test_size=0.20, random_state=42, stratify=y)`) yielding $N_{\text{train}} = 4,095$ (`259` positives, `3,836` negatives, `6.3248%` prevalence) and locked holdout $N_{\text{test}} = 1,024$ (`65` positives, `959` negatives, `6.3477%` prevalence).
   - Outer cross-validation: `RepeatedStratifiedKFold(n_splits=5, n_repeats=5, random_state=42)` (25 outer folds) and single-pass `StratifiedKFold(n_splits=5, shuffle=True, random_state=42)` (5 outer folds).
   - Inner Platt calibration: `CalibratedClassifierCV(method="sigmoid", cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=42 + offset + fold_idx))` evaluated at `offset = 300` (Phase 11–13 convention) and `offset = 500` (Phase 10 convention), fitted strictly inside each outer training fold (`n = 3,276`).
3. **Bootstrap Resampling Specification:**
   - Paired observation-level resampling ($B = 2,000$ draws of size $N = 4,095$ with replacement via `np.random.default_rng(42)`) applied identically across `(y_train, oof_8f_uncal, oof_8f_cal, oof_7f_uncal, oof_7f_cal)`.

---

## 3. Detailed Results Across the Four Audits

### 3.1 Audit A — Resolution of the ECE Point Estimate (`0.0005`) vs. Bootstrap CI (`[0.0010, 0.0096]`) Discrepancy

Full numerical audit results are stored in [`ece_consistency_audit.csv`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/ece_consistency_audit.csv) and visualized in Panel A of [`figures/phase14_audit_diagnostics.svg`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/figures/phase14_audit_diagnostics.svg).

#### A.1 Exact Estimator & Binning Specification Used in Phase 13
- **Estimator Function:** `compute_ece_10bin(y_true, prob, n_bins=10)` in [`phase13_master_verification_audit.py`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase13_Final_Audit/scripts/phase13_master_verification_audit.py#L186-L198).
- **Binning Scheme:** `10` equal-width bins across $[0.0, 1.0]$ defined by `edges = np.linspace(0.0, 1.0, 11)` (`[0.0, 0.1), [0.1, 0.2), ..., [0.9, 1.0]`).
- **Empty-Bin & Weighting Convention:** Empty bins ($n_b = 0$) receive zero weight; populated bins receive weight $w_b = n_b / N$ ($N = 4,095$ pooled `5x5` OOF predictions):
  $$\widehat{\text{ECE}}_{10} = \sum_{b=1}^{10} \frac{n_b}{N} \left| \bar{y}_b - \bar{p}_b \right|$$

#### A.2 Forensic Verification: Did Point Estimate and Bootstrap Use the Exact Same Code and Data?
- **YES (`point_estimate_and_ci_used_identical_estimator_and_data = True`).**
- Recomputing `compute_ece_10bin(y_train, oof_7f_cal_s300)` on the exact $N = 4,095$ pooled `5x5` OOF predictions yields:
  - **Original Phase 13 Reported Point Estimate:** `0.0005`
  - **Phase 14 Exact Recomputed Point Estimate:** **`0.000500`** (`0.0005` at 4 decimal places)
  - **Phase 14 Exact Recomputed 2,000-Resample Bootstrap Distribution (`np.random.default_rng(42)`):**
    - Bootstrap Minimum: `0.000206`
    - Bootstrap 2.5th Percentile (`CI Low`): **`0.000980`** (rounds to `0.0010`)
    - Bootstrap 25th Percentile (`Q25`): `0.002870`
    - Bootstrap Median (`Q50`): **`0.004288`**
    - Bootstrap Mean: **`0.004516`** (`SD = 0.002233`)
    - Bootstrap 75th Percentile (`Q75`): `0.005793`
    - Bootstrap 97.5th Percentile (`CI High`): **`0.009569`** (rounds to `0.0096`)
    - Bootstrap Maximum: `0.013933`
    - **Percentile Rank of Point Estimate (`0.000500`) in Bootstrap Distribution:** **`0.40%` (`8 / 2,000` resamples $\le 0.000500$; `point_estimate_inside_naive_percentile_ci95 = False`)**.

#### A.3 Exact Mathematical Root Cause: Sparse Equal-Width Binning + Folded-Normal $L_1$ Resampling Bias

Why does the exact sample point estimate (`0.000500`) sit at the `0.40th` percentile of its own bootstrap distribution? Inspection of the 10 equal-width bins on `D1_7F` (`5x5` OOF, $N = 4,095$) reveals:

| Equal-Width Bin | Probability Interval | Sample Count ($n_b$) | Bin Weight ($w_b = n_b/N$) | Mean Predicted ($\bar{p}_b$) | Observed Prevalence ($\bar{y}_b$) | Signed Residual ($\bar{y}_b - \bar{p}_b$) | Absolute Residual ($\|\bar{y}_b - \bar{p}_b\|$) | Weighted ECE Contribution ($w_b \|\bar{y}_b - \bar{p}_b\|$) | Bootstrap Binomial SE ($\sigma_b = \sqrt{\bar{y}_b(1-\bar{y}_b)/n_b}$) | Theoretical Folded-Normal Noise ($\sqrt{2/\pi}\,\sigma_b$) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bin 1** | `[0.0, 0.1)` | `3,213` | `0.78462` | `0.043404` | `0.043573` | `+0.000169` | `0.000169` | `0.000133` | `0.003603` | `0.002875` |
| **Bin 2** | `[0.1, 0.2)` | `870` | `0.21245` | `0.135147` | `0.135632` | `+0.000485` | `0.000485` | `0.000103` | `0.011608` | `0.009262` |
| **Bin 3** | `[0.2, 0.3)` | `12` | `0.00293` | `0.211641` | `0.166667` | `-0.044974` | `0.044974` | `0.000132` | `0.107583` | `0.085839` |
| **Bins 4–10** | `[0.3, 1.0]` | `0` | `0.00000` | — | — | — | — | `0.000000` | — | `0.000000` |
| **Total / Weighted Sum** | `[0.0, 1.0]` | **`4,095`** | **`1.00000`** | **`0.063392`** | **`0.063248`** | **`-0.000144`** | — | **`0.000500`** | — | **`0.004466`** |

1. **7 of 10 Equal-Width Bins Are Completely Empty:** Because DiaBD prevalence is `6.3248%`, Platt-calibrated probabilities span `[0.0158, 0.2224]`. Thus, `99.71%` (`4,083 / 4,095`) of observations fall into just **two bins** (`Bin 1` and `Bin 2`), and `12` rows fall into `Bin 3`.
2. **Near-Zero Sample Bin Residuals vs. Binomial Resampling Noise Floor:** In the observed sample, nested Platt calibration aligns $\bar{y}_1 - \bar{p}_1 = +0.000169$ and $\bar{y}_2 - \bar{p}_2 = +0.000485$, yielding $\widehat{\text{ECE}}_{10} = 0.000500$. However, in every bootstrap resample $(y^*, p^*)$ drawn with replacement from $(y, p)$, the resampled bin prevalence $\bar{y}^*_b$ fluctuates around $\bar{y}_b$ with Binomial standard error $\sigma_b = \sqrt{\bar{y}_b(1-\bar{y}_b)/n_b}$ (`0.00360` in Bin 1; `0.01161` in Bin 2; `0.10758` in Bin 3).
3. **Jensen's Inequality on the Convex $L_1$ Absolute-Value Operator $|\cdot|$:**
   Because ECE applies the non-differentiable convex absolute-value operator $|\bar{y}^*_b - \bar{p}^*_b|$, zero-mean Gaussian/Binomial resampling deviations $Z_b = (\bar{y}^*_b - \bar{p}^*_b) - (\bar{y}_b - \bar{p}_b) \sim \mathcal{N}(0, \sigma_b^2)$ are **folded onto $(0, \infty)$**. By the expectation of a folded normal distribution ($\mathbb{E}[|Z_b|] = \sqrt{2/\pi}\,\sigma_b \approx 0.7979\,\sigma_b$), when $|\bar{y}_b - \bar{p}_b| \ll \sigma_b$:
   $$\mathbb{E}^*\!\left[\widehat{\text{ECE}}^*_{10}\right] \approx \sum_{b=1}^{3} w_b \sqrt{\frac{2}{\pi}}\,\sigma_b = 0.7846(0.002875) + 0.2125(0.009262) + 0.0029(0.085839) = \mathbf{0.004466}$$
   Notice that the theoretical folded-normal noise floor (**`0.004466`**) matches the observed 2,000-resample bootstrap mean (**`0.004516`**) to within `0.00005`!
4. **Control Proof (Removing the $|\cdot|$ Folding Operator):**
   When we evaluate the **signed (unfolded) calibration-in-the-large** ($\bar{p} - \bar{y} = +0.000144$) on the exact same 2,000 bootstrap resamples (`ece_consistency_audit.csv` row 7), the bootstrap mean is `+0.000172`, the 95% percentile CI is `[-0.007172, +0.007386]`, and the sample point estimate (`+0.000144`) sits at the **`49.50th` percentile** — right in the center of the bootstrap interval! Similarly, switching to **10 equal-frequency decile bins** (`n = 409–410` per bin, row 6) populates all 10 bins (`point estimate = 0.008703`, `95% CI = [0.007462, 0.018767]`, `7.65th` percentile), where the bootstrap mean (`0.012589`) is still shifted upward by the 10-bin folded-normal noise floor (`0.008793`).
5. **Audit A Resolution & Statistical Rule:**
   - The apparent discrepancy between `0.0005` and `[0.0010, 0.0096]` is **completely resolved**: it is not a code bug or data mismatch, but the mathematically inevitable **folded-normal upward bootstrap bias of plugin $L_1$ ECE when sample bin residuals lie below the $\mathcal{O}(1/\sqrt{n_b})$ Binomial noise floor** (Bröcker & Smith, 2007; Vaicenavicius et al., 2019).
   - Consequently, **naive percentile bootstrap confidence intervals on plugin $L_1$ ECE must not be used for formal statistical inference**. Calibration quality claims must be anchored on proper scoring rules and smooth parametric calibration metrics: **Brier Score (`0.05688`, 95% CI `[0.05079, 0.06287]`), Brier Skill Score (`+3.99%`, 95% CI `[+2.70%, +5.19%]`), Signed Calibration-in-the-Large (`+0.00014`, 95% CI `[-0.0072, +0.0074]`), and Cox Calibration Intercept (`-0.0025`, 95% CI `[-0.1379, +0.1190]`) & Slope (`1.1081`, 95% CI `[0.9317, 1.3071]`)**.

---

### 3.2 Audit B — Repeated Cross-Validation Inference & Paired 7F vs. 8F Comparison

Full numerical outputs are stored in [`cv_inference_audit.csv`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/cv_inference_audit.csv) and plotted in Panel B of [`figures/phase14_audit_diagnostics.svg`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/figures/phase14_audit_diagnostics.svg).

#### B.1 Exact Cross-Fold Overlap & Violation of Independence in `5x5` `RepeatedStratifiedKFold`
Across the 25 outer splits of `RepeatedStratifiedKFold(n_splits=5, n_repeats=5, random_state=42)` on $N = 4,095$ training participants (`3,276` training rows and `819` validation rows per split):
- **Within-Repeat Training Overlap (`10` fold pairs per repeat $\times$ `5` repeats = `50` pairs):** Every pair of folds inside the same 5-fold repeat shares exactly **$3/4 = \mathbf{75.00\%}$ (`2,457 / 3,276` rows)** of their training sets.
- **Between-Repeat Training Overlap (`250` fold pairs across different repeats):** Any two folds from different repeats share an average of **`80.00%` (`~2,621 / 3,276` rows)** of their training sets.
- **Between-Repeat Validation Overlap (`250` fold pairs across different repeats):** Any two validation folds from different repeats share an average of **`20.00%` (`~163.8 / 819` rows)** of their validation sets. Every participant is evaluated **5 times** across the 25 folds.
- **Inferential Consequence:** Because the 25 fold-level paired differences $\Delta_{r,k} = M_{r,k}(7\text{F}) - M_{r,k}(8\text{F})$ share both training models and validation participants, they exhibit positive cross-fold correlation (Bengio & Grandvalet, 2004; Nadeau & Bengio, 2003) and violate the mutual independence assumption of the Wilcoxon signed-rank test. Furthermore, a large $p$-value ($p > 0.05$) under a null hypothesis of zero difference ($H_0: \Delta = 0$) **never establishes equivalence**.

#### B.2 Descriptive Fold-Level & Observation-Level Paired Bootstrap Summary (`7F minus 8F`)

| Metric | 25-Fold Mean ± SD (`8F`) | 25-Fold Mean ± SD (`7F`) | Paired Fold Diff Mean ± SD (`7F - 8F`) | Paired Fold Diff Median (`IQR`) | Paired Fold Diff `[Min, Max]` | 5-Repeat Mean Diff ± SD | Pooled $N=4,095$ Point (`8F` vs. `7F`) | Pooled Paired Diff (`95% Bootstrap CI`) | Exploratory 25-Fold Wilcoxon $p$ | Inferential Validity Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **ROC-AUC** | `0.71804 ± 0.03291` | `0.71763 ± 0.03273` | `-0.00041 ± 0.00284` | `-0.00092` (`0.00293`) | `[-0.00652, +0.00672]` | `-0.00041 ± 0.00132` | `0.72000` vs. `0.71942` | `-0.00057` (`[-0.00193, +0.00084]`) | `0.3957` | **Descriptive Exploratory Only (Non-Independent Folds)** |
| **PR-AUC (AP)** | `0.15195 ± 0.02130` | `0.15197 ± 0.02071` | `+0.00002 ± 0.00751` | `+0.00007` (`0.00855`) | `[-0.01376, +0.01953]` | `+0.00002 ± 0.00356` | `0.14073` vs. `0.14086` | `+0.00013` (`[-0.00254, +0.00317]`) | `0.8532` | **Descriptive Exploratory Only (Non-Independent Folds)** |
| **Calibrated Brier** | `0.05696 ± 0.00088` | `0.05696 ± 0.00088` | `+0.000003 ± 0.000058` | `+0.000012` (`0.000059`) | `[-0.000180, +0.000103]` | `+0.000003 ± 0.000025` | `0.05688` vs. `0.05688` | `+0.000002` (`[-0.000022, +0.000024]`) | `0.5602` | **Descriptive Exploratory Only (Non-Independent Folds)** |
| **Sensitivity (`0.51`)** | `0.63409 ± 0.05789` | `0.63409 ± 0.06252` | `0.00000 ± 0.02430` | `0.00000` (`0.03846`) | `[-0.03922, +0.05769]` | `0.00000 ± 0.01449` | `0.63320` vs. `0.63707` | `+0.00386` (`[0.00000, +0.01240]`) | `0.7970` | **Descriptive Exploratory Only (Non-Independent Folds)** |
| **Specificity (`0.51`)** | `0.70532 ± 0.02120` | `0.70334 ± 0.02095` | `-0.00198 ± 0.00742` | `0.00000` (`0.01042`) | `[-0.01695, +0.00913]` | `-0.00198 ± 0.00296` | `0.70985` vs. `0.70620` | `-0.00365` (`[-0.00707, -0.00052]`) | `0.3217` | **Descriptive Exploratory Only (Non-Independent Folds)** |

#### B.3 Mandatory Scientific Conclusion for 7-Feature vs. 8-Feature Comparison
> **`No statistically reliable performance difference was demonstrated under the available evaluation design. This does not establish equivalence or prove that the two feature sets perform identically.`**

*(The primary rationale for excluding `family_diabetes` in the `D1_7F` research candidate remains **structural schema compatibility**: `family_diabetes` is absent across all 425 variables of WHO STEPS 2018 and absent in BDHS 2022, not a claim of formal statistical bioequivalence.)*

---

### 3.3 Audit C — Threshold Provenance, Probability Tiers & Score-Distribution Transferability

Full provenance records are stored in [`threshold_provenance_audit.csv`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/threshold_provenance_audit.csv), and full 11-way distribution comparisons are stored in [`score_distribution_comparison.csv`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/score_distribution_comparison.csv) and plotted in Panel C of [`figures/phase14_audit_diagnostics.svg`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/figures/phase14_audit_diagnostics.svg).

#### C.1 Four-Way Conceptual & Mathematical Separation of Score Types and Thresholds
1. **Uncalibrated XGBoost Decision Scores (`[0.036, 0.863]`, mean `~0.379`):** Loss-reweighted (`scale_pos_weight = 14.8108`) tree ensemble outputs that artificially inflate scores by ~6× above the `6.32%` base prevalence to facilitate high-recall ranking. They are **not probabilities**.
2. **Calibrated Probability Estimates (`[0.0158, 0.2224]` in `5x5` OOF, mean `0.0634`):** Cross-fitted Platt sigmoid outputs whose expected value aligns with the `6.3248%` sample event rate.
3. **Classification Thresholds (Statistical Operating Cutoffs):** Numerical cutoffs applied to a specific score scale during internal cross-validation todichotomize predictions into confusion matrices (`TP, FP, FN, TN`). A classification threshold on uncalibrated scores (`0.51` or `0.50`) is completely invalid on calibrated probabilities (`0/259` TP).
4. **Clinical Action Thresholds:** Medically validated decision boundaries justifying confirmatory diagnostic testing (e.g., laboratory venous FPG/$\text{HbA}_{1\text{c}}$) or physician referral based on formal health-economic utility, resource capacity, and prospective external clinical trials. **Zero thresholds in this repository are validated clinical action thresholds.**

#### C.2 Mandatory Governance Status of Thresholds and Exploratory Probability Tiers
- **`0.51` Status:**
  > **`0.51 = INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F — NOT A CLINICAL THRESHOLD`**
  *(Production cutoff `0.51` on the 8-feature production `bd_diabetes.joblib` service remains strictly untouched.)*
- **Proposed Calibrated Probability Tiers (`0.05`, `0.0632`, `0.08`, and grid points `0.04..0.30`) Status:**
  > **`EXPLORATORY ONLY — NOT CLINICALLY VALIDATED — NOT FOR DEPLOYMENT`**
  - Specifically: (i) sample prevalence (`0.0632` = `6.32%` in DiaBD convenience camps) is a statistical base-rate anchor, **not** an optimal clinical referral threshold; (ii) `0.05` (`5.0%`) and `0.08` (`8.0%`) were derived from exploratory internal DiaBD sensitivity/specificity trade-offs without confirmatory laboratory cost-effectiveness or prospective outcome data; and (iii) no probability tier may be interpreted as a clinical diagnosis or treatment recommendation.

#### C.3 Score-Distribution Transferability: Pure OOF vs. Full-Training Model vs. Locked Test Set

| Score ID | Score Scale & Extraction Mode | Cohort ($N$, Pos) | Genuinely OOF / Out-of-Sample? | Mean ± SD | Median (`IQR: Q25–Q75`) | `[Min, Max]` | Count (`%`) $\ge 0.05$ (`TP`) | Count (`%`) $\ge 0.0632$ (`TP`) | Count (`%`) $\ge 0.08$ (`TP`) | Count (`%`) $\ge 0.51$ (`TP`) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`UNCAL_01`** | **Pure `5x5` OOF Uncalibrated** (25 outer folds) | Train (`4,095`, `259`) | **YES (Pure OOF)** | `0.3787 ± 0.2129` | `0.3530` (`0.1834–0.5633`) | `[0.0402, 0.8546]` | `4,090` (`99.88%`, `256`) | `4,074` (`99.49%`, `256`) | `3,999` (`97.66%`, `255`) | **`1,292` (`31.55%`, `165`)** |
| **`UNCAL_02`** | **Pure `1x5` OOF Uncalibrated** (`v2` splits) | Train (`4,095`, `259`) | **YES (Pure OOF)** | `0.3776 ± 0.2168` | `0.3543` (`0.1767–0.5655`) | `[0.0223, 0.8627]` | `4,062` (`99.19%`, `257`) | `4,019` (`98.14%`, `256`) | `3,908` (`95.43%`, `253`) | **`1,276` (`31.16%`, `167`)** |
| **`UNCAL_03`** | **Full 100%-Train Uncalibrated Evaluated IN-SAMPLE** | Train (`4,095`, `259`) | **NO (100% In-Sample Overfit)** | `0.3879 ± 0.2155` | `0.3730` (`0.1919–0.5733`) | `[0.0355, 0.8528]` | `4,086` (`99.78%`, `259`) | `4,063` (`99.22%`, `259`) | `3,971` (`96.97%`, `259`) | **`1,329` (`32.45%`, `208`)** |
| **`UNCAL_04`** | **Bagged 5-Fold (`80%`) Uncalibrated on `x7_train`** | Train (`4,095`, `259`) | **NO (80/20 In-Sample Mixture)** | `0.3781 ± 0.2122` | `0.3543` (`0.1834–0.5607`) | `[0.0482, 0.8572]` | `4,094` (`99.98%`, `259`) | `4,087` (`99.80%`, `259`) | `4,011` (`97.95%`, `259`) | **`1,283` (`31.33%`, `205`)** |
| **`UNCAL_05`** | **Full 100%-Train Uncalibrated on Locked Test** | Test (`1,024`, `65`) | **YES (Out-of-Sample Test)** | `0.3882 ± 0.2136` | `0.3690` (`0.2054–0.5740`) | `[0.0357, 0.8506]` | `1,022` (`99.80%`, `65`) | `1,019` (`99.51%`, `65`) | `1,001` (`97.75%`, `65`) | **`323` (`31.54%`, `37`)** |
| **`CAL_01`** | **Pure `5x5` OOF Platt-Calibrated** (`Seed +300`) | Train (`4,095`, `259`) | **YES (Pure OOF)** | `0.0634 ± 0.0447` | `0.0464` (`0.0266–0.0910`) | `[0.0158, 0.2224]` | `1,942` (`47.42%`, `206`) | `1,587` (`38.75%`, `188`) | `1,228` (`29.99%`, `161`) | **`0` (`0.00%`, `0`)** |
| **`CAL_03`** | **Full-Train `v2` 5-Fold Calibrated on `x7_train`** | Train (`4,095`, `259`) | **NO (80/20 In-Sample Mixture)** | `0.0640 ± 0.0471` | `0.0463` (`0.0253–0.0931`) | `[0.0157, 0.2352]` | `1,919` (`46.86%`, `235`) | `1,578` (`38.53%`, `220`) | `1,256` (`30.67%`, `202`) | **`0` (`0.00%`, `0`)** |
| **`CAL_04`** | **Frozen `v1` 5-Fold Calibrated on `x7_train`** | Train (`4,095`, `259`) | **NO (80/20 In-Sample Mixture)** | `0.0633 ± 0.0482` | `0.0440` (`0.0239–0.0935`) | `[0.0145, 0.2321]` | `1,876` (`45.81%`, `233`) | `1,537` (`37.53%`, `216`) | `1,240` (`30.28%`, `198`) | **`0` (`0.00%`, `0`)** |
| **`CAL_05`** | **Full-Train `v2` 5-Fold Calibrated on Locked Test** | Test (`1,024`, `65`) | **YES (Out-of-Sample Test)** | `0.0638 ± 0.0471` | `0.0452` (`0.0259–0.0925`) | `[0.0159, 0.2306]` | `468` (`45.70%`, `46`) | `384` (`37.50%`, `41`) | `307` (`29.98%`, `36`) | **`0` (`0.00%`, `0`)** |

#### C.4 Transferability Conclusions
1. **In-Sample Full-Training Predictions Are Non-Exchangeable With OOF Predictions:** When the standalone 100%-train uncalibrated model (`UNCAL_03`) or the 5-fold `CalibratedClassifierCV` (`CAL_03`, `CAL_04`) is evaluated **on its own training rows (`x7_train`, $N = 4,095$)**, tree memorization of positive training cases artificially inflates true-positive detections (e.g., at `0.51` on `UNCAL_03`, in-sample sensitivity jumps to `208 / 259 = 80.31%` vs. `165 / 259 = 63.71%` in pure `5x5` OOF `UNCAL_01`; at `0.08` on `CAL_03`, in-sample sensitivity jumps to `202 / 259 = 77.99%` vs. `161 / 259 = 62.16%` in pure `5x5` OOF `CAL_01`, with two-sample Kolmogorov-Smirnov $D = 0.0574, p = 2.76 \times 10^{-6}$). **In-sample training predictions must never be used to select or validate thresholds.**
2. **Pure Out-of-Fold (`5x5` OOF) Tracks Unseen Out-of-Sample (`N = 1,024` Locked Test) Marginal Crossing Rates Within Internal DiaBD:** Comparing pure `5x5` OOF (`N = 4,095`) against unseen out-of-sample locked test predictions (`N = 1,024`) shows closely aligned marginal threshold-crossing rates (`UNCAL_01` `31.55% >= 0.51` vs. `UNCAL_05` `31.54% >= 0.51`, KS $D = 0.0408, p = 0.1266$; `CAL_01` `47.42% / 38.75% / 29.99%` at `0.05 / 0.0632 / 0.08` vs. `CAL_05` `45.70% / 37.50% / 29.98%`).
3. **Why No External Threshold Transferability Claim Can Be Made:** Because a standalone 100%-training model cannot be Platt-calibrated without either an internal 5-fold CV ensemble (`CalibratedClassifierCV`) or a dedicated calibration holdout set, and because **no external Bangladesh dataset (STEPS 2018 or BDHS 2022) has been scored**, internal DiaBD OOF-to-test distributional alignment does **not** prove threshold transferability to external Bangladesh populations where prevalence, fasting protocols, and age distributions differ.

---

### 3.4 Audit D — Final Reproducibility & Cryptographic Integrity Verification

All 16 deterministic reproduction checks in [`reproducibility_audit.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/reproducibility_audit.json) passed (`all_reproduction_checks_passed = True`):
- **Dataset & Partition Counts:** `DiaBD` raw `5,288` rows (`SHA-256: d9f868c9ce8eefe545294156ed1626f60fdb33f507f9ca021fd34fa4b575741a`) $\rightarrow$ cleaned `5,119` rows (`324` positives) $\rightarrow$ training `4,095` rows (`259` positives, `3,836` negatives) and disjoint locked test `1,024` rows (`65` positives, `959` negatives).
- **Exact `5x5` Nested OOF Reproduction (`D1_7F`, Seed `+300`, `XGBClassifier(n_jobs=4)`):**
  - Uncalibrated `ROC-AUC = 0.7194`, `PR-AUC = 0.1409`, Confusion Matrix at `0.51`: `TN = 2,709, FP = 1,127, FN = 94, TP = 165` (`Sensitivity = 0.6371`, `Specificity = 0.7062`).
  - Platt-Calibrated `ROC-AUC = 0.7205` (`95% CI: [0.6894, 0.7519]`), `PR-AUC = 0.1408` (`[0.1165, 0.1743]`), `Brier = 0.05688` (`[0.05079, 0.06287]`), `BSS = +3.99%` (`[+2.70%, +5.19%]`), `10-bin ECE = 0.0005` (`0.000500`), `Cox Intercept = -0.0025` (`[-0.1379, +0.1190]`), `Cox Slope = 1.1081` (`[0.9317, 1.3071]`).
- **Exact `1x5` Sorted-Index OOF Reproduction (`Phase 11/12` `EXTERNAL_VALIDATION_METRICS.csv` Row 1):**
  - Confusion Matrix at `0.51`: `TN = 2,690, FP = 1,146, FN = 96, TP = 163` (`Sensitivity = 0.6293`, `Specificity = 0.7013`), `Brier = 0.05677`, `Cox Intercept = -0.0040`, `Cox Slope = 1.1568` (`LogisticRegression(C=1e6, solver="lbfgs")`) / `1.1565` (unpenalized exact Newton-Raphson MLE).
- **OpenMP Thread-Count Reproducibility Note Documented:** In `XGBoost 3.4.1` (`tree_method="hist"`), multi-threaded floating-point gradient histogram summation with `n_jobs=4` (used in Phase 13) vs. single-threaded `n_jobs=1` shifts pooled `5x5` OOF uncalibrated `ROC-AUC` by `0.0011` (`0.7194` vs. `0.7183`) and `10-bin ECE` by `0.0002` (`0.000500` vs. `0.000303`). Both thread configurations are now explicitly documented in `reproducibility_audit.json`.

---

## 4. Mandatory Ethical, Epidemiological & Clinical Limitations (Research Freeze Baseline)

All interpretations of the TriNexus – VitaGuard AI research baseline are bound by the following ten non-negotiable scientific limitations:

1. **Small, Imbalanced Convenience Cohort (`DiaBD`):** DiaBD contains only `5,119` cleaned observations and `324` positive diabetic cases (`259` in training, `65` in locked test) collected from non-probability community health camps across 63 unions (`71.4%` female), not a nationally representative probability sample.
2. **Label Compatibility Problems With Fasting Venous Glucose Definitions:** In cleaned DiaBD, `80 / 324` (`24.69%`) of `diabetic == Yes` rows have point-of-care `glucose < 7.0 mmol/L` (treated/known diabetics), while `2,239 / 4,795` (`46.69%`) of `diabetic == No` rows have `glucose >= 7.0 mmol/L` (non-fasting daytime camp fingersticks), and per-row fasting duration, medication, prior diagnosis, and pregnancy status are unrecorded.
3. **Restricted External Microdata Not Currently Available:** Neither WHO STEPS 2018 (`BGD_2018_STEPS_v01`) nor Bangladesh DHS 2022 (`BDHS 2022` `BDPR81FL`) participant-level microdata files are present locally (`BLOCKED_PENDING_AUTHORIZED_MICRODATA`).
4. **No Independent Bangladesh External Validation Completed:** Every executed metric in this repository is an internal DiaBD cross-validation or internal DiaBD locked holdout result. Zero external validation on an independent Bangladesh cohort has been completed.
5. **Low Sensitivity in Younger Adults (`< 40` Years):** At the inherited `0.51` uncalibrated cutoff, sensitivity is **`0.00%` (`0/8`, `INSUFFICIENT EVIDENCE`) in ages `21–30`** and only **`33.33%` (`15/45`, 95% Wilson CI `[21.36%, 47.93%]`) in ages `31–40`**, missing two-thirds of young adults with diabetes due to the steep age weight of the model.
6. **No Adjudicated Bangladesh Cardiovascular Outcome Dataset Available:** Neither WHO STEPS 2018 nor BDHS 2022 contains coronary angiography, adjudicated myocardial infarction, or longitudinal stroke outcomes.
7. **Historical US Referral Cohort (`Cleveland`):** The 13-feature cardiovascular pathway (`N = 297`) is trained on the historical 1988 Cleveland Clinic catheterization referral cohort and depends heavily on hospital stress-test and fluoroscopy variables (`ca`, `thal`, `oldpeak`, `cp`, `exang`).
8. **Historical Pima Cohort (`Phoenix, Arizona`):** The 8-feature Pima diabetes pathway (`N = 768`) is trained on a historical cohort of Pima Indian women aged $\ge 21$ from the Phoenix area and includes a 2-hour oral glucose tolerance test (`Glucose`).
9. **WHO South Asia Charts Are Deterministic Lookup Tools:** The WHO South Asia 10-year CVD risk pathway is a deterministic epidemiological lookup table, not a trained or calibrated machine learning model.
10. **Anthropometric Limitation of BMI Alone in South Asians:** BMI alone (`weight / height^2`) cannot establish visceral adiposity, central abdominal obesity, or the South Asian "thin-fat" metabolic phenotype (which requires waist circumference, waist-to-height ratio, or body composition assessment absent in DiaBD).

> [!CAUTION]
> **Clinical & Governance Prohibition:**
> VitaGuard AI is **NOT** clinically validated, **NOT** medically approved, **NOT** a diagnostic device, and **NOT** ready for autonomous clinical deployment.
> **Governance Status:** **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**

---

## 5. Final Phase 14 Status Classification

$$\boxed{\textbf{FINAL PHASE 14 STATUS: PASS WITH LIMITATIONS}}$$

- **Justification for `PASS WITH LIMITATIONS`:** All four statistical audits (`Audit A` ECE folded-normal bootstrap bias, `Audit B` repeated-CV fold dependence and non-equivalence, `Audit C` threshold provenance and OOF vs. full-training distribution transferability, and `Audit D` deterministic metric and cryptographic reproducibility) are **completely resolved, reproducible from code, and verified by `10 / 10` passing Phase 14 and production readiness tests** (`36 / 38` including read-only legacy Phase 11–13 suites) with zero modifications to production models, APIs, frontend, or `backend/vitaguard.db`. The classification retains **`WITH LIMITATIONS`** to transparently reflect the unexecuted external STEPS 2018 / BDHS 2022 microdata gate, the inherited non-clinical `0.51` cutoff, the DiaBD camp-label phenotype mismatch, and low sensitivity in adults under age 40.
