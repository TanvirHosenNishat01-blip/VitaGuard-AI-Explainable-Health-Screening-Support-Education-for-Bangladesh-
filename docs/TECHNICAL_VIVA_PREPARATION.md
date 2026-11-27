# Technical Viva & Defense Preparation Guide — TriNexus | VitaGuard AI

**Release Stage:** `v1.0.0-research-demo` (Local Research Demonstration & Supervised Competition Presentation)  
**Governance Status:** **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**

This guide prepares the team to explain and defend **TriNexus | VitaGuard AI** across three levels of technical depth (**Beginner**, **Intermediate**, and **Advanced**), followed by a structured question-and-answer bank for competition judges, university faculty, software engineers, machine learning engineers, healthcare professionals, and research evaluators. Every answer cites actual repository source files and verified research records.

---

## LEVEL 1 — Beginner (Foundational Purpose, Features & Healthcare Ethics)

### 1.1 What VitaGuard AI Does
VitaGuard AI is a bilingual (Bengali and English) **explainable screening-support, health-education, and research demonstration workspace**. Instead of acting as a black-box "disease calculator," it helps users and evaluators explore how non-laboratory health screening differs from laboratory or hospital referral models, provides plain-language bilingual health education, and demonstrates privacy-preserving coordination between patients, verified doctors, and administrators.

### 1.2 Why the Project Was Developed
1. **Healthcare Access Context in Bangladesh:** Many adults in rural and peri-urban Bangladesh do not have routine access to fasting venous blood tests (`FPG`, `HbA1c`, lipid panels) or hospital cardiac workups, leading to late detection of Type 2 Diabetes and Cardiovascular Disease.
2. **Scientific Honesty Gap in Prototype Health AI:** Many student or prototype medical AI tools train a model on a small foreign dataset (such as the US Pima or Cleveland datasets), report a single high accuracy number, and present it as a universal diagnostic tool. VitaGuard AI was built to demonstrate **responsible healthcare AI engineering**: keeping incompatible pathways separate, exposing model errors and data leakage honestly, and enforcing strict clinical safety boundaries.

### 1.3 How Its Main Features Work
- **Four Separate Pathways (`/assessment`, `/bangladesh`, `/predict/diabetes`, `/predict/cardio`):**
  1. **Bangladesh DiaBD (`/bangladesh`):** Uses 6 non-laboratory measurements (age, sex, BMI, systolic BP, diastolic BP, family diabetes history) to compute an experimental `0–100` screening index (`0.51` cutoff) with local **TreeSHAP** explanations showing how each input pushed the score up or down.
  2. **WHO South Asia Cardiovascular Chart (`/bangladesh#who-chart`):** Looks up a published 10-year cardiovascular risk band for adults aged `40–74` using non-laboratory inputs, and stops immediately if the user reports a prior heart attack or stroke.
  3. **Pima Diabetes Synthetic Demo (`/predict/diabetes`):** Demonstrates a historical diabetes model using two server-controlled synthetic examples (`example_a`, `example_b`) while explaining why personal screening is closed due to historical data leakage.
  4. **Cleveland Heart Synthetic Demo (`/predict/cardio`):** Demonstrates a historical 13-feature cardiac referral model using two server-controlled synthetic examples and global model weights.
- **Health Education & Public Directories (`/awareness`, `/devices`, `/knowledge`, `/knowledge/graph`, `/hospitals`, `/blood`):** Includes a Bangladesh home medical-device guide with glucose (`mmol/L` $\leftrightarrow$ `mg/dL`) converters, 39 bilingual knowledge articles, an interactive concept graph, a 73-branch private hospital directory, and a labeled blood-request simulation.
- **Role-Based Workspaces (`/dashboard`, `/doctor/dashboard`, `/admin/dashboard`):** Patients can manage consent, view archived history, and book general doctor appointments; approved doctors review appointments and issue guidelines; administrators sign in with two-factor authentication (TOTP) to review doctor registrations and inspect AI governance.

### 1.4 Why Healthcare Ethics Matter
In healthcare software, a wrong or misleading answer can cause two distinct harms:
- **False Reassurance (False Negatives):** Telling a person with undiagnosed disease that they are "Low Risk" can delay life-saving medical care.
- **Unnecessary Anxiety & Over-Testing (False Positives):** Flagging healthy people as "High Risk" can cause panic or unsafe self-medication if the software pretends to be a diagnosis.
Ethical health AI must therefore disclose its missed cases and false alarms, refuse to run when inputs are outside safe boundaries (such as a prior heart attack on a primary-prevention chart), and never allow a compromised model to score real patients.

