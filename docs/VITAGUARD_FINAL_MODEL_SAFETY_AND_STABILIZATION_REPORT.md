# Final model safety and stabilization review

## Safety decision

The historical Pima XGBoost model is available only for a synthetic teaching demonstration. The two previous personal-inference endpoints are retired for every role. Historical records remain accessible to authorized readers with their provenance and limitations. The application has no independent clinical validation. This phase introduced no new fitted model or threshold.

## Why the Pima restriction applies

The serving champion, processed training split and processed test split matched the SHA-256 values in the legacy training metadata. Missing insulin in the historical dataset was filled using the outcome label. This leaks information that would be unavailable when evaluating a new person. The reported 87.66% accuracy is invalid. The separate canonical Pima logistic evaluation (internal average precision 0.7166 and Brier 0.1627) concerns a different training pipeline. It cannot rehabilitate the historical artifact. [Prior safety audit](../ML_Research/Advanced_Validation_Reliability/ACTIVE_MODEL_SAFETY_AUDIT.md)

## Backend enforcement and patient experience

| Request | Result |
| --- | --- |
| POST `/api/predict` or `/api/predict/diabetes` | HTTP 410, `detail.code = PIMA_SYNTHETIC_ONLY`. The route has no body parser, inference call, role exception or database dependency. |
| POST `/api/research/pima/demo` with exactly `{"profile_id":"example_a"}` or `{"profile_id":"example_b"}` | The server selects an invented, immutable eight-value profile. The response contains its identifier, a 0–100 demonstration score, `research_only: true` and `saved: false`. |
| Unknown identifier, personal fields, additional body properties, malformed body or query parameters on the demo | HTTP 422, `detail.code = PIMA_INVALID_PROFILE`. Submitted values are omitted from the error. |
| Demo artifacts unavailable | HTTP 503 with a stable error code. No fallback to individual inference. |

The service accepts a fixture identifier as its only argument. It loads the original local imputer, scaler and champion lazily for the teaching example. The unused arbitrary-value scoring function was removed. Repository training and historical explanation scripts remain offline. The demo route has no database, consent-event, notification, review or appointment side effects.

The Bengali and English Pima pages explain how using the label affected insulin imputation. Each offers a choice of two examples and a labeled demonstration output. Technical details identify the historical population and the separately evaluated logistic model. Public assessment, research, evidence and navigation surfaces now distinguish the demo from personal-input pathways.

## Existing records and clinical workflows

The legacy diabetes prediction table represents historical Pima outputs. Archive metadata is computed at presentation time. The application retains stored rows and their original scores, existing authorized clinician notes, and existing appointment administration. The patient and clinician views identify the compromised model. Archive scores are excluded from current risk summaries. New Pima-based appointment, guideline and review actions are closed. Read-only archive access does not grant access to another patient's records. The release requires no migration or backfill.

## Four pathways and research evidence

| Pathway | Current boundary | Outstanding limitation |
| --- | --- | --- |
| DiaBD | Experimental uncalibrated screening index. Original six observed inputs, derived fields, age and 0.51 active cutoff are preserved. | On development folds only, the spline with age detected 13/53 positives aged ≤40. Without age it detected 26/53, but overall FP rose from 1,245 to 1,521 and AP fell from 0.1466 to 0.1326. These numbers describe offline candidates. The disparity's cause and the active rule's external subgroup performance remain unresolved. |
| Pima | Two server-controlled synthetic examples. Historical model and invalid accuracy record remain preserved for teaching. | Personal screening and clinical use are prohibited. Replacement would require leakage-free development, separate evaluation and clinical review. |
| Cleveland | Historical catheterization referral-cohort research pathway. The existing consented personal-input route and patient-saving behavior remain available. Serving uses all 13 named features in scaler order. | This population does not establish community triage utility. Before real patient use, restrict access to supervised research or synthetic examples unless qualified reviewers approve a defined intended use and independent outcome validation. |
| WHO South Asia | Deterministic, non-laboratory ten-year chart lookup for ages 40–74. A prior heart attack or stroke excludes use. | Matching the published cells verifies lookup implementation only. Local outcome validity remains unestablished. |

[Age subgroup evidence](../ML_Research/Advanced_Validation_Reliability/DIABD_AGE_SUBGROUP_ROOT_CAUSE_REPORT.md) · [Model and artifact registry](governance/MODEL_REGISTRY.json)

## Independent dataset acquisition checklist

The previously investigated Bangladesh STEPS and DHS survey sources are possible secondary research cohorts. Neither has been confirmed eligible to validate the complete frozen DiaBD model. A custodian and qualified clinical/statistical reviewers must resolve the following before using any restricted records.

- Document the licensed version, permitted purpose, approval owner, storage and retention terms, publication rights and authorized deidentified access.
- Identify collection dates, sampling frame, eligibility, selection stages, cluster and stratum identifiers, biomarker weights and nonresponse. Determine support for ages 21–80 and for the ≤40 subgroup separately.
- Obtain the exact family diabetes question, relationship covered, coding and missing-value convention. Record the distinction between an absent variable and a negative answer. An unavailable predictor disqualifies the original six-input model for that dataset.
- Map age, recorded sex, measured height, weight, BMI, repeated systolic/diastolic pressure, units, instrument and timing. Prespecify conversion, exclusion and missing-data rules.
- Establish outcome ascertainment, fasting duration, specimen type, assay, treatment history, confirmation method and blinding. Separate a survey biochemical definition from clinically adjudicated disease.
- Verify independence from training and earlier holdouts with source provenance and permitted local deduplication. Freeze artifact hashes, thresholds, analysis code and subgroup denominators before linking predictions to outcomes.
- Confirm design-adjusted precision, enough younger positive cases, referral capacity assumptions and acceptance criteria. Report coverage and uncertainty per population rather than combining incompatible cohorts.

