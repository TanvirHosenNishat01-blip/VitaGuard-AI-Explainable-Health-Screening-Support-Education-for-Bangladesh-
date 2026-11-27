# Dataset Decision Gates & Ten-Point Final Recommendations (`Sections 10 & 12`)

**Program:** TriNexus — VitaGuard AI (`ML_Research/Ethical_Model_Improvement/`)  
**Audit Date:** `2026-11-26`

---

## 1. Formal Dataset Decision Gate Assignments (`Section 10`)

Decision Key:
- **`A`** = Suitable for independent external validation *(once lawful DUA access is completed)*
- **`B`** = Suitable for separate research model development *(strictly partitioned from untouched external validation)*
- **`C`** = Suitable for descriptive epidemiology only
- **`D`** = Incompatible with current outcome or feature schema
- **`E`** = Access, licensing, or provenance unresolved *(blocks immediate model training / microdata execution today)*

| Candidate Dataset & Pathway | Operational Status **Today** (In-Workspace) | Technical & Scientific Classification **(Upon DUA Approval)** | Governing Evidence & Rationale |
| --- | --- | --- | --- |
| **1. Bangladesh WHO STEPS 2018 (`BGD_2018_STEPS_v01`) — Diabetes `Experiment D1`** | **`E`** *(Microdata behind WHO Licensed Access login; non-commercial + WHO pre-pub + coordinator co-authorship review pending)* | **`A` (for `7-Feature` Harmonized DiaBD External Validation, ages `21–69`)** & **`B` (for separate `Waist + WHtR + Tobacco + GPAQ` research model)** | Official `425`-variable DDI (`bgd2018`) confirms `8,185` national participants (`495` PSUs, `8` divisions, `7,057` lab venous FPG `b5`, `8,018` waist `m14`), `0/425` family history vars (solved via `7F` harmonization), and explicit diabetes med flags (`h7a, h8, h9`). |
| **2. Bangladesh WHO STEPS 2018 (`BGD_2018_STEPS_v01`) — Cardiovascular Pathway** | **`E`** *(Same WHO Licensed Access gate)* | **`C` (Descriptive Epidemiology & WHO Non-Lab vs. Lab Chart Concordance Only)** — **`D` for 10-year CVD Event Training** | `h17` (`859` prior MI/angina/stroke) is cross-sectional survivor prevalence with statin/BP-med reverse causation; cannot train a 10-year incident CVD event model. |
| **3. Bangladesh DHS 2022 (`BDHS 2022` / `FR386`) — Diabetes `Experiment D1`** | **`E`** *(Microdata behind DHS Program Registered Access approval)* | **`A` (Gold-Standard Temporal External Validation for `7-Feature` Non-Lab Diabetes Triage, ages `21–80`)** | Collected `4.5` years after STEPS (`June–Dec 2022`), `674` clusters, `~13,760` tested adults `18+` with 3-reading `UA-767F/FAC` BP, measured `BMI`, and fasted `HemoCue` plasma-equiv FPG. Lacks waist, lipids, GPAQ, CVD, and family history (`cannot` validate extended features). |
| **4. Bangladesh DHS 2022 (`BDHS 2022`) — Cardiovascular Pathway** | **`E`** *(Same DHS gate)* | **`C` (Descriptive Hypertension Prevalence & Treatment Cascade Only)** — **`D` for CVD Event Modeling** | No lipids, no prior MI/stroke history, and no prospective cardiovascular event follow-up. |
| **5. DiaBD (`Current In-Repo Baseline`, `n = 5,119` clean)** | **Verified In-Repo (`Baseline`)** *(Clinical redistribution license `E / UNVERIFIED`)* | **`B` (Internal Non-Lab Baseline & `7F` Harmonized Derivation)** | `5,119` clean rows (`4,095` train / `1,024` locked test); CSV lacks union/cluster IDs, survey weights, waist, and fasting/med flags. Cannot externally validate itself. |
| **6. CARRS South Asia Cohort (`NHLBI BioLINCC HLB01581717a`)** | **`E`** *(Requires IRB + NHLBI RMDA)* | **`B` (Separate South Asian 10-Year Incident CVD & Dual `FPG + HbA1c` Tier-2 Research)** | Urban India/Pakistan (`not` rural Bangladesh), but uniquely provides **prospective incident MI/stroke** and **paired venous `FPG + HbA1c`**. |
| **7. UCI Sylhet Diabetes Hospital (`n = 520`)** | Open UCI file | **`D` (Incompatible)** | `61.5%`-positive hospital symptom checklist lacking continuous BMI, SBP, DBP, and fasting glucose. |
| **8. Pabna Diabetes Hospital (`n = 465` women)** | Secondary summary in repo | **`D` & `E` (Incompatible & Unverified)** | Corrupted unit scales (`glucose 5–45`, `skinfold 29–406 mm`), women only; permanently refused for scoring. |

