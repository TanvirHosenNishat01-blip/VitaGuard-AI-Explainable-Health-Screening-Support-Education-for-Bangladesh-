# VitaGuard AI — Ethical Machine Learning Research & Engineering Program

**Governance Status:** `RESEARCH ONLY — PRODUCTION ARTIFACTS READ-ONLY — NO CLINICAL RECRUITMENT AUTHORIZED`

This directory contains the isolated, reproducible research program investigating leakage-free model improvement, probability calibration, cost-sensitive thresholding, young-adult (`ages 21–40`) error analysis, two-tier diabetes screening design, and primary-care cardiovascular generalization for **TriNexus — VitaGuard AI**.

## Production Isolation Boundary

- **Zero production files modified**: All nine baseline artifacts in `ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json` and `backend/vitaguard.db` are verified via SHA-256 checksums before and after every script run (`PRODUCTION_PROTECTION_MANIFEST.json`).
- **Locked test protection**: Model selection, feature engineering, calibration, and threshold analysis are restricted strictly to training folds (`n = 4,095` in DiaBD; `n = 237` in Cleveland; `n = 614` in Pima). Held-out test partitions are read once solely for baseline reproduction verification in Phase 3.

## Top-Level Validation & Competition Readiness Deliverables

- `FINAL_COMPETITION_READINESS_REPORT.md` — Master competition-readiness dossier covering architecture, baselines, nested CV, Brier baseline/calibration, DCA, subgroup limits, governance, and promotion decision.
- `FINAL_VALIDATION_AUDIT.md` — Independent audit sign-off across all 10 acceptance conditions.
- `CALIBRATION_VALIDATION_RESULTS.md` — Source-code audit, side-by-side old vs. corrected calibration, Constant-Prevalence Null Baseline (`0.05925`), Brier Skill Score (`BSS`), and decile reliability diagram tables.
- `DCA_VALIDATION_RESULTS.md` — Independently verified Decision Curve Analysis (`per 1,000` screened, `ΔNB` vs Test-All/Test-None, paired bootstrap 95% CIs, and non-approved threshold caveats).
- `NESTED_CV_INTEGRITY_AUDIT.md` — Seven-point Nested CV code audit and old vs. corrected outer-fold comparison.
- `STATISTICAL_CLAIM_CORRECTIONS.md` — Line-by-line corrections of unsupported biological (`thin-fat`/visceral adiposity), Brier, bootstrap, and external-validation claims.
- `PRODUCTION_PROTECTION_VERIFICATION.json` — Pre- and post-execution SHA-256 and byte-size proof for all 9 baseline ML artifacts, `ML_ARTIFACT_BASELINE.json`, `backend/vitaguard.db`, and raw CSVs.
- **Bangladesh Dataset Integration & Effectiveness Dossier (`Phase 11`):**
  - `BANGLADESH_DATASET_RESEARCH_STRATEGY.md` — Staged external validation, feature expansion, and conditional pooled evaluation strategy.
  - `BANGLADESH_DATASET_COMPATIBILITY_MATRIX.csv` — 23-dimension `A–E` compatibility audit across DiaBD, STEPS 2018, BDHS 2022, CARRS, Sylhet, and Pabna.
  - `STEPS_2018_VARIABLE_AUDIT.md` — Official 425-variable DDI XML (`BGD_2018_STEPS_v01`) codebook, unit, sentinel (`888`), and `b1`/`b5` protocol audit.
  - `BDHS_2022_VARIABLE_AUDIT.md` — Official `FR386` subsample (`7,727` women & `6,253` men `18+`), `UA-767F/FAC` BP, and `HemoCue` FPG audit.
  - `DATA_ACCESS_AND_LICENSING_AUDIT.md` — WHO NCD Microdata 4-clause non-commercial/co-authorship terms and DHS registered-access governance.
  - `DIABETES_LABEL_DEFINITION_PROTOCOL.md` — Separation of `Label L1` (Undiagnosed Fasting Hyperglycaemia) vs. `Label L2` (Composite Prevalent Diabetes) and `D1`/`D2` anti-circularity rules.
  - `CVD_DATA_FEASIBILITY_REPORT.md` — Survivor/reverse-causation proof blocking 10-year event training on STEPS `h17` and scoping WHO chart concordance research.
  - `EXTERNAL_VALIDATION_PROTOCOL.md` — Completed `7F` vs. `8F` DiaBD harmonization ablation, `10-year` age-band baseline (`21–30` `0/8`), and PSU-cluster/survey-weight protocol.
  - `DATASET_INTEGRATION_DECISION.md` — Formal `A–E` Decision Gates and 10 final recommendations with `HIGH / MODERATE / LOW` confidence levels.
  - `BANGLADESH_DATASET_RESEARCH_SUMMARY.md` — Executive summary of Bangladesh dataset integration findings.
