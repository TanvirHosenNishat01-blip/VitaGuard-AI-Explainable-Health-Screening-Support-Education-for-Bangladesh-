# Phase 12 — Bangladesh External Validation & Research Model Development Protocol (`Sections 2, 4, 5, 6, 7`)

**Program:** TriNexus — VitaGuard AI (`ML_Research/Ethical_Model_Improvement/`)  
**Audit Date:** `2026-11-26`  
**Production Boundary:** `STRICT_READ_ONLY_IMMUTABLE` (Verified in `PHASE12_PRODUCTION_PROTECTION.json`)

---

## 1. Phase 11 Frozen Artifact Audit (`Section 2`)

Before authorizing any external evaluation protocol, we programmatically deserialized and audited `models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` in `scripts/phase12_audit_and_deliverables_runner.py`:

| Audit Dimension | Verified Specification | Audit Verdict |
| --- | --- | --- |
| **File & SHA-256 Checksum** | `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` (`1,161,689` bytes; `SHA-256: f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d`) | **VERIFIED (`100%` match to `RESEARCH_ARTIFACTS_SHA256.json`)** |
| **Training Data Provenance** | `DiaBD` (`ML_Research/Phase06B/DiaBD/diabd_raw.csv`, `5,119` clean rows), restricted strictly to the **80% stratified training partition (`n = 4,095`, `259` positives = `6.32%`, `random_state = 42`)**. | **VERIFIED** |
| **Train / Locked-Test Separation** | Exact index intersection between `tr_idx (4,095)` and `te_idx (1,024)` equals **`0`**. Locked test set (`n = 1,024`) was completely excluded. | **VERIFIED** |
| **Exact 7 Input Features & Order** | `['age', 'sex', 'bmi', 'systolic_bp', 'diastolic_bp', 'pulse_pressure', 'high_bp']` (confirmed identically across all 5 inner `XGBClassifier.feature_names_in_` arrays; `family_diabetes` excluded). | **VERIFIED** |
| **Feature Transformations** | `sex`: `0 = Female, 1 = Male`; `bmi = weight_kg / height_m^2`; `pulse_pressure = systolic_bp - diastolic_bp`; `high_bp = 1` if `systolic_bp >= 140` or `diastolic_bp >= 90` else `0`. No global scaler required for tree splits. | **VERIFIED** |
| **Base Estimator Parameters** | `XGBClassifier(objective='binary:logistic', eval_metric='logloss', n_estimators=200, max_depth=3, learning_rate=0.03, min_child_weight=10, subsample=0.8, colsample_bytree=0.8, reg_lambda=10, scale_pos_weight=14.810811, random_state=42)` | **VERIFIED** *(Note: `scale_pos_weight=14.810811` was computed on full `n=4,095` `y` prior to 5-fold calibration wrapping; fold-local outer CV check in Phase 11 confirmed `0.0000` impact on ranking `ROC-AUC = 0.7230, PR-AUC = 0.1474`).* |
| **Calibration Method & Parameters** | `CalibratedClassifierCV(method='sigmoid', cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=42))` — 5 inner `_SigmoidCalibration` models with slopes $a_k \in [-5.3414, -3.0171]$ and intercepts $b_k \in [4.0497, 5.3124]$. | **VERIFIED** |
| **CRITICAL Scale & Threshold Audit Finding** | Calling `cal_model.predict_proba(X)[:, 1]` returns **Platt-calibrated probabilities** bounded in **`[0.0145, 0.2321]` (`mean = 0.0633`, `0 / 4,095` rows `>= 0.51`)**! By contrast, the uncalibrated base `XGBClassifier` ensemble (`mean([cc.estimator.predict_proba(X)[:, 1]])`) spans **`[0.0473, 0.8521]` (`mean = 0.3804`, `1,279 / 4,095` rows `>= 0.51`)**. | **CRITICAL GUARD ENFORCED:** External evaluation at the production `0.51` cutoff **must** score the **uncalibrated base estimator (`mean` of the 5 inner `cc.estimator.predict_proba`)**, whereas `cal_model.predict_proba` is evaluated strictly for **Brier Score, Brier Skill Score (`BSS`), Cox intercept/slope, reliability diagrams, and DCA (`pt = 0.03–0.12`)**! |

---

## 2. Three-Track External Validation & Development Architecture

