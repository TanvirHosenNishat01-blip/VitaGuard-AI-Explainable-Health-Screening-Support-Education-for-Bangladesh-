# Final Project Freeze, Cross-Agent Handover & Release Readiness Report — TriNexus | VitaGuard AI

**Project Name:** TriNexus | VitaGuard AI  
**Project Category:** Explainable Screening-Support & Health-Education Research Workspace  
**Proposed Release Version:** `v1.0.0-research-demo`  
**Freeze Date:** `2026-11-27`  
**Git Branch & Revision:** `main` @ `8c4e9747fd72d706405bb237ce6157ed608c0b3a` *(uncommitted local working-tree state preserved)*  
**Governance Status:** **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**

---

## 1. Cross-Agent Handover Findings

Following the reach of the previous OpenAI Codex session's usage limit, full engineering context was recovered directly from the repository source code, existing documentation under `docs/`, governance manifests under `docs/governance/`, automated test suites under `backend/tests/`, and research directories under `ML_Research/`.

- **Application Code Freeze Respected:** Inspection and execution of all 63 backend and research automated tests (`58` backend tests across 8 suites + `5` research regression tests) and the Vite 5.4.21 production build confirmed **zero release-blocking code defects**. In accordance with the project freeze policy, **no application source code (`frontend/src/`, `backend/app/`), model artifacts, datasets, or SQLite databases were modified during this handover phase**.
- **Handover Reconciliation Completed:** Reconciled [`README.md`](../README.md) and [`docs/COMPETITION_DEMO_GUIDE.md`](COMPETITION_DEMO_GUIDE.md) with the actual post-Codex repository state, and authored [`docs/GITHUB_PUBLICATION_SAFETY_CHECKLIST.md`](GITHUB_PUBLICATION_SAFETY_CHECKLIST.md), [`docs/TECHNICAL_VIVA_PREPARATION.md`](TECHNICAL_VIVA_PREPARATION.md), [`docs/RELEASE_MANIFEST.json`](RELEASE_MANIFEST.json), [`docs/FINAL_FREEZE_VERIFICATION.json`](FINAL_FREEZE_VERIFICATION.json), and this freeze report.

---

## 2. Recovered Project Context

Across prior development and stabilization phases, the repository evolved into a four-pathway explainable screening-support and health-education research platform featuring:
1. **Pathway-Specific Safety Remediation:** Retirement of personal inference (`HTTP 410`) on the target-leaked historical Pima model and the 1984 Cleveland catheterization referral model, replacing both with server-controlled synthetic demonstrations (`POST /api/research/pima/demo`, `POST /api/research/cleveland/demo`) while preserving read-only archive visibility for existing records (`pima_archive.py`, `ArchivedPima.jsx`) and introducing general appointments (`kind="general"`, `record_id=0`) that require no screening score.
2. **Backend Performance & Concurrency Hardening:** Bulk query optimization of `GET /api/appointments/slots` from `50` SQL statements to `5` SQL statements per request (`25.03 ms` $\rightarrow$ `9.60 ms` / `5.41–7.90 ms` local synthetic median latency), concurrent booking conflict protection (`1` HTTP `200` + `3` HTTP `409`), doctor blocked-time booking/rescheduling protection, and fail-closed production CORS enforcement.
3. **Frontend UX, Accessibility & Bundle Optimization:** Route-level `React.lazy` code splitting across 38 route patterns (reducing the main Vite entry bundle from `979.56 kB` / `313.34 kB` gzip to `240.47 kB` / `~78.7 kB` gzip, an `~75%` compressed entry-bundle reduction), device-specific navigation (`>=1024px` header, `<1024px` drawer, `<768px` quick bar), `262` matched English/Bengali keys in `i18n.js`, keyboard-accessible `<EvidenceDetails>` disclosures, `<SectionLinks>`, and `<LoadFeedback>` retry states.
4. **Offline ML Research & Subgroup Auditing:** Nested `5x3` cross-validation comparison of tuned linear vs spline candidates across DiaBD (`4,094/259`), canonical Pima (`614/214`), and Cleveland (`237/109`), plus the DiaBD younger-adult ($\le 40$) root-cause study (`13/53` positives detected with age vs `26/53` without age, with `+276` false positives from `1,245` to `1,521` and lower AP `0.1466` $\rightarrow$ `0.1326`), concluding that all candidate models must remain offline.

---

## 3. Current Repository Status

