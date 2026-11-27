# In-Repository Dataset Inventory & Integrity Audit

**Audit Date:** 2026-11-26  
**Governance Status:** `RESEARCH ONLY — NO NEW DATA COLLECTION AUTHORIZED`

This inventory documents the exact files present inside the repository, verified by SHA-256 checksums recorded in `../PRODUCTION_PROTECTION_MANIFEST.json`. No source data files were altered.

---

## 1. Summary of In-Repository Files

| Pathway ID | Dataset Name | Repository File Path | Raw Rows | Clean Rows | Positive Count (Prevalence) | Age Span | Sex Coverage | Split in Repo | License Status in Repo |
| --- | --- | --- | ---: | ---: | ---: | --- | --- | --- | --- |
| Pathway A | DiaBD (Bangladesh Diabetes) | `ML_Research/Phase06B/DiaBD/diabd_raw.csv` | 5,288 | 5,119 | 324 (6.33%) | 21–80 | Female & Male | Stratified 80/20 (`4,095` / `1,024`, `seed=42`) | `UNVERIFIED` (Paper states CC BY 4.0) |
| Pathway B | Cleveland Heart Disease | `dataset/raw/heart_cleveland_upload.csv` | 297 | 297 | 137 (46.13%) | 29–77 | Female & Male | Stratified 80/20 (`237` / `60`, `seed=42`) | `UNVERIFIED` (Historical UCI/Detrano 1984) |
| Pathway C | WHO South Asia Non-Lab CVD | `backend/app/services/bd_cvd_chart.py` | 700 cells | 700 cells | N/A (Risk lookup table) | 40–74 | Female & Male | Deterministic lookup (no train/test) | `UNVERIFIED` (Published WHO chart values) |
| Pathway D-Clean | Pima Canonical Raw | `ML_Research/Phase06B/Pima/pima_canonical_raw.csv` | 768 | 768 (zeros → NaN) | 268 (34.90%) | 21–81 | Female only | Stratified 80/20 (`614` OOF train / `154` held-out) | `UNVERIFIED` |
| Pathway D-Legacy | Pima Historical File (Quarantined Pipeline) | `dataset/raw/diabetes.csv` | 768 | 768 | 268 (34.90%) | 21–81 | Female only | Legacy leaked pipeline (`87.66%` quarantined) | `UNVERIFIED` |
| External Refusal | Pabna Diabetes Hospital Summary | `ML_Model/evaluation/pabna_external.json` | 465 (metadata) | Not scored | Not scored | Adult women | Female only | Refused for scoring due to unit mismatch | `UNVERIFIED` |

---

## 2. Pathway-Specific Schema & Quality Notes

### 2.1 DiaBD (`ML_Research/Phase06B/DiaBD/diabd_raw.csv`)
- **Columns (15)**: `age`, `gender`, `pulse_rate`, `systolic_bp`, `diastolic_bp`, `glucose`, `height`, `weight`, `bmi`, `family_diabetes`, `hypertensive`, `family_hypertension`, `cardiovascular_disease`, `stroke`, `diabetic`.
- **Missing Metadata**: Contains **no** participant ID, household ID, union/upazila/district identifier, clinic identifier, fasting-duration flag, medication-status flag, or collection date. Consequently, cluster-robust standard errors, geographic leave-one-site-out validation, and temporal validation cannot be computed from this CSV.
- **Deterministic Physiological Cleaning Rules (`5,288 → 5,119`, `169` rows removed)**:
  - `bmi` outside `[14, 45]`: 36 rows
  - `systolic_bp` outside `[80, 220]`: 6 rows
  - `diastolic_bp` outside `[50, 130]`: 6 rows
  - `height` outside `[1.35, 2.05]` m: 66 rows
  - `weight` outside `[35, 140]` kg: 85 rows
  - Disagreement `|bmi - weight/height²| / (weight/height²) > 0.15`: 0 additional rows after range bounds
  - Invalid binary/categorical values or `diastolic_bp >= systolic_bp`: 0 rows.
- **Collinearity & Anomaly Notes (Training Split Only)**:
  - `pulse_pressure = systolic_bp - diastolic_bp` correlates `r = 0.8336` with `systolic_bp`; `systolic_bp` and `diastolic_bp` correlate `r = 0.7183`.
  - `family_diabetes` exhibits an unexpected inverse sample proportion (`1.54%` in training positives vs. `3.13%` in training negatives; `r = -0.0225`), likely reflecting under-ascertainment of parental diagnosis in rural/older respondents rather than biological protection.

### 2.2 Cleveland Heart (`dataset/raw/heart_cleveland_upload.csv`)
- **Columns (14)**: `age`, `sex`, `cp`, `trestbps`, `chol`, `fbs`, `restecg`, `thalach`, `exang`, `oldpeak`, `slope`, `ca`, `thal`, `condition`.
- **Spectrum & Referral Bias**: Positive prevalence is `46.13%` (`137/297`) because participants were referred for invasive coronary angiography (`>= 50%` vessel diameter narrowing). Applying a `46%`-prevalence referral model directly to asymptomatic Bangladesh community adults (`~5–10%` prevalence) causes severe calibration and positive-predictive-value distortion unless explicitly scoped to cardiac workup referrals.

### 2.3 Pima (`pima_canonical_raw.csv`)
- **Biologically Impossible Zero Codes Converted to `NaN` Inside Pipeline**: `Glucose` (5), `BloodPressure` (35), `SkinThickness` (227), `Insulin` (374 — `48.7%` missing!), `BMI` (11).
- **Quarantine Enforcement**: Imputing `Insulin` conditioned on `Outcome` leaks the target label directly into tree splits, producing the invalid `87.66%` historical figure. Only fold-local `SimpleImputer(strategy="median")` is permitted in research benchmarks.
