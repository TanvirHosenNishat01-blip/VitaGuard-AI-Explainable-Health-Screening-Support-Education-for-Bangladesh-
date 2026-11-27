# Bangladesh External Validation & Conditional Pooled Experiment Protocol (`Sections 6–9`)

**Status:** `PRE-REGISTERED FOUR-STAGE VALIDATION PROTOCOL`  
**Executable Harmonizer & Validator:** `scripts/phase11_bangladesh_dataset_audit_and_harmonization.py`  
**Pre-Positioned Research Artifact:** `models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` (`SHA-256: f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d`)

---

## 1. Completed Stage A — DiaBD Harmonized Schema & Fine-Grained Age Baseline (`In-Repository Evidence`)

Before touching any external cohort, we tested on DiaBD's training partition (`n = 4,095`, locked test `n = 1,024` untouched) whether dropping `family_diabetes` (which is **absent** in both `STEPS 2018` and `BDHS 2022`) degrades performance (`validation/bangladesh_7f_vs_8f_harmonization_ablation.csv`):

| DiaBD Subset (`5×5` Outer OOF) | Model & Schema | Sens (`0.51`) | Spec (`0.51`) | PPV | `ROC-AUC` | `PR-AUC (AP)` | Paired `ΔPR-AUC` (`7F - 8F`) `[95% CI]` | Nested-Platt Brier *(Null)* | `BSS` |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: |
| **All Ages `21–80`** (`n=4,095`, `259` pos = `6.32%`) | `XGB` `8F` *(with family_diabetes)* | `62.93%` | `70.05%` | `12.42%` | `0.7213` | `0.1468` | `0.0000` *(Ref)* | `0.05677` *(`0.05925`)* | `+4.18%` |
| **All Ages `21–80`** (`n=4,095`, `259` pos = `6.32%`) | **`XGB` `7F` *(STEPS/BDHS Harmonized)*** | **`62.93%`** | **`70.13%`** | **`12.45%`** | **`0.7230`** | **`0.1474`** | **`+0.0006`** `[-0.0044, +0.0061]` | **`0.05677`** *(`0.05925`)* | **`+4.18%`** |
| **All Ages `21–80`** (`n=4,095`, `259` pos = `6.32%`) | `Spline GAM` `7F` *(Harmonized)* | `68.73%` | `65.30%` | `11.80%` | `0.7207` | `0.1475` | `-0.0002` `[-0.0011, +0.0006]` | `0.05681` *(`0.05925`)* | `+4.12%` |
| **STEPS Overlap `21–69`** (`n=3,855`, `239` pos = `6.20%`) | `XGB` `8F` *(with family_diabetes)* | `64.85%` | `70.77%` | `12.79%` | `0.7249` | `0.1457` | `0.0000` *(Ref)* | `0.05575` *(`0.05815`)* | `+4.14%` |
| **STEPS Overlap `21–69`** (`n=3,855`, `239` pos = `6.20%`) | **`XGB` `7F` *(STEPS/BDHS Harmonized)*** | **`64.02%`** | **`70.82%`** | **`12.67%`** | **`0.7260`** | **`0.1427`** | `-0.0030` `[-0.0097, +0.0031]` | **`0.05575`** *(`0.05815`)* | **`+4.14%`** |

### Section 9 Fine-Grained Age-Band Baseline (`validation/diabd_fine_grained_age_subgroup_audit.csv`, `n = 4,095` Train OOF)