- **Git Branch & HEAD:** `main` at commit `8c4e9747fd72d706405bb237ce6157ed608c0b3a`.
- **Working-Tree State:** Contains uncommitted tracked modifications across `README.md`, `backend/app/**`, `backend/tests/**`, `docs/governance/**`, `frontend/src/**`, and `tests/test_api.py`, plus untracked research and release documentation directories (`ML_Research/**`, `docs/**`, `backend/app/services/pima_archive.py`, `backend/scripts/verify_demo_database.py`, `backend/tests/test_final_model_safety.py`, `frontend/src/components/{ArchivedPima,DiaBDAgeEvidence}.jsx`, `frontend/src/components/ui/{EvidenceDetails,LoadFeedback,SectionLinks}.jsx`, `frontend/src/pages/HealthDevices.jsx`, `start-demo-presentation.bat`).
- **Git Operations Policy:** No `git commit`, `git tag`, `git push`, `git reset`, or `git clean` operations were executed. Uncommitted changes are explicitly documented as local working-tree modifications rather than a tagged Git release.

---

## 4. Documentation Changes & Consistency Audit

During Phase 2 (`Documentation Reconciliation`) and Phase 6 (`Competition & Viva Preparation`), current-facing documents were audited for consistency across endpoints, pathway restrictions, metrics, and governance claims:

1. **[`README.md`](../README.md) (Updated):**
   - Reconciled Visitor/Guest workflow descriptions so `/predict/diabetes` and `/predict/cardio` are accurately described as **server-controlled synthetic research demonstrations** (`POST /api/research/pima/demo`, `POST /api/research/cleveland/demo`) with personal inference retired (`HTTP 410`).
   - Updated FastAPI router tables to match the exact mounted endpoints in `backend/app/routes/*.py` (e.g., `GET /api/appointments/slots`, `POST /api/appointments`, `GET /api/ai/explain`, `GET /api/ai/fairness`, `GET /api/ai/lineage`, `GET /api/admin/ai-governance`, `GET /api/patient/privacy`).
   - Updated the translation key count in `frontend/src/i18n.js` to its exact verified count (**`262` English and `262` Bengali keys**, plus `13` keys each in legacy `locales/{en,bn}.json`) and added `/devices` (`HealthDevices.jsx`) to the feature and route tables.
   - Added dedicated sections covering responsive device navigation, nested-CV methodology, data leakage forensics, age-subgroup findings, backend SQL optimization (`50` $\rightarrow$ `5` queries), frontend bundle splitting (`~75%` compressed entry reduction), automated verification, and relative links to all release deliverables.
2. **[`docs/COMPETITION_DEMO_GUIDE.md`](COMPETITION_DEMO_GUIDE.md) (Updated):** Expanded into an 18-stop synthetic demonstration playbook covering all four pathways, XAI, evaluation, fairness, leakage forensics, education, role workspaces, governance, and backend/frontend performance evidence.
3. **[`docs/GITHUB_PUBLICATION_SAFETY_CHECKLIST.md`](GITHUB_PUBLICATION_SAFETY_CHECKLIST.md) (Created):** Five-tier publication safety classification and pre-push checklist.
4. **[`docs/TECHNICAL_VIVA_PREPARATION.md`](TECHNICAL_VIVA_PREPARATION.md) (Created):** Three-level technical explanation (Beginner, Intermediate, Advanced) and 12-question role-specific viva Q&A bank citing exact source files.
5. **[`docs/RELEASE_MANIFEST.json`](RELEASE_MANIFEST.json) & [`docs/FINAL_FREEZE_VERIFICATION.json`](FINAL_FREEZE_VERIFICATION.json) (Created):** Machine-readable release metadata and verification records.

---

## 5. Scientific Integrity Review

