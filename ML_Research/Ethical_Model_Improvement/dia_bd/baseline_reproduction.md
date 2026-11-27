# Phase 3 — Four-Pathway Exact Baseline Reproduction Report

**Generated UTC:** `2026-11-26T09:11:43.525373+00:00`  
**Protected Artifacts & DB Mutation Check:** `PASSED (0 bytes modified)`

---

## 1. Pathway A — Bangladesh Non-Lab Diabetes (`DiaBD`, `XGBClassifier`, cutoff `0.51`)

- **Cleaning Verification**: `5,288` raw rows → `5,119` clean rows (`324` positives = `6.33%`), Stratified 80/20 split (`4,095` train / `1,024` locked test, `seed=42`).
- **Locked Test Confusion Matrix (`n = 1,024`)**: `TN = 669`, `FP = 290`, `FN = 27`, `TP = 38` (**Exact match** to published baseline).

| Metric | Locked Test (`n = 1,024`) | 95% Interval (Wilson / Bootstrap) | Training 5-Fold OOF (`n = 4,095`) |
| --- | ---: | --- | ---: |
| Sensitivity / Recall | 0.5846 (58.46%) | 0.4634 – 0.6964 (Wilson) | 0.6293 |
| Specificity | 0.6976 (69.76%) | 0.6678 – 0.7258 (Wilson) | 0.7015 |
| Precision / PPV | 0.1159 (11.59%) | 0.0856 – 0.1550 (Wilson) | 0.1246 |
| Negative Predictive Value (NPV) | 0.9612 (96.12%) | 0.9441 – 0.9732 (Wilson) | 0.9656 |
| ROC-AUC | 0.7038 | 0.6397 – 0.7624 (Bootstrap) | 0.7210 |
| PR-AUC (Average Precision) | 0.1658 | 0.1153 – 0.2557 (Bootstrap) | 0.1463 |
| PR-AUC (Trapezoidal) | 0.1603 | — | 0.1438 |
| F1 Score | 0.1934 | — | 0.2080 |
| Accuracy | 0.6904 (69.04%) | 0.6614 – 0.7180 (Wilson) | 0.6969 |
| Majority Always-Negative Baseline | 0.9365 (93.65%) | Catches `0 / 65` positives | 0.9368 |
| Uncalibrated Brier Score | 0.1921 | — | 0.1871 |

### Training 5-Fold OOF Age-Band Verification (Confirming Young-Adult Gap)

| Age Band | Train Rows | Positives (Prevalence) | Sensitivity (Wilson 95% CI) | Within-Band PR-AUC (AP) | Median Positive Score |
| --- | ---: | ---: | --- | ---: | ---: |
| `21–40` | 1796 | 53 (2.95%) | 0.3208 (0.2109–0.4548) | 0.0745 | 0.3205 |
| `41–60` | 1756 | 154 (8.77%) | 0.7013 (0.6248–0.7680) | 0.1636 | 0.6543 |
| `61–80` | 543 | 52 (9.58%) | 0.7308 (0.5975–0.8323) | 0.1586 | 0.6176 |

---

## 2. Pathway B — Cleveland Cardiovascular Model (`LogisticRegression`, `n = 60` Locked Test)

- **Confusion Matrix**: `TN = 32`, `FP = 0`, `FN = 5`, `TP = 23` (**Exact match**).
- **Accuracy**: `0.9167` (Wilson 95% CI: `0.8193–0.9639`).
- **Sensitivity / Recall**: `0.8214` (`23/28`; Wilson 95% CI: `0.6441–0.9212`).
- **Specificity**: `1.0000` (`32/32`; Wilson 95% CI: `0.8928–1.0000`).
- **ROC-AUC**: `0.9542` (Bootstrap 95% CI: `0.8940–0.9978`).
- **PR-AUC (AP)**: `0.9626` (Bootstrap 95% CI: `0.9173–0.9975`).

---

## 3. Pathway C — WHO South Asia Non-Laboratory CVD Chart (`Lookup`)

- **Cell Consistency**: `700 / 700` published cells matched identically.
- **Boundary Enforcement**: Age `39` refused (`None`): `True`; Age `75` refused (`None`): `True`.

---

## 4. Pathway D — Pima Leakage-Free OOF & Pabna Refusal

- **Leakage-Free 5-Fold OOF on Training Split (`n = 614`, in-fold median imputation, `C=0.3`)**:
  - `PR-AUC (AP)` = `0.7166` (matches documented `0.7166`).
  - `Brier Score` = `0.1627` (matches documented `0.1627`).
  - Legacy leaked `87.66%` figure remains quarantined and excluded.
- **Pabna External Table (`465` women)**: Verified `scored == False` due to incompatible unit definitions.
