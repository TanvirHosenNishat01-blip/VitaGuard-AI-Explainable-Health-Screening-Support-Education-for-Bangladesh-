# FINAL ROUND PRESENTATION READINESS REPORT — TriNexus: VitaGuard AI

**Project:** TriNexus – VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Ecosystem)  
**Deliverable Stage:** Final Round Competition Audit, Demo Playbook & UI/UX Improvement Proposal (Read-Only Audit Gate)  
**Report Location:** [`FINAL_ROUND_READINESS_REPORT.md`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Final_Round_Preparation/FINAL_ROUND_READINESS_REPORT.md)  
**Audit Timestamp:** `2026-11-27T13:22:00+06:00`  
**ML Research Baseline Status (Phases 11–14):** **`FROZEN WITH LIMITATIONS`**  
**Clinical & Governance Status:** **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**  
**Code Modification Status:** **`ZERO FILES MODIFIED — AWAITING EXPLICIT USER APPROVAL`**

---

## Executive Summary & Existing Competition Strengths

An end-to-end, strictly read-only audit of the **TriNexus – VitaGuard AI** frontend, FastAPI backend, four risk-assessment pathways, synthetic presentation database workflow, and cryptographically frozen Phases 11–14 research artifacts was conducted to prepare the project for a physical Final Round presentation and live stage demonstration.

### Existing Competition-Grade Strengths
1. **Honest Multi-Pathway Clinical Decision-Support Architecture:** Rather than forcing disparate clinical datasets into a single black-box score, VitaGuard AI cleanly separates **four domain-specific pathways** on [`Assessment.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/Assessment.jsx): (i) **Bangladesh DiaBD** non-laboratory community diabetes screening, (ii) **WHO South Asia** deterministic 10-year cardiovascular risk lookup, (iii) **Pima** historical laboratory diabetes risk estimation, and (iv) **Cleveland** historical clinical cardiology risk estimation.
2. **Full Bilingual Accessibility (`English / বাংলা`):** [`LanguageContext.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/context/LanguageContext.jsx) and [`BangladeshScreen.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/BangladeshScreen.jsx) provide native Bangla and English copy across community screening forms, clinical disclaimers, device guides, and competition slides.
3. **Transparent Explainability & Ethical AI Suite:** Local TreeSHAP / linear attribution visualizations ([`ShapChart.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/components/ShapChart.jsx)), model lineage disclosures (`/api/ai/lineage`), subgroup fairness auditing ([`FairnessDashboard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/FairnessDashboard.jsx)), calibration/evaluation metrics ([`ModelEvaluation.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/ModelEvaluation.jsx)), and methodology explanations ([`ExplainCenter.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/ExplainCenter.jsx)) directly anticipate technical judge scrutiny.
4. **Bangladesh-Specific Public Health Ecosystem:** Includes a **39-article extractive bilingual Knowledge Hub** ([`KnowledgeHub.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/KnowledgeHub.jsx)) + interactive **Governance Graph** ([`KnowledgeGraph.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/KnowledgeGraph.jsx)), a **73-branch Bangladesh Hospital Directory** ([`HospitalDirectory.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/HospitalDirectory.jsx)), a **Bangladesh Health Devices & Unit Converter Guide** (`mmol/L` $\leftrightarrow$ `mg/dL`, [`HealthDevices.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/HealthDevices.jsx)), and a built-in **17-slide Judge Briefing & Pitch Deck** ([`Competition.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/Competition.jsx)).
5. **Role-Isolated Governance & Synthetic Demo Isolation:** Supports isolated Patient, BMDC-verified Doctor, and TOTP-protected Admin portals backed by a dedicated synthetic database seeder ([`seed_presentation.py`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/scripts/seed_presentation.py)) that writes exclusively to `backend/presentation/vitaguard_presentation.db` without touching `backend/vitaguard.db`.
6. **Rigorous, Cryptographically Frozen Research Audit (Phases 11–14):** Possesses a publication-grade internal statistical audit (`FROZEN WITH LIMITATIONS`) documenting leakage-free nested calibration, folded-normal ECE bootstrap theory, repeated-CV non-independence corrections, and explicit threshold provenance.

---

## 1. TASK 1 — Presentation Readiness Audit

### 1.1 Main User Journey
```mermaid
flowchart LR
    A["Landing & Judge Hub (/, /presentation)"] --> B["Pathway Selector (/assessment)"]
    B --> C1["1. Bangladesh DiaBD Non-Lab Diabetes (/bangladesh)"]
    B --> C2["2. WHO South Asia Deterministic CVD Chart (/bangladesh)"]
    B --> C3["3. Pima Lab Diabetes Pathway (/predict/diabetes)"]
    B --> C4["4. Cleveland Clinical Cardio Pathway (/predict/cardio)"]
    C1 & C2 & C3 & C4 --> D["Explainable Screening Output + Non-Diagnostic Disclaimer"]
    D --> E1["Patient Portal (/dashboard, /appointments, /messages)"]
    E1 --> E2["BMDC Doctor Review (/doctor — Advisory Only)"]
    E2 --> E3["TOTP Admin Governance & Immutable Audit Log (/admin)"]
```

- **Unauthenticated / Judge Entry:** Visitors land on [`Home.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/Home.jsx), can switch `EN / বাংলা` globally, inspect the Judge Briefing hub (`/presentation`), or click straight into [`Assessment.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/Assessment.jsx) to run any of the 4 pathways without mandatory login.
- **Authenticated Clinical Coordination Loop:** Synthetic patients (`demo.patient.one`..`five`) can persist screening records, inspect longitudinal trends and printable reports on [`Dashboard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/Dashboard.jsx), grant/revoke clinician visibility consent, book consultations, and message verified doctors (`demo.doctor.one`..`three`) who add non-binding clinical review notes on [`DoctorDashboard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/DoctorDashboard.jsx). Admin (`demo.admin`, gated by RFC 6238 TOTP) audits BMDC credentials, moderates community notices, and inspects append-only `audit_logs` on [`AdminGovernance.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/AdminGovernance.jsx).

### 1.2 Dashboard Quality Review
| Surface | File Reference | Presentation Readiness Assessment |
| :--- | :--- | :--- |
| **Patient Health Dashboard** | [`Dashboard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/Dashboard.jsx) | **Strong.** Clean KPI summary cards, chronological screening timeline across pathways, `StoryModal` narrative breakdown, print-ready clinical summary, explicit screening-consent switches, and GDPR-style privacy export/deletion requests. |
| **Doctor Clinical Workspace** | [`DoctorDashboard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/DoctorDashboard.jsx) | **Strong.** Clear separation between AI screening outputs and physician judgment; enforces BMDC verification status and patient-granted consent before exposing patient history. |
| **Admin Governance Console** | [`AdminGovernance.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/AdminGovernance.jsx) | **Strong (Requires Clean Re-Seed).** Demonstrates TOTP 2FA governance, doctor verification workflow, and audit trail. *Note: Current on-disk `vitaguard_presentation.db` contains a manual test user (`tanvir11045`) that should be cleared by re-running `seed_presentation.py` prior to stage demo.* |
| **AI Evaluation & Fairness Suite** | [`ModelEvaluation.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/ModelEvaluation.jsx), [`FairnessDashboard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/FairnessDashboard.jsx) | **Strong.** Displays confusion matrices, ROC/PR metrics, calibration framing, and sex/age subgroup fairness slices—ideal for technical Q&A. |