- **No Candidate Promotion Without Reliable Evidence:** The nested `5x3` cross-validation comparison ([`docs/VITAGUARD_ML_BACKEND_FINAL_REPORT.md`](VITAGUARD_ML_BACKEND_FINAL_REPORT.md)) showed 95% paired bootstrap Average Precision difference intervals spanning zero on DiaBD (`-0.0089` to `+0.0236`) and canonical Pima (`-0.0368` to `+0.0306`), and a lower spline AP on Cleveland (`0.8776` vs `0.8905`). None of the three offline spline candidates (`diabd_offline.joblib`, `pima_offline.joblib`, `cleveland_offline.joblib`) or the Phase 11/13 7-feature harmonized models were promoted to production.
- **No Holdout Reuse or Equivalence Misinterpretation:** Historical 20% holdouts were excluded from candidate development, and confidence intervals spanning zero are strictly interpreted as **absence of a demonstrated reliable difference**, never proof of model equivalence.
- **Model Evaluation Interface Verification (`/evaluation`, [`ModelEvaluation.jsx`](../frontend/src/pages/ModelEvaluation.jsx), [`evaluation.py`](../backend/app/routes/evaluation.py)):**
  - Verified that both `GET /api/evaluation` and `ModelEvaluation.jsx` are **fully updated with the latest research findings**:
    - Displays `<DiaBDAgeEvidence>` (`13/53` younger positives aged $\le 40$ detected with age vs `26/53` without age in internal offline validation, noting that active-model performance in this subgroup still requires independent validation).
    - Displays the **Latest Pre-Registered Research Conclusion (Production Freeze)** banner stating that no experimental candidate met the improvement bar and all candidates remain offline.
    - Displays the 4-pathway non-comparability table with **Pima synthetic demonstration** (`Separate logistic study: AP 0.7166, Brier 0.1627. Original 87.66% claim invalid. Only server-controlled synthetic profiles can be run. Personal screening is closed.`), **DiaBD** (`Recall 58.5% · ROC-AUC 0.7038 · PPV 11.6% · NPV 96.1%`, cutoff `0.51`), **WHO South Asia** (`700/700` chart cells matched, ages `40–74`, stops on prior CVD), and **Cleveland** (`Recall 82.1% · ROC-AUC 0.9542 · 55/60 test`, catheterization referral cohort).
    - Includes the expandable `<EvidenceDetails>` confusion matrices, 95% Wilson intervals, the `69.0%` vs `93.7%` "Always-No" accuracy paradox explanation, the 3 forensic case studies (Pima leakage quarantine, Pabna unit-mismatch refusal, WHO chart fidelity vs accuracy), and live SHA-256 artifact lineage.

---

## 6. Four-Pathway Safety Status

| Pathway | Active Endpoint | Retired Personal Endpoints | Verified Safety & Scientific Controls |
|---|---|---|---|
| **1. Bangladesh DiaBD** | `POST /api/bangladesh/diabetes` | None (active experimental screening index) | Preserves `bd_diabetes.joblib`, 6 observed non-lab inputs + 2 derived BP features, `age` feature, `0.51` cutoff, `0–100` uncalibrated index presentation, local `shap.TreeExplainer`, and screen-only non-persistence (`PASS`). |
| **2. Pima Diabetes** | `POST /api/research/pima/demo` | `POST /api/predict` (**410**)<br>`POST /api/predict/diabetes` (**410**) | Returns `HTTP 410` (`PIMA_SYNTHETIC_ONLY`) for anonymous, patient, doctor, and admin callers on legacy routes; demo accepts only `example_a` / `example_b` (`HTTP 422` on extra inputs without echoing values); `saved: false`; historical records excluded from risk summaries and blocked from new clinical actions (`PASS`). |
| **3. Cleveland Cardiovascular** | `POST /api/research/cleveland/demo` | `POST /api/predict/cardio` (**410**) | Returns `HTTP 410` (`CLEVELAND_SYNTHETIC_ONLY`) on legacy personal route; demo accepts only `example_a` / `example_b`; passes 13 ordered features with exact scaler column names; returns global absolute logistic coefficients; distinguishes referral-cohort limitation from target leakage (`PASS`). |
| **4. WHO South Asia Chart** | `POST /api/bangladesh/cvd` | None (deterministic lookup) | Enforces ages `40–74` (`39` and `75` refused) and refuses calculation (`HTTP 400` / UI button disabled) when `prior_cvd == 1`; `700 / 700` reference cells verified (`PASS`). |

---

## 7. Backend Verification