---

## 2. Ten Final Decisions With Explicit Confidence Levels (`Section 12`)

### 1. Which Bangladesh dataset is the best candidate?
- **Answer:** **Bangladesh WHO STEPS 2018 (`BGD_2018_STEPS_v01`)** is the **#1 overall scientific candidate**, paired with **BDHS 2022 (`FR386`)** as the **#1 temporal holdout validation cohort**. STEPS 2018 uniquely combines national `8`-division urban/rural probability sampling (`495` PSUs, `wstep1–wstep3`), **venous laboratory fasting glucose (`b5`, `n = 7,057`)**, 3-reading automated BP, **measured waist & hip circumference (`m14, m15`, `n = 8,018`)**, **venous lipids (`b8, b16, b17`)**, **smokeless + smoked tobacco (`t12, t1`)**, **GPAQ physical activity**, and explicit medication histories (`h8, h9, m7, h19`).
- **Confidence Level:** **`HIGH`** *(verified directly against all `425` variables in `DDI_BGD_2018_STEPS_v01_M` and `FR386`)*.

### 2. Can STEPS 2018 be used for independent DiaBD validation?
- **Answer:** **Yes — for the harmonized 7-feature non-laboratory DiaBD schema (`age, sex, bmi, systolic_bp, diastolic_bp, pulse_pressure, high_bp`) across ages `21–69`**, **once** authorized WHO NCD Microdata access is obtained under its 4 non-commercial/co-authorship conditions. It **cannot** directly validate the `8th` DiaBD feature (`family_diabetes`, which is absent across all `425` STEPS variables) or ages `70–80` (`outside STEPS universe`), and our DiaBD ablation (`bangladesh_7f_vs_8f_harmonization_ablation.csv`) proves dropping `family_diabetes` causes **zero** loss of DiaBD performance (`ROC-AUC 0.7230 vs 0.7213`, `ΔPR-AUC = +0.0006 [-0.0044, +0.0061]`).
- **Confidence Level:** **`HIGH`** *(schema & ablation verified; execution awaits DUA approval)*.