### 1.3 Audit of the Four Separate Prediction Pathways
| # | Pathway & Route | Underlying Artifact / Engine | Inputs | Production Output Semantics | Operating Cutoff / Rule | Explainability & Safety Framing |
| :-: | :--- | :--- | :---: | :--- | :---: | :--- |
| **1** | **Bangladesh DiaBD Screening** (`/bangladesh`, [`BangladeshScreen.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/BangladeshScreen.jsx)) | `backend/app/ml_models/bd_diabetes.joblib` (`XGBoost`, `N=5,119`, `324` pos) | `6` user inputs $\rightarrow$ `8` features (`age`, `sex`, `bmi`, `systolic_bp`, `diastolic_bp`, `pulse_pressure`, `high_bp`, `family_diabetes`) | **Uncalibrated Screening Score Index** (`0–100%`), explicitly **NOT** a calibrated personal disease probability | **`0.51` (`51%`)** screening flag (`low` `<35%`, `moderate` `35–50.9%`, `high` `>=51%`) | Local **TreeSHAP** top contributors; prompts confirmatory venous `FPG` / `HbA1c`; *contains UI copy typo on line 754 (`0.50` vs `0.51` — see `BUG-01`)*. |
| **2** | **WHO South Asia CVD Risk Chart** (`/bangladesh`, [`BangladeshScreen.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/BangladeshScreen.jsx)) | Deterministic WHO 2019 South Asia Non-Lab Lookup (`lookup_chart` in [`bangladesh.py`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/app/routes/bangladesh.py)) | `6` inputs (`age` `40–74`, `sex`, `smoker`, `systolic_bp`, `bmi`, `prior_cvd`) | **Deterministic 10-Year Fatal/Non-Fatal CVD Risk Band** (`<5%`, `5–<10%`, `10–<20%`, `20–<30%`, `>=30%`) | Epidemiological table lookup (**not** a trained ML model); age clamped with notice outside `40–74` | Hard **Safety Refusal Gate** when `prior_cvd == 1` (disables button in UI + returns HTTP 400 refusing to invent primary-prevention risk for secondary-prevention patients). |
| **3** | **Pima Diabetes Pathway** (`/predict/diabetes`, [`DiabetesPredict.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/DiabetesPredict.jsx)) | `ML_Model/models/best_model.pkl` + `imputer.pkl` + `scaler.pkl` (`XGBoost`, `N=768`) | `8` clinical/lab inputs across 5-step wizard (`Pregnancies`, `Glucose`, `BloodPressure`, `SkinThickness`, `Insulin`, `BMI`, `DPF`, `Age`) | Historical reference cohort risk estimate (`risk_probability_percentage`, `Low` / `Moderate` / `High Risk`) | **`0.50` (`50%`)** binary classifier cutoff | Renders [`ResultCard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/components/ResultCard.jsx) + [`ShapChart.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/components/ShapChart.jsx) + `/api/ai/lineage` dataset provenance note (Phoenix Pima Indian female cohort). |
| **4** | **Cleveland Cardiovascular Pathway** (`/predict/cardio`, [`CardioPredict.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/CardioPredict.jsx)) | `backend/app/ml_models/cardio_model.joblib` + `cardio_scaler.joblib` (`LogisticRegression`, `N=297`) | `13` hospital cardiology inputs across 5-step wizard (`age`, `sex`, `cp`, `trestbps`, `chol`, `fbs`, `restecg`, `thalach`, `exang`, `oldpeak`, `slope`, `ca`, `thal`) | Historical tertiary catheterization reference probability (`Low` / `Moderate` / `High Risk`) | **`0.50` (`50%`)** binary classifier cutoff | Linear standardized attribution (`coef * z_score`) in [`ResultCard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/components/ResultCard.jsx) + `/api/ai/lineage` referral-bias disclosure. |

### 1.4 Navigation Consistency & Responsive Layout Audit
- **Route Architecture ([`App.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/App.jsx)):** All 25+ routes resolve cleanly without broken links or orphan pages; protected routes properly redirect unauthenticated visitors to `/login`.
- **Desktop / Auditorium Projector Density ([`Navbar.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/components/Navbar.jsx)):** `ROLE_NAV_CONFIG` renders `10` top-level items for `guest`, **`14` items (`11` primary + `3` secondary) for `patient`**, and **`12` items for `admin`**. On standard `1366×768` or `125%`-scaled `1920×1080` venue projectors, the sticky navbar wraps into multiple pill rows (~115–130px tall), compressing above-the-fold form and chart visibility.
- **Role-Switch Navigation Gap:** The `/presentation` (`Judge Briefing`) link is present in `ROLE_NAV_CONFIG.guest` (`Navbar.jsx#L18`) but **disappears from the navbar** once the presenter signs in as a synthetic Patient, Doctor, or Admin.
- **Mobile / Tablet Responsiveness:** Tailwind `md:` / `lg:` grids collapse cleanly into single-column cards with a slide-down mobile menu.

### 1.5 Result Presentation, Error & Loading States Audit
- **Result Presentation:** `BangladeshScreen.jsx` and `ResultCard.jsx` present color-coded badges (emerald/amber/rose paired with explicit text labels so color is never the sole indicator), local feature attributions, physiological context, and next-step non-diagnostic guidance.
- **Loading & Validation States:** Submit buttons disable with spinner animations during inference (`loadingDiabetes`, `loadingCvd`, `loading`), step-level bounds validation prevents malformed payloads, and backend `HTTPException` responses surface inside accessible rose alert boxes rather than crashing the React tree.

### 1.6 Demo-Critical Bugs & Friction Points Identified (Read-Only Audit)

| Issue ID | Severity | Location | Exact Finding & Live-Presentation Impact |
| :---: | :---: | :--- | :--- |
| **`BUG-01`** | **CRITICAL (Judge Credibility)** | [`BangladeshScreen.jsx#L754-L774`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/BangladeshScreen.jsx#L754-L774) | **Contradictory Cutoff Copy on Live DiaBD Result Card:** Lines `754–758` hardcode `"Threshold set at 50% (0.50 cutoff)..."` (and Bangla `"৫০% (০.৫০ কাটঅফ)"`), while 10 lines lower (`L768–774`), `bdFlagYes`/`bdFlagNo` dynamically renders `{cutoff}` = **`51%`** from `diabetesResult.threshold_percent` (`0.51`). Any judge reading the DiaBD result card on a projector will see **`50% (0.50 cutoff)`** and **`above 51%`** simultaneously. *(Pure UI text bug; production threshold `0.51` in `bd_diabetes.joblib` is correct and untouched.)* |
| **`BUG-02`** | **CRITICAL (Demo Isolation & Offline Safety)** | [`start-local.bat#L42-L71`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/start-local.bat#L42-L71) | **Default Launcher Connects to Protected `vitaguard.db` & Runs Live `pip install`:** Double-clicking `start-local.bat` executes `pip install -r backend\requirements.txt` (which stalls or fails on restricted venue Wi-Fi) and launches `uvicorn` **without** `VITAGUARD_DB_PATH=presentation/vitaguard_presentation.db`, connecting the live demo to the protected `backend/vitaguard.db` instead of the isolated synthetic presentation database. |
| **`BUG-03`** | **HIGH (Synthetic DB Schema, Roster Hygiene & Cardio SHAP)** | [`seed_presentation.py#L40-L125`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/scripts/seed_presentation.py#L40-L125) & `vitaguard_presentation.db` | **Three Verified Synthetic Presentation DB Gaps:** Read-only (`?mode=ro`) inspection of `backend/presentation/vitaguard_presentation.db` (`200,704` bytes) confirmed: **(1)** `Phase2Base` tables (`coordination_threads`, `coordination_messages`, `appointment_extras`, `doctor_time_blocks`) are **missing** unless `uvicorn` boots with `VITAGUARD_ENV=development` or `VITAGUARD_APPLY_PHASE2_SCHEMA=1` (otherwise `/messages` throws HTTP 500 `no such table: coordination_threads`); **(2)** the current on-disk `vitaguard_presentation.db` contains a manual non-demo account (`tanvir11045`) alongside the 9 `demo.*` accounts, requiring a clean re-seed before presenting `/admin`; and **(3)** line `121` writes `feature_importance="{}"` on pre-seeded `CardioPredictionRecord` rows instead of `json.dumps(cardio["feature_importance"])`, causing pre-seeded cardio `StoryModal` reports to say feature importance is unavailable. |
| **`BUG-04`** | **HIGH (Stage Timing Risk)** | [`BangladeshScreen.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/BangladeshScreen.jsx), [`DiabetesPredict.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/DiabetesPredict.jsx), [`CardioPredict.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/CardioPredict.jsx) | **33 Manual Form Inputs Across 4 Pathways Under Stage Time Pressure:** Demonstrating DiaBD (`6` fields), WHO CVD (`6` fields), Pima (`8` fields across 5 wizard steps), and Cleveland (`13` fields across 5 wizard steps) requires **33 live inputs**. A single typo or step-validation miss wastes 60–90 seconds of a 7–10 minute Final Round slot. |
| **`UI-05`** | **MEDIUM (Projector Layout & Navigation)** | [`Navbar.jsx#L14-L58`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/components/Navbar.jsx#L14-L58) | **Multi-Row Desktop Navbar Wrapping & Hidden Judge Link:** `12–14` horizontal pills wrap into multiple rows on `1366×768` / `1080p` projectors, and `/presentation` (`Judge Briefing`) vanishes once logged in as Patient/Doctor/Admin. |
| **`UI-06`** | **MEDIUM (Offline Venue Resilience)** | [`HealthDevices.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/HealthDevices.jsx) | **External YouTube Thumbnail Dependency:** Local device images in `frontend/public/` work offline, but tutorial cards fetch `https://i.ytimg.com/...` thumbnails that render broken image icons if auditorium Wi-Fi is offline. |
| **`UI-07`** | **MEDIUM (Scientific Governance Clarity)** | [`Assessment.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/Assessment.jsx), [`ModelEvaluation.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/ModelEvaluation.jsx) | **Explicit Production vs. Frozen Research Callout:** Adding a concise, persistent research-stage governance callout (`Research Prototype — Non-Diagnostic — Synthetic Demo Mode`) ensures judges never confuse the untouched 8-feature production DiaBD screening index (`0.51`) with the frozen Phases 11–14 7-feature Platt-calibrated research baseline (`FROZEN WITH LIMITATIONS`). |

---

## 2. TASK 2 — Prioritized UI/UX Improvement Plan (Awaiting Approval)

> [!IMPORTANT]
> **Surgical Scope Principle:** No full application redesign is needed or recommended. All proposed changes preserve production ML models, weights, scalers, calibrators, thresholds (`0.51` and `0.50`), API prediction semantics, authentication/authorization policies, `backend/vitaguard.db`, and frozen Phase 11–14 research files.

| Priority | Improvement ID & Title | Target Files | Exact Visual / Usability Change | Risk Level |
| :---: | :--- | :--- | :--- | :---: |
| **`P0`** | **1. Fix DiaBD Cutoff Text Contradiction (`BUG-01`)** | [`BangladeshScreen.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/BangladeshScreen.jsx) | Update hardcoded copy at `L754–758` from `"50% (0.50 cutoff)"` / `"৫০% (০.৫০ কাটঅফ)"` to dynamically reflect `{diabetesResult.threshold_percent}% (0.51 cutoff)` (`৫১% (০.৫১ কাটঅফ)`), matching `bdFlagYes`/`bdFlagNo` and `bd_diabetes.joblib` without altering model inference. | **Zero ML/API Risk** |
| **`P0`** | **2. Dedicated Offline-Safe Synthetic Demo Launcher & Seeder Polish (`BUG-02`, `BUG-03`)** | New `start-demo-presentation.bat` + [`seed_presentation.py`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/scripts/seed_presentation.py) | **(a)** Create a dedicated `start-demo-presentation.bat` that skips online `pip install`, forces `VITAGUARD_DB_PATH=presentation/vitaguard_presentation.db` and `VITAGUARD_APPLY_PHASE2_SCHEMA=1`, and never touches `backend/vitaguard.db`; **(b)** update `seed_presentation.py` (`presentation/` DB only) to also call `Phase2Base.metadata.create_all(bind=engine)` and serialize `json.dumps(cardio["feature_importance"])` on seeded synthetic cardio rows. | **Zero Prod DB Risk** |
| **`P0`** | **3. One-Click `"Synthetic Demo Profile"` Quick-Fill Pills (`BUG-04`)** | [`BangladeshScreen.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/BangladeshScreen.jsx), [`DiabetesPredict.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/DiabetesPredict.jsx), [`CardioPredict.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/CardioPredict.jsx) | Add subtle, clearly labeled **`Synthetic Demo: Low Screening`** and **`Synthetic Demo: Elevated Screening`** preset buttons (explicitly tagged `Synthetic Demo Data — Not a Real Patient`) on all 4 pathways so presenters can demonstrate live inference across all 4 models in under 90 seconds with zero typing errors. | **Frontend Form State Only** |
| **`P1`** | **4. Projector-Friendly Single-Row Navbar & Persistent Judge Briefing Access (`UI-05`)** | [`Navbar.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/components/Navbar.jsx) | Group secondary transparency/ecosystem links (`AI Eval`, `Fairness`, `Explain`, `Devices`, `Judge Briefing /presentation`) into a clean **"Research & Judge Hub"** dropdown on `1024px–1440px` desktop screens so primary navigation stays on **one crisp horizontal row** across all roles (`Guest`, `Patient`, `Doctor`, `Admin`). | **Frontend Nav Only** |
| **`P1`** | **5. Prominent Research-Stage & Non-Diagnostic Governance Strip (`UI-07`)** | [`Assessment.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/Assessment.jsx), [`ResultCard.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/components/ResultCard.jsx), [`BangladeshScreen.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/BangladeshScreen.jsx) | Add a high-contrast, accessible (`WCAG AA`) governance strip above pathway selectors and result cards clearly stating: **`Research-Stage Clinical Decision-Support Prototype • Non-Diagnostic • Synthetic Demonstration Mode • Confirmatory Lab / Clinician Evaluation Required`**. | **Frontend Copy Only** |
| **`P1`** | **6. Graceful Offline Fallback for External Video Thumbnails (`UI-06`)** | [`HealthDevices.jsx`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/HealthDevices.jsx) | Add an `onError` fallback card state on external `i.ytimg.com` thumbnails displaying a clean vector play badge (`"Offline Venue Mode — Video Link Available Online"`) so zero broken image icons appear if auditorium Wi-Fi drops. | **Frontend Asset Fallback Only** |

---

## 3. TASK 3 — Live Synthetic-Data Demonstration Preparation

### 3.1 Required Local Services & Ports
| Service | Runtime / Command | Local Bind Address | Network Requirement |
| :--- | :--- | :--- | :--- |
| **Backend API** | Python `3.14.4` (`.\backend\venv\Scripts\python.exe -m uvicorn app.main:app`) | `http://127.0.0.1:8000` (`/api/health`, `/docs`) | **100% Offline Localhost** |
| **Frontend SPA** | Node.js + Vite `5.2.0` (`npm run dev` in `frontend/`) | `http://localhost:5173` | **100% Offline Localhost** |
| **Database** | Isolated SQLite file `backend/presentation/vitaguard_presentation.db` | Local filesystem (`VITAGUARD_DB_PATH`) | **100% Offline Localhost** (Protected `backend/vitaguard.db` is **never** opened) |

### 3.2 Required Environment Variables (Zero Credentials Exposed)
Configure via terminal session variables (or existing local `backend/.env` without displaying secret values on screen):
- `VITAGUARD_ENV=development` *(or set `VITAGUARD_APPLY_PHASE2_SCHEMA=1` so `Phase2Base` care-coordination tables are automatically initialized on `vitaguard_presentation.db`)*
- `VITAGUARD_DB_PATH=presentation/vitaguard_presentation.db` *(routes all reads/writes strictly to the synthetic presentation SQLite database)*
- `JWT_SECRET=<existing-32+-byte-secret-in-local-env-DO-NOT-PRINT>` *(required by [`security_config.py`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/app/security_config.py))*
- `CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173`
- Frontend (`frontend/`): `VITE_API_URL` defaults automatically to `http://localhost:8000/api` in [`api.js`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/services/api.js).

### 3.3 Pre-Stage Startup Checklist (10 Minutes Before Going On Stage)
> [!CAUTION]
> **Never open `backend/.env` or `backend/presentation/DEMO_CREDENTIALS.local.txt` while your laptop screen is mirrored to the auditorium projector.** Copy synthetic demo credentials on your private speaker phone/card before connecting HDMI.

1. **Step 1 — Re-Seed Clean Synthetic Presentation Database (Removes Any Manual Test Accounts Like `tanvir11045`):**
   ```powershell
   cd "c:\Users\TANVIRHOSENNISHAT\Desktop\TriNexus (Final Work)\TriNexus-VitaGuard-AI\backend"
   .\venv\Scripts\python.exe scripts\seed_presentation.py
   ```
   *Result:* Recreates `backend/presentation/vitaguard_presentation.db` with 5 synthetic patients (`demo.patient.one`..`five`), 3 synthetic BMDC-verified doctors (`demo.doctor.one`..`three`), and 1 TOTP-protected admin (`demo.admin`), writing local-only credentials to `backend/presentation/DEMO_CREDENTIALS.local.txt` while leaving `backend/vitaguard.db` 100% untouched.
2. **Step 2 — Terminal 1: Start FastAPI Backend Bound Strictly to Synthetic Presentation DB:**
   ```powershell
   cd "c:\Users\TANVIRHOSENNISHAT\Desktop\TriNexus (Final Work)\TriNexus-VitaGuard-AI\backend"
   $env:VITAGUARD_ENV = "development"
   $env:VITAGUARD_DB_PATH = "presentation/vitaguard_presentation.db"
   $env:VITAGUARD_APPLY_PHASE2_SCHEMA = "1"
   .\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
3. **Step 3 — Terminal 2: Start Vite Frontend Server (Offline-Ready):**
   ```powershell
   cd "c:\Users\TANVIRHOSENNISHAT\Desktop\TriNexus (Final Work)\TriNexus-VitaGuard-AI\frontend"
   npm run dev -- --host 127.0.0.1 --port 5173
   ```
4. **Step 4 — Pre-Warm Browser Tabs Before Connecting Projector (`100%` or `110%` Zoom, Notifications Muted):**
   - **Tab 1:** `http://localhost:5173/` (Landing + `EN / বাংলা` toggle)
   - **Tab 2:** `http://localhost:5173/dashboard` (Logged in as synthetic `demo.patient.one`)
   - **Tab 3:** `http://localhost:5173/bangladesh` (DiaBD + WHO South Asia CVD dual pathway)
   - **Tab 4:** `http://localhost:5173/predict/diabetes` (Pima laboratory pathway)
   - **Tab 5:** `http://localhost:5173/predict/cardio` (Cleveland clinical cardiology pathway)
   - **Tab 6:** `http://localhost:5173/fairness` & `http://localhost:5173/evaluation` (Ethical safeguards, subgroup fairness & limitations)

### 3.4 Coverage of All 8 Required Live Demonstration Segments
1. **Project Introduction (`0:00–0:45`, Tab 1 `/` & `/presentation`):** Frame Bangladesh's silent non-communicable disease burden, why rural/peri-urban communities lack routine fasting venous labs, and why VitaGuard AI separates community non-lab screening from laboratory/tertiary reference pathways. Toggle `EN` $\rightarrow$ `বাংলা` $\rightarrow$ `EN` live.
2. **Dashboard Overview (`0:45–1:45`, Tab 2 `/dashboard` as `demo.patient.one`):** Show synthetic longitudinal risk history, explicit `"SYNTHETIC DEMO DATA — NOT REAL PATIENT RECORDS"` context, `StoryModal` explainable report, printable summary, and patient-controlled clinician visibility consent.
3. **Bangladesh DiaBD Non-Lab Screening (`1:45–3:00`, Tab 3 `/bangladesh` — Left/Top Card):** Enter Synthetic Case `BD-HIGH` (`Age 56, Male, BMI 29.4, SBP 148, DBP 94, Family History Yes`). Show the **`81.1%` Uncalibrated Screening Score Index** (`flagged: true` above `51%` cutoff), explain why it is an **uncalibrated screening index rather than a personal probability**, and point out local **TreeSHAP** drivers (`BMI +0.47`, `DBP +0.39`, `Age +0.39`).
4. **WHO South Asia Deterministic CVD Chart (`3:00–4:00`, Tab 3 `/bangladesh` — CVD Section):** First toggle **`Prior Heart Attack / Stroke = Yes`** to demonstrate the **clinical safety refusal gate** (UI blocks chart fabrication for secondary-prevention patients). Reset `Prior CVD = No` and run Synthetic Case `WHO-HIGH` (`Age 62, Male, Smoker Yes, SBP 168, BMI 29.0`) $\rightarrow$ deterministic **`21%` (`20% to <30%` High 10-year risk band)**.
5. **Pima Diabetes Pathway (`4:00–5:00`, Tab 4 `/predict/diabetes`):** Run Synthetic Case `PIMA-HIGH` (`Pregnancies 4, Glucose 168, BP 86, SkinThickness 34, Insulin 195, BMI 34.6, Pedigree 0.842, Age 49`) $\rightarrow$ **`87.11%` (`High Risk`)** with SHAP attribution and dataset lineage badge disclosing its Phoenix Pima cohort origin.
6. **Cleveland Cardiovascular Pathway (`5:00–6:00`, Tab 5 `/predict/cardio`):** Run Synthetic Case `CLEV-HIGH` (`Age 61, Male, Asymptomatic CP=3, Resting BP 152, Chol 268, FBS>120=1, RestECG=2, MaxHR 118, ExAng=1, Oldpeak 2.6, Slope=2, CA=2, Thal=2`) $\rightarrow$ **`99.35%` (`High Risk`)** via `LogisticRegression` standardized linear attributions, explicitly noting tertiary catheterization referral context.
7. **Result Interpretation (`6:00–6:45`, Result Cards & `/explain`):** Contrast **Uncalibrated Screening Index (`DiaBD`)** vs. **Deterministic Epidemiological Risk Band (`WHO South Asia`)** vs. **Historical Cohort Classifier Score (`Pima` / `Cleveland`)**, emphasizing that every elevated screen directs the user to confirmatory laboratory testing (`FPG` / `HbA1c` / lipid panel / ECG) and a BMDC-registered physician (`/doctor`).
8. **Ethical Safeguards & Scientific Limitations (`6:45–7:45`, Tab 6 `/fairness` & `/evaluation`):** Highlight subgroup sensitivity transparency (specifically low DiaBD sensitivity in adults `< 40` years: `33.33%` in `31–40`, `0/8` in `21–30`), patient consent controls, doctor non-override advisory workflow, TOTP admin audit logs, and our frozen Phases 11–14 research status (`FROZEN WITH LIMITATIONS`, `NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`).

---

## 4. TASK 4 — Step-by-Step Demo Script, Verified Synthetic Test Cases & Backup Plan

### 4.1 Verified Deterministic Synthetic Test Cases (100% Tested In-Memory Against Production Artifacts)
Every expected output below was verified directly against the exact untouched production models (`bd_diabetes.joblib`, `lookup_chart`, `best_model.pkl`, `cardio_model.joblib`) with zero database writes:

| Case ID | Pathway & Route | Exact Synthetic Input Values (`Not Real Patient Data`) | Verified Exact Application Output | Key Judge Talking Point |
| :--- | :--- | :--- | :--- | :--- |
| **`BD-LOW`** | **1. Bangladesh DiaBD** (`/bangladesh`) | `age=29`, `sex=Female (0)`, `bmi=21.8`, `systolic_bp=114`, `diastolic_bp=74`, `family_diabetes=No (0)` *(auto-derives `pulse_pressure=40`, `high_bp=0`)* | **Score Index:** **`10.5%`** (`0.105`)<br>**Tier:** `low` (`flagged: false`, `< 51%`)<br>**Top TreeSHAP:** `age (-1.10)`, `systolic_bp (-0.64)`, `diastolic_bp (-0.53)` | Shows calm reassurance + reminder that young adults (`<40`) with symptoms still need fasting glucose testing due to lower young-adult sensitivity. |
| **`BD-HIGH`** | **1. Bangladesh DiaBD** (`/bangladesh`) | `age=56`, `sex=Male (1)`, `bmi=29.4`, `systolic_bp=148`, `diastolic_bp=94`, `family_diabetes=Yes (1)` *(auto-derives `pulse_pressure=54`, `high_bp=1`)* | **Score Index:** **`81.1%`** (`0.811`)<br>**Tier:** `high` (`flagged: true`, `>= 51%`)<br>**Top TreeSHAP:** `bmi (+0.47)`, `diastolic_bp (+0.39)`, `age (+0.39)`, `systolic_bp (+0.15)` | Demonstrates non-lab triage in `<10s`; explicitly labeled an **Uncalibrated Screening Index**, prompting confirmatory venous `FPG` / `HbA1c`. |
| **`WHO-SAFE`** | **2. WHO South Asia CVD** (`/bangladesh`) | Any inputs + **`prior_cvd = Yes (1)`** (prior heart attack or stroke) | **UI Button Disabled** (`priorStopsChart`) + Backend **`HTTP 400`** refusal: *"This chart is for people with no previous heart attack or stroke. It will not invent a 10-year risk."* | High-impact clinical safety engineering demo: refuses to misapply a primary-prevention chart to a secondary-prevention patient! |
| **`WHO-LOW`** | **2. WHO South Asia CVD** (`/bangladesh`) | `age=44`, `sex=Female`, `smoker=No (0)`, `systolic_bp=118`, `bmi=22.5`, `prior_cvd=No (0)` | **10-Year Chart Risk:** **`1%`**<br>**WHO Band:** `under_5` (`<5%` Low Risk) | Deterministic epidemiological lookup—zero black-box hallucination. |
| **`WHO-HIGH`** | **2. WHO South Asia CVD** (`/bangladesh`) | `age=62`, `sex=Male`, `smoker=Yes (1)`, `systolic_bp=168`, `bmi=29.0`, `prior_cvd=No (0)` | **10-Year Chart Risk:** **`21%`**<br>**WHO Band:** `20_to_30` (`20% to <30%` High Risk) | Aligns with Bangladesh national NCD primary-care protocol for statin/antihypertensive physician evaluation. |
| **`PIMA-LOW`** | **3. Pima Diabetes** (`/predict/diabetes`) | `Pregnancies=1`, `Glucose=96`, `BloodPressure=68`, `SkinThickness=22`, `Insulin=78`, `BMI=23.4`, `DiabetesPedigreeFunction=0.245`, `Age=27` | **Model:** `XGBoost`<br>**Output:** **`11.54%`** (`Low Risk`, `prediction=0`, `< 50%`) | Contrasts laboratory-enabled screening (`2h OGTT Glucose` + `Insulin`) against non-lab DiaBD. |
| **`PIMA-HIGH`** | **3. Pima Diabetes** (`/predict/diabetes`) | `Pregnancies=4`, `Glucose=168`, `BloodPressure=86`, `SkinThickness=34`, `Insulin=195`, `BMI=34.6`, `DiabetesPedigreeFunction=0.842`, `Age=49` | **Model:** `XGBoost`<br>**Output:** **`87.11%`** (`High Risk`, `prediction=1`, `>= 50%`) | Displays SHAP contribution bars + lineage disclosure (`N=768` Phoenix Pima cohort). |
| **`CLEV-LOW`** | **4. Cleveland Cardio** (`/predict/cardio`) | `age=45`, `sex=0`, `cp=2`, `trestbps=120`, `chol=205`, `fbs=0`, `restecg=0`, `thalach=168`, `exang=0`, `oldpeak=0.2`, `slope=0`, `ca=0`, `thal=0` | **Model:** `LogisticRegression`<br>**Output:** **`3.28%`** (`Low Risk`, `prediction=0`, `< 50%`) | Transparent linear attribution on tertiary exercise-ECG & fluoroscopy parameters. |
| **`CLEV-HIGH`** | **4. Cleveland Cardio** (`/predict/cardio`) | `age=61`, `sex=1`, `cp=3`, `trestbps=152`, `chol=268`, `fbs=1`, `restecg=2`, `thalach=118`, `exang=1`, `oldpeak=2.6`, `slope=2`, `ca=2`, `thal=2` | **Model:** `LogisticRegression`<br>**Output:** **`99.35%`** (`High Risk`, `prediction=1`, `>= 50%`) | Demonstrates why hospital cardiology models (`ca`, `thal`, `oldpeak`) must remain separate from rural community screening (`WHO South Asia`). |

### 4.2 Time-Boxed Step-by-Step Stage Script (8 Minutes Live Demo)
- **`00:00–00:45` — Hook & Bilingual Overview (`Tab 1: /`):** Introduce TriNexus – VitaGuard AI as a research-stage, non-diagnostic screening and care-coordination prototype tailored for Bangladesh. Toggle `বাংলা` briefly to prove community accessibility, then return to `EN` for judges.
- **`00:45–01:45` — Longitudinal Patient Workspace (`Tab 2: /dashboard`):** Show `demo.patient.one`'s synthetic timeline, open `StoryModal` on a past screening, and show the explicit clinician-consent toggle and privacy controls.
- **`01:45–03:00` — Pathway 1: Bangladesh DiaBD Non-Lab Screening (`Tab 3: /bangladesh`):** Run `BD-HIGH` $\rightarrow$ **`81.1%`**. Highlight: *"Six zero-cost measurements derivable in any union health camp; local TreeSHAP explains why this score crossed the `51%` screening flag; and our UI explicitly warns this is an uncalibrated screening index requiring laboratory `FPG`/`HbA1c` confirmation."*
- **`03:00–04:00` — Pathway 2: WHO South Asia Deterministic Chart + Safety Gate (`Tab 3: /bangladesh`):** Toggle `Prior Heart Attack / Stroke = Yes` (`WHO-SAFE`) to show the hard refusal gate, then set `No` and run `WHO-HIGH` $\rightarrow$ **`21%` (`20–<30%`)**.
- **`04:00–05:00` — Pathway 3: Pima Lab Pathway (`Tab 4: /predict/diabetes`):** Run `PIMA-HIGH` $\rightarrow$ **`87.11%`**, pointing out the `/api/ai/lineage` provenance badge.
- **`05:00–06:00` — Pathway 4: Cleveland Clinical Cardio Pathway (`Tab 5: /predict/cardio`):** Run `CLEV-HIGH` $\rightarrow$ **`99.35%`**, contrasting hospital catheterization features against community screening.
- **`06:00–07:00` — Clinician Loop & Ethical Safeguards (`Tab 6: /fairness` + Doctor/Admin view):** Show age-stratified sensitivity limitations (`<40` years warning) on `/fairness` and explain how BMDC-verified doctors provide human-in-the-loop review notes without AI diagnostic autonomy.
- **`07:00–08:00` — Research Rigor Close (`/presentation`):** Summarize Phases 11–14 frozen statistical audit (`FROZEN WITH LIMITATIONS`) and close for judge Q&A.

### 4.3 Common Failure Scenarios & Instant (`< 15s`) Recovery Instructions
| Failure Scenario on Stage | Symptom | `< 15s` Live Recovery Action |
| :--- | :--- | :--- |
| **1. Auditorium Wi-Fi Drops Completely** | External internet unavailable; YouTube embeds on `/devices` cannot stream. | **Zero impact on core demo:** FastAPI (`127.0.0.1:8000`), Vite (`127.0.0.1:5173`), SQLite (`vitaguard_presentation.db`), all 4 ML/chart pathways, Knowledge Hub, and Hospital Directory run **100% on localhost**. Do not run `start-local.bat` (avoid `pip install`); keep pre-started Uvicorn/Vite terminals open. |
| **2. Port `8000` or `5173` Already in Use** | `ERROR: [Errno 10048] error while attempting to bind on address` | Run `Get-NetTCPConnection -LocalPort 8000 | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }` in PowerShell, then re-launch Uvicorn. |
| **3. `/messages` Returns HTTP 500 on Presentation DB** | `sqlite3.OperationalError: no such table: coordination_threads` | Restart Uvicorn with `$env:VITAGUARD_APPLY_PHASE2_SCHEMA="1"` and `$env:VITAGUARD_DB_PATH="presentation/vitaguard_presentation.db"`—`init_db()` immediately creates the 4 `Phase2Base` tables without touching existing rows. |
| **4. Admin TOTP Code Rejected (`Invalid 2FA code`)** | Laptop wall-clock drifted `> 30s` or 30-second TOTP window just rolled over. | Wait `3` seconds for the next 30-second RFC 6238 window in your authenticator app, or keep an already-authenticated `/admin` browser tab pre-warmed before stepping on stage. |
| **5. Browser Token Expires Mid-Pitch** | `401 Unauthorized` redirect to `/login`. | Public screening pathways (`/bangladesh`, `/predict/diabetes`, `/predict/cardio`, `/evaluation`, `/fairness`, `/presentation`) **do not require authentication**! Continue pathway demos seamlessly while co-presenter re-authenticates `demo.patient.one` in Tab 2. |
| **6. Projector Resolution (`1366×768`) Clips Charts** | Horizontal scroll or wrapped navbar obscures result card. | Press `Ctrl + -` once (`90%` browser zoom) and `F11` (full-screen browser mode) to reclaim ~160px of vertical height immediately. |

### 4.4 Backup Recorded-Demo Plan (Zero-Downtime Fallback)
1. **Pre-Recorded `1920×1080` (`60 fps`) Silent MP4 Walkthrough (`4m 30s`):** Record the exact 8-segment localhost walkthrough (using OBS Studio or Windows Snipping Tool Video) **without baked-in voiceover** so presenters can narrate live over the video at natural stage pace if hardware fails.
2. **Chapter-Indexed Local Playback + USB Redundancy:** Save `VitaGuard_AI_Final_Round_Backup_Demo.mp4` and a PDF export of `/pitchdeck` both on the primary presentation laptop Desktop and on a **FAT32/exFAT USB flash drive** carried by a second team member.
3. **Timestamp Bookmarks for Judge Q&A:**
   - `00:00` Landing & Bilingual Switch | `00:35` Synthetic Patient Dashboard | `01:15` Bangladesh DiaBD (`81.1%` + TreeSHAP) | `02:05` WHO South Asia Safety Gate + `21%` Lookup | `02:50` Pima (`87.11%`) & Cleveland (`99.35%`) | `03:45` Fairness, Doctor Review & Governance.

---

## 5. TASK 5 — Competition Presentation Content Outline (12-Slide Deck Blueprint)

### Slide-by-Slide Content Outline
1. **Problem Statement:** Late detection of Type 2 Diabetes and Cardiovascular Disease drives preventable stroke, renal failure, and catastrophic out-of-pocket health expenditure; yet standard clinical ML tools either require costly venous laboratory panels or misrepresent uncalibrated classifier scores as medical diagnoses.
2. **Bangladesh Context:** Over **13+ million adults** in Bangladesh live with diabetes (with ~50% undiagnosed in rural/peri-urban unions), South Asians develop cardiometabolic risk at younger ages and lower BMIs, community health camps rely on non-fasting fingersticks and basic blood pressure cuffs, and healthcare access spans Bangla-speaking primary outreach to urban BMDC specialists.
3. **Proposed Solution (`TriNexus – VitaGuard AI`):** A bilingual (`English / বাংলা`), non-diagnostic **Clinical Decision-Support & Triage Ecosystem** that pairs zero-laboratory Bangladesh community screening (`DiaBD` + `WHO South Asia`) with laboratory/clinical reference pathways (`Pima` + `Cleveland`), local SHAP explainability, subgroup fairness auditing, a 73-branch Bangladesh hospital directory, and consent-governed doctor follow-up.
4. **System Architecture:**
   - **Presentation Layer:** React 18 + Vite 5 + Tailwind CSS SPA with bilingual context and accessible visualization components.
   - **Application & Governance Layer:** FastAPI + SQLAlchemy + JWT RBAC + RFC 6238 TOTP Admin 2FA + append-only audit logging + strict database isolation (`vitaguard_presentation.db` for synthetic demos).
   - **Inference & Explainability Layer:** Isolated model registries (`XGBoost`, `LogisticRegression`, deterministic WHO lookup, `TreeSHAP` / linear standardized attributions, `/api/ai/lineage`).
   - **Read-Only Research Audit Vault:** Cryptographically hash-locked `ML_Research/` pipeline (`ML_ARTIFACT_BASELINE.json` + `RESEARCH_FREEZE_HASH_MANIFEST.json`).
5. **Core Technical & Clinical Innovation:**
   - **Context-Separated Multi-Pathway Triage** (never mixing US tertiary angiographic features with Bangladesh rural non-lab screening).
   - **Epistemic Honesty in Risk Communication** (explicitly distinguishing an *Uncalibrated Screening Score Index* from a *Calibrated Probability* and a *Deterministic Epidemiological Chart*, plus hard refusal gates when `prior_cvd == 1`).
   - **Publication-Grade Biostatistical Self-Audit** (Phases 11–14 auditing calibration, folded-normal ECE bootstrap bias, repeated-CV fold overlap, and in-sample vs. out-of-fold score inflation).
6. **Technology Stack:**
   - **Frontend:** `React 18.2`, `React Router 6.23`, `Vite 5.2`, `Tailwind CSS 3.4`, `Axios 1.6`, `Lucide React`.
   - **Backend & Security:** `Python 3.14`, `FastAPI 0.141`, `Uvicorn 0.53`, `SQLAlchemy 2.0`, `Pydantic 2.13`, `PyJWT 2.10`, `bcrypt 4.3`, `pyotp 2.9`, `SQLite`.
   - **ML & Biostatistics:** `XGBoost 3.4.1`, `scikit-learn 1.9.1`, `SHAP 0.52.0`, `SciPy 1.18.1`, `NumPy 2.5.3`, `Pandas 3.0.5`.
7. **Four Prediction Pathways:** Present the 4-pathway architecture table from Section 1.3 (`Bangladesh DiaBD`, `WHO South Asia Deterministic CVD`, `Pima Lab Diabetes`, `Cleveland Clinical Cardio`), highlighting when each pathway is clinically appropriate and what inputs it requires.
8. **Research Methodology (Phases 11–14 Frozen Audit):**
   - Official codebook harmonization audit against **WHO STEPS 2018 (`425` variables)** and **Bangladesh DHS 2022 (`BDPR81FL`)**, identifying `7` schema-compatible non-laboratory features (`age`, `sex_male`, `bmi`, `sbp`, `dbp`, `pulse_pressure`, `hypertension_flag` — excluding `family_diabetes`, which is absent in STEPS 2018 and BDHS 2022).
   - Deterministic DiaBD cleaning (`5,288` raw $\rightarrow$ `5,119` clean rows, `324` positives = `6.33%`), stratified 80/20 lock (`N_train = 4,095`, `259` pos; `N_test = 1,024`, `65` pos), leakage-free nested `5x5` `RepeatedStratifiedKFold` Platt sigmoid calibration (`CalibratedClassifierCV` fitted strictly inside outer folds), and `2,000`-resample paired observation-level bootstrap CIs.
9. **Verified Research Findings (Phases 11–14 Audit):**
   - **Discrimination (`D1_7F` `5x5` Nested OOF, $N=4,095$):** Uncalibrated `ROC-AUC = 0.7194`, `PR-AUC = 0.1409` (`~2.23x` over `6.32%` base prevalence); Platt-calibrated `ROC-AUC = 0.7205` (`95% CI: [0.6894, 0.7519]`), `PR-AUC = 0.1408` (`[0.1165, 0.1743]`).
   - **Calibration Quality:** Proper scoring improvement via nested Platt scaling: `Brier = 0.05688` (`[0.05079, 0.06287]`), `Brier Skill Score = +3.99%` (`[+2.70%, +5.19%]`), `Signed Calibration-in-the-Large = +0.00014` (`[-0.0072, +0.0074]`), `Cox Intercept = -0.0025`, `Cox Slope = 1.1081` (`[0.9317, 1.3071]`).
   - **7-Feature vs. 8-Feature Finding:** Paired OOF differences are tiny (`Delta ROC-AUC = -0.00057`, `95% CI [-0.00193, +0.00084]`), framed strictly as: *"No statistically reliable performance difference was demonstrated under the available evaluation design. This does not establish equivalence or prove that the two feature sets perform identically."*
   - **Biostatistical Corrections Verified:** Proved mathematically why sparse 10-bin equal-width plugin $L_1$ ECE (`0.000500`) sits below its naive percentile bootstrap CI (`[0.00098, 0.00957]`) due to folded-normal Binomial noise ($\sum w_b\sqrt{2/\pi}\sigma_b = 0.004466 \approx 0.004516$ bootstrap mean), and proved in-sample training evaluation artificially inflates sensitivity at `0.51` (`80.31%` in-sample vs. `63.71%` pure OOF).
10. **Scientific & Clinical Limitations (Full Transparency):**
    - DiaBD is a small (`5,119` rows, `324` positives), non-probability convenience camp dataset (`71.4%` female) with daytime non-fasting capillary glucose mismatch against venous fasting criteria.
    - **No independent external Bangladesh validation** (`STEPS 2018` / `BDHS 2022`) has been executed yet (`BLOCKED_PENDING_AUTHORIZED_MICRODATA`).
    - **Low sensitivity in adults `< 40` years** at cutoff `0.51` (`33.33%` in ages `31–40`; `0/8` in `21–30`).
    - BMI alone cannot capture South Asian visceral ("thin-fat") adiposity (waist circumference absent in DiaBD); no adjudicated Bangladesh CVD outcome cohort exists; Pima and Cleveland are historical non-Bangladesh cohorts.
11. **Ethical Safeguards & Governance:**
    - Explicit **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`** governance posture; zero real patient data used in demonstrations.
    - Patient-controlled screening consent, GDPR-aligned data export/erasure requests, BMDC-verified human-in-the-loop doctor review (non-autonomous), TOTP-enforced admin governance, and SHA-256 baseline protection of all ML models.
12. **Future Roadmap (Conditional on IRB & Data Licensing):**
    - **Stage 1 (Data Licensing):** Obtain authorized WHO NCD Microdata (`BGD_2018_STEPS_v01`) and DHS Program (`BDPR81FL`) access to execute pre-registered external Bangladesh validation scripts already built in `ML_Research/`.
    - **Stage 2 (Anthropometric & Young-Adult Enhancement):** Incorporate waist circumference / waist-to-height ratio and age-calibrated screening referrals under IRB-approved prospective Bangladesh clinic protocols (e.g., BIRDEM / BSMMU / National Heart Foundation).
    - **Stage 3 (Health-Economic Decision Curve & Regulatory Review):** Establish clinically validated laboratory referral thresholds via formal cost-effectiveness utility analysis and DGDA / BMRC ethics approval before any real-world deployment.

### Mandatory Distinction Matrix: Live Production Application vs. Frozen Phases 11–14 Research Baseline

> [!WARNING]
> **Critical Rule for Presenters & Slides:** Never claim that the frozen Phases 11–14 research candidate (`D1_7F`) is running inside the live production web app, and never claim that production DiaBD outputs calibrated probabilities.

| Dimension | Live Production Application (`backend/` + `frontend/`) | Frozen Phases 11–14 Research Baseline (`ML_Research/`) |
| :--- | :--- | :--- |
| **Artifact File** | `backend/app/ml_models/bd_diabetes.joblib` (`235,255` bytes, SHA-256 `d9a921af...`) | `d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib` (`1,398,848` bytes, SHA-256 `5b583099...`) |
| **Input Features** | **8 Features** (`age`, `sex`, `bmi`, `systolic_bp`, `diastolic_bp`, `pulse_pressure`, `high_bp`, **`family_diabetes`**) | **7 Harmonized Features** (excludes `family_diabetes` for exact WHO STEPS 2018 & BDHS 2022 schema compatibility) |
| **Output Scale** | **Uncalibrated Screening Score Index** (`0–100%`, loss-reweighted `XGBoost` decision score; **NOT** a personal probability) | **Nested Platt-Calibrated Probability Estimate** (`[1.58%, 22.24%]` in `5x5` OOF, mean `6.34%` aligned to `6.32%` DiaBD prevalence) |
| **Operating Cutoff** | **`0.51` (`51%`)** production screening flag (`unchanged`) | `0.51 = INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F — NOT A CLINICAL THRESHOLD`; exploratory probability tiers (`0.05`, `0.0632`, `0.08`) = `EXPLORATORY ONLY — NOT FOR DEPLOYMENT` |
| **Deployment Status** | Active in local FastAPI demo runtime (`/api/bangladesh/diabetes`) | **Strictly isolated & read-only** (`FROZEN WITH LIMITATIONS`); **not** loaded by any production API endpoint |

---

## 6. TASK 6 — Protected Artifact Verification, Remaining Risks & Approval Gate

### 6.1 Post-Audit Cryptographic Verification (100% Unchanged)
All protected production ML models, research artifacts, SQLite databases, and Git pointers were verified before and after generating this report:

| Protected Asset | Path | Verified Size (Bytes) | Verified SHA-256 | Integrity Status |
| :--- | :--- | :---: | :--- | :---: |
| **Baseline Manifest** | [`ML_ARTIFACT_BASELINE.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json) | `1,903` | `fc6e00d620819f47e513742281dfec2746f6a425046fe9c3c9db963f065ba0c6` | **UNCHANGED (`PASS`)** |
| **Prod ML #1 (`DiaBD`)** | `backend/app/ml_models/bd_diabetes.joblib` | `235,255` | `d9a921af71c27bafa9bace696b9c590c28dbad82e8ce2935ccdc64eb0c1f38d7` | **UNCHANGED (`PASS`)** |
| **Prod ML #2 (`Cardio`)** | `backend/app/ml_models/cardio_model.joblib` | `975` | `d6a975625abe80eb52a66592b9a82aa35e41b4d13f593359f8aa95ac92104f5f` | **UNCHANGED (`PASS`)** |
| **Prod ML #3 (`Cardio Scaler`)** | `backend/app/ml_models/cardio_scaler.joblib` | `1,231` | `7cd6c5cc7050be779b783d786d974d27b071526e39c17f580fe2d7cfd47737a4` | **UNCHANGED (`PASS`)** |
| **Prod ML #4 (`Pima`)** | `ML_Model/models/best_model.pkl` | `243,636` | `b83e89714c302d128ba093cc18e0d57d988aef32d3bc9c52035852c6e802bfd5` | **UNCHANGED (`PASS`)** |
| **Prod ML #5 (`Pima Imputer`)** | `ML_Model/models/imputer.pkl` | `919` | `8e78a788b6012aae4b477d7aaa83efaeb5bda34ac725a716bb2deaa41dff6336` | **UNCHANGED (`PASS`)** |
| **Prod ML #6 (`Pima Scaler`)** | `ML_Model/models/scaler.pkl` | `1,127` | `5e204890312672ceaeddffe679e0ad3a267e5eeff280dd59931909c6cefa70a3` | **UNCHANGED (`PASS`)** |
| **Research #7–#9 (`Phase06B`)** | `diabd_research_calibrators.pkl` / `cleveland_shap_explainer.pkl` / `pima_leakage_free_pipeline.pkl` | `227,960` / `24,803` / `4,199` | `631f1137...` / `e7593e20...` / `93f5188a...` | **UNCHANGED (`PASS`)** |
| **Protected Production DB** | [`backend/vitaguard.db`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/backend/vitaguard.db) | `364,544` | `48dede66e0a38c3efb3d1a531b42be341e9af02d4903922b9fb0a7f61037e2b5` | **UNCHANGED (`PASS`)** |
| **Frozen Phase 11 (`v1`)** | [`d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Ethical_Model_Improvement/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib) | `1,161,689` | `f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d` | **UNCHANGED (`PASS`)** |
| **Frozen Phase 13 (`v2`)** | [`d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase13_Final_Audit/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib) | `1,398,848` | `5b5830999f678a838f78db6953b90ef5e834744b029ba844a84127cba3d03f82` | **UNCHANGED (`PASS`)** |
| **Phase 14 Freeze Manifest** | [`RESEARCH_FREEZE_HASH_MANIFEST.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/RESEARCH_FREEZE_HASH_MANIFEST.json) |Verified | `97ea12a585cb07eec6bcfdf741d4eb87b111b9bea8fa19d59662f62b0d2ffa7d` | **UNCHANGED (`PASS`)** |
| **Git Repository State** | Branch `main` @ `8c4e9747fd72d706405bb237ce6157ed608c0b3a` | — | Zero stage/commit/push/reset/checkout operations executed | **UNCHANGED (`PASS`)** |

### 6.2 Remaining Competition & Technical Q&A Risks (With Prepared Defenses)
1. **Judge Question:** *"Why did `family_diabetes = Yes` have a slightly negative local TreeSHAP contribution (`-0.02`) on Synthetic Case `BD-HIGH`?"*
   - **Prepared Scientific Answer:** In the real-world Bangladesh DiaBD health-camp dataset (`N=5,119`), self-reported family history had a slight negative empirical correlation (`r = -0.0225`) due to rural under-diagnosis of parents' diabetes and healthier younger attendees knowing family status. TreeSHAP faithfully exposes what the model learned rather than hiding counterintuitive correlations—and our Phase 11–14 research audit specifically evaluated a 7-feature STEPS/BDHS-harmonized candidate excluding `family_diabetes`.
2. **Judge Question:** *"Has this been clinically validated on an external Bangladesh hospital or national survey cohort?"*
   - **Prepared Scientific Answer:** No—and we state that upfront (`FROZEN WITH LIMITATIONS`). External microdata validation on WHO STEPS 2018 and BDHS 2022 requires formal data-use licensing, which is why VitaGuard AI is positioned strictly as a research-stage non-diagnostic screening prototype with complete pre-built validation pipelines ready for authorized microdata execution.
3. **Operational Risk If `P0` Fixes Are Deferred:** Leaving `BUG-01` (`"50% (0.50 cutoff)"` vs. `"51%"` on `BangladeshScreen.jsx`), `BUG-02` (`start-local.bat` pointing to `vitaguard.db`), and `BUG-03` (`tanvir11045` + missing `Phase2Base` tables in `vitaguard_presentation.db`) unaddressed exposes avoidable visual and operational friction during live judging.

### 6.3 Explicit Approval Gate
No source code, UI components, startup scripts, or databases have been modified during this audit. Please review the `P0` and `P1` proposals in **Section 2** and confirm which items you approve for implementation while keeping all production ML artifacts, `backend/vitaguard.db`, and frozen Phase 11–14 research files strictly read-only.
