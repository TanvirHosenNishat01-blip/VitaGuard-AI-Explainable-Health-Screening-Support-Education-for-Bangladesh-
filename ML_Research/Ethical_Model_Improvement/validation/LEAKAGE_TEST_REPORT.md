# Automated Leakage & Reproducibility Test Report

**Test Module:** `ML_Research/Ethical_Model_Improvement/tests/test_leakage_and_reproducibility.py`  
**Execution Command:** `.\backend\venv\Scripts\python.exe -m unittest ML_Research\Ethical_Model_Improvement\tests\test_leakage_and_reproducibility.py -v`  
**Result:** `18 / 18 PASSED` (100% pass across all pre-registered PART 11, Gate 10, protection-verification, and Brier/DCA mathematical-invariant checks)

---

## Verified Failure Modes & Guards

| Test ID | Failure Mode / Guard Tested | Verification Result |
| --- | --- | --- |
| `test_01` | Imputation fitted on combined dataset before train/test split vs. fold-local imputer | **PASS** — Detects statistic contamination across shifted partitions |
| `test_02` | Feature scaling (`StandardScaler`) fitted before split vs. fold-local scaling | **PASS** — Enforces fold-local mean/SD isolation |
| `test_03` | Categorical encoding (`OneHotEncoder`) before split vs. `handle_unknown='ignore'` on train only | **PASS** — Zero unseen-category leakage |
| `test_04` | Supervised feature selection (`SelectKBest`) inside `sklearn.pipeline.Pipeline` | **PASS** — Fold-local feature scoring enforced |
| `test_05` | Oversampling / SMOTE / row duplication before splitting | **PASS** — Detects identical feature vectors leaking into validation/test |
| `test_06` | Target-conditional imputation (`assert_no_target_conditional_imputation`) | **PASS** — Raises `PipelineAuditError` on outcome-conditioned fills (guards against the quarantined Pima `87.66%` defect) |
| `test_07` | Disjoint train (`4,095`) and locked test (`1,024`) partition isolation | **PASS** — Zero index intersection; locked test untouched |
| `test_08` | Patient / household group overlap detector (`group_ids` check) | **PASS** — Raises `PipelineAuditError` when shared IDs cross train/test |
| `test_09` | Excluded post-diagnosis & laboratory columns (`glucose`, `pulse_rate`, `hypertensive`, `family_hypertension`, `cardiovascular_disease`, `stroke`) | **PASS** — All 6 excluded columns trigger `PipelineAuditError` |
| `test_10` | Target-leaked derived proxy columns | **PASS** — Unregistered columns outside the 8-feature allowlist trigger `PipelineAuditError` |
| `test_11` | Clean 8-feature Tier-1 allowlist validation (`age, sex, bmi, systolic_bp, diastolic_bp, family_diabetes, pulse_pressure, high_bp`) | **PASS** — Verified clean |
| `test_12` | Cross-fitted out-of-fold probability calibration (`CalibratedClassifierCV` on stratified folds) | **PASS** — Prevents in-sample calibration over-optimism |
| `test_13` | Write-mode open guard (`safe_open_readonly`) on protected production models and `backend/vitaguard.db` | **PASS** — `wb` / `r+b` modes raise `PipelineAuditError` |
| `test_14` | Live SHA-256 & byte-length check of all 9 baseline ML artifacts + `backend/vitaguard.db` against `PRODUCTION_PROTECTION_MANIFEST.json` | **PASS** — `100%` byte-for-byte match |
| `test_15` | Deterministic split reproducibility under fixed `random_state=42` | **PASS** — Bitwise identical index arrays |
| `test_16` | Research candidate artifact isolation (`ML_Research/Ethical_Model_Improvement/models/` only, never `backend/app/ml_models/`) + SHA-256 manifest verification | **PASS** — All 3 `.joblib` research artifacts match `RESEARCH_ARTIFACTS_SHA256.json` |
| `test_17` | Pre- and post-execution SHA-256 & byte-size audit against `PRODUCTION_PROTECTION_VERIFICATION.json` (`locked_test_touched == False`, `production_model_promoted == False`) | **PASS** — `PASSED_100_PERCENT_BYTE_IDENTICAL` |
| `test_18` | Constant-prevalence Brier baseline (`0.05925`), Brier Skill Score (`BSS = 1 - Brier / Brier_null`), and DCA mathematical identities (`NB_none = 0`, `NB_all` exact) | **PASS** — Exact identity match |

---

## Reproducibility Environment Snapshot

- **Python:** `3.14.4` (`.\backend\venv\Scripts\python.exe`)
- **Core Libraries:** `numpy 2.5.3`, `pandas 3.0.5`, `scipy 1.18.1`, `scikit-learn 1.9.1`, `xgboost 3.4.1`, `shap 0.52.0`, `joblib 1.6.0`
- **Primary Seed:** `42` (multi-seed stability repeats: `42, 1042, 2042`)
- **Dataset SHA-256 Locks:**
  - `ML_Research/Phase06B/DiaBD/diabd_raw.csv`: `d9f868c9ce8eefe545294156ed1626f60fdb33f507f9ca021fd34fa4b575741a` (`286,998` bytes)
  - `dataset/raw/heart_cleveland_upload.csv`: `386015be85bcc9112cbac782dafd145aeef7abd4f8b9f2ee65f6c4c56ed82d9f` (`11,106` bytes)
  - `ML_Research/Phase06B/Pima/pima_canonical_raw.csv`: `698c203a14aa31941d2251175330c9199f3ccdb31597abbba2a3e35416257a72` (`23,873` bytes)
