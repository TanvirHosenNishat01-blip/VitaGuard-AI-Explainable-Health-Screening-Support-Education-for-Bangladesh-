# Formal 12-Gate Production Promotion Audit & Governance Decision

**Program ID:** `VITAGUARD-ETHICAL-ML-2026-V1`  
**Pre-Registration Lock:** `preregistration/EXPERIMENT_PREREGISTRATION.yaml` (`v1.0.0`) & `preregistration/PROMOTION_CRITERIA.md`  
**Audited Production Target:** `backend/app/ml_models/bd_diabetes.joblib` (`SHA-256: d9a921af71c27bafa9bace696b9c590c28dbad82e8ce2935ccdc64eb0c1f38d7` — **IMMUTABLE / UNCHANGED**)

---

## Binding Governance Verdict

> **`NO PRODUCTION MODEL REPLACEMENT RECOMMENDED.`**  
> **Part 14 Classification:** **`B — Candidate improves some internal metrics but does not meet all promotion criteria. Keep research-only.`**

---

## Gate-by-Gate Audit Matrix Across Top 3 Versioned Research Candidates

| Gate # | Pre-Registered Criterion | `c0_platt_calibrated_research_v1` | `c3_spline_gam_platt_research_v1` | `c4_monotonic_histgb_platt_research_v1` | Evidence Source |
| --- | --- | --- | --- | --- | --- |
| **Gate 1** | **Nested CV Discrimination Superiority** (`ΔPR-AUC >= +0.010` OR `-10%` FP at `>= 64%` recall) | **FAIL** (`ΔPR-AUC = 0.0000` base) | **FAIL** (`ΔPR-AUC = +0.0009 < +0.010`, CI `[-0.0149, +0.0175]`) | **FAIL** (`ΔPR-AUC = -0.0015 < +0.010`, CI `[-0.0138, +0.0116]`) | `validation/nested_cv_corrected_results.csv` |
| **Gate 2** | **Clinical Sensitivity Floor** (`Outer OOF Recall >= 0.640` without hiding FN) | **FAIL at `0.51`** (`62.93%`); higher recall requires illustrative lower cutoff (`+349` FPs — not clinically approved) | **PASS** (`64.48%`, `TP=167, FN=92`) | **PASS** (`65.64%`, `TP=170, FN=89`) | `validation/nested_cv_corrected_results.csv` |
| **Gate 3** | **False-Alarm Budget Cap** (`FP <= 1.05×` baseline `= 1,206`) | **PASS at `0.51`** (`FP=1,149`); **FAIL** if lowered for `>=64%` recall | **PASS** (`FP=1,175 <= 1,206`) | **FAIL** (`FP=1,260 > 1,206`) | `validation/nested_cv_corrected_results.csv` |
| **Gate 4** | **Internal Cross-Fitted Calibration** (`Cox MLE intercept in [-0.15, +0.15]`, `slope in [0.85, 1.15]`, `Brier < Brier_null 0.05925`) | **PASS (Internal Only)** (`intercept = -0.0033`, `slope = 1.1379`, `Brier = 0.05682`, `BSS = +4.10%`) | **PASS (Internal Only)** (`intercept = -0.0048`, `slope = 1.0850`, `Brier = 0.05688`, `BSS = +4.00%`) | **FAIL on Nested Platt** (`slope = 1.2436 > 1.15`) | `validation/calibration_brier_skill_corrected.csv` |
| **Gate 5** | **Statistical Uncertainty Support** (Wilson + Unconditional/Paired Bootstrap CIs reported) | **PASS (Reported)** — `BSS +4.10% [+2.80%, +5.31%]` modest | **PASS (Reported)** — `ΔPR-AUC CI [-0.0149, +0.0175]` crosses `0` | **PASS (Reported)** — `ΔPR-AUC CI [-0.0138, +0.0116]` crosses `0` | `CALIBRATION_VALIDATION_RESULTS.md` |
| **Gate 6** | **Subgroup & Age-Stratum Safety** (`n >= 30`, `pos >= 15` rule; Training OOF separated from Locked Test) | **PARTIAL / DISCLOSED** (Train OOF `21–40` recall `32.08%`; `21–40 male` `INSUFFICIENT EVIDENCE`) | **PARTIAL / DISCLOSED** (smooth age curve, non-lab `21–40` ceiling persists) | **PARTIAL / DISCLOSED** (`21–40 PR-AUC` `0.0992` vs `0.0745`, still low) | `dia_bd/subgroup_audit.csv` |
| **Gate 7** | **Decision-Analytic Value** (Positive Net Benefit vs `Test All` & `Test None`; illustrative, non-approved $p_t$) | **PASS (Internal `pt 0.03–0.12`)** (`+22.04/1k` at `pt=0.06`, `+10.64/1k` at `0.10`; CI spans `0` at `pt>=0.15`) | **PASS (Internal `pt 0.03–0.12`)** (`+22.55/1k` at `pt=0.06`, `+9.20/1k` at `0.10`; CI spans `0` at `pt>=0.15`) | **PASS (Internal `pt 0.03–0.12`)** (`+22.75/1k` at `pt=0.06`, `+11.04/1k` at `0.10`; CI spans `0` at `pt>=0.15`) | `DCA_VALIDATION_RESULTS.md` |
| **Gate 8** | **Independent External Cohort Validation** (`WHO STEPS BGD_2018` / `BDHS`) | **FAIL (`NOT YET EXECUTED`)** — Registered microdata DUA required | **FAIL (`NOT YET EXECUTED`)** — Registered microdata DUA required | **FAIL (`NOT YET EXECUTED`)** — Registered microdata DUA required | `validation/EXTERNAL_VALIDATION_PLAN.md` |
| **Gate 9** | **Lawful Provenance & Clinical Redistribution License** | **HOLD** (`CC BY 4.0` research verified; clinical weight sign-off pending) | **HOLD** (Same) | **HOLD** (Same) | `data_audit/DATA_PROVENANCE_AND_LICENSE_AUDIT.md` |
| **Gate 10** | **Automated Leakage & Reproducibility Pass** (`16 / 16` tests) | **PASS (`16 / 16`)** | **PASS (`16 / 16`)** | **PASS (`16 / 16`)** | `validation/LEAKAGE_TEST_REPORT.md` |
| **Gate 11** | **Clinical Intended-Use & XAI Alignment** | **PASS** (Preserves base `TreeSHAP` rank order; calibrated scale documented) | **REQUIRES XAI ADAPTER** (`TreeSHAP` not applicable to spline logistic) | **REQUIRES XAI ADAPTER** (`TreeSHAP` schema differs from `bd_diabetes.joblib`) | `models/MODEL_CARDS.md` |
| **Gate 12** | **Versioned Research Artifact & SHA-256 Lock** | **PASS** (`7720f517...e67b64`) | **PASS** (`2a6f9d67...fcf91e`) | **PASS** (`c91673dd...c903ff`) | `models/RESEARCH_ARTIFACTS_SHA256.json` |
| **OVERALL** | **Simultaneous Pass Across All 12 Gates** | **`NOT APPROVED FOR PRODUCTION`** | **`NOT APPROVED FOR PRODUCTION`** | **`NOT APPROVED FOR PRODUCTION`** | **Retain `RESEARCH ONLY`** |

