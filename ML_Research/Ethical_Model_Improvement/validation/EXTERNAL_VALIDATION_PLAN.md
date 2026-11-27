# External Validation Plan & Protocol (`PART 8`)

**Status:** `PRE-SPECIFIED EXTERNAL VALIDATION PROTOCOL`

---

## 1. Taxonomy of Validation Levels (Strict Terminology Rule)

In all VitaGuard AI reports and UI disclosures, validation evidence must be labeled using exact epidemiological categories:
- **Internal Cross-Validation**: Nested `5×5` stratified cross-validation within the `4,095`-row DiaBD training partition (`dia_bd/nested_cv_results.csv`). Measures algorithmic stability and rank discrimination within the same data-generating process.
- **Internal Held-Out Test**: Single-shot evaluation on the `1,024`-row DiaBD 20% stratified partition (`dia_bd/baseline_reproduction.md`). Shares the exact same unverified sampling frame as the training set — **NOT external validation**.
- **Geographic External Validation**: Scoring a frozen model without refitting on an independent cohort from distinct regions/sampling frames (e.g., evaluating DiaBD models across the 8 divisions in `WHO STEPS BGD_2018` or `BDHS 2022`).
- **Temporal Validation**: Evaluating on participants recruited in a later calendar period than model derivation.
- **Independent Cohort Validation**: Full discrimination, calibration-in-the-large, calibration slope, and subgroup audit on an independently collected dataset with verified laboratory endpoints.

---

## 2. Step-by-Step Protocol Once Registered-Access Microdata (`BGD_2018_STEPS_v01` / `BDHS 2022`) Are Obtained

1. **Pre-Scoring Schema & Unit Harmonization Audit**:
   - Filter to non-pregnant adults aged `21–69` (STEPS) or `21–80` (BDHS).
   - Separate **undiagnosed screening candidates** (no prior doctor-diagnosed diabetes and not taking insulin/OHA) from **known treated cases** (`rx_diabetes == 1`). Evaluate screening performance primarily on **undiagnosed adults**, reporting combined prevalence separately!
   - Convert units deterministically (`height_cm / 100 -> height_m`, mean of 2nd and 3rd seated BP readings -> `systolic_bp`, `diastolic_bp`, compute `pulse_pressure` and `high_bp`).
   - Harmonize `family_diabetes`: If present in the country questionnaire, map `Yes=1, No=0`; if absent (as in standard BDHS household biomarker recodes), evaluate a pre-registered **5-feature refit** (`age, sex, bmi, sbp, dbp` trained strictly on DiaBD train `4,095`) rather than imputing `family_diabetes = 0` silently.
2. **Frozen-Model External Scoring (Zero Refitting)**:
   - Score the frozen research artifacts (`c0_platt_calibrated_research_v1.joblib`, `c3_spline_gam_platt_research_v1.joblib`, `c4_monotonic_histgb_platt_research_v1.joblib`) against laboratory venous/capillary `FPG >= 7.0 mmol/L` (`126 mg/dL`).
   - Account for survey sampling weights and primary sampling unit (PSU) clustering when computing 95% confidence intervals!
3. **External Promotion Checks**:
   - Report overall and division-stratified (`Dhaka, Chattogram, Rajshahi, Khulna, Barishal, Sylhet, Rangpur, Mymensingh` + `Urban vs Rural`) Sensitivity, Specificity, PPV, NPV, ROC-AUC, PR-AUC, Calibration Intercept, Calibration Slope, and Decision Curve Net Benefit.
   - Only if calibration slope lies in `[0.85, 1.15]` (or after documented intercept-only updating validated on held-out divisions) and sensitivity meets clinical safety floors may a versioned release proposal be submitted for governance review.
