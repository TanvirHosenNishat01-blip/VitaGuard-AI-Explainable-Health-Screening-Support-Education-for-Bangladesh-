# Phase 12 — Final Model Governance & Integration Decision (`Sections 10 & 12`)

**Program:** TriNexus — VitaGuard AI (`ML_Research/Ethical_Model_Improvement/`)  
**Decision Date:** `2026-11-26`  
**Production Protection Status:** `PASSED_100_PERCENT_BYTE_IDENTICAL` (`PHASE12_PRODUCTION_PROTECTION.json`)

---

## 1. Binding Production & Promotion Decision

> **`NO PRODUCTION MODEL PROMOTION OR THRESHOLD CHANGE AUTHORIZED.`**  
> - **Production Artifact Retained:** `backend/app/ml_models/bd_diabetes.joblib` (`SHA-256: d9a921af71c27bafa9bace696b9c590c28dbad82e8ce2935ccdc64eb0c1f38d7`, `235,255` bytes — **unchanged**).  
> - **Production Cutoff Retained:** **`0.51`** (**unchanged**).  
> - **Production Output Semantics Retained:** **`Uncalibrated Screening Index`** (**never** a personal disease probability or confirmed clinical diagnosis).  
> - **Phase 11/12 Candidates (`d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`, etc.):** Retained strictly as **`RESEARCH ONLY — EXTERNAL VALIDATION PENDING AUTHORIZED MICRODATA ACCESS`**.

---

## 2. Direct Evidence-Based Answers to Phase 12 Evaluation Questions

| Phase 12 Evaluation Question | Verified Answer & Current Status | Supporting Evidence |
| --- | --- | --- |
| **1. What data were actually accessed?** | **(a)** In-repository `DiaBD` (`5,119` clean rows: `4,095` train / `1,024` locked test), `Cleveland` (`297`), `Pima` (`768`), and `Pabna` summary (`465`); **(b)** Public WHO DDI XML/JSON codebook `DDI_BGD_2018_STEPS_v01_M` (`all 425 variable definitions & summary statistics` for `8,185` STEPS 2018 participants — **zero participant microdata rows**); **(c)** Public `BDHS 2022` Final Report `FR386.pdf` (`Chapter 1 & Chapter 14` methodology). **Neither `STEPS 2018` nor `BDHS 2022` participant microdata was accessed or downloaded.** | `PHASE12_DATA_ACCESS_STATUS.md`, `PHASE12_PRODUCTION_PROTECTION.json` |
| **2. What was independently evaluated?** | **(a)** Byte-level and object-level audit of `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`; **(b)** `5×5` nested-CV evaluation of the `7-feature` harmonized schema vs. `8-feature` baseline across all DiaBD training ages (`21–80`, `n=4,095`), the STEPS-overlapping age range (`21–69`, `n=3,855`), and `10-year` age/sex subgroups (`21–30, 31–40, 41–50, 51–60, 61–69, 70–80, Female, Male`); **(c)** `19/19` automated leakage, sentinel-guard, and SHA-256 immutability unit tests. | `EXTERNAL_VALIDATION_METRICS.csv`, `PHASE12_STATISTICAL_AUDIT.md` |
| **3. Does the frozen 7-feature candidate generalize externally?** | **`UNVERIFIED / NOT EXECUTED — ACCESS PENDING`.** Internally on DiaBD (`n=4,095`), the 7-feature schema (`dropping family_diabetes`) preserves 100% of 8-feature performance (`ROC-AUC = 0.7230 vs 0.7213`, `PR-AUC = 0.1474 vs 0.1468`, paired `ΔPR-AUC = +0.0006 [-0.0044, +0.0061]`). However, external generalization to `STEPS 2018` remains **unverified** until WHO Licensed Access is granted. | `STEPS_EXTERNAL_VALIDATION_RESULTS.md`, `EXTERNAL_VALIDATION_METRICS.csv` |
| **4. Do additional waist / lifestyle features provide measurable improvement?** | **`UNVERIFIED / NOT EXECUTED — ACCESS PENDING`.** Our codebook audit confirmed that `waist_circumference (m14, n=8,018)`, `WHtR (m14/m11)`, `smokeless_tobacco (t12, 32.0%)`, `smoking (t1, 23.5%)`, and `GPAQ physical activity (p1–p16b)` are present in `STEPS 2018` (and absent in `BDHS 2022`), but whether they yield a statistically significant paired `ΔPR-AUC` improvement cannot be claimed until PSU-grouped CV is executed on authorized `bgd2018` microdata. | `WAIST_FEATURE_ABLATION_REPORT.md` |
| **5. Does young-adult performance improve?** | **No improvement established on current in-repository data.** In DiaBD training OOF (`D1_7F_Harmonized_XGB`), `ages 21–30` (`n=622, positives=8`) have **`INSUFFICIENT EVIDENCE` (`0/8` detected at `0.51`, Wilson 95% CI `[0.00%–32.44%]`)**, and `ages 31–40` (`n=1,174, positives=45`) have **`33.33%` sensitivity `[21.36%–47.93%]`** (`PR-AUC = 0.0879 [0.0555–0.1684]`). Testing whether `waist_cm` / `WHtR` improves young-adult detection awaits `STEPS 2018` microdata execution. | `BANGLADESH_SUBGROUP_VALIDATION.md`, `EXTERNAL_VALIDATION_METRICS.csv` |
| **6. Does BDHS 2022 confirm temporal generalization?** | **`UNVERIFIED / NOT EXECUTED — ACCESS PENDING`.** While `BDHS 2022` (`FR386`, `~13,760` biomarker-tested adults aged `18+` across `674` clusters) is confirmed as a schema-compatible temporal holdout for the 7-feature model, `BDPR81FL` microdata requires approved DHS Program researcher access and has not been scored. | `BDHS_TEMPORAL_VALIDATION_RESULTS.md` |

---

## 3. Pre-Conditions Required Before Re-Opening Any Future Model Promotion Review

1. **Human Governance & DUA Completion:** Execute the WHO NCD Microdata Licensed Access agreement for `BGD_2018_STEPS_v01` (including non-commercial verification, WHO pre-publication review, and NIPSOM coordinator co-authorship offer) and The DHS Program researcher registration for `BDHS 2022` (`BDPR81FL`).
2. **Blinded External Execution (`Tracks A & C`):** Run ` frozen D1_7F_Harmonized_XGB` once on `STEPS 2018` (`Label L1` & `Label L2`, `wstep3`-weighted + `495`-PSU cluster bootstrap) and `BDHS 2022` (`674`-cluster bootstrap) using the dual-extraction rule (`base score >= 0.51` for classification; `CalibratedClassifierCV` for Brier/Cox calibration).
3. **PSU-Grouped Waist & Lifestyle Ablation (`Track B`):** Quantify paired `ΔPR-AUC` and young-adult (`18–30`, `31–40`) sensitivity gain of `waist_cm (m14)` and `WHtR` on `STEPS 2018` `StratifiedGroupKFold(by=psu)`, requiring `positives >= 15` and 95% CIs excluding zero before claiming any anthropometric gain.
4. **Clinical & Ethical Sign-Off:** Obtain formal clinical epidemiology and BMRC/IRB review before any change to production screening thresholds or user-facing risk semantics.