### 1.5 Why Screening Is Different From Diagnosis
- **Screening (Triage Support):** Uses quick, low-cost, non-invasive observations (like blood pressure, BMI, and age) to identify people who should be prioritized for a proper medical checkup. A high screening index is **not** proof of disease, and a low screening index is **not** medical clearance.
- **Diagnosis (Clinical Determination):** Requires standardized laboratory blood tests (such as fasting plasma glucose `FPG`, oral glucose tolerance test `OGTT`, or `HbA1c`) or diagnostic cardiac testing interpreted by a licensed physician considering the patient's full clinical history.

---

## LEVEL 2 — Intermediate (Full-Stack Architecture, Security & ML Pipeline Mechanics)

### 2.1 React 18 & Vite 5 Frontend Architecture
- **Router & Code Splitting ([`frontend/src/App.jsx`](../frontend/src/App.jsx)):** Defines `38` route patterns inside a shared `<Shell>` component owning a single `<main id="main-content">` landmark. All route views are dynamically imported via `React.lazy` and wrapped in `<React.Suspense>` with bilingual `role="status"` loading announcements.
- **State, Localization & API Client:**
  - [`LanguageContext.jsx`](../frontend/src/context/LanguageContext.jsx) and [`i18n.js`](../frontend/src/i18n.js) manage `262` matched English and Bengali translation keys and sync `<html lang="en|bn">`.
  - [`AuthContext.jsx`](../frontend/src/context/AuthContext.jsx) manages session state, while [`api.js`](../frontend/src/services/api.js) attaches `Authorization: Bearer <token>` headers and selects `VITE_API_BASE_URL` (defaulting to `http://127.0.0.1:8000` in local development or `http://127.0.0.1:8015` in presentation mode).
- **Responsive Device Navigation ([`frontend/src/components/Navbar.jsx`](../frontend/src/components/Navbar.jsx)):** Uses a desktop horizontal bar (`>=1024px`), a focus-restoring scrollable drawer (`<1024px`), and a wrapped 5-item mobile quick bar (`<768px`).

### 2.2 FastAPI, REST APIs, SQLAlchemy 2.0 & SQLite
- **Modular Routers ([`backend/app/main.py`](../backend/app/main.py)):** Mounts 12 domain routers (`auth`, `dashboard`, `prediction`, `blood`, `evaluation`, `notices`, `appointments`, `bangladesh`, `privacy`, `platform`, `coordination`, `directory`) under `/api` and wraps all responses with `SecurityHeadersMiddleware`.
- **Database Isolation ([`backend/app/database/database.py`](../backend/app/database/database.py)):** Reads `VITAGUARD_DB_PATH` so development uses `backend/vitaguard.db`, presentation mode uses `backend/presentation/vitaguard_presentation.db`, and automated test suites use disposable temporary SQLite databases.
- **Dual Metadata Registries ([`models.py`](../backend/app/models/models.py), [`phase2.py`](../backend/app/models/phase2.py)):** Core tables (`User`, `PredictionRecord`, `CardioPredictionRecord`, `Appointment`, `ClinicalGuideline`, `BloodRequest`, `HealthNotice`, `Notification`, `AuditLog`, `ScreeningConsent`, `ScreeningReview`, `PrivacyRequest`, `VerificationReview`) reside on `Base`, while additive care-coordination tables (`SyntheticDonor`, `AppointmentExtra`, `DoctorTimeBlock`, `CoordinationThread`, `CoordinationMessage`) reside on `Phase2Base` (`VITAGUARD_APPLY_PHASE2_SCHEMA=1`).

### 2.3 JWT, Role-Based Access Control (RBAC) & Admin TOTP
- **Password & Token Security ([`backend/app/auth.py`](../backend/app/auth.py), [`security_config.py`](../backend/app/security_config.py)):** Passwords require 12–128 characters with upper/lowercase, digit, and special character validation, hashed via `bcrypt`. JWTs are signed with `HS256` using a mandatory $\ge 32$-character secret and validated for `iss="vitaguard-ai"` and `aud="vitaguard-api"`.
- **Administrator TOTP 2FA:** Admin sign-in (`POST /api/auth/login`) verifies both the `bcrypt` password hash and the current 6-digit RFC 6238 code via `pyotp.TOTP(user.totp_secret).verify(..., valid_window=1)`.
- **Doctor Chart Access Gate ([`backend/app/services/care_access.py`](../backend/app/services/care_access.py)):** `doctor_can_access_patient(db, doctor, patient_id)` enforces that an approved doctor can read a patient's records **only** if there is a `confirmed` or `completed` appointment between them or a `ClinicalGuideline` authored by that doctor for that patient. A `pending` appointment grants zero access, and patient email addresses are stripped from doctor payloads.

