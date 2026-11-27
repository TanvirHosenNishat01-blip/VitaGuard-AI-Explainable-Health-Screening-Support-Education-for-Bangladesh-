# Track B — Waist Circumference & Lifestyle Feature Ablation Report (`Section 6`)

**Execution Status:** **`NOT EXECUTED ON STEPS MICRODATA — ACCESS PENDING`** (`WHO NCD Microdata Catalog 770 Licensed Access Undertaking Required`)  
**Codebook & Collinearity Pre-Audit Status:** **`COMPLETED ON OFFICIAL 425-VARIABLE DDI XML (DDI_BGD_2018_STEPS_v01_M)`**

> [!IMPORTANT]
> **Strict External Validation Boundary:**  
> 1. `BDHS 2022` (`FR386`) **did NOT collect waist circumference (`m14`), hip circumference (`m15`), GPAQ physical activity (`p1–p16b`), or adult dietary salt/fruit/vegetable intake (`d1–dx8`)**. Therefore, **no waist-extended or lifestyle-extended model trained on `STEPS 2018` can EVER be claimed as externally validated by `BDHS 2022`**.  
> 2. Because `BGD_2018_STEPS_v01` participant-level microdata (`bgd2018`) is gated behind WHO login and the 4-clause non-commercial/co-authorship undertaking, **zero empirical `ΔPR-AUC` or young-adult sensitivity improvement from waist circumference is claimed in this report**.

---

## 1. Official `STEPS 2018` (`bgd2018`) Candidate Feature Screening Matrix

Per Section 6 (*"Do not automatically include every feature. Check: Missingness, Measurement validity, Feature redundancy, Collinearity, Subgroup sample sizes, Potential confounding, Availability at prediction time"*), we audited every candidate variable against the official `425`-variable DDI XML (`N = 8,185` total; `N = 7,057` Step 3 venous FPG):

| Candidate Feature (`bgd2018` Code) | DDI Valid / Missing (`N = 8,185`) | Measurement Validity & Sentinel Trap | Redundancy & Collinearity Audit | Confounding & Reverse-Causation Risk | Available at Community Triage Time? | Inclusion Decision for Track B Ablation |
| --- | --- | --- | --- | --- | --- | --- |
| **1. Waist Circumference (`m14`, cm)** | `valid = 8,018`, `invd = 167` (`2.04%` missing) | Measured at midpoint between last palpable rib and iliac crest (`mean = 80.60 cm`). **Trap:** Contains **`max = 888` refusal sentinel** and `139` pregnant women (`m8 == 1`)! | Correlates strongly with `BMI` (`r ≈ 0.75–0.82`) and `hip m15`. If both `BMI`, `waist_cm`, and `WHtR` enter a linear model, VIF exceeds `5–10`. | Low in undiagnosed screening (`Label L1`), though severe untreated diabetes can cause catabolic weight/waist loss. | **YES** (requires only a `৳50` non-stretch fiberglass tape & basic privacy). | **INCLUDE in Ablation Arm B1 (`7F + waist_cm`)** |
| **2. Waist-to-Height Ratio (`whtr = m14 / m11`)** | `valid = 8,018` (prior to stripping `888` sentinels & `m8 == 1`) | Unitless central-obesity ratio (`cutoff >= 0.50`); cancels frame-size variation across sex and stature. | **Exact non-linear ratio of `m14` and `m11`** (collinear with `BMI = m12 / (m11/100)^2` and `waist_cm`). Test **replacing vs. supplementing** `waist_cm` under L2/monotonic regularization. | Low in undiagnosed `Label L1`. | **YES** (`height m11` is already measured for `BMI`, so `WHtR` adds zero extra measurement steps over `waist_cm`). | **INCLUDE in Ablation Arm B2 (`7F + WHtR`) & Arm B3 (`7F + waist_cm + WHtR`)** |
| **3. Hip Circumference / Waist-to-Hip Ratio (`m15`, `m14/m15`)** | `valid = 8,018` (`max = 888` sentinel) | Measured over maximum buttock circumference (`mean = 92.05 cm`). | Compounds measurement error of two tape readings; high collinearity with `BMI` and `waist_cm`. | Moderate cultural refusal / privacy barrier for women in rural/community outreach booths. | **LOW PRACTICAL FEASIBILITY** in public community triage booths. | **EXCLUDE from primary community model** (check only as secondary diagnostic in STEPS). |
| **4. Current Smoked Tobacco (`t1`, binary `1=yes / 2=no`)** | `valid = 8,185`, `invd = 0` (`1,923 = 23.5%` yes) | Self-reported current cigarette/bidi/hookah smoking. | Strongly confounded with **`sex`** in Bangladesh (`>95%` of smoked tobacco users are men!). | **Reverse causation in `Label L2`:** `825` patients were advised by doctors to quit smoking (`h20a == 1`). Must evaluate on **undiagnosed `Label L1`**! | **YES** (1-second verbal question). | **INCLUDE in Ablation Arm B4 (`7F + waist/WHtR + t1 + t12`)** |
| **5. Current Smokeless Tobacco (`t12`, binary `1=yes / 2=no`)** | `valid = 8,185`, `invd = 0` (`2,622 = 32.0%` yes: `zarda t14a`, `sadapata t14b`, `gul t14e`) | High prevalence across **both women and men** in Bangladesh (`32.0%` vs `23.5%` smoked). | Positively correlated with `age` and rural/lower-education strata (`c5`). | Areca nut / betel quid (`zarda`) is metabolically linked to glycaemia, **but** partially proxies older age & socioeconomic status. | **YES** (1-second culturally familiar question). | **INCLUDE in Ablation Arm B4 (`7F + waist/WHtR + t1 + t12`)** |
| **6. GPAQ Physical Activity & Sedentary Time (`p1–p16b`)** | `valid = 8,185` (`work p1–p6b`, `transport p7–p9b`, `leisure p10–p15b`, `sedentary p16a/b`) | **16-question multi-domain recall** (`vigorous work=2,173`, `moderate work=6,382`, `active transport=5,107`, `vigorous leisure=417`). | High subjective recall noise (`hours/day` self-report); occupational activity (`day labourers c8=8`) inversely proxies urban sedentary office/business wealth (`c8=3,4`). | **Confounding:** Rural manual laborers have high work METs and lower diabetes prevalence due to urban/wealth confounding; ill patients also reduce activity. | **POOR for rapid 60-second triage** (16 questions take 3–5 minutes); only a simplified **sedentary hours (`p16a`) / active work binary** is practical. | **RESTRICT to Arm B5 (`+ sedentary_hours p16a & low_pa_binary`)** — do not require full 16-item GPAQ in community UI. |