- **Phase 12 External Validation & Research Model Development Dossier:**
  - `PHASE12_EXTERNAL_VALIDATION_PROTOCOL.md` — Object-level audit of `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`, dual-extraction (`0.51` raw score vs Platt probability) contract, and Track A/B/C protocols.
  - `PHASE12_DATA_ACCESS_STATUS.md` — Workspace microdata scan (`0` restricted files found) and WHO/DHS legal undertakings.
  - `STEPS_EXTERNAL_VALIDATION_RESULTS.md` — Official `BGD_2018_STEPS_v01` sample cascade (`8,185 -> 7,057`), internal `7F` reference baselines, and `NOT EXECUTED — ACCESS PENDING` external slots.
  - `BDHS_TEMPORAL_VALIDATION_RESULTS.md` — Track C temporal holdout specification (`FR386`, `~13,760` biomarker adults `18+`, `NOT EXECUTED — ACCESS PENDING`).
  - `WAIST_FEATURE_ABLATION_REPORT.md` — Track B feature screening (`m14` waist, `WHtR`, `t1` smoking, `t12` smokeless tobacco, `p1–p16b` GPAQ), collinearity/confounding audit, and PSU-grouped CV protocol (`NOT EXECUTED — ACCESS PENDING`).
  - `BANGLADESH_SUBGROUP_VALIDATION.md` — Executed DiaBD `10-year` age-band (`21–30` `0/8` `INSUFFICIENT EVIDENCE`, `31–40` `33.3%`, `41–50` `55.7%`, `51–60` `84.5%`, `61–69` `78.1%`, `70–80` `65.0%`) & sex subgroup validation + STEPS denominator audit.
  - `LABEL_AND_MEASUREMENT_HARMONIZATION.md` — Venous lab `mg/dL` vs capillary `HemoCue` `mmol/L`, `b1 == 2` 12-hour fast, `888` refusal sentinels, `m8 == 1` pregnancy exclusion, and `L1` vs `L2` outcome separation.
  - `EXTERNAL_VALIDATION_METRICS.csv` — Consolidated metrics table (`11` executed internal reference rows with full confusion matrices & 95% CIs + `8` `NOT_EXECUTED_ACCESS_PENDING` external rows).
  - `PHASE12_STATISTICAL_AUDIT.md` — Paired `7F` vs `8F` statistical audit, dual-scale extraction rule, and PSU/cluster design-effect analysis.
  - `PHASE12_FINAL_DECISION.md` — Final governance decision (`NO PRODUCTION MODEL PROMOTION OR THRESHOLD CHANGE AUTHORIZED`).
  - `PHASE12_PRODUCTION_PROTECTION.json` — Pre- and post-execution SHA-256 verification and deserialized Phase 11 `7F` artifact audit.

## Directory Layout

- `PRODUCTION_PROTECTION_MANIFEST.json` — Pre-run and post-run SHA-256 verification of protected artifacts, database, and raw datasets.
- `preregistration/`
  - `EXPERIMENT_PREREGISTRATION.yaml` — Pre-registered hypotheses, feature allowlist/blocklist, nested CV structure, and stopping rules fixed prior to candidate fitting.
  - `PROMOTION_CRITERIA.md` — 12-gate promotion standard required before any future versioned production release.
