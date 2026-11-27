# PHASE 13 — ARTIFACT PROVENANCE & CRYPTOGRAPHIC INTEGRITY AUDIT

**Project:** TriNexus — VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Research)  
**Phase:** Phase 13 — Final Scientific Integrity, Implementation Verification & Reproducibility Audit  
**Isolation Directory:** `ML_Research/Phase13_Final_Audit/`  
**Audit Verdict:** **`PASS — ALL PRODUCTION AND RESEARCH ARTIFACT HASHES, PROVENANCE, AND BOUNDARIES VERIFIED`**

---

## 1. Protected Production & Historical Research Baseline (`ML_ARTIFACT_BASELINE.json`)

The cryptographic baseline manifest (`ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json`, `1,903` bytes, SHA-256: `fc6e00d620819f47e513742281dfec2746f6a425046fe9c3c9db963f065ba0c6`) and all nine protected artifacts were verified before and after Phase 13 execution:

| Group | Relative Path | Size (Bytes) | Expected & Verified SHA-256 | Phase 13 Integrity Status |
| :--- | :--- | :---: | :--- | :---: |
| `production_runtime` | `backend/app/ml_models/bd_diabetes.joblib` | `235,255` | `d9a921af71c27bafa9bace696b9c590c28dbad82e8ce2935ccdc64eb0c1f38d7` | **VERIFIED UNCHANGED** |
| `production_runtime` | `backend/app/ml_models/cardio_model.joblib` | `975` | `d6a975625abe80eb52a66592b9a82aa35e41b4d13f593359f8aa95ac92104f5f` | **VERIFIED UNCHANGED** |
| `production_runtime` | `backend/app/ml_models/cardio_scaler.joblib` | `1,231` | `7cd6c5cc7050be779b783d786d974d27b071526e39c17f580fe2d7cfd47737a4` | **VERIFIED UNCHANGED** |
| `production_runtime` | `ML_Model/models/best_model.pkl` | `243,636` | `b83e89714c302d128ba093cc18e0d57d988aef32d3bc9c52035852c6e802bfd5` | **VERIFIED UNCHANGED** |
| `production_runtime` | `ML_Model/models/imputer.pkl` | `919` | `8e78a788b6012aae4b477d7aaa83efaeb5bda34ac725a716bb2deaa41dff6336` | **VERIFIED UNCHANGED** |
| `production_runtime` | `ML_Model/models/scaler.pkl` | `1,127` | `5e204890312672ceaeddffe679e0ad3a267e5eeff280dd59931909c6cefa70a3` | **VERIFIED UNCHANGED** |
| `research_not_loaded_by_api` | `ML_Research/Phase06B/Artifacts/diabd_research_calibrators.pkl` | `227,960` | `631f113737d2d023fd3ede373f36d01e27bacbac6ca8ed92bab8df2edd8840ea` | **VERIFIED UNCHANGED** |
| `research_not_loaded_by_api` | `ML_Research/Phase06B/Artifacts/cleveland_shap_explainer.pkl` | `24,803` | `e7593e20eaab9e73558d2c2bcdaf1314eeb7e37aed66a439e591c2356ffb2614` | **VERIFIED UNCHANGED** |
| `research_not_loaded_by_api` | `ML_Research/Phase06B/Artifacts/pima_leakage_free_pipeline.pkl` | `4,199` | `93f5188abdc4b1bec59f0a4c4ddc3abf19ffd888dd0b2628d75d5bb307ae2c7f` | **VERIFIED UNCHANGED** |

---

## 2. Production Database & Raw Source Datasets Integrity

| Asset | Relative Path | Size (Bytes) | Expected & Verified SHA-256 | Phase 13 Integrity Status |
| :--- | :--- | :---: | :--- | :---: |
| **Production SQLite DB** | `backend/vitaguard.db` | `360,448` | `a804e06546d0eda63f71426b35c43c64e6b6d5fb139095c3232a40dd819375c1` | **VERIFIED UNCHANGED** |
| **DiaBD Raw CSV** | `ML_Research/Phase06B/DiaBD/diabd_raw.csv` | `286,998` | `d9f868c9ce8eefe545294156ed1626f60fdb33f507f9ca021fd34fa4b575741a` | **VERIFIED UNCHANGED** |
| **Pima Canonical Raw CSV** | `ML_Research/Phase06B/Pima/pima_canonical_raw.csv` | `23,873` | `698c203a14aa31941d2251175330c9199f3ccdb31597abbba2a3e35416257a72` | **VERIFIED UNCHANGED** |
| **Pima Raw CSV (`dataset/`)** | `dataset/raw/diabetes.csv` | `25,706` | `e25ebf48cce3c03cacbbdd007e356ad0a2f7818747cf471f79371f9753869697` | **VERIFIED UNCHANGED** |
| **Cleveland Raw CSV** | `dataset/raw/heart_cleveland_upload.csv` | `11,106` | `386015be85bcc9112cbac782dafd145aeef7abd4f8b9f2ee65f6c4c56ed82d9f` | **VERIFIED UNCHANGED** |