---

## 2. Pre-Registered PSU-Grouped Cross-Validation Design for Track B *(Once STEPS Microdata Is Authorized)*

To prevent optimistic overfitting or cluster leakage across households within the same village/mahalla:
1. **Identical Eligible Cohort:** Restrict to the exact same `Label L1` undiagnosed, non-pregnant (`m8 != 1`), `12h`-fasted (`b1 == 2`) participants aged `21–69` (and `18–69`) with non-sentinel `BMI`, `BP`, and `waist (m14 < 777)`.
2. **PSU-Cluster-Grouped Nested CV:** Use `StratifiedGroupKFold(n_splits=5)` grouped by **`psu` (`495` PSUs)** for both outer evaluation folds and inner hyperparameter/calibration folds so no PSU ever spans training and validation.
3. **Structured Ablation Sequence (Paired Comparisons Against Frozen & Re-Fitted `7F` Baseline on Identical Outer PSU Folds):**
   - **Arm B0 (Reference):** `7-Feature Non-Lab Baseline` (`age, sex, bmi, systolic_bp, diastolic_bp, pulse_pressure, high_bp`)
   - **Arm B1 (`+ Waist`):** `7F + waist_cm (m14)`
   - **Arm B2 (`+ WHtR`):** `7F + whtr (m14 / m11)`
   - **Arm B3 (`+ Waist + WHtR`):** `7F + waist_cm + whtr`
   - **Arm B4 (`+ Tobacco`):** `Arm B2/B3 + current_smoking (t1) + smokeless_tobacco (t12)`
   - **Arm B5 (`+ Simplified PA`):** `Arm B4 + sedentary_hours (p16a) + no_active_work_or_transport`
4. **Young-Adult (`18–30` & `31–40`) Sample-Size Guardrail:**
   - In `bgd2018`, `agerange` has `1,942` adults aged `18–29` and `3,505` aged `30–44`. After filtering to `Label L1` (`undiagnosed 12h-fasted Step 3`), if any young-adult cell (`e.g., 18–30` undiagnosed positives) has **`positives < 15`**, it must be labeled **`INSUFFICIENT EVIDENCE`**, and no claim of improved young-adult detection may be made unless paired PSU-cluster bootstrap 95% CIs on `ΔPR-AUC` and `ΔSensitivity` exclude zero.