### 3. Can BDHS 2022 provide a second independent validation?
- **Answer:** **Yes — BDHS 2022 (`FR386`) is an ideal, genuinely independent temporal external validation cohort (`June–Dec 2022`, `674` clusters, `~13,760` biomarker-tested adults aged `18+`, covering DiaBD's full `21–80` age span)** for the **same 7-feature harmonized non-lab model**, conditional on DHS Program researcher approval and strict filtering to the `~1/4–1/6` biomarker household subsample. Methodological differences (capillary `HemoCue` plasma-equivalent `mmol/L` vs STEPS venous lab `mg/dL`, and substantially higher 2022 diabetes prevalence) must be explicitly modeled via calibration-intercept evaluation.
- **Confidence Level:** **`HIGH`**.

### 4. Which features are compatible with current DiaBD?
- **Answer:** **Seven of the eight** DiaBD Tier-1 inputs are compatible (`Classification A / B`) across `DiaBD`, `STEPS 2018`, and `BDHS 2022` after deterministic unit and protocol harmonization: **`age`**, **`sex`** (`exact 0/1 match in STEPS; recode 1/2 -> 1/0 in BDHS`), **`bmi`** (`from height cm / 100 and weight kg, excluding pregnancy & >=777 sentinels`), **`systolic_bp`** (`mean of Readings 2 & 3`), **`diastolic_bp`** (`mean of Readings 2 & 3`), **`pulse_pressure`** (`SBP - DBP`), and **`high_bp`** (`SBP >= 140 or DBP >= 90`). **`family_diabetes` is incompatible (`Classification E`)** because neither STEPS 2018 nor BDHS 2022 collected it.
- **Confidence Level:** **`HIGH`**.

### 5. What new features could improve Bangladesh-specific screening?
- **Answer:** In a **separate research pathway (`STEPS 2018` `Experiment D1-Extended`)**, the highest-priority candidates are **`waist_circumference_cm (m14)`** and **`waist_to_height_ratio (m14/m11)`** (to test whether central adiposity improves young-adult `18–40` detection where general BMI fails: `DiaBD 21–30` recall `0/8`, `31–40` recall `37.8%`), followed by **`smokeless_tobacco (t12: zarda/gul/sadapata, 32.0% prevalence)`**, **`current_smoking (t1)`**, and **`GPAQ physical activity / sedentary hours (p1–p16b)`**. However, **whether** these features produce a statistically meaningful `ΔPR-AUC` gain remains an **unproven empirical hypothesis** until `bgd2018` microdata is tested.
- **Confidence Level:** **`MODERATE`** *(strong clinical rationale & verified variable availability in STEPS 2018, but empirical `ΔPR-AUC` magnitude in Bangladesh young adults is not yet measured)*.

### 6. Which outcome definitions are defensible?
- **Answer:** Two **strictly separated** epidemiological labels (`DIABETES_LABEL_DEFINITION_PROTOCOL.md`):
  1. **`Label L1` (Primary Screening Target — Undiagnosed Fasting Hyperglycaemia):** Verified overnight fast (`STEPS b1 == 2`; `BDHS >= 8h fast`), non-pregnant (`m8 != 1`), **no prior diabetes diagnosis or glucose-lowering medication (`h7a != 1` and `h8/h9/b6 != 1`)**, with **`FPG >= 126 mg/dL` (`7.0 mmol/L`)**.
  2. **`Label L2` (Secondary Epidemiological Burden — Composite Prevalent Diabetes):** Fasted `FPG >= 7.0 mmol/L` **OR** current prescribed oral/insulin diabetes medication (`h8 == 1 or h9 == 1`), reported separately with explicit disclosure of drug-modified BP/BMI confounding and single-visit non-diagnostic status.
- **Confidence Level:** **`HIGH`**.

### 7. Is pooled training scientifically justified?
- **Answer:** **Not immediately — and never across all cohorts at once.** Pooling `DiaBD` (`unweighted community camps, single BP reading, undocumented fasting/med status, 6.3% prevalence`) with `STEPS 2018` (`complex multistage venous-FPG survey, 3-reading BP, 8.3% prevalence`) risks **domain-shift confounding** and forfeits STEPS as an external benchmark if done prematurely. Pooled training (`DiaBD + STEPS 7F` with source indicators and `psu` group splits) is justified **only as a secondary Stage-D experiment AFTER independent external evaluations (`B` & `C`)**, and **only if `BDHS 2022` is kept 100% untouched as the final temporal external test set**.
- **Confidence Level:** **`HIGH`** *(for rejecting premature pooling)* / **`LOW-TO-MODERATE`** *(that pooling DiaBD + STEPS will outperform a clean STEPS-derived model)*.

### 8. Is a separate laboratory-assisted pathway justified?
- **Answer:** **Yes conceptually as a strictly separated research architecture (`Tier-2`), but NOT as a `fasting_glucose -> fasting_glucose_label` model on STEPS or BDHS.** Because neither `STEPS 2018` nor `BDHS 2022` collected `HbA1c` or `2-hour OGTT`, using `b5` (`FPG`) as a predictor of a `b5 >= 126 mg/dL` label commits `100%` circular incorporation bias. On `STEPS 2018`, `Experiment D2` must be restricted to **non-glycemic lipid biomarkers (`TG b16`, `HDL b17`, `TC b8` predicting `Label L1`)**, while true point-of-care glucose `Tier-2` calibration requires a dual-marker (`FPG + HbA1c`) cohort such as `CARRS`.
- **Confidence Level:** **`HIGH`**.

### 9. Is a separate Bangladesh CVD model feasible?
- **Answer:** **NOT for 10-year incident CVD event prediction using `DiaBD`, `STEPS 2018`, or `BDHS 2022`** (all three are cross-sectional; STEPS `h17` is survivor prevalence confounded by angina misclassification and statin/aspirin/BP-med reverse causation). What **IS** feasible on `STEPS 2018` is a clearly named **Cross-Sectional Cardiovascular Risk-Factor & WHO South Asia Non-Lab vs. Lab Chart Concordance Study (`ages 40–69`, `h17 == 2`)**. Developing a true non-fluoroscopy 10-year incident CVD model requires longitudinal event cohorts (`CARRS HLB01581717a` or `NIHR South Asia Biobank`) recalibrated to Bangladesh `STEPS` risk distributions.
- **Confidence Level:** **`HIGH`**.

### 10. What evidence is still missing?
- **Answer:** **(a)** Formal human PI registration, DUA execution, and WHO/NIPSOM non-commercial & coordinator co-authorship clearance to download `BGD_2018_STEPS_v01` and `BDHS 2022` microdata; **(b)** Executed frozen-model external discrimination & calibration-intercept/slope metrics on `STEPS 2018` and `BDHS 2022`; **(c)** Empirical paired `ΔPR-AUC` of `waist_circumference (m14)` and `WHtR` in Bangladeshi young adults (`18–30` and `31–40`); **(d)** Dual-marker (`HbA1c + FPG`) Bangladesh data accounting for `Hb-E / thalassaemia` variants; and **(e)** Prospective longitudinal Bangladeshi CVD incidence follow-up.
- **Confidence Level:** **`HIGH`**.
