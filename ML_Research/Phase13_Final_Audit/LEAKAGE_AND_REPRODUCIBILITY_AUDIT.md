# PHASE 13 — CRITICAL AUDIT F: Leakage, Split Integrity & Reproducibility Audit

**Project:** TriNexus — VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Research)  
**Phase:** Phase 13 — Final Scientific Integrity, Implementation Verification & Reproducibility Audit  
**Isolation Directory:** `ML_Research/Phase13_Final_Audit/`  
**Audit Verdict:** **`PASS WITH ONE MINOR FOLD-LEVEL WEIGHTING CORRECTION DOCUMENTED IN V2 RESEARCH ARTIFACT`**

---

## 1. Seven-Point Leakage & Split Integrity Verification

Every data transformation, feature engineering step, resampling loop, and calibration fit across Phases 10, 11, 12, and 13 was audited directly from the Python source code:

| Audit Check | Verification Target | Implementation Inspected | Verification Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **1. Train/Test Split Disjointness** | Locked holdout test set ($N_{\text{test}} = 1,024$, $65$ positives) vs. training set ($N_{\text{train}} = 4,095$, $259$ positives) | `train_test_split(cleaned_df.index, test_size=0.20, random_state=42, stratify=y_all)` | `len(set(train_idx) & set(test_idx)) == 0`; `len(train_idx) + len(test_idx) == 5119`. Locked test set was never used to select features, tune hyperparameters, fit Platt calibrators, or choose thresholds. | **PASS (ZERO TEST LEAKAGE)** |
| **2. Biomarker / Target-Adjacent Exclusion** | Exclusion of `glucose`, `pulse_rate`, `hypertensive`, `family_hypertension`, `cardiovascular_disease`, `stroke` from DiaBD model inputs | `DIABD_8_FEATURES` and `HARMONIZED_7_FEATURES` | `glucose` ($r = 0.2978$ with `diabetic`) and all comorbidity/diagnosis columns are deterministically excluded before any model or calibrator fitting. | **PASS (ZERO TARGET LEAKAGE)** |
| **3. Row-Local Deterministic Feature Engineering** | `pulse_pressure = systolic_bp - diastolic_bp`; `high_bp = int(systolic_bp >= 140 or diastolic_bp >= 90)` | `clean_diabd()` / `harmonize_steps_2018_dataframe()` | Both derived blood-pressure features are pure row-wise arithmetic functions with zero cross-row statistics (no global mean, variance, or quantile leakage). | **PASS** |
| **4. Nested Out-of-Fold Platt Calibration Isolation** | `CalibratedClassifierCV(method='sigmoid', cv=inner_cv)` inside each outer training fold ($N_{\text{outer\_train}} \approx 3,276$) | `phase10_validation_and_corrections.py`, `phase11_bangladesh_dataset_audit_and_harmonization.py`, `phase12_audit_and_deliverables_runner.py` | In the `5x5` nested CV (`RepeatedStratifiedKFold(n_splits=5, n_repeats=5, random_state=42)`), `CalibratedClassifierCV` is fitted **strictly inside `x_tr, y_tr`** and predicts on `x_va`. Outer validation fold rows (`x_va, y_va`) never enter the sigmoid calibrator fit. | **PASS** |
| **5. Fold-Local vs. Full-Train `scale_pos_weight`** | `scale_pos_weight = neg / pos` computation in outer folds vs. inner `CalibratedClassifierCV` folds | `phase11` line 384 (`save_harmonized_research_model`) vs. `phase13` `DynamicPosWeightXGBClassifier` | In the `5x5` outer CV loop, `spw` was computed on each outer training fold (`x_tr`, zero outer-validation leakage). However, inside `CalibratedClassifierCV(estimator=make_xgb(y))`, `spw = 3836/259 = 14.81081` was passed into the 5 internal sub-folds instead of recomputing `14.82609` / `14.75000` per inner 4/5 sub-fold. Phase 13 created `DynamicPosWeightXGBClassifier` (`v2` artifact) to enforce strict inner-fold `scale_pos_weight` computation (shifting Brier by `< 0.00001`). | **MINOR INNER-FOLD WEIGHTING NOTE (FIXED IN V2)** |
| **6. In-Sample vs. Out-of-Fold Summary Separation** | `audit_phase11_frozen_artifact()` in `phase12_audit_and_deliverables_runner.py` (lines 215–217) | `cal_model.predict_proba(x7_train)` vs. `5x5` outer OOF | Phase 12's `PHASE12_PRODUCTION_PROTECTION.json` evaluated the frozen `CalibratedClassifierCV` on `x7_train` (`n = 4,095`), which is an 80% in-sample / 20% out-of-fold mixture (`count_ge_0_51 = 1,279`), whereas `EXTERNAL_VALIDATION_METRICS.csv` correctly used pure `5x5` outer OOF predictions (`count_ge_0_51 = 1,309`). Phase 13 explicitly separates both in `PHASE13_REPRODUCIBILITY_MANIFEST.json`. | **DOCUMENTED & RECONCILED (`DISC-01`)** |
| **7. Threshold Selection Isolation** | Operating threshold `0.51` | `backend/train_bd_diabetes.py` (`best_point` on `1x5` training OOF) | `0.51` was chosen strictly on training OOF folds of the 8-feature model (`n = 4,095`) and never tuned on the locked test set (`n = 1,024`) or on any external dataset. | **PASS** |