### 2.4 Machine Learning Pipelines, Feature Engineering & Evaluation Metrics
- **DiaBD Pipeline ([`backend/app/services/bd_diabetes_service.py`](../backend/app/services/bd_diabetes_service.py)):**
  - Takes 6 observed non-lab inputs (`age`, `sex`, `bmi`, `systolic_bp`, `diastolic_bp`, `family_diabetes`) and engineers `pulse_pressure = systolic_bp - diastolic_bp` and `high_bp = int(systolic_bp >= 140 or diastolic_bp >= 90)`.
  - Evaluates the frozen `XGBClassifier` (`backend/app/ml_models/bd_diabetes.joblib`) against cutoff `0.51` (`51%`) and computes local feature attributions using `shap.TreeExplainer`.
- **Cleveland Demo Pipeline ([`backend/app/services/model_service.py`](../backend/app/services/model_service.py)):**
  - Maps the 13 ordered cardiac features (`age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal`) with exact scaler column names into `cardio_scaler.joblib` (`StandardScaler`) and `cardio_model.joblib` (`LogisticRegression`), returning global absolute coefficients $|\beta_j|$.
- **Core Evaluation Metrics ([`backend/app/routes/evaluation.py`](../backend/app/routes/evaluation.py)):**
  - **Sensitivity (Recall):** $\text{TP} / (\text{TP} + \text{FN})$ — proportion of actual positive cases caught (`38 / 65 = 58.46%` on DiaBD locked test).
  - **Specificity:** $\text{TN} / (\text{TN} + \text{FP})$ — proportion of actual negative cases cleared (`669 / 959 = 69.76%` on DiaBD locked test).
  - **Precision (PPV):** $\text{TP} / (\text{TP} + \text{FP})$ — proportion of high flags that truly carried the label (`38 / 328 = 11.59%` on DiaBD locked test).
  - **Negative Predictive Value (NPV):** $\text{TN} / (\text{TN} + \text{FN})$ (`669 / 696 = 96.12%` on DiaBD locked test).
  - **ROC-AUC & PR-AUC (Average Precision):** Threshold-free ranking metrics; PR-AUC is critical under class imbalance (`6.33%` positives in DiaBD).

---

## LEVEL 3 — Advanced (Biostatistics, Leakage Forensics, Concurrency & Responsible MLOps)

### 3.1 Target Leakage & Label-Dependent Imputation in Historical Pima
- **What Happened ([`ML_Research/ML_Engineering_Optimization/DATA_LEAKAGE_AUDIT.md`](../ML_Research/ML_Engineering_Optimization/DATA_LEAKAGE_AUDIT.md), [`ML_Research/Advanced_Validation_Reliability/ACTIVE_MODEL_SAFETY_AUDIT.md`](../ML_Research/Advanced_Validation_Reliability/ACTIVE_MODEL_SAFETY_AUDIT.md)):**
  - In `dataset/raw/diabetes.csv` (`768` rows), `374` rows (`48.7%`) have `Insulin = 0` (missing).
  - The legacy training script imputed those zeros using **class-conditional medians grouped by `Outcome`** (`Insulin = 102.5` when `Outcome == 0` vs `169.5` when `Outcome == 1`) *before* partitioning into `dataset/processed/train.csv` and `test.csv`.
  - **Why Inference-Time Imputation Cannot Fix It:** The tree splits inside `ML_Model/models/best_model.pkl` were fitted to exploit the artificial separation created by the outcome-conditioned fill values (`102.5` vs `169.5`). Passing a single unconditional median from `imputer.pkl` at inference time evaluates a model whose internal decision boundaries were learned from leaked target labels. Therefore, the historical `87.66%` test accuracy is invalid, and personal Pima inference is retired (`HTTP 410`).

