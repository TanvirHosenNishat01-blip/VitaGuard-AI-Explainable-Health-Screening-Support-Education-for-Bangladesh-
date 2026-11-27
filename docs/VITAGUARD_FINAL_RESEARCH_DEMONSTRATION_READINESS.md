# VitaGuard AI local research demonstration readiness

The local application now restricts both historical classifiers to invented, server-controlled profiles. Cleveland was trained on patients referred for catheterization. Its performance in general-population screening has not been independently established. Pima has a different and confirmed defect: the original training data used outcome-conditioned insulin imputation. Both artifacts and their prior scientific records are preserved.

## What can run

| Pathway | Accepted use in the demonstration | Interpretation |
| --- | --- | --- |
| DiaBD | Use synthetic examples with the existing age feature, engineered inputs, 0.51 cutoff and local TreeSHAP. | Experimental index. It cannot establish or exclude diabetes. The historical held-out split had 38 true positives, 290 false positives and 27 false negatives. In a separate offline spline experiment, 13/53 younger positives were detected with age and 26/53 without age, with 276 additional false positives overall. These are distinct models and evaluations. |
| Pima | The demo accepts only a registered example ID. Both former screening aliases return 410 with `PIMA_SYNTHETIC_ONLY`. | Historical compromised artifact. The 87.66% claim remains invalid. No personal screening or persistence. |
| Cleveland | `POST /api/research/cleveland/demo` accepts exactly one `profile_id`, either `example_a` or `example_b`. The service owns all 13 feature values. `POST /api/predict/cardio` returns 410 with `CLEVELAND_SYNTHETIC_ONLY`. Extra input is rejected with 422. | Invented profile score, original ordered preprocessing and global absolute coefficients. The historical 55/60 result applies to its locked referral-cohort split. It supplies no community clinical validation. |
| WHO South Asia | Run the published non-laboratory chart within ages 40–74 and without previous heart attack or stroke. | Deterministic ten-year chart-cell estimate. Agreement across 700 cells tests implementation, without evaluating future clinical outcomes. |

The serving routes have no request path for replacing either historical demo's invented measurements. Neither demo creates consent events, clinical results, reviews or appointments. The Pima scaler now receives its expected column names. Both fixed demo scores matched the previous implementation; the serialized Pima preprocessors still carry an older scikit-learn version tag. They remain historical demonstration artifacts.

## Records and general appointments

Patient and authorized doctor views preserve the original historical label, score, provenance and existing notes. The two archive warnings distinguish target leakage from a referral-cohort limitation. The application excludes both models from current risk summaries. Score-dependent booking, guideline and review actions are closed. Existing appointments remain manageable under existing role and access rules. Patients can request a simulated **general appointment without ever having a screening record**. General bookings carry no screening score. The legacy non-null record ID column uses zero for this kind only. No schema migration or live backfill was performed.

## Reliability and verification

The release checks passed 58 backend tests, five additional research regression tests and both live HTTP smoke entrypoints. Browser coverage included 76 public route/language combinations and 18 signed-in role views.

Local checks used disposable databases, invented accounts and loopback services. They covered authentication, approved-doctor boundaries, administrator TOTP, privacy, CORS, archived history isolation, blocked times, blocked rescheduling, duplicate requests and overlapping reservations. The current slot benchmark again issued five statements on each of 100 requests. Prior evidence comparing this route with 50 statements is retained. The prior 1,800-call bounded local load experiment is historical evidence and was not extrapolated to deployment capacity. [Measurements and test results](FINAL_RELEASE_VERIFICATION.json)

The browser exercised the production build across both languages and nine widths from 320 to 1,920 px. The release evidence distinguishes runtime interaction checks from manual assistive-technology testing. Grade-level Bengali clinical wording, a full accessibility conformance audit and testing with a human screen-reader user remain outstanding. [Frontend performance report](FRONTEND_PERFORMANCE_REPORT.md)

## Archived digest disposition

The original presentation assertion pins a historical production digest beginning `48dede66`. The current research manifest pins `14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8`. The latter matches the file in this release. A prior historical-versus-current assertion failure therefore does not identify a change caused by this phase. The original test and both expected hashes are preserved.

```powershell
backend/venv/Scripts/python.exe backend/scripts/verify_demo_database.py current backend/vitaguard.db
```

Use the verifier's `historical` option with an actual archived snapshot to test the old pin. The verifier reads bytes without opening SQLite. The matching historical snapshot was not located among the repository's database and backup candidates. Exact verification of that historical file remains blocked. Functional tests use synthetic databases and never require replacing the current file.

## Readiness by purpose

| Purpose | Decision |
| --- | --- |
| Local software engineering | Verified for the exercised local API, role workflows, fixture data, model boundaries and production frontend build. |
| Research demonstration | Ready for the four scoped pathways using invented profiles. All new research candidates remain offline. |
| Competition presentation | Ready for a local synthetic walkthrough. A disposable copy of the presentation fixture contained nine demonstration accounts. Patient, approved doctor and administrator sign-ins were exercised, including TOTP. A venue hardware and assistive-technology rehearsal remains outstanding. |
| Independent scientific validation | Blocked. Independent cohort access, matching family-history and outcome definitions, measurement harmonization, adequate subgroup precision and investigator approval are outstanding. |
| Clinical use | Unvalidated. The software does not authorize diagnosis, real-patient screening, medication recommendations or clinical decision-making. |
| Institutional authorization | **NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED.** No hospital partnership or governmental endorsement is established. |
| External deployment | Not performed or authorized. Multi-process contention, operational security, monitoring and real-world load require separate review. |

## Changes and preserved evidence

Backend edits cover the prediction routes and Cleveland fixture wrapper, Pima named preprocessing, general appointment handling, historical record and guideline presentation, and runtime lineage. Frontend edits cover route-level loading, the Cleveland demo page, local API selection, and affected public, role and scheduling copy. Active tests now exercise general scheduling and explicitly reject both compromised or unvalidated score-dependent workflows. The database verifier, registry, data cards, lineage and README document the current boundaries.

| Area | Files changed in this phase |
| --- | --- |
| API and model handling | `backend/app/routes/prediction.py`, `appointments.py`, `dashboard.py`, `platform.py`; `backend/app/services/model_service.py`, `diabetes_service.py`, `pima_archive.py`, `lineage.py`, `intelligence.py` |
| Frontend | `frontend/src/App.jsx`, `services/api.js`, `i18n.js`, `components/Appointments.jsx`, and pages `CardioPredict`, `Assessment`, `BangladeshScreen`, `Home`, `Competition`, `ExplainCenter`, `Dashboard`, `DoctorDashboard`, `AdminDashboard` |
| Tests and maintenance | `backend/tests/test_final_model_safety.py`, `test_phase_a_security.py`, `test_phase_d_coordination.py`, both `test_api.py` smoke entrypoints and `backend/scripts/verify_demo_database.py` |
| Documentation | README, governance registry, data cards and lineage, this readiness report, competition guide, frontend performance report and machine-readable release verification |

[Model registry](governance/MODEL_REGISTRY.json) · [Synthetic competition walkthrough](COMPETITION_DEMO_GUIDE.md) · [Previous independent-validation protocol](../ML_Research/Advanced_Validation_Reliability/INDEPENDENT_VALIDATION_PROTOCOL.md)

No new training, raw-data changes, production database writes, artifact replacement, commit, push or external deployment were performed.
