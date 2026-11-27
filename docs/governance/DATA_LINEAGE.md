# Data lineage

**Governance:** NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED

This note traces what the running API uses. It does not change model files, thresholds, or stored screening rows.

## Runtime paths

| Pathway | Input | Code | Artifact | Output meaning |
| --- | --- | --- | --- | --- |
| Bangladesh DiaBD | Age, sex, BMI, blood pressure, family history, consent | `backend/app/routes/bangladesh.py` → `predict_bd_diabetes` | `backend/app/ml_models/bd_diabetes.joblib` | Uncalibrated screening score with local TreeSHAP. Not a diagnosis. |
| WHO chart | Age 40–74, sex, smoking, systolic pressure, BMI, prior CVD, consent | `bangladesh.py` → `lookup_chart` | Cells in `bd_cvd_chart.py` | Published chart cell. Not a trained model. |
| Cleveland | Fixed synthetic profile ID | `POST /api/research/cleveland/demo` → named 13-feature pipeline | `cardio_model.joblib`, `cardio_scaler.joblib` | Historical catheterization-cohort estimate. Not community screening. |
| Pima | Synthetic example identifier | `POST /api/research/pima/demo` | `ML_Model/models/best_model.pkl` with historical imputer and scaler | Teaching score only. The two prior personal inference routes return 410. No database dependency or clinical record creation. |

Research pickles under `ML_Research/Phase06B/Artifacts/` are not loaded by these API routes. They stay in the hash baseline so they are not edited by accident.

`GET /api/ai/lineage` repeats this table at runtime, including the SHA-256 from `ML_ARTIFACT_BASELINE.json` for trained artifacts. The knowledge hub searches project documents only and is not part of the prediction engine.

## Consent line

Neither synthetic demo creates a consent event or screening record. Each accepted personal screening request writes one row in `screening_consents`: pathway, consent version `2026-11-19.screening.v1`, language (`en` or `bn`), and time. The row does not store measurements. A signed-in person can withdraw. The next estimate needs a new explicit consent.

Guest requests can store a consent event with no user id. They still do not store the measurements in that table.

## DiaBD sampling frame

The metrics file cites Mendeley DOI 10.17632/m8cgwxs9s6 and describes 63 unions, ages 21 to 80. An older inventory describes a BIRDEM Dhaka and Mymensingh outpatient catchment. `diabd_raw.csv` has no site, union, or date column. Dataset sampling frame and site-level provenance have not been independently verified from the available source documentation. The published model still uses 5,119 clean rows and 324 positives, with locked-test accuracy 0.6904, precision 0.1159, recall 0.5846, 290 false positives, 27 false negatives, and cutoff 0.51.

## What is not a lineage claim

- No BMRC or DGHS approval.
- No prospective validation.
- No statement that historical screening rows were migrated or corrected.
- Licenses for redistribution remain NOT VERIFIED. See `DATA_CARDS.md`.