### 3.2 Nested Cross-Validation, Out-of-Fold (OOF) Evaluation & Hyperparameter Optimization
- **Why Nested CV ([`ML_Research/ML_Engineering_Optimization/experiment.py`](../ML_Research/ML_Engineering_Optimization/experiment.py)):**
  - Selecting hyperparameters, calibration parameters, and classification thresholds on the same validation folds used to report performance introduces optimistic selection bias.
  - The offline optimization pipeline used **5 outer stratified folds** (strictly on development rows: `4,094` DiaBD, `614` canonical Pima, `237` Cleveland—excluding the historical 20% holdouts) and **3 inner stratified folds** inside each outer training split.
  - Every preprocessing step (missing-value indicator creation, fold-local median imputation, spline basis expansion, standardization, Platt/isotonic calibration, and $F_2$ threshold selection) was fitted **exclusively inside the inner/outer training folds**, and out-of-fold predictions were pooled across the 5 outer validation folds.

### 3.3 Average Precision, Brier Score, Calibration & Folded-Normal ECE Bias
- **Proper Scoring & Calibration ([`ML_Research/ML_Engineering_Optimization/MODEL_CALIBRATION_REPORT.md`](../ML_Research/ML_Engineering_Optimization/MODEL_CALIBRATION_REPORT.md), [`ML_Research/Phase14_Final_Statistical_Correction/PHASE14_FINAL_AUDIT_REPORT.md`](../ML_Research/Phase14_Final_Statistical_Correction/PHASE14_FINAL_AUDIT_REPORT.md)):**
  - **Brier Score:** $\frac{1}{N}\sum_{i=1}^N (p_i - y_i)^2$ measures both discrimination and calibration (`0.0568` on the DiaBD spline candidate vs `0.0571` on the linear model).
  - **Why Active DiaBD Outputs an Uncalibrated Index:** The active production XGBoost model uses loss reweighting (`scale_pos_weight`) to boost sensitivity at `6.33%` base prevalence, shifting raw tree probabilities upward (`mean ~0.38` vs `0.063` prevalence). Its output is therefore presented strictly as a `0–100` **Uncalibrated Screening Index**, never a personal disease probability.
  - **Folded-Normal $L_1$ ECE Bootstrap Bias (Phase 14 Audit A):** When Platt-calibrated DiaBD probabilities (`[0.0158, 0.2224]`) are binned into 10 equal-width `[0, 1]` intervals, 99.7% of observations fall in Bins 1–2 (`7` bins empty) with near-zero sample bin residuals (`10-bin ECE = 0.000500`). Under bootstrap resampling, zero-mean Binomial bin noise $\sigma_b = \sqrt{\bar{y}_b(1-\bar{y}_b)/n_b}$ is folded onto $(0, \infty)$ by the convex $L_1$ absolute-value operator $|\cdot|$, yielding theoretical folded-normal expectation $\sum w_b\sqrt{2/\pi}\sigma_b = 0.004466$ (matching the bootstrap mean `0.004516` and 95% percentile CI `[0.0010, 0.0096]`). Removing $|\cdot|$ (signed calibration-in-the-large $+0.000144$) places the point estimate at the `49.5th` percentile of its bootstrap CI `[-0.0072, +0.0074]`.

### 3.4 Statistical Uncertainty, Subgroup Fairness & Why Candidate Models Were Not Promoted
- **Paired Bootstrap Uncertainty & Non-Equivalence ([`docs/VITAGUARD_ML_BACKEND_FINAL_REPORT.md`](VITAGUARD_ML_BACKEND_FINAL_REPORT.md)):**
  - Comparing the offline spline candidate against the tuned linear baseline via 500-resample paired bootstrap intervals yielded $\Delta\text{AP} = +0.0080$ (`95% CI: [-0.0089, +0.0236]`) on DiaBD, `-0.0054` (`[-0.0368, +0.0306]`) on canonical Pima, and `-0.0129` (`[-0.0288, +0.0028]`) on Cleveland.
  - Because every interval spans zero (or favors the simpler baseline) and repeated cross-validation folds share 75–80% of training rows (violating i.i.d. assumptions of naive rank tests), **no reliable performance gain was demonstrated**—and an interval spanning zero does **not** prove bioequivalence. All three candidates remain offline in [`docs/governance/MODEL_REGISTRY.json`](governance/MODEL_REGISTRY.json).