Newly executed in isolated temporary SQLite databases during this freeze audit:
- **8 Backend Test Suites (`58 / 58 PASS`):**
  - `test_final_model_safety.py`: **`9 / 9 PASS`** (`2.03s`) — HTTP `410` retirement for Pima and Cleveland across all roles, synthetic profile validation, archive isolation, general appointment booking (`kind="general"`, `record_id=0`), concurrent booking collisions (`1`×`200` + `3`×`409`), slot SQL query count `= 5`, and `440/440` protected file hashes.
  - `test_phase_a_security.py`: **`14 / 14 PASS`** (`4.36s`) — JWT validation, bcrypt complexity, admin TOTP 2FA, RBAC, and fail-closed production CORS allowlist.
  - `test_phase_b_privacy.py`: **`6 / 6 PASS`** (`2.73s`) — Consent withdrawal, deletion requests, and doctor chart-access gate.
  - `test_phase_c_platform.py`: **`8 / 8 PASS`** (`2.14s`) — Lineage, explainability, fairness, and platform routes.
  - `test_phase_d_coordination.py`: **`5 / 5 PASS`** (`1.35s`) — Patient–doctor coordination threads, blocked-time protection, and general scheduling.
  - `test_phase_e_intelligence.py`: **`8 / 8 PASS`** (`0.63s`) — Evaluation, fairness suppression, and governance registry endpoints.
  - `test_phase_f_readiness.py`: **`4 / 4 PASS`** (`0.64s`) — Security headers, ML artifact baseline hashes, and DiaBD inference parity.
  - `test_phase_g_ecosystem.py`: **`4 / 4 PASS`** (`0.91s`) — Knowledge Hub, Knowledge Graph, and Hospital Directory endpoints.

---

## 8. Frontend Verification

