# PHASE 13 — CRITICAL AUDIT B: Operating Threshold (`0.51`) Provenance & Calibration Scale Audit

**Project:** TriNexus — VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Research)  
**Phase:** Phase 13 — Final Scientific Integrity, Implementation Verification & Reproducibility Audit  
**Isolation Directory:** `ML_Research/Phase13_Final_Audit/`  
**7-Feature Cutoff Classification Verdict:** **`INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F`**

---

## 1. Exact Historical Provenance of the `0.51` Cutoff (8-Feature Production Champion)

Forensic code inspection of [`backend/train_bd_diabetes.py`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/train_bd_diabetes.py#L37-L110) and [`ML_Model/evaluation/bd_diabetes_metrics.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Model/evaluation/bd_diabetes_metrics.json#L53-L73) establishes the exact origin of the `0.51` operating threshold:

1. **Dataset & Split Where `0.51` Was Selected:**
   - Cleaned DiaBD dataset ($N_{\text{clean}} = 5,119$, $324$ positives) partitioned via `train_test_split(frame.index, test_size=0.2, random_state=42, stratify=y)` into **$N_{\text{train}} = 4,095$ (`259` positives, `3,836` negatives)** and a sealed test set of **$N_{\text{test}} = 1,024$ (`65` positives, `959` negatives)**.
   - The `0.51` cutoff was chosen **exclusively on the 5-fold out-of-fold training predictions** (`FOLDS = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)`) of the 8-feature `XGBClassifier` (`age`, `sex`, `bmi`, `systolic_bp`, `diastolic_bp`, `family_diabetes`, `pulse_pressure`, `high_bp`). The held-out test set ($N = 1,024$) was never touched during threshold selection.
2. **Exact Selection Algorithm (`best_point` in `backend/train_bd_diabetes.py`, lines 89–110):**
   - Constants: `RECALL_FLOOR = 0.648` (defined in the module docstring as `"first logistic model minus 0.02"`), `MIN_ACCURACY_GAIN = 0.005` (`+0.5` percentage points over the baseline Random Forest).
   - Grid search over candidate thresholds `threshold = step / 100` for `step in range(2, 99)` (`0.02` to `0.98` in increments of `0.01`):
     ```python
     for step in range(2, 99):
         threshold = step / 100
         predictions = probabilities >= threshold
         recall = float(recall_score(y_train, predictions, zero_division=0))
         if recall < RECALL_FLOOR:
             continue
         eligible.append((float(accuracy_score(y_train, predictions)), recall, -threshold))
     accuracy, recall, negative_threshold = max(eligible)
     ```
   - Among all thresholds achieving `recall >= 0.648` on the 5-fold OOF uncalibrated scores of the tuned 8-feature `XGBClassifier` (`n_estimators=200, max_depth=3, learning_rate=0.03, min_child_weight=10, subsample=0.8, colsample_bytree=0.8, reg_lambda=10, scale_pos_weight=14.81081081081081`), **`threshold = 0.51` maximized training-fold accuracy** (`0.7040293040293041`, `2,883 / 4,095`) while achieving **`recall = 0.6486486486486487` (`168 / 259` positives)**.
3. **Which Score Scale `0.51` Applies To:**
   - The `0.51` threshold applies **exclusively to the uncalibrated loss-reweighted (`scale_pos_weight = 14.8108`) XGBoost screening index** (`range [0.03, 0.87]`, `mean 0.3804`).
   - In production ([`backend/app/services/bd_diabetes_service.py`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/app/services/bd_diabetes_service.py#L77-L103)), `_bundle["threshold"] == 0.51` is compared against `float(_bundle["model"].predict_proba(features)[0, 1])`, which is explicitly labeled as an `uncalibrated_high_sensitivity_screening` `triage_screening_index` (`score_index_0_to_100`).

---

## 2. Why `0.51` Is NOT an Independently Validated Cutoff for the 7-Feature Harmonized Model (`D1_7F`)

When `family_diabetes` is dropped to form the 7-feature STEPS/BDHS-harmonized schema (`age, sex, bmi, systolic_bp, diastolic_bp, pulse_pressure, high_bp`):

1. **No Independent 7-Feature Threshold Re-Optimization Was Performed in Phases 11–12:**
   - Phase 11 and Phase 12 held the cutoff fixed at `0.51` to provide a controlled `ceteris paribus` paired comparison against the 8-feature baseline at the exact production operating point.
   - However, on the 7-feature uncalibrated OOF scores (`n = 4,095`), applying `0.51` yields:
     - **1×5 CV (`seed=42`) OOF:** `Recall = 0.6332` (`164 / 259`), `Accuracy = 0.7099` (`2,907 / 4,095`) — slightly below the historical `RECALL_FLOOR = 0.648` (`168 / 259`).
     - **5×5 Nested Outer OOF:** `Recall (Sensitivity) = 0.6293` (`163 / 259`), `Specificity = 0.7013` (`2,690 / 3,836`), `PPV = 0.1245` (`163 / 1,309`), `NPV = 0.9656` (`2,690 / 2,786`), `Accuracy = 0.6967`.
   - If the historical `best_point(RECALL_FLOOR=0.648)` rule from `backend/train_bd_diabetes.py` were applied independently to the 7-feature model, it would select **`threshold = 0.50`** (`recall >= 0.6486`, `168 / 259`) rather than `0.51`.
2. **Complete Incompatibility of `0.51` with Platt-Calibrated Probabilities:**
   - Because DiaBD training prevalence is `6.3248%` (`259 / 4,095`), properly nested 5-fold Platt sigmoid calibration maps the 7-feature model's predictions onto the true probability scale:
     - **5×5 Outer OOF Calibrated Probability Range:** `[0.0169, 0.2144]` (`mean = 0.0635`, `median = 0.0528`).
     - **1×5 Frozen `v1` In-Sample Mixture Calibrated Probability Range:** `[0.0145, 0.2321]` (`mean = 0.0633`).
     - **Locked Holdout Test (`n = 1,024`) Calibrated Probability Range:** `[0.0149, 0.2248]` (`mean = 0.0634`).
   - Because the maximum Platt-calibrated probability across all `5,119` cleaned DiaBD participants is `< 0.24`, applying `threshold = 0.51` to Platt-calibrated probabilities yields **`0 / 259` true positives (`Sensitivity = 0.00%`, `Specificity = 100.00%`)**.
   - On the Platt-calibrated probability scale (`D1_7F`), clinically meaningful research screening cutoffs lie in the `0.05–0.08` (5%–8% absolute predicted risk) range:
     - **Calibrated Cutoff $\tau_{\text{cal}} = 0.05$ (`5.0%` Risk):** High-sensitivity community outreach tier (`Sensitivity ~ 75%–78%`, `Specificity ~ 54%–56%`).
     - **Calibrated Cutoff $\tau_{\text{cal}} = 0.0632$ (`6.32%` Prevalence-Matched Risk):** Balanced screening point matching the uncalibrated `0.50–0.51` operating characteristics (`Sensitivity ~ 63%–65%`, `Specificity ~ 70%–71%`).
     - **Calibrated Cutoff $\tau_{\text{cal}} = 0.08$ (`8.0%` Risk):** Outpatient clinic triage tier (`Sensitivity ~ 52%–55%`, `Specificity ~ 78%–80%`).

---

## 3. Mandatory Phase 13 Threshold Governance Declaration

In all Phase 13 and future external validation reports:
- The `0.51` cutoff on the 7-feature model is formally designated as:  
  **`INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F`**
- `0.51` must **only** be applied to the **uncalibrated `scale_pos_weight`-weighted base XGBoost screening index** (`[0, 1]` triage index), **never** to Platt-calibrated probabilities.
- Production threshold (`0.51` on the 8-feature production `bd_diabetes.joblib` model) remains **strictly unchanged**.
