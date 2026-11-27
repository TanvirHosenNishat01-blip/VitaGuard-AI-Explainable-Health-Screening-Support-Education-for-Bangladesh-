# Bangladesh Young-Adult & Population Subgroup Validation Report (`Section 9`)

**In-Repository DiaBD 7-Feature & 8-Feature Subgroup Audit Status:** **`EXECUTED ON DIABD TRAINING 5-FOLD OOF (n = 4,095; LOCKED TEST n = 1,024 UNTOUCHED)`**  
**External STEPS 2018 & BDHS 2022 Subgroup Execution Status:** **`NOT EXECUTED — ACCESS PENDING`**

---

## 1. Pre-Specified Subgroup Governance Rules (`Section 9`)

1. **Minimum-Count Evidence Rule:** Any demographic cell with **`n < 30` or `positives < 15`** is flagged **`INSUFFICIENT EVIDENCE`**, and point sensitivity is suppressed or flagged as statistically unstable to prevent over-interpreting small-denominator proportions.
2. **Anti-Overfitting Rule for Ages `21–30` / `18–30`:** Models and thresholds must **never** be optimized around tiny young-adult positive counts (`8` positives in DiaBD `21–30`), and disparate age-specific thresholds are prohibited without independent external validation.
3. **No Unsupported Biological Phenotype Claims:** Weak BMI separation in young adults (`21–40` DiaBD training OOF `Cohen's d = 0.2301`) is reported strictly as an **empirical feature-overlap finding**. Because `diabd_raw.csv` contains no waist or body-composition data, no claim is made that DiaBD establishes visceral adiposity or a South Asian *"thin-fat"* phenotype.

---

## 2. Verified In-Repository `DiaBD` Fine-Grained Subgroup Performance (`D1_7F_Harmonized_XGB`, `n = 4,095` Train OOF)

All metrics below are computed on `5×5` outer out-of-fold predictions (`cutoff = 0.51` on uncalibrated base score; Brier/Cox on nested Platt probabilities; full table in `EXTERNAL_VALIDATION_METRICS.csv`):

