# PHASE 13 — CRITICAL AUDIT A: `CalibratedClassifierCV` Internal Structure & Score Extraction Audit

**Project:** TriNexus — VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Research)  
**Phase:** Phase 13 — Final Scientific Integrity, Implementation Verification & Reproducibility Audit  
**Isolation Directory:** `ML_Research/Phase13_Final_Audit/`  
**Audit Verdict:** **`VERIFIED — MATHEMATICAL IDENTITY CONFIRMED TO FLOAT32 PRECISION (< 4.54e-8); PHASE 12 IN-SAMPLE VS. OOF EXTRACTION DISCREPANCY IDENTIFIED AND RESOLVED IN V2 ARTIFACT`**

---

## 1. Runtime & Wrapper Structure of `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`

Direct runtime introspection of `ML_Research/Ethical_Model_Improvement/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` (`1,161,689` bytes, SHA-256: `f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d`) under `Python 3.14.4`, `scikit-learn 1.9.1`, and `xgboost 3.4.1` confirms:

- **Top-Level Bundle Dictionary Keys:** `["status", "trained_on_diabd_train_rows", "features", "dropped_incompatible_feature", "pipeline"]`
- **Wrapper Object (`bundle["pipeline"]`):** `sklearn.calibration.CalibratedClassifierCV`
  - `method`: `'sigmoid'` (Platt scaling)
  - `ensemble`: `True`
  - `classes_`: `np.array([0, 1])` (`0 = Non-Diabetic`, `1 = Diabetic`)
  - `cv`: `StratifiedKFold(n_splits=5, random_state=42, shuffle=True)`
  - `len(calibrated_classifiers_)`: `5` (`sklearn.calibration._CalibratedClassifier` instances)

### 1.1 Per-Fold Internal Attribute Table (`calibrated_classifiers_[0..4]`)

For every element `cc` in `cal_model.calibrated_classifiers_`:
- `hasattr(cc, "estimator") == True` (`hasattr(cc, "base_estimator") == False` in `scikit-learn 1.9.1`)
- `type(cc.estimator)`: `xgboost.sklearn.XGBClassifier` (`classes_ == [0, 1]`, `scale_pos_weight == 14.81081081081081`)
- `type(cc.calibrators[0])`: `sklearn.calibration._SigmoidCalibration` with fitted attributes `a_` (slope) and `b_` (intercept):

| Fold Index ($k$) | Inner Train Rows ($4/5$) | Inner Val Rows ($1/5$) | Inner Train Positives | Inner Val Positives | Exact Fold-Local `neg/pos` | Fitted `_SigmoidCalibration` Slope ($a_k$) | Fitted `_SigmoidCalibration` Intercept ($b_k$) | Max $\|\text{Manual Sigmoid} - \text{cc.predict\_proba}\|$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Fold 0** | `3,276` | `819` | `207` | `52` | `14.826087` | `-3.017138` | `+4.049710` | `4.5392e-08` |
| **Fold 1** | `3,276` | `819` | `207` | `52` | `14.826087` | `-1.547151` | `+3.368857` | `< 4.60e-08` |
| **Fold 2** | `3,276` | `819` | `207` | `52` | `14.826087` | `-2.707200` | `+3.927742` | `< 4.60e-08` |
| **Fold 3** | `3,276` | `819` | `207` | `52` | `14.826087` | `-2.681986` | `+3.890218` | `< 4.60e-08` |
| **Fold 4** | `3,276` | `819` | `208` | `51` | `14.750000` | `-2.587781` | `+3.876878` | `< 4.60e-08` |

---

## 2. Mathematical Verification of `scikit-learn` `_SigmoidCalibration` on `XGBClassifier`