| Subgroup | $n$ | Positives (`Prevalence`) | Evidence Status (`n>=30 & pos>=15`) | `C0` Sensitivity (`0.51`) `[Wilson 95% CI]` | Specificity | PPV | NPV | `8F PR-AUC` | `7F PR-AUC` |
| --- | ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| `Ages 18–20` | `0` | `0` (`—`) | **`NOT_IN_DIABD_AGE_RANGE`** | — | — | — | — | — | — |
| **`Ages 21–30`** *(within `18–30`)* | `622` | **`8` (`1.29%`)** | **`INSUFFICIENT EVIDENCE`** | *Unstable (`0 / 8` detected)* `[0.00%–32.44%]` | `100.00%` | `0.00%` | `98.71%` | *`<10 pos`* | *`<10 pos`* |
| **`Ages 31–40`** | `1,174` | `45` (`3.83%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | **`37.78%`** `[25.11%–52.37%]` | `87.42%` | `10.69%` | `97.24%` | `0.0821` | `0.0879` |
| `Ages 41–50` | `954` | `70` (`7.34%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `54.29%` `[42.70%–65.43%]` | `56.90%` | `9.07%` | `94.02%` | `0.1209` | `0.1226` |
| `Ages 51–60` | `802` | `84` (`10.47%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `83.33%` `[73.95%–89.80%]` | `48.05%` | `15.80%` | `96.10%` | `0.2061` | `0.2070` |
| `Ages 61–69` *(STEPS max)* | `303` | `32` (`10.56%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `78.12%` `[61.24%–88.98%]` | `47.23%` | `14.88%` | `94.81%` | `0.1933` | `0.1763` |
| `Ages 70–80` *(Outside STEPS)* | `240` | `20` (`8.33%`) | `SUFFICIENT_FOR_POINT_ESTIMATE` | `65.00%` `[43.29%–81.88%]` | `50.00%` | `10.57%` | `94.02%` | `0.1358` | `0.1410` |
| `Urban / Rural` & `Division` | — | — | **`NOT_AVAILABLE_IN_DIABD_CSV`** | — | — | — | — | — | — |

---

## 2. Stage B — `STEPS 2018` Independent External Evaluation Protocol *(Once WHO DUA Is Approved)*

1. **Zero-Tuning Rule:** Score the **frozen** `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` model (and uncalibrated `7F` score at `0.51`) **once** without refitting weights, selecting hyperparameters, or tuning thresholds on `bgd2018`.
2. **Deterministic Cleaning (`harmonize_steps_2018_dataframe`):**
   - Exclude pregnant women (`m8 == 1`), strip sentinel codes (`>= 777`) on `m4a–m6b` and `m11–m15`, compute `SBP = 0.5*(m5a+m6a)`, `DBP = 0.5*(m5b+m6b)`, `BMI = m12 / (m11/100)^2`, `pulse_pressure`, and `high_bp`.
   - Evaluate separately on **`Label L1` (Undiagnosed Fasting Hyperglycaemia: `b1 == 2`, `h7a != 1`, `h8/h9/b6 != 1`, `b5 >= 126 mg/dL`)** and **`Label L2` (Composite Prevalent Diabetes: `b5 >= 126 mg/dL OR h8 == 1 OR h9 == 1`)** across both `ages 21–69` (DiaBD overlap) and `ages 18–69` (full STEPS adult span).
3. **Unweighted vs. Survey-Weighted (`wstep3`) & Cluster-Bootstrap Reporting:**
   - Report **both unweighted sample metrics** and **Horvitz–Thompson `wstep3`-weighted population estimates** for prevalence, Sensitivity, Specificity, PPV, NPV, ROC-AUC, PR-AUC, Brier Score, Brier Skill Score (against `wstep3`-weighted prevalence baseline!), and Cox calibration intercept & slope.
   - Compute 95% confidence intervals via **PSU-cluster stratified bootstrap (`resampling the 495 PSUs with replacement within division×urban/rural strata`)** so within-PSU household/village correlation is respected!
4. **Subgroup Reporting (`Section 9`):** Report `18–30`, `31–40`, `41–50`, `51–60`, `61–69`, `Women vs Men`, `Urban vs Rural`, and all `8` Divisions (flagging any cell with `n < 30` or `positives < 15` as `INSUFFICIENT EVIDENCE`).

---

## 3. Stage C — `BDHS 2022` Second Independent Temporal Evaluation Protocol *(Once DHS Access Is Approved)*

1. **Subsample Gate:** Filter `BDPR81FL` strictly to eligible non-pregnant adults aged `18+` in the **selected biomarker subsample** with valid 2nd/3rd `UA-767F/FAC` BP readings, measured `height/weight`, and overnight-fasted `HemoCue` plasma-equivalent `FPG`.
2. **Temporal Drift & Calibration Intercept Audit:** Score the **exact same frozen `D1-7F` model** across `ages 21–80` (`and 18–30`), reporting unweighted and DHS biomarker-weighted (`weight / 10^6`) metrics with `674`-cluster (`hv001`) bootstrap 95% CIs on `Label L1` and `Label L2`. Quantify whether rising `2018 -> 2022` prevalence requires **intercept-only recalibration** (`updating alpha only, keeping slope = 1`).

---

## 4. Stage D — Rules for Separate STEPS Feature Development & Conditional Pooled Experiments

> **Immutable Validation Firewall:** The moment `STEPS 2018` is used to train a new model (`D1-Extended` with `waist m14` + `smokeless tobacco t12` + `GPAQ`, or `D-Pooled`), **`STEPS 2018` ceases to be an untouched external validation cohort for that new model!**

1. **Separate `STEPS 2018` Extended Feature Model (`Experiment B-Dev`):**
   - Use **`StratifiedGroupKFold(n_splits=5)` grouped by `psu`** (`never splitting a PSU across train and validation!`) to test whether `7F + waist_cm (m14) + WHtR (m14/m11) + smokeless_tobacco (t12) + smoking (t1) + GPAQ` improves `Label L1` outer-fold `PR-AUC` (`>= +0.010` paired cluster-bootstrap CI > 0) and `18–30` / `31–40` sensitivity over `7F` alone on the exact same STEPS PSUs.
2. **Conditional Pooled Development (`Experiment D-Pooled` — Only If Justified After Stages B & C):**
   - **Hold Out `BDHS 2022` Completely Untouched as Final Temporal External Validation!** Never pool all three datasets (`DiaBD + STEPS + BDHS`) into one CV table, because doing so destroys all independent external validation.
   - Harmonize `DiaBD Train (n = 4,095, ages 21–69)` + `STEPS 2018` on the common `7-feature` schema + `dataset_source` indicator, keeping DiaBD locked test (`n = 1,024`) untouched and grouping STEPS folds by `psu`.
   - Check **domain shift** first (propensity-to-belong-to-STEPS `ROC-AUC` and outcome prevalence gap: `DiaBD 6.3%` vs `STEPS ~8.3%`, plus single-reading camp BP vs 3-reading survey BP). Compare **(i) DiaBD-only `7F`**, **(ii) STEPS-only `7F`**, and **(iii) Pooled `DiaBD + STEPS 7F`** side-by-side on the **untouched `BDHS 2022` temporal cohort**. Promote nothing unless pooled training beats source-specific models with non-overlapping CIs.