| Predefined Subgroup | Eligible $n$ | Positives (`Prevalence`) | Evidence Status (`pos >= 15`) | Confusion Matrix (`TN, FP, FN, TP`) | Sensitivity `[Wilson 95% CI]` | Specificity `[Wilson 95% CI]` | PPV `[Wilson 95% CI]` | `ROC-AUC` `[Boot 95% CI]` | `PR-AUC (AP)` `[Boot 95% CI]` | Calibrated Brier (`BSS`) |
| --- | ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **`Ages 18–20`** *(in `18–30`)* | `0` | `0` (`—`) | **`NOT_IN_DIABD_AGE_RANGE`** | — | — | — | — | — | — | — |
| **`Ages 21–30`** *(in `18–30`)* | `622` | **`8` (`1.29%`)** | **`INSUFFICIENT EVIDENCE`** | `613, 1, 8, 0` | *Unstable (`0/8`)* `[0.00%–32.44%]` | `99.84%` `[99.08%–99.97%]` | `0.00%` `[0.00%–79.35%]` | *`<10 pos`* | *`<10 pos`* | `0.01291` |
| **`Ages 31–40`** | `1,174` | `45` (`3.83%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `988, 141, 30, 15` | **`33.33%`** `[21.36%–47.93%]` *(`37.78%` in `8F`)* | `87.51%` `[85.45%–89.31%]` | `9.62%` `[5.91%–15.26%]` | `0.6230` `[0.5266–0.7126]` | **`0.0879`** `[0.0555–0.1684]` | `0.03647` (`+2.70%`) |
| **`Ages 41–50`** | `954` | `70` (`7.34%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `504, 380, 31, 39` | `55.71%` `[44.08%–66.75%]` | `57.01%` `[53.73%–60.24%]` | `9.31%` `[6.88%–12.47%]` | `0.6523` `[0.5866–0.7184]` | `0.1226` `[0.0974–0.1679]` | `0.06670` (`+2.05%`) |
| **`Ages 51–60`** | `802` | `84` (`10.47%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `345, 373, 13, 71` | **`84.52%`** `[75.30%–90.73%]` | `48.05%` `[44.42%–51.71%]` | `15.99%` `[12.88%–19.69%]` | `0.7184` `[0.6651–0.7711]` | **`0.2070`** `[0.1688–0.2758]` | `0.08943` (`+6.35%`) |
| **`Ages 61–69`** *(STEPS max)* | `303` | `32` (`10.56%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `125, 146, 7, 25` | **`78.12%`** `[61.24%–88.98%]` | `46.13%` `[40.29%–52.07%]` | `14.62%` `[10.10%–20.69%]` | `0.6177` `[0.5141–0.7210]` | `0.1763` `[0.1226–0.3025]` | `0.09306` (`+3.31%`) |
| **`Ages 70–80`** *(Outside STEPS)* | `240` | `20` (`8.33%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `115, 105, 7, 13` | `65.00%` `[43.29%–81.88%]` | `52.27%` `[45.69%–58.78%]` | `11.02%` `[6.55%–17.94%]` | `0.6357` `[0.5214–0.7453]` | `0.1410` `[0.0963–0.2859]` | `0.07534` (`+1.89%`) |
| **`Sex: Female (0)`** | `2,850` | `166` (`5.82%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `1915, 769, 69, 97` | `58.43%` `[50.83%–65.66%]` | `71.35%` `[69.61%–73.03%]` | `11.20%` `[9.27%–13.48%]` | `0.7099` `[0.6701–0.7486]` | `0.1385` `[0.1127–0.1798]` | `0.05295` (`+3.52%`) |
| **`Sex: Male (1)`** | `1,245` | `93` (`7.47%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `775, 377, 27, 66` | `70.97%` `[61.06%–79.21%]` | `67.27%` `[64.51%–69.92%]` | `14.90%` `[11.88%–18.52%]` | `0.7419` `[0.6886–0.7932]` | `0.1753` `[0.1433–0.2335]` | `0.06552` (`+5.38%`) |

### Key Insights From the 10-Year Age Disaggregation
1. **Severe Age Gradient in Sensitivity vs. Specificity:** Because age is a primary driver of the non-lab screening index, the global `0.51` cutoff operates as a **high-specificity / low-sensitivity rule in young adults** (`99.84%` specificity / `0/8` detections in `21–30`; `87.51%` specificity / `33.33%` sensitivity in `31–40`) and transitions to a **high-sensitivity / moderate-specificity rule in older adults** (`84.52%` sensitivity / `48.05%` specificity in `51–60`; `78.12%` sensitivity / `46.13%` specificity in `61–69`).
2. **Age Confounding in Sex Comparison:** Women in DiaBD have a much younger age distribution (`49.0%` of women are aged `21–40` vs `32.1%` of men), which accounts for most of the overall sensitivity gap between women (`58.43%`) and men (`70.97%`).

---

## 3. External Subgroup Denominators Verified in `STEPS 2018` DDI (`Execution Pending Access`)

Once `bgd2018` microdata is accessed, subgroup validation will be run across the following verified Step 1/2 sample sizes (`from DDI_BGD_2018_STEPS_v01_M`, scaled to Step 3 `n = 7,057` via `wstep3`):
- **Age Design Strata (`agerange`):** `18–29 (n = 1,942)`, `30–44 (n = 3,505)`, `45–59 (n = 2,152)`, `60–69 (n = 586)` — refactored into exact `18–30, 31–40, 41–50, 51–60, 61–69` bands using continuous `age`.
- **Sex (`sex`):** `Women (n = 4,381)`, `Men (n = 3,804)`.
- **Urban / Rural (`urbanrural`):** `Rural (n = 4,183)`, `Urban (n = 4,002)`.
- **Administrative Division (`division`):** `Barisal (986)`, `Chittagong (1,053)`, `Dhaka (997)`, `Khulna (1,040)`, `Mymensingh (1,021)`, `Rajshahi (1,066)`, `Rangpur (1,009)`, `Sylhet (1,013)`.
- **Current Status:** **`NOT EXECUTED — ACCESS PENDING`**.