A subtle implementation detail of `scikit-learn`'s `_CalibratedClassifier` is how base estimator predictions are fed into `_SigmoidCalibration`:
1. Because `XGBClassifier` implements `predict_proba(X)` and does **not** implement `decision_function(X)`, `_CalibratedClassifier._obtain_predictions(X)` extracts the **raw positive-class probability** $f_k(x) = \text{cc.estimator.predict\_proba}(x)[:, 1] \in (0, 1)$ (in `np.float32`), **not** the log-odds $\text{logit}(f_k(x))$.
2. `_SigmoidCalibration.predict(f_k(x))` then evaluates:
   $$p_k(x) = \frac{1}{1 + \exp\big(a_k \, f_k(x) + b_k\big)}$$
   where $a_k < 0$ (e.g., $a_0 = -3.017138$) and $b_k > 0$ (e.g., $b_0 = +4.049710$).
   - When $f_k(x) \to 0$, $p_k(x) \to \frac{1}{1 + \exp(4.0497)} \approx 0.0171$ ($1.71\%$).
   - When $f_k(x) \to 0.85$, $p_k(x) \to \frac{1}{1 + \exp(-3.0171 \times 0.85 + 4.0497)} \approx 0.1847$ ($18.47\%$).
3. Finally, `CalibratedClassifierCV.predict_proba(X)[:, 1]` computes the arithmetic mean across the 5 fold-calibrated probabilities:
   $$p_{\text{cal}}(x) = \frac{1}{5} \sum_{k=0}^{4} p_k(x)$$
   Across all `n = 4,095` training rows and all `n = 1,024` locked test rows, the maximum absolute difference between $\frac{1}{5}\sum_{k=0}^4 \text{cc}_k.\text{predict\_proba}(X)[:, 1]$ and `cal_model.predict_proba(X)[:, 1]` is **`< 1.0e-15` (exact IEEE-754 double precision)**.

---

## 3. Forensic Discovery: In-Sample Mixture vs. Pure Out-of-Fold Extraction (`DISC-01` & `DISC-02`)

In Phase 12 (`ML_Research/Ethical_Model_Improvement/scripts/phase12_audit_and_deliverables_runner.py`, function `audit_phase11_frozen_artifact()`, lines 215–217), the audit script executed:

```python
cal_probs = cal_model.predict_proba(x7_train)[:, 1]
uncal_fold_probs = np.column_stack([
    cc.estimator.predict_proba(x7_train)[:, 1] for cc in cal_model.calibrated_classifiers_
])
uncal_mean_probs = uncal_fold_probs.mean(axis=1)
```

### 3.1 Why Evaluating `cal_model` on `x7_train` Is an 80% In-Sample / 20% Out-of-Fold Mixture

Because `cal_model` was fitted on `x7_train` (`n = 4,095`), each of its 5 internal fold estimators `cc.estimator` was trained on $4/5$ (`80%`, `3,276` rows) of `x7_train` and held out $1/5$ (`20%`, `819` rows) for fitting its sigmoid calibrator. Consequently:
- When `cc.estimator.predict_proba(x7_train)` is evaluated on all `4,095` rows of `x7_train`, **4 of the 5 estimators scored each row `in-sample` (having trained on that row)** and only **1 of the 5 estimators scored that row `out-of-fold`**.
- This explains why `PHASE12_PRODUCTION_PROTECTION.json` recorded:
  - **80/20 In-Sample Mixture (`x7_train` on frozen `v1` artifact):**
    - Uncalibrated base ensemble: `min = 0.0473`, `max = 0.8521`, `mean = 0.3804`, **`count_ge_0_51 = 1,279`**
    - Calibrated probability: `min = 0.0145`, `max = 0.2321`, `mean = 0.0633`, **`count_ge_0_51 = 0`**
  - **Pure `5x5` Nested Outer Out-of-Fold (`EXTERNAL_VALIDATION_METRICS.csv` row 1):**
    - Uncalibrated outer OOF: `min = 0.0306`, `max = 0.8654`, `mean = 0.3804`, **`count_ge_0_51 = 1,309` (`TP = 163, FP = 1,146`)**
    - Calibrated outer OOF: `min = 0.0169`, `max = 0.2144`, `mean = 0.0635`, **`count_ge_0_51 = 0`**