- **Newly Executed Production Build (`PASS`):**
  - `node frontend/node_modules/vite/bin/vite.js build` succeeded with exit code `0`.
  - Emitted `67` JavaScript assets with **`0` chunks above `500 kB`**.
  - Main entry chunk (`index-CztzsC3C.js`): `240.47 kB` Vite-reported minified size (`257,411` raw UTF-8 bytes) and **`79,383` gzip-level-6 bytes (`~78.7 kB` on Vite's kB scale)**, confirming the **~75% reduction in the main compressed entry bundle size** from `313.34 kB` gzip.
- **Newly Executed Dictionary & Router Audit (`PASS`):**
  - Verified `262` English and `262` Bengali keys in `frontend/src/i18n.js` with `0` missing or one-sided keys, and `38` route patterns in `frontend/src/App.jsx`.
- **Retained Historical Browser Matrix ([`docs/FINAL_RELEASE_VERIFICATION.json`](FINAL_RELEASE_VERIFICATION.json)):**
  - `76` public route-language combinations and `18` authenticated role-language views across `9` viewport widths (`320px–1920px`) with `0` document-level horizontal overflow cases and `0` runtime JavaScript exceptions.

---

## 9. Research Verification

- **Newly Executed Research Regression Suite (`PASS`):**
  - `ML_Research/ML_Engineering_Optimization/test_research.py`: **`5 / 5 PASS`** (`1.37s`) — verified cohort partition counts, fold-local imputation isolation, all `700` WHO South Asia lookup cells at both age boundaries (`40` and `74`), single-read lineage manifest caching, and production CORS validation.

---

## 10. Protected Artifact Integrity

- **Authoritative 440-File Baseline ([`ML_Research/Advanced_Validation_Reliability/protected.json`](../ML_Research/Advanced_Validation_Reliability/protected.json)):**
  - Newly verified via SHA-256 file digest calculation before and after running all test suites: **`440 / 440 MATCHED (`PASS`, `0` mismatches, `0` missing)***.
- **Core 9-Artifact ML Baseline ([`ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json`](../ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json)):**
  - **`9 / 9 MATCHED (`PASS`)`** (`6` production/demo model files + `3` Phase 06B research pickles).
- **Governance Model Registry ([`docs/governance/MODEL_REGISTRY.json`](governance/MODEL_REGISTRY.json)):**
  - **`10 / 10` artifact hashes across all `7` registered entries MATCHED (`PASS`)**.
- **Note on Historical Source-File Hash List (`phase06b_baseline_hashes.txt`):**
  - As documented in [`docs/VITAGUARD_UX_HEALTH_ETHICS_IMPROVEMENT_REPORT.md`](VITAGUARD_UX_HEALTH_ETHICS_IMPROVEMENT_REPORT.md), 14 of 15 entries in the older `phase06b_baseline_hashes.txt` match, while `backend/app/services/model_service.py` reflects the subsequent Cleveland feature-name compatibility and synthetic-demo safety wrapper (`SHA-256: 02e79215...` / current working tree). All serialized model artifacts remain 100% bit-for-bit identical.

---

## 11. Database Integrity

- **Current Production Database Integrity (`PASS`):**
  - Executed `backend/venv/Scripts/python.exe backend/scripts/verify_demo_database.py current backend/vitaguard.db`:
    ```json
    {"baseline": "current", "status": "PASS", "expected": "14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8", "observed": "14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8"}
    ```
  - Byte size (`364,544` bytes) and SHA-256 (`14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8`) remained **100% unchanged** before and after all verification runs.
- **Historical Archived Database Snapshot (`BLOCKED`):**
  - An older archived presentation test (`ML_Research/Final_Round_Preparation/tests/test_p0_presentation_readiness.py`) expects a historical snapshot digest (`48dede66e0a38c3efb3d1a531b42be341e9af02d4903922b9fb0a7f61037e2b5`) from before an interactive local application session. Searching 11 local database/backup files confirmed that the original `48dede66...` file is not available on disk. That historical snapshot check remains classified as **`BLOCKED`** without fabricating a snapshot or altering the archived test.

---

## 12. GitHub Publication Risks

Full findings are documented in [`docs/GITHUB_PUBLICATION_SAFETY_CHECKLIST.md`](GITHUB_PUBLICATION_SAFETY_CHECKLIST.md):
1. **Secrets & Databases (`MITIGATED / GITIGNORED`):** `backend/.env`, `backend/vitaguard.db`, `backend/presentation/vitaguard_presentation.db`, and `backend/presentation/DEMO_CREDENTIALS.local.txt` are untracked and properly ignored by `.gitignore`.
2. **Dataset & Derived Model Redistribution Rights (`NOT VERIFIED`):** Public redistribution licenses for `DiaBD` (`DS-06`), `Pima` (`DS-01` / `DS-04`), `Cleveland` (`DS-05`), derived `.joblib`/`.pkl` model weights, and `WHO South Asia` chart cells have not been legally verified. Keep the repository private (or exclude datasets and weights) until custodian review is complete.
3. **Local Machine Paths in Older Audit Logs:** Current-facing documentation (`README.md`, `docs/**`) uses relative paths only (`0` machine user paths), whereas preserved historical audit reports in `ML_Research/Phase13_Final_Audit/`, `Phase14_Final_Statistical_Correction/`, and `Final_Round_Preparation/` contain local `file:///` workstation URI links and should be kept in private storage unless path-scrubbed.

---

## 13. Modified & Created Files in This Handover Phase

No application code, test scripts, model weights, or databases were modified. Only documentation and release manifest deliverables were updated or created:

| File Path | Action | Purpose |
|---|---|---|
| [`README.md`](../README.md) | Updated | Reconciled with current 4-pathway contracts, exact endpoints, 262 EN/BN keys, 38 routes, ML/leakage/subgroup findings, and optimization benchmarks. |
| [`docs/COMPETITION_DEMO_GUIDE.md`](COMPETITION_DEMO_GUIDE.md) | Updated | Expanded into a complete 18-stop synthetic competition demonstration playbook. |
| [`docs/GITHUB_PUBLICATION_SAFETY_CHECKLIST.md`](GITHUB_PUBLICATION_SAFETY_CHECKLIST.md) | Created | Repository secret, database, path, and dataset/model licensing audit and checklist. |
| [`docs/TECHNICAL_VIVA_PREPARATION.md`](TECHNICAL_VIVA_PREPARATION.md) | Created | Three-level (Beginner / Intermediate / Advanced) technical defense guide and viva Q&A bank. |
| [`docs/RELEASE_MANIFEST.json`](RELEASE_MANIFEST.json) | Created | Machine-readable `v1.0.0-research-demo` release manifest. |
| [`docs/FINAL_FREEZE_VERIFICATION.json`](FINAL_FREEZE_VERIFICATION.json) | Created | Machine-readable record of newly executed and retained verification results. |
| [`docs/FINAL_PROJECT_FREEZE_REPORT.md`](FINAL_PROJECT_FREEZE_REPORT.md) | Created | This comprehensive cross-agent handover and final project freeze report. |

---

## 14. Independent Engineering Decisions

1. **Zero Application Code Edits:** Because all 63 backend and research automated tests and the production Vite build passed without error and all four pathway safety boundaries were verified intact, application code was left completely untouched under the project freeze rule.
2. **Non-Destructive Historical Evidence Preservation:** Historical audit reports under `ML_Research/` and `submission/` (including older tests pinning `48dede66...` or `172efed4...` database snapshots or pre-410 editable Pima presets) were preserved unmodified as historical records, with superseded checks explicitly classified as `BLOCKED` or `NOT APPLICABLE` in [`docs/FINAL_FREEZE_VERIFICATION.json`](FINAL_FREEZE_VERIFICATION.json).
3. **Temporary Database Isolation for Test Execution:** All newly executed test suites were run with `VITAGUARD_DB_PATH` pointed at disposable temporary SQLite files in `$TEMP`, guaranteeing zero writes to `backend/vitaguard.db` (`14b7d540...`) or `backend/presentation/vitaguard_presentation.db`.

---

## 15. Existing and Newly Discovered Issues

- **Existing `BLOCKED` / `NOT APPLICABLE` Items (Preserved):**
  1. Historical database snapshot (`48dede66...`) unavailable on disk (`BLOCKED`; current database verified against `14b7d540...`).
  2. Offline `npm run lint` script (`BLOCKED` because `eslint` binary is not installed in the frozen local `node_modules`).
  3. Older P0 test assertions expecting editable Pima/Cleveland personal-input forms (`NOT APPLICABLE` after intentional `HTTP 410` retirement of personal inference on Pima and Cleveland).
- **Newly Discovered Documentation Inconsistencies (Resolved in `README.md`):**
  1. `README.md` previously referenced "consented historical forms" in the Visitor workflow and listed outdated endpoint names (`POST /api/auth/admin-login`, `POST /api/appointments/book`, `GET /api/explain/pathways`) and `266` i18n keys. All were corrected in `README.md` to match the live codebase (`262` EN/BN keys, `POST /api/research/pima/demo`, `POST /api/research/cleveland/demo`, `GET /api/appointments/slots`, `GET /api/ai/explain`, etc.).

---

## 16. Outstanding Human Reviews

Before any use beyond local research demonstration and competition judging, the following human reviews remain mandatory:
1. **Manual Human Screen-Reader Testing:** End-to-end assistive-technology walkthrough (NVDA / VoiceOver) in both English and Bengali.
2. **Qualified Bengali Clinical-Language Review:** Review of Bengali clinical terminology, patient readability, and inherited reference-range labels by a native Bengali-speaking clinician.
3. **Clinical & Biostatistical Review:** Review of the DiaBD `0.51` cutoff false-positive burden (`290` FP vs `38` TP), younger-adult sensitivity (`13/53` vs `26/53` in offline folds), and local clinical referral capacity.
4. **Data-Custodian & Legal Review:** Verification of redistribution licenses for all datasets and derived serialized models.
5. **Institutional Ethics Review:** Formal BMRC / DGHS / IRB submission and approval prior to any real-patient study or recruitment.

---

## 17. Release Readiness Assessment

| Assessment Scope | Final Determination |
|---|---|
| **Local Research Demonstration & Supervised Competition Presentation (`v1.0.0-research-demo`)** | **`READY (FROZEN & VERIFIED)`** |
| **Independent External Scientific Validation** | **`BLOCKED`** *(awaiting authorized external Bangladesh cohort & predictor/outcome harmonization)* |
| **Clinical Diagnostic or Treatment Use** | **`NOT VALIDATED / PROHIBITED`** |
| **Institutional & Regulatory Status** | **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`** |
| **External Cloud / Public Production Deployment** | **`NOT PERFORMED / NOT AUTHORIZED`** |

---

## 18. Recommended Future Research Requirements

1. **Licensed External Cohort Acquisition:** Obtain formal data-use authorization for WHO STEPS Bangladesh (`BGD_2018_STEPS_v01`), Bangladesh DHS (`BDPR81FL`), or a BMRC/IRB-approved multi-center prospective Bangladesh clinical cohort with adjudicated fasting venous plasma glucose / `HbA1c` and cardiovascular outcomes.
2. **Predictor & Reference-Standard Harmonization:** Resolve the absence of first-degree `family_diabetes` in national surveys, standardize fasting duration and specimen type, and evaluate anthropometric measures of South Asian central adiposity (waist circumference, waist-to-height ratio) alongside BMI.
3. **Younger-Adult ($\le 40$) Sensitivity & Health-Economic Threshold Study:** Conduct an adequately powered prospective study of younger adults (`21–40` years) and use decision-curve / cost-effectiveness analysis to establish clinically validated referral thresholds aligned with Bangladesh primary-care laboratory capacity.