---

## 2. Deterministic Reproducibility & Runtime Environment Specification

All Phase 13 verification runs were executed deterministically under fixed random seeds (`SEED = 42`) and recorded in [`PHASE13_REPRODUCIBILITY_MANIFEST.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase13_Final_Audit/PHASE13_REPRODUCIBILITY_MANIFEST.json):

- **Operating System:** Windows (`Windows-11-10.0.26200-SP0`)
- **Python Executable:** `.\backend\venv\Scripts\python.exe` (`Python 3.14.4`)
- **Core Scientific Libraries:**
  - `numpy == 2.5.3`
  - `pandas == 3.0.5`
  - `scipy == 1.18.1`
  - `scikit-learn == 1.9.1`
  - `xgboost == 3.4.1`
  - `shap == 0.52.0`
  - `joblib == 1.6.0`
- **Deterministic Random Seeds:**
  - Stratified 80/20 train/locked-test split (`n = 4,095` / `n = 1,024`): `random_state = 42`
  - Outer `5x5` `RepeatedStratifiedKFold(n_splits=5, n_repeats=5)`: `random_state = 42`
  - Base `XGBClassifier`: `random_state = 42`, `n_jobs = 1`
  - Inner `CalibratedClassifierCV` 5-fold `StratifiedKFold`:
    - Phase 10 convention: `random_state = 42 + 500 + outer_fold_idx`
    - Phase 11/12 convention: `random_state = 42 + 300 + outer_fold_idx` (`random_state = 42` for standalone `v1` artifact; `random_state = 342` for `v2` audited artifact)
  - Bootstrap resampling (`B = 2,000` replicates): `np.random.default_rng(42)`

---

## 3. Single-Command Reproduction Instructions

To reproduce all Phase 13 audits, cryptographic hash checks, bootstrap intervals, and unit tests from the repository root without modifying any existing production or Phase 11/12 file:

```powershell
# 1. Run the Phase 13 Master Verification & Reproducibility Audit
.\backend\venv\Scripts\python.exe -u ML_Research\Phase13_Final_Audit\scripts\phase13_master_verification_audit.py

# 2. Run the Phase 13 Isolated Unit Test Suite
.\backend\venv\Scripts\python.exe -m unittest ML_Research\Phase13_Final_Audit\tests\test_phase13_final_audit.py -v

# 3. Run the Phase 11/12 Leakage & Reproducibility Test Suite (Read-Only Check)
.\backend\venv\Scripts\python.exe -m unittest ML_Research\Ethical_Model_Improvement\tests\test_leakage_and_reproducibility.py -v
```