No microdata were acquired or combined. Independent validation remains blocked. [Compatibility matrix](../ML_Research/Advanced_Validation_Reliability/EXTERNAL_DATASET_COMPATIBILITY_MATRIX.md) · [Independent validation protocol](../ML_Research/Advanced_Validation_Reliability/INDEPENDENT_VALIDATION_PROTOCOL.md)

## Responsible MLOps and ethics

The local registry records seven distinct entries, including all three offline candidates. Each entry records artifact hashes, dataset provenance, version, availability, leakage and validation status, prohibited use, promotion status and human-review requirements. Runtime lineage exposes the Pima restriction. Research candidate files have no serving route. [Registry](governance/MODEL_REGISTRY.json) · [Current data lineage](governance/DATA_LINEAGE.md)

The design protects autonomy through explicit bilingual explanations, protects privacy by dispensing with medical inputs in the Pima demo, and reduces harm by preventing patient-specific use of a compromised model. It preserves accountability through archived provenance and separates historical clinical notes from model evidence. The observed age disparity and limited cohort coverage remain relevant to fairness. A qualified clinician, biostatistician, data custodian and institution must independently assess applicability, error burden, access and any future study.

**NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED.** No institutional approval, hospital partnership or deployment authorization has been established.

## Verification and reliability

| Status | Scope | Result |
| --- | --- | --- |
| PASS | Backend phase suites | All 49 phase A–G tests passed, including configured origins, authorization, admin TOTP and privacy gates. |
| PASS | New safety and scheduling regressions | Seven integration tests exercised legacy-route refusal for anonymous, patient, doctor and admin sessions, extra and unknown demo input rejection, both fixed examples, stable output, unchanged database counts, archive permissions, protected workflows and other pathway contracts. Both live HTTP smoke entrypoints passed against disposable services. |
| PASS | Availability and concurrent booking | All 100 availability requests used five SQL statements (previous baseline 50). Four simultaneous attempts per doctor, patient and duplicate collision each yielded one success and three 409s. Blocked slots and blocked rescheduling remained closed. New scheduling tests use eligible synthetic heart records. Database sessions and temporary files were closed after tests. |
| PASS | Model and research regression | Five prior research tests passed. The protected verifier matched all 440 current-baseline hashes and verified Cleveland feature ordering and numerical equivalence. The WHO lookup retained both age and prior-CVD boundaries. Malformed or nonfinite Cleveland input returns 400 without exposing the submitted value in errors. |
| PASS | Frontend | Vite production build passed with its existing bundle-size warning. Local Edge checked all 38 route patterns in two languages across nine viewport widths (320–1,920 px), plus 18 signed-in role/language views. Neither overflow nor browser exceptions were observed. Pima ran in each language with zero personal-input fields, live output announcement and expandable evidence. DiaBD, WHO and Cleveland workflow requests returned 200. |
| PASS | Archived DiaBD presentation check | The older threshold-display and fallback test still passed. |
| FAIL | Archived presentation database pin | An older test expects a database hash beginning 48dede66. The baseline for this phase already contained 14b7d540. Both the current baseline and final file match the latter digest. The old assertion and database were left intact. |
| NOT APPLICABLE | Retired editable Pima presets and manual screening assertions | Those behaviors are intentionally superseded by the synthetic-only contract. Training and calibration tests are inapplicable to the WHO lookup. |
| NOT RUN | Presentation reseeding, new training, production load and deployment | Separate environments and activities beyond this local safety release. The previous 1,800-call benchmark was historical bounded evidence only. |
| BLOCKED | Independent clinical validation | No approved independent cohort with verified predictors and reference standard. |

The production database SHA-256 is `14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8`. A read-only temporary copy yielded aggregate counts of 27 historical Pima prediction rows, two associated reviews, two associated guidelines and zero diabetes-kind appointments. Individual records were not exported. [Machine-readable checks](final_safety_checks.json) · [Regression tests](../backend/tests/test_final_model_safety.py)

## Modified files in this phase

- Backend serving and clinical views: `backend/app/routes/{prediction,appointments,dashboard,platform,evaluation}.py` and `backend/app/services/{diabetes_service,pima_archive,lineage,intelligence,knowledge,knowledge_catalog}.py`.
- Public and role UI: `frontend/src/pages/{DiabetesPredict,Assessment,BangladeshScreen,ModelEvaluation,FairnessDashboard,Home,ExplainCenter,Competition,Dashboard,DoctorDashboard,AdminDashboard}.jsx`, `frontend/src/components/{DiaBDAgeEvidence,ArchivedPima,JourneyTimeline,Appointments}.jsx` and `frontend/src/i18n.js`.
- Verification: `backend/tests/test_final_model_safety.py`, affected phase A/D/E regression tests, `backend/test_api.py`, `tests/test_api.py`, and `docs/final_safety_checks.json`.
- Documentation: README, this report, governance data cards, runtime lineage, retention notes and the local registry. Existing unrelated working-tree changes were preserved.

## Readiness by purpose

| Purpose | Assessment |
| --- | --- |
| Local software engineering | Limited to tested application behavior, supported fixtures and configuration. Deployment infrastructure, sustained load and operational incident response require separate review. |
| Research demonstration | Fixed Pima profiles illustrate the historical leakage issue with no new patient screening record. |
| Independent scientific validation | Blocked pending permission, complete predictor and endpoint harmonization, provenance and sufficient subgroup precision. |
| Clinical use | No pathway gained diagnostic approval or independently demonstrated local clinical safety in this phase. |
| Institutional activity | Recruitment and clinical activities remain unauthorized. |

No deployment, publication, commit, push, production database update or raw-data rewrite was performed.