- **DiaBD Younger-Adult ($\le 40$) Subgroup Disparity ([`ML_Research/Advanced_Validation_Reliability/DIABD_AGE_SUBGROUP_ROOT_CAUSE_REPORT.md`](../ML_Research/Advanced_Validation_Reliability/DIABD_AGE_SUBGROUP_ROOT_CAUSE_REPORT.md)):**
  - On development folds, the offline spline with age caught `13 / 53` (`24.5%`) positives aged $\le 40$ vs `160 / 206` (`77.7%`) aged $> 40$ because younger positives had lower prevalence (`2.95%` vs `8.96%`), lower median BMI (`21.88` among missed younger positives vs `29.02` among detected), and lower median calibrated scores (`0.0416` vs inner cutoffs `0.0638–0.0758`).
  - Removing `age` caught `26 / 53` younger positives but added `+276` false positives (`1,245` $\rightarrow$ `1,521`) and reduced AP (`0.1466` $\rightarrow$ `0.1326`), failing the pre-registered improvement rule.

### 3.5 SQL Query Optimization, Concurrent Booking Protection & Fail-Closed CORS
- **Appointment Slot Query Reduction (`50` $\rightarrow$ `5` SQL Statements, [`backend/app/routes/appointments.py`](../backend/app/routes/appointments.py), [`docs/BACKEND_OPTIMIZATION_REPORT.md`](BACKEND_OPTIMIZATION_REPORT.md)):**
  - Previously, `GET /api/appointments/slots` executed per-slot SQL queries across 16 half-hour slots (`50` statements total).
  - The optimized endpoint executes **5 bulk SQL queries** per request (auth user, approved doctor lookup, doctor's active reservations for the day, patient's active reservations for the day, and doctor's `DoctorTimeBlock` entries for the day) and computes slot overlaps in memory, reducing local synthetic benchmark median latency from `25.03 ms` to `9.60 ms` (`5.41–7.90 ms` in release verification).
- **Transaction Integrity & Concurrent Collision Protection ([`backend/tests/test_final_model_safety.py`](../backend/tests/test_final_model_safety.py)):**
  - `Appointment` enforces unique `doctor_slot` and `patient_slot` constraints plus active overlap and `DoctorTimeBlock` checks on both initial booking and rescheduling. Under 4 simultaneous colliding booking requests (duplicate slot, doctor overlap, patient overlap), exactly `1` request succeeds (`HTTP 200`) and `3` requests fail cleanly (`HTTP 409 Conflict`).
- **Frontend Code Splitting ([`docs/FRONTEND_PERFORMANCE_REPORT.md`](FRONTEND_PERFORMANCE_REPORT.md)):**
  - Converting eager page imports in `App.jsx` to `React.lazy` reduced the main Vite entry bundle from `979.56 kB` (`313.34 kB` gzip) to `240.47 kB` (`~78.7 kB` gzip)—an **~75% reduction in the main compressed entry bundle size** (`0` chunks $>500\text{ kB}$).

---

## 💬 Comprehensive Viva Question & Answer Bank

### A. Questions from Competition Judges

1. **Q: "What makes VitaGuard AI different from other student diabetes/heart prediction web apps?"**  
   **A:** Three concrete engineering and scientific decisions:
   1. **Strict Separation of 4 Pathways:** We never mix non-laboratory Bangladesh community screening (`DiaBD` and `WHO South Asia`) with US laboratory/catheterization datasets (`Pima` and `Cleveland`).
   2. **Active Quarantine of Compromised/Referral Historical Models:** When our forensic audit proved that the historical Pima `87.66%` model suffered from outcome-conditioned insulin imputation leakage and that Cleveland (`n=297`) represents a 1984 catheterization referral cohort, we retired personal inference (`HTTP 410`) on both and converted them into server-controlled synthetic teaching demonstrations (`POST /api/research/pima/demo`, `POST /api/research/cleveland/demo`).
   3. **Full Error & Subgroup Transparency:** Instead of hiding behind accuracy, `/evaluation` and `/fairness` expose exact false positives (`290` FP vs `38` TP on DiaBD locked test), 95% Wilson intervals, and the younger-adult ($\le 40$) sensitivity limitation (`13/53` vs `26/53` in offline development folds).

2. **Q: "Is VitaGuard AI ready to be deployed in Bangladeshi clinics or hospitals tomorrow?"**  
   **A:** **No.** It is ready for **local research demonstration and supervised competition presentation (`v1.0.0-research-demo`)**, not clinical deployment. Our governance status is explicitly **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**. Independent external validation on a properly licensed, clinically adjudicated Bangladesh cohort, BMRC/DGHS ethics approval, and clinical utility review are required before any real-patient use.

### B. Questions from University Faculty & Research Evaluators

3. **Q: "Why is `69.04%` accuracy on DiaBD considered more meaningful than a `93.7%` accuracy baseline?"**  
   **A:** In the 1,024-row DiaBD locked test set, only `65` records (`6.35%`) carry the positive diabetes label (`959` negative). A trivial "Always-No" classifier achieves `959 / 1,024 = 93.65%` accuracy while detecting **`0 of 65`** positive cases (`0%` sensitivity). At the pre-registered `0.51` cutoff, DiaBD sacrifices overall accuracy (`69.04%`) to catch `38 of 65` positive cases (`58.46%` sensitivity) using zero laboratory equipment, at the cost of `290` false positives (`11.59%` precision) that are referred for confirmatory blood testing.

4. **Q: "Why didn't you replace the production models with your new nested-CV spline models or the 7-feature harmonized model?"**  
   **A:** In [`ML_Research/ML_Engineering_Optimization/`](../ML_Research/ML_Engineering_Optimization/) and [`docs/VITAGUARD_ML_BACKEND_FINAL_REPORT.md`](VITAGUARD_ML_BACKEND_FINAL_REPORT.md), we pre-registered promotion criteria requiring a statistically reliable improvement on out-of-fold development metrics without degrading subgroup recall or false-positive burden. The 500-resample paired bootstrap 95% CI for Average Precision change on DiaBD was `[-0.0089, +0.0236]` (spanning zero), and on Pima and Cleveland the spline had slightly lower AP than the linear baseline. Promoting a candidate whose improvement interval includes zero—or re-testing candidates against the locked holdout—would constitute test-set overfitting. Therefore, all offline candidates remain `RETAIN_OFFLINE` in [`docs/governance/MODEL_REGISTRY.json`](governance/MODEL_REGISTRY.json).

5. **Q: "You tested removing `age` from DiaBD and younger-adult detections doubled from `13/53` to `26/53`. Why didn't you remove `age`?"**  
   **A:** As documented in [`ML_Research/Advanced_Validation_Reliability/DIABD_AGE_SUBGROUP_ROOT_CAUSE_REPORT.md`](../ML_Research/Advanced_Validation_Reliability/DIABD_AGE_SUBGROUP_ROOT_CAUSE_REPORT.md), removing `age` in the offline nested-CV spline experiment increased detections in adults $\le 40$ from `13/53` to `26/53`, but it simultaneously caused overall false positives to surge by **`+276` (`1,245` $\rightarrow$ `1,521`)** and reduced overall Average Precision from `0.1466` to `0.1326`. That failed our pre-registered follow-up rule, so we kept `age` intact and transparently disclosed the younger-adult limitation via [`DiaBDAgeEvidence.jsx`](../frontend/src/components/DiaBDAgeEvidence.jsx).

### C. Questions from Machine Learning Engineers

6. **Q: "Explain the difference between the explainability methods across the four pathways."**  
   **A:** Checked and enforced in [`backend/app/services/intelligence.py`](../backend/app/services/intelligence.py) and [`frontend/src/pages/ExplainCenter.jsx`](../frontend/src/pages/ExplainCenter.jsx):
   - **DiaBD (`bd_diabetes_service.py`):** Computes **per-request local TreeSHAP** (`shap.TreeExplainer`) on the 8-feature vector, showing signed contributions for that specific input vector relative to the model base value.
   - **Cleveland (`model_service.py`):** Returns **global absolute logistic regression coefficients** (`|coef_|`), which are shared model-level weights across all profiles, not local patient-specific SHAP values.
   - **WHO South Asia (`bd_cvd_chart.py`):** Deterministic multi-dimensional table lookup (`700` published cells)—no learned weights or SHAP values exist.
   - **Pima (`diabetes_service.py`):** Restricted synthetic demonstration output (`0–100` score on `example_a` / `example_b`); personal feature attribution is disabled.

7. **Q: "Why did you refuse to score the 465-row Pabna Diabetes Hospital dataset?"**  
   **A:** As recorded in [`ML_Model/evaluation/pabna_external.json`](../ML_Model/evaluation/pabna_external.json) and displayed on `/evaluation`, the Pabna table uses incompatible measurement definitions and units compared to Pima/DiaBD (e.g., different glucose test protocols and skinfold/pedigree definitions), and the underlying CSV is not verified in the repository. Forcing a model onto incompatible feature units produces fabricated external validation claims.

### D. Questions from Software & Security Engineers

8. **Q: "How did you reduce the appointment availability endpoint from 50 SQL queries to 5, and how do you prevent double-booking under concurrency?"**  
   **A:** In [`backend/app/routes/appointments.py`](../backend/app/routes/appointments.py), `GET /api/appointments/slots` previously queried availability per 30-minute slot across 16 daily slots (`50` SQL statements). We refactored it to fetch the authenticated user, the doctor record, the doctor's day appointments, the patient's day appointments, and the doctor's `DoctorTimeBlock` rows in **5 bulk queries** and compute interval overlaps in Python (`25.03 ms` $\rightarrow$ `9.60 ms` / `5.41–7.90 ms` local median latency). For concurrency, `POST /api/appointments` enforces slot-key uniqueness (`doctor_slot`, `patient_slot`) and database-level conflict checks; in [`test_final_model_safety.py`](../backend/tests/test_final_model_safety.py), firing 4 simultaneous colliding requests across duplicate, doctor-overlap, and patient-overlap scenarios consistently yields `1` HTTP `200` and `3` HTTP `409 Conflict` responses.

9. **Q: "How does a patient book an appointment now that Pima and Cleveland personal scores are retired (`HTTP 410`)?"**  
   **A:** Patients can book a **general appointment (`kind="general"`, `record_id=0`)** directly with any administrator-approved doctor without needing a prior screening record ([`backend/app/routes/appointments.py`](../backend/app/routes/appointments.py), [`frontend/src/components/Appointments.jsx`](../frontend/src/components/Appointments.jsx)). Simultaneously, any attempt to book a new score-linked appointment, request a review, or issue a new guideline against an archived historical Pima/Cleveland record is blocked by `reject_archive_use` ([`backend/app/services/pima_archive.py`](../backend/app/services/pima_archive.py)).

10. **Q: "What happens if someone sends personal medical measurements to `/api/predict`, `/api/predict/cardio`, or `/api/research/pima/demo`?"**  
    **A:**
    - `POST /api/predict` and `POST /api/predict/diabetes` immediately return **HTTP 410 Gone (`PIMA_SYNTHETIC_ONLY`)** without parsing the request body or opening a database session.
    - `POST /api/predict/cardio` immediately returns **HTTP 410 Gone (`CLEVELAND_SYNTHETIC_ONLY`)**.
    - `POST /api/research/pima/demo` and `POST /api/research/cleveland/demo` validate via `_fixture_id` ([`backend/app/routes/prediction.py`](../backend/app/routes/prediction.py)) that the JSON body has `set(payload) == {"profile_id"}` with value `"example_a"` or `"example_b"` and zero query parameters; any extra fields return **HTTP 422 (`PIMA_INVALID_PROFILE` / `CLEVELAND_INVALID_PROFILE`)** without echoing the submitted numbers.

### E. Questions from Healthcare Professionals

11. **Q: "What if a 48-year-old patient who already had a myocardial infarction (heart attack) uses the WHO South Asia CVD chart on `/bangladesh`?"**  
    **A:** The WHO South Asia 10-year risk chart applies strictly to **primary prevention** (people without prior established cardiovascular disease). When the user selects `Previous heart attack or stroke = Yes` (`prior_cvd = 1`), the frontend immediately disables the submit button (`priorStopsChart`) and displays a clinical warning, and if called directly, `POST /api/bangladesh/cvd` returns **HTTP 400** refusing to fabricate a 10-year primary-prevention percentage for a secondary-prevention patient.

12. **Q: "Can any registered doctor browse all patient records in the database?"**  
    **A:** **No.** First, a newly registered doctor starts with `verification_status="pending"` and cannot access clinical doctor endpoints until an administrator (authenticated via TOTP 2FA) approves their registration. Second, even an approved doctor is blocked by `doctor_can_access_patient` ([`backend/app/services/care_access.py`](../backend/app/services/care_access.py)) unless that specific patient has a **confirmed or completed appointment** with that doctor (a pending appointment request does not grant access) or an existing clinical guideline from that doctor. Even then, the patient's email address is redacted from the doctor's view.