### Track A — Frozen DiaBD 7-Feature External Validation (`Section 4`)
- **Rule:** Evaluate frozen `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` **without retraining, re-weighting, recalibrating, or tuning thresholds** on external cohorts.
- **Exact Feature Harmonization Contract (`age, sex, bmi, systolic_bp, diastolic_bp, pulse_pressure, high_bp`):**
  1. `age`: years (`21–69` primary DiaBD overlap slice in STEPS; `18–69` full STEPS adult slice reported alongside; `21–80` and `18+` in BDHS 2022).
  2. `sex`: `0 = Female`, `1 = Male` (`STEPS sex` is already `0=women, 1=men`; `BDHS hv104` `1=Male, 2=Female` mapped to `1/0`).
  3. `bmi`: $\text{weight}_{\text{kg}} / (\text{height}_{\text{cm}} / 100)^2$ after **excluding pregnant women (`STEPS m8 == 1`, `n = 139`)** and **masking refusal sentinel codes (`>= 777` in STEPS `m11, m12`; `>= 9990` in BDHS)**.
  4. `systolic_bp` & `diastolic_bp`: **Mean of Reading 2 and Reading 3** (`0.5*(m5a+m6a)` and `0.5*(m5b+m6b)` in STEPS; mean of 2nd & 3rd `UA-767F/FAC` readings in BDHS), stripping `>= 777` sentinels.
  5. `pulse_pressure`: `systolic_bp - diastolic_bp`.
  6. `high_bp`: `1` if `systolic_bp >= 140` or `diastolic_bp >= 90`, else `0`.
- **Separate Outcomes Evaluated (`Never Called Confirmed Clinical Diagnoses`):**
  - **`L1` (Primary Screening Endpoint — Undiagnosed Fasting Hyperglycaemia):** Verified overnight fast (`STEPS b1 == 2` [ate/drank nothing 12h]; `BDHS >= 8h` fast), non-pregnant, **no prior diabetes diagnosis and no active diabetes medication** (`(h6==2 or h7a==2) and h8!=1 and h9!=1 and b6!=1`), with `FPG >= 126.0 mg/dL` (`7.0 mmol/L`).
  - **`L2` (Secondary Burden Endpoint — Composite Prevalent Diabetes):** Non-pregnant, fasted `FPG >= 126.0 mg/dL` (`7.0 mmol/L`) **OR** active prescribed oral/insulin diabetes medication (`h8 == 1 or h9 == 1 or b6 == 1`).

### Track B — Separate STEPS Waist & Lifestyle Feature Research (`Section 6`)
- **Firewall:** Executed **only on `STEPS 2018` (`bgd2018`)** using **`StratifiedGroupKFold(n_splits=5)` grouped by `psu` (`495` PSUs)** on identical eligible `Label L1` participants.
- **Ablation Arms:** `Arm B0 (7F)` vs. `Arm B1 (7F + waist m14)` vs. `Arm B2 (7F + WHtR m14/m11)` vs. `Arm B3 (7F + waist + WHtR)` vs. `Arm B4 (+ smoked t1 + smokeless tobacco t12)` vs. `Arm B5 (+ simplified sedentary/activity indicators)`.
- **Non-Transferability to BDHS:** Because `BDHS 2022` lacks waist circumference (`m14`), smokeless tobacco across all `18+` biomarker adults, and GPAQ physical activity, **Track B models cannot be validated on `BDHS 2022`**.

### Track C — `BDHS 2022` Independent Temporal External Validation (`Section 7`)
- **Firewall:** Kept **100% untouched** during all DiaBD and STEPS 2018 feature selection, hyperparameter tuning, model fitting, calibration fitting, and threshold selection. Evaluates only the frozen `7-Feature` model (`and, if separately pre-registered after Track A, a frozen STEPS-derived 7-Feature model`).

---

## 3. Survey-Weighted vs. Unweighted & PSU-Cluster Statistical Protocol (`Section 5`)

For every external run (once microdata access is authorized):
1. **Unweighted Sample Performance:** Direct sample confusion matrix (`TN, FP, FN, TP`), point metrics, and **PSU-cluster stratified bootstrap 95% CIs** (`2,000` replicates resampling PSUs with replacement within `division × urban/rural` strata).
2. **Survey-Weighted Population Performance:** Horvitz–Thompson weighted estimates using **`wstep3`** (STEPS Step 3 biochemical weight) or **DHS biomarker subsample weight (`weight / 10^6`)**:
   $$\widehat{\text{Sens}}_{w} = \frac{\sum_{i \in \text{TP}} w_i}{\sum_{i : y_i = 1} w_i}, \quad \widehat{\text{Spec}}_{w} = \frac{\sum_{i \in \text{TN}} w_i}{\sum_{i : y_i = 0} w_i}, \quad \widehat{\text{Brier}}_{w} = \frac{\sum_{i=1}^N w_i (y_i - \hat{p}_i)^2}{\sum_{i=1}^N w_i}$$
   with design-consistent Taylor-linearized / PSU-cluster bootstrap 95% CIs.
