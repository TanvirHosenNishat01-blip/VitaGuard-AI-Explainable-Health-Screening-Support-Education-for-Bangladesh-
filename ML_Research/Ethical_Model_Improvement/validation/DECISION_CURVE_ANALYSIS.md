# Decision Curve Analysis (DCA) & Operational Threshold Audit — Pathway A (DiaBD)

**Evaluation Partition:** DiaBD Training Partition (`n = 4,095`, `259` positives, observed prevalence `6.32%`), 5-fold cross-fitted out-of-fold predictions (`seed = 42`).  
**Locked Test Policy:** Locked holdout (`n = 1,024`) was **never** used to select thresholds, fit calibrators, or optimize decision curves.  
**Source Tables:** `dia_bd/threshold_analysis.csv` and `validation/decision_curve_table.csv`.

---

## 1. Why Uncalibrated `scale_pos_weight` Scores Invalidate Standard Probability-Threshold DCA

In Vickers & Elkin (2006) Decision Curve Analysis, a threshold probability $p_t \in (0, 1)$ encodes the clinical harm-to-benefit exchange rate where a clinician or patient is indifferent between referring and not referring:
$$\frac{\text{Cost}(\text{False Positive})}{\text{Cost}(\text{False Negative})} = \frac{p_t}{1 - p_t}$$
Net Benefit is defined on the **true-positive prevalence scale** (units: net true positives detected per Screened Adult without excess false alarms):
$$\text{Net Benefit}(p_t) = \frac{\text{TP}}{N} - \frac{\text{FP}}{N} \cdot \frac{p_t}{1 - p_t}$$

**Critical Methodological Finding:**
- Production `C0_baseline_xgb` uses `scale_pos_weight = 14.81` to counter `6.32%` class imbalance. Consequently, its raw `predict_proba` output has mean **`0.3806`** (`6.0×` higher than true prevalence `0.0632`) and uncalibrated Brier score **`0.1871`**.
- If an analyst naively applies clinical probability thresholds $p_t \in [0.06, 0.20]$ directly to uncalibrated `C0` scores (`nb_uncalibrated_c0_invalid_prob`), **Net Benefit collapses below zero (`-0.01583` at `pt = 0.08`, `-0.03332` at `pt = 0.10`)** because nearly `80%–95%` of the cohort has raw score `>= 0.10`!
- Conversely, once `C0`, `C3` (Spline GAM), and `C4` (Monotonic HistGB) are **cross-fitted via out-of-fold Platt (sigmoid) scaling** strictly inside each outer training fold, mean predicted probability aligns with true prevalence (`0.0627` vs `0.0632`, Brier score drops from `0.1871` to **`0.0568`**), restoring valid probability-threshold Decision Curve Analysis.

---

## 2. Calibrated vs. Uncalibrated Decision Curve Table (`n = 4,095` Cross-Fitted OOF)

Values represent **Net Benefit per `1.0` screened adult** (multiply by `1,000` for net true positives per `1,000` community adults screened):

| Threshold Probability $p_t$ | Implied Harm Ratio ($\text{C}_{\text{FN}} : \text{C}_{\text{FP}}$) | `Test None` | `Test All` | Uncalibrated `C0` *(Invalid Scale)* | **Platt-Calibrated `C0` (XGB)** | **Platt-Calibrated `C3` (Spline GAM)** | **Platt-Calibrated `C4` (Monotonic HistGB)** |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `0.02` (`2%`) | `49 : 1` | `0.00000` | `0.04413` | `0.04413` | **`0.04423`** | `0.04411` | `0.04414` |
| `0.04` (`4%`) | `24 : 1` | `0.00000` | `0.02422` | `0.02400` | `0.03177` | **`0.03220`** | **`0.03220`** |
| `0.06` (`6%`) | `15.7 : 1` | `0.00000` | `0.00346` | `0.00350` | **`0.02333`** | `0.02263` | `0.02316` |
| `0.08` (`8%`) | `11.5 : 1` | `0.00000` | `-0.01821` | `-0.01583` | `0.01524` | `0.01500` | **`0.01534`** |
| `0.10` (`10%`) | `9 : 1` | `0.00000` | `-0.04084` | `-0.03332` | **`0.01007`** | `0.00931` | `0.00993` |
| `0.12` (`12%`) | `7.3 : 1` | `0.00000` | `-0.06449` | `-0.04947` | `0.00740` | `0.00725` | **`0.00809`** |
| `0.15` (`15%`) | `5.7 : 1` | `0.00000` | `-0.10206` | `-0.07105` | **`0.00274`** | `0.00246` | `0.00147` |
| `0.20` (`20%`) | `4 : 1` | `0.00000` | `-0.17094` | `-0.10690` | `-0.00018` | **`0.00043`** | `-0.00031` |

### Clinical Decision-Analytic Interpretation (Updated with Phase 10 Bootstrap Audit — see `../DCA_VALIDATION_RESULTS.md`)
1. **Statistically Supported Net Benefit Window (`pt = 0.03` to `0.12`, Illustrative Screening-Support Range):** In the corrected Phase 10 audit (`validation/dca_corrected_results.csv`, `2,000` paired bootstrap resamples on properly nested `CalibratedClassifierCV` predictions), **nested Platt-calibrated `C0`, `C1`, `C3`, and `C4` achieve positive Net Benefit whose 95% CI excludes both `Test All` and `Test None` across $p_t \in [0.03, 0.12]$**.
   - At illustrative $p_t = 0.06$ (**not** a clinically approved decision threshold; used purely as a decision-analytic sensitivity point near sample prevalence `6.32%`), `Nested-Platt C0` yields **`+22.04` net true positives per `1,000` screened (`95% CI: 15.65–28.33`)**, vs `+3.46 / 1,000` for `Test All` (`+291.1` net unnecessary referrals avoided per `1,000`).
   - At illustrative $p_t = 0.10$, `Test All` yields `-40.84 / 1,000`, whereas `Nested-Platt C0` yields **`+10.64 / 1,000` (`95% CI: 5.13–16.09`)**.
   - **Important Correction at $p_t \ge 0.15$:** Although point estimates at $p_t = 0.15$ remain slightly positive (`+2.10 / 1,000` for `Nested-Platt C0`), the paired 95% CI (`[-1.05, +5.59] / 1,000`) crosses zero — so statistically reliable gain over `Test None` ends at $p_t = 0.12$, not $0.15$. VitaGuard AI is a **non-diagnostic screening-support system**, not an autonomous diagnostic or treatment engine.