- `data_audit/`
  - `DATASET_INVENTORY.md` — Row-level audit of in-repository datasets (`DiaBD`, `Cleveland`, `Pima`, `WHO Lookup`, `Pabna`).
  - `BANGLADESH_DATA_FEASIBILITY.md` — 20-attribute feasibility audit of 8 Bangladesh & South Asian cardiometabolic data sources.
  - `FEATURE_COMPATIBILITY_MATRIX.csv` — Formal cross-dataset variable & unit compatibility table.
  - `DATA_PROVENANCE_AND_LICENSE_AUDIT.md` — Sampling-frame provenance discrepancies and redistribution audit.
- `dia_bd/`
  - `baseline_reproduction.md` — Exact reproduction of DiaBD, Cleveland, Pima OOF, WHO 700-cell lookup, and Pabna refusal.
  - `nested_cv_results.csv` — 5×5 nested stratified cross-validation results across bounded model families on DiaBD training rows (`n = 4,095`).
  - `calibration_results.csv` — Cross-fitted Platt scaling and Isotonic regression vs. uncalibrated scores (Brier, Log Loss, ECE, slope, intercept).
  - `threshold_analysis.csv` — Training OOF sensitivity, PPV, referral burden, FP/FN counts, and net benefit across candidate thresholds.
  - `subgroup_audit.csv` — Age (`21–40`, `41–60`, `61–80`) and sex subgroup metrics with Wilson 95% confidence intervals and minimum-count flags.
- `tiered_screening/`
  - `TIERED_ARCHITECTURE_DESIGN.md` — Separated Tier-1 (Non-Lab) → Tier-2 (Lab/Device-Assisted) sequential architecture and target-entanglement analysis.
  - `TIER2_DATA_REQUIREMENTS.md` — Measurement protocols, anthropometrics (`waist`, `WHtR`), and anti-incorporation-bias requirements.
- `cardiovascular/`
  - `CLEVELAND_GENERALIZATION_LIMITATIONS.md` — Empirical audit of Cleveland spectrum bias, small-sample CIs, and non-fluoroscopy drop-off on training folds.
  - `PRIMARY_CARE_CVD_RESEARCH_PLAN.md` — Non-fluoroscopy Bangladesh primary-care CVD risk modeling roadmap.
- `validation/`
  - `LEAKAGE_TEST_REPORT.md` — Automated unit-test verification covering 16 data-leakage and artifact-tampering failure modes.
  - `CONFIDENCE_INTERVAL_REPORT.md` — Wilson and paired-bootstrap 95% confidence intervals across baselines and candidates.
  - `DECISION_CURVE_ANALYSIS.md` — Net benefit curves vs. test-all and test-none strategies with explicit uncalibrated-score caveats.
  - `EXTERNAL_VALIDATION_PLAN.md` — Protocol for future geographic/temporal validation using BDHS and WHO STEPS microdata.
- `models/`
  - Research-only serialized candidate pipelines (`*.joblib`), `CANDIDATE_CONFIGURATIONS_v1.json`, `MODEL_CARDS.md`, and `RESEARCH_ARTIFACTS_SHA256.json`.
- `scripts/` & `tests/`
  - Deterministic Python scripts and `unittest` leakage suite to reproduce every table from scratch.
- `reports/`
  - `FINAL_RESEARCH_REPORT.md`
  - `EXECUTIVE_SUMMARY.md`
  - `PRODUCTION_PROMOTION_DECISION.md`

## Reproducibility Commands

From the repository root:

```powershell
.\backend\venv\Scripts\python.exe ML_Research\Ethical_Model_Improvement\scripts\phase3_reproduce_baselines.py
.\backend\venv\Scripts\python.exe ML_Research\Ethical_Model_Improvement\scripts\phase6_run_experiments.py
.\backend\venv\Scripts\python.exe ML_Research\Ethical_Model_Improvement\scripts\phase9_statistical_audit.py
.\backend\venv\Scripts\python.exe ML_Research\Ethical_Model_Improvement\scripts\phase10_validation_and_corrections.py
.\backend\venv\Scripts\python.exe -m unittest ML_Research\Ethical_Model_Improvement\tests\test_leakage_and_reproducibility.py -v
```