---

## 3. Forensic Audit of Phase 11 Frozen Research Artifact (`v1`)

- **Artifact Path:** `ML_Research/Ethical_Model_Improvement/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`
- **File Size:** `1,161,689` bytes
- **SHA-256 Checksum:** `f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d` (Verified unchanged)
- **Authoring Script:** `ML_Research/Ethical_Model_Improvement/scripts/phase11_bangladesh_dataset_audit_and_harmonization.py` (`save_harmonized_research_model`, lines 379–405)
- **Top-Level Dictionary Keys:** `["status", "trained_on_diabd_train_rows", "features", "dropped_incompatible_feature", "pipeline"]`
- **Status Tag:** `"RESEARCH_ONLY_FOR_EXTERNAL_STEPS_BDHS_VALIDATION"`
- **Training Cohort Provenance:** Fitted strictly on the `n = 4,095` DiaBD training split (`259` positives, `3,836` negatives, `6.3248%` prevalence) produced by `train_test_split(cleaned_df.index, test_size=0.20, random_state=42, stratify=y)` after deterministic cleaning (`n = 5,119` from `5,288` raw rows). The `n = 1,024` locked holdout test set (`65` positives) was completely excluded (`train_test_disjoint_verified = True`).
- **Exact 7-Feature Schema & Ordering:**
  1. `age` (numeric years, cleaned bounds `21–80`)
  2. `sex` (`Female -> 0`, `Male -> 1`)
  3. `bmi` ($\text{weight}_{\text{kg}} / \text{height}_{\text{m}}^2$, cleaned bounds `14–45`, $\le 15\%$ discrepancy against height/weight)
  4. `systolic_bp` (`mmHg`, cleaned bounds `80–220`)
  5. `diastolic_bp` (`mmHg`, cleaned bounds `50–130`, strictly `< systolic_bp`)
  6. `pulse_pressure` (`systolic_bp - diastolic_bp`)
  7. `high_bp` (`int((systolic_bp >= 140) or (diastolic_bp >= 90))`)
- **Dropped Feature Relative to 8-Feature Production Model:** `family_diabetes` (verified absent across all `425` variables of WHO STEPS 2018 `bgd_2018_steps_ddi.xml` and absent in BDHS 2022 `FR386`).
- **Base Estimator Configuration (`XGBClassifier`):**
  - `objective = "binary:logistic"`, `eval_metric = "logloss"`, `n_estimators = 200`, `max_depth = 3`, `learning_rate = 0.03`, `min_child_weight = 10`, `subsample = 0.8`, `colsample_bytree = 0.8`, `reg_lambda = 10`, `scale_pos_weight = 14.81081081081081` (`3836 / 259`), `random_state = 42`.
- **Calibration Wrapper (`CalibratedClassifierCV`):**
  - `method = "sigmoid"`, `cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)`, `ensemble = True`.

---

## 4. Two Architectural Findings on the Phase 11 `v1` Artifact & Phase 13 Isolated `v2` Remediation

1. **Fold-Level `scale_pos_weight` Pre-Computation (Minor Fold-Ratio Leakage Inside `n = 4,095`):**
   - In `phase11_bangladesh_dataset_audit_and_harmonization.py` line 384, `make_xgb(y)` computed `scale_pos_weight = 3836 / 259 = 14.81081081` on the full `n = 4,095` training partition before passing the estimator into `CalibratedClassifierCV(cv=5)`. Across the 5 internal folds (`n = 3,276` each), the exact fold-local negative-to-positive ratios are `14.826087` (4 folds with `207` positives) and `14.750000` (1 fold with `208` positives). While this involves zero locked-test (`n = 1,024`) leakage and shifts calibrated probabilities by `< 0.0002`, strict fold isolation requires computing `scale_pos_weight` inside each inner training fold.
2. **Absence of a Standalone 100%-Train Uncalibrated `XGBClassifier` Object inside `v1`:**
   - Because `v1` only serialized `CalibratedClassifierCV`, extracting uncalibrated screening indices required averaging the 5 internal 80%-train fold estimators (`[cc.estimator.predict_proba(X)[:, 1] for cc in cal_model.calibrated_classifiers_]`) rather than scoring a single 100%-train (`n = 4,095`) uncalibrated `XGBClassifier`.
3. **Phase 13 Audited Research-Only `v2` Bundle (Created Exclusively Inside `ML_Research/Phase13_Final_Audit/models/`):**
   - Without touching or overwriting the Phase 11 `v1` artifact, Phase 13 created:
     `ML_Research/Phase13_Final_Audit/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib`
   - This `v2` research bundle stores **both** (a) the standalone 100%-train uncalibrated `XGBClassifier` (`uncalibrated_full_train_base_model`), (b) the fold-local `DynamicPosWeightXGBClassifier`-backed `CalibratedClassifierCV` (`calibrated_model`), and (c) pre-computed pure out-of-fold (`1x5 OOF`) summary statistics so in-sample and out-of-fold score summaries are never conflated.