---

## Required Next Steps Before Re-Opening Promotion Review

1. **Acquire Registered-Access External Validation Microdata:** Submit institutional data-use requests for **WHO Bangladesh STEPS 2018 (`BGD_2018_STEPS_v01`, `n = 7,056` biochemical)** and **BDHS 2017–18 / 2022 Biomarker Modules**.
2. **Execute Blinded External Validation (`validation/EXTERNAL_VALIDATION_PLAN.md`):** Test frozen `c0_platt_calibrated_research_v1`, `c3_spline_gam_platt_research_v1`, and `c4_monotonic_histgb_platt_research_v1` artifacts once without refitting to verify external calibration-in-the-large under national survey prevalence (`~8%–10%`).
3. **Quantify Incremental Value of Central Adiposity:** On `WHO STEPS 2018`, measure whether adding standardized `waist_circumference_cm` and `waist_to_height_ratio` lifts young-adult (`21–40`) sensitivity and PR-AUC enough to clear **Gate 1 (`ΔPR-AUC >= +0.010`)** and **Gate 6**.
4. **Retain Production Honesty Meanwhile:** Keep `bd_diabetes.joblib` (`cutoff 0.51`) labeled **`Uncalibrated Screening Index`**, never personal disease probability, and maintain explicit clinical disclaimers for adults aged `21–40`.