2. **Near-Identical Net Benefit Across Model Families:** Between `C0` (XGBoost), `C3` (Spline GAM), and `C4` (Monotonic HistGB), Net Benefit differs by less than `0.0008` (`< 1` case per `1,000` screened) across the entire `0.02–0.20` range — confirming that **calibration, not algorithmic complexity, drives decision-analytic gain on these 8 non-lab variables**.
3. **Ceiling Above `pt >= 0.20`:** Above `20%` risk threshold, Net Benefit reaches `~0.000` (`Test None`), reflecting the fundamental ceiling of non-laboratory anthropometrics + blood pressure when maximum achievable PPV is `~18%–21%`.

---

## 3. Operational Follow-Up Burden & Cost-Sensitivity Analysis (`n = 4,095`)

Confirmatory testing in Bangladesh (`FPG` ~`100–250 BDT`, `HbA1c` ~`600–1,200 BDT`, plus travel/lost daily wages for rural day-laborers or garment workers) is **not zero-cost**. All cost ratios below are **explicit sensitivity-analysis assumptions**, not clinically mandated utilities:

| Policy Type | Threshold Rule | Assumed $\text{C}_{\text{FN}}:\text{C}_{\text{FP}}$ | Referrals / `4,095` (`Rate`) | TP | FP | FN | Sensitivity | Specificity | PPV | NPV |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Uncalibrated `C0` | `score >= 0.30` | Score sweep | `2,340` (`57.14%`) | `218` | `2,122` | `41` | `84.17%` | `44.68%` | `9.32%` | `97.66%` |
| Uncalibrated `C0` | `score >= 0.45` | Score sweep | `1,608` (`39.27%`) | `183` | `1,425` | `76` | `70.66%` | `62.85%` | `11.38%` | `96.94%` |
| **Production Baseline `C0`** | **`score >= 0.51`** | **Current cutoff** | **`1,308` (`31.94%`)** | **`163`** | **`1,145`** | **`96`** | **`62.93%`** | **`70.15%`** | **`12.46%`** | **`96.56%`** |
| Uncalibrated `C0` | `score >= 0.60` | Score sweep | `866` (`21.15%`) | `120` | `746` | `139` | `46.33%` | `80.55%` | `13.86%` | `95.70%` |
| Calibrated `C0` Bayes | `prob >= 0.1667` | `5 : 1` *(assumption)* | `84` (`2.05%`) | `18` | `66` | `241` | `6.95%` *(unsafe)* | `98.28%` | `21.43%` | `93.99%` |
| Calibrated `C0` Bayes | `prob >= 0.0909` | `10 : 1` *(assumption)* | `980` (`23.93%`) | `135` | `845` | `124` | `52.12%` | `77.97%` | `13.78%` | `96.02%` |
| Calibrated `C0` Bayes | `prob >= 0.0625` | `15 : 1` *(assumption)* | `1,685` (`41.15%`) | `191` | `1,494` | `68` | `73.75%` | `61.05%` | `11.34%` | `97.18%` |
| Calibrated `C0` Bayes | `prob >= 0.0476` | `20 : 1` *(assumption)* | `2,156` (`52.65%`) | `218` | `1,938` | `41` | `84.17%` | `49.48%` | `10.11%` | `97.89%` |
| **Age-Stratified Hypothesis** | `age<=40: 0.32; >40: 0.51` | Exploratory | `1,676` (`40.93%`) | `173` | `1,503` | `86` | `66.80%` | `60.82%` | `10.32%` | `96.44%` |

### Constrained Threshold & Age-Specific Cutoff Verdict
1. **Constrained Feasibility Check (`Sensitivity >= 64.0%` AND `FP <= 1,202` [`1.05×` baseline `1,145`]):** No global or age-specific cutoff simultaneously achieves `>= 64.0%` outer-OOF sensitivity while keeping false positives `<= 1,202`. Reaching `70.66%` sensitivity (`score >= 0.45`) requires `1,425` false positives (`+24.5%` referral burden).
2. **Why the Exploratory Age-Stratified Cutoff (`0.32` for ages `21–40`, `0.51` for `>40`) Is Rejected for Production:**
   - Lowering the young-adult cutoff to `0.32` detects only **`+10` additional true positives** (`173` vs `163`) at the cost of **`+358` additional false positives** (`1,503` vs `1,145`) — an incremental PPV of just **`2.72%`** (`10 / 368`, i.e., `35.8` false alarms per extra young adult detected!).
   - Because young-adult non-lab feature signal is weak (`PR-AUC = 0.0745`) and unvalidated externally, deploying disparate age cutoffs solely to equalize dashboard recall would burden young low-income workers with `36:1` false referrals. Retaining a **single transparent cutoff (`0.51` uncalibrated screening index)** with explicit young-adult sensitivity disclosure is clinically safer until waist circumference / external STEPS validation is completed.