- Furthermore, in `PHASE12_PRODUCTION_PROTECTION.json`, `critical_audit_notes[0]` contained a hardcoded narrative string citing the OOF range `"[0.0170, 0.2144] (mean 0.0634)"` right below the JSON fields showing `min: 0.0145, max: 0.2321, mean: 0.0633` (`DISC-02`).

### 3.2 Side-by-Side Comparison of All Four Score Extraction Modes (`n = 4,095` Train & `n = 1,024` Locked Test)

| Evaluation Mode | Cohort ($N$) | Score Type | Min | Median | Mean | Max | Count $\ge 0.51$ | Sensitivity at $0.51$ | Specificity at $0.51$ |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Phase 12 Frozen `v1` In-Sample 80/20 Mixture** | Train (`4,095`) | Uncalibrated 5-Fold Average | `0.0473` | `0.3694` | `0.3804` | `0.8521` | `1,279` | *In-sample mixture* | *In-sample mixture* |
| **2. Pure `1x5` Out-of-Fold (Frozen `v1` Splits)** | Train (`4,095`) | Uncalibrated Pure OOF | `0.0221` | `0.3712` | `0.3807` | `0.8920` | `1,291` | `0.6332` (`164/259`) | `0.7062` (`2709/3836`) |
| **3. Pure `5x5` Nested Outer Out-of-Fold** | Train (`4,095`) | Uncalibrated Outer OOF | `0.0306` | `0.3718` | `0.3804` | `0.8654` | `1,309` | `0.6293` (`163/259`) | `0.7013` (`2690/3836`) |
| **4. Pure `5x5` Nested Outer Out-of-Fold** | Train (`4,095`) | Platt-Calibrated Outer OOF | `0.0169` | `0.0528` | `0.0635` | `0.2144` | `0` | `0.0000` (`0/259`) | `1.0000` (`3836/3836`) |
| **5. Locked Holdout Test (Bagged 5×80% Base)** | Test (`1,024`) | Uncalibrated 5-Fold Average | `0.0504` | `0.3734` | `0.3824` | `0.8380` | `322` | `0.5846` (`38/65`) | `0.7039` (`675/959`) |
| **6. Locked Holdout Test (Standalone 100% Base)** | Test (`1,024`) | Uncalibrated Single 100% XGB | `0.0419` | `0.3708` | `0.3813` | `0.8530` | `327` | `0.5846` (`38/65`) | `0.6986` (`670/959`) |
| **7. Locked Holdout Test (Platt-Calibrated)** | Test (`1,024`) | Platt-Calibrated Ensemble | `0.0149` | `0.0531` | `0.0634` | `0.2248` | `0` | `0.0000` (`0/65`) | `1.0000` (`959/959`) |

---

## 4. Phase 13 Isolated Remediation: Audited `v2` Research Artifact

To ensure future external validation scripts never need to average 5 internal 80%-train fold estimators to obtain uncalibrated screening scores (and to enforce fold-local `scale_pos_weight` inside `CalibratedClassifierCV`), Phase 13 serialized an audited `v2` research artifact strictly inside `ML_Research/Phase13_Final_Audit/models/`:
- **Path:** `ML_Research/Phase13_Final_Audit/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib`
- **Contents:**
  1. `uncalibrated_full_train_base_model`: Standalone `XGBClassifier` fitted on `100%` of `x7_train` (`n = 4,095`) for uncalibrated screening index evaluation at cutoff `0.51`.
  2. `calibrated_model`: `CalibratedClassifierCV(method='sigmoid', cv=5)` wrapping `DynamicPosWeightXGBClassifier` (which computes `scale_pos_weight` strictly inside each 4/5 inner fold training split).
  3. `pure_oof_1x5_uncalibrated_summary` and `pure_oof_1x5_calibrated_summary`: Pre-computed strictly out-of-fold reference summaries.
