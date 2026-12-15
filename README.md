# 🩺 TriNexus | VitaGuard AI

**Explainable Screening-Support & Health-Education Research Workspace (Bengali & English)**  
**Release Identifier:** `v1.0.0-research-demo` · **Stage:** Local Research Demonstration & Supervised Competition Presentation

VitaGuard AI is a bilingual (Bengali and English) screening-support, health-education, and responsible machine learning research workspace built for transparent risk exploration, explainable AI auditing, and role-bounded patient–doctor–administrator coordination. It keeps **four screening and research pathways scientifically separate**. Every output is **for screening support or research demonstration only**—it is **not a medical diagnosis**, **not a prescription**, and **not a substitute for a qualified healthcare professional**.

> [!IMPORTANT]
> **Governance Status: `NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**
>
> This repository is an academic and competition research prototype. It does **not** claim Bangladesh Medical Research Council (BMRC) approval, Directorate General of Health Services (DGHS) approval, clinical validation, diagnostic certification, hospital partnerships, real-world clinical deployment readiness, or authorization to recruit patients or blood donors.

---

## 📸 Project Screenshots (Current UI)

![VitaGuard AI lightweight Bengali homepage with informative navbar, Quick Start card, and non-diagnostic ethics notice](screenshots/current/home_hero.png)

<details open>
<summary><strong>Explore the interactive home workspace, DiaBD TreeSHAP output, model audit, home devices, awareness videos, and hospital directory</strong></summary>

### Interactive Home Workspace & DiaBD Screening Output (Synthetic Elevated Profile)

The home workspace includes a live South Asian BMI calculator and a 4-pathway tab explorer. On `/bangladesh`, running the built-in elevated synthetic demo profile with explicit consent renders the `0–100` screening index against the active **`51% (0.51)`** cutoff with local signed **TreeSHAP** feature explanations.

| Interactive BMI & 4-Pathway Explorer | DiaBD Result (`0.51` Cutoff) & TreeSHAP |
| --- | --- |
| ![Interactive South Asian BMI calculator, 4-pathway tab switcher, and 3 clickable steps](screenshots/current/home_interactive.png) | ![Bengali DiaBD synthetic elevated result showing 81.1/100 score, 51% cutoff notice, and TreeSHAP bars](screenshots/current/diabd_result.png) |

### Ethical Model Evaluation & Home Health Devices Guide

| Model Transparency & Governance (`NOT SUBMITTED — NOT APPROVED`) | Bangladesh Home Health Devices Guide (`13` Devices · `28` Videos) |
| --- | --- |
| ![Lightweight Model Evaluation page with governance status badge, DiaBD age limitation note, and Production Freeze decision](screenshots/current/model_evaluation.png) | ![Lightweight Home Health Devices guide with Bangladesh glucose converter and South Asian BMI tools](screenshots/current/health_devices.png) |

### Awareness Hub Videos & Bangladesh Hospital Directory

| Awareness Hub (Bangla & International Health Videos) | Hospital Directory (`73` Branches · District Filters) |
| --- | --- |
| ![Awareness Hub showing categorized Bangla and international health education videos and search filters](screenshots/current/awareness_hub.png) | ![Hospital directory with city filters, search bar, hotline cards, and verification notice](screenshots/current/hospital_directory.png) |

</details>

---

## 🧭 Table of Contents

1. [Project Overview & Main Objectives](#-1-project-overview--main-objectives)
2. [Current Research Demonstration Status & Governance Boundaries](#-2-current-research-demonstration-status--governance-boundaries)
3. [Technology Stack & Complete Feature Inventory](#-3-technology-stack--complete-feature-inventory)
4. [System Architecture & End-to-End Workflows](#-4-system-architecture--end-to-end-workflows)
5. [The Four Independent Screening & Research Pathways](#-5-the-four-independent-screening--research-pathways)
6. [Dataset Inventory & Provenance Reconciliation](#-6-dataset-inventory--provenance-reconciliation)
7. [Machine Learning Methodology, Leakage Forensics & Offline Candidate Decisions](#-7-machine-learning-methodology-leakage-forensics--offline-candidate-decisions)
8. [Frontend Architecture, Responsive Navigation & Bilingual Support](#-8-frontend-architecture-responsive-navigation--bilingual-support)
9. [Role Workflows & Public Health Ecosystem Modules](#-9-role-workflows--public-health-ecosystem-modules)
10. [Backend Architecture, API Reference & Security Controls](#-10-backend-architecture-api-reference--security-controls)
11. [Performance Engineering (Backend SQL & Frontend Bundle Optimization)](#-11-performance-engineering-backend-sql--frontend-bundle-optimization)
12. [Automated Verification, Reproducibility & Protected Artifact Integrity](#-12-automated-verification-reproducibility--protected-artifact-integrity)
13. [Local Installation & Competition Demonstration Instructions](#-13-local-installation--competition-demonstration-instructions)
14. [Project Directory Structure](#-14-project-directory-structure)
15. [Contributors](#-15-contributors)
16. [Known Limitations, Outstanding Human Reviews & Future Research Requirements](#-16-known-limitations-outstanding-human-reviews--future-research-requirements)
17. [Supporting Engineering, Governance & Research Reports](#-17-supporting-engineering-governance--research-reports)

---

## 🎯 1. Project Overview & Main Objectives

Non-communicable diseases—particularly Type 2 Diabetes and Cardiovascular Disease—often go undetected until complications arise, especially in communities where routine venous laboratory panels are expensive or inaccessible. At the same time, many student and prototype health-AI systems conflate incompatible datasets, hide class-imbalance false positives behind accuracy numbers, or expose target-leaked historical models as personal diagnostic calculators.

**Main Objectives of TriNexus | VitaGuard AI:**
1. **Pathway Separation & Epistemic Honesty:** Separate non-laboratory Bangladesh diabetes triage (**DiaBD**) and published deterministic 10-year cardiovascular lookup tables (**WHO South Asia**) from historical laboratory/referral datasets (**Pima** and **Cleveland**), retiring personal inference (`HTTP 410`) on compromised or referral-bound historical models in favor of server-controlled synthetic teaching demonstrations.
2. **Transparent Explainability & Error Disclosure:** Pair outputs with method-appropriate explanations (local **TreeSHAP** for DiaBD, global standardized coefficients for Cleveland, deterministic cell lookup for WHO) while prominently exposing false positives, missed cases, confidence intervals, and age-subgroup limitations.
3. **Bilingual Health Education & Navigation:** Provide English and Bengali (`বাংলা`) health education, device measurement literacy (`/devices`), citation-backed knowledge articles (`/knowledge`), a keyboard-accessible concept graph (`/knowledge/graph`), a hospital directory with explicit field-verification flags (`/hospitals`), and a clearly labeled blood-request simulation (`/blood`).
4. **Privacy-Bounded Clinical Coordination:** Enforce strict role-based access control (RBAC), TOTP two-factor authentication for administrators, explicit screening consent, right-to-erasure workflows, and a chart-access gate where doctors can inspect patient records only after a confirmed appointment or an authored clinical guideline.

---

## 🛡️ 2. Current Research Demonstration Status & Governance Boundaries

| Readiness Dimension | Verified Status | Scope & Boundary |
|---|---|---|
| **Local Software Engineering** | **VERIFIED (`PASS`)** | Exercised across 66 automated backend/research tests (10 backend suites + 1 ML research suite), 2 live HTTP smoke checks, 76 public route-language pairs, 18 signed-in role-language views across 9 viewport widths (`320px–1920px`), and production Vite builds (`0` unmatched routes/links). |
| **Research & Competition Demo** | **READY (`v1.0.0-research-demo`)** | Ready for local loopback demonstration using synthetic profiles and the isolated presentation fixture (`backend/presentation/vitaguard_presentation.db`). |
| **Offline Candidate Models** | **RETAINED OFFLINE** | Three nested-CV spline candidates (`diabd_offline.joblib`, `pima_offline.joblib`, `cleveland_offline.joblib`) and harmonized 7-feature research artifacts remain strictly offline; none met promotion criteria. |
| **Independent Clinical Validation** | **BLOCKED** | No approved external Bangladesh validation cohort with harmonized predictors and adjudicated clinical outcomes is available in the repository. |
| **Clinical & Diagnostic Use** | **NOT VALIDATED / PROHIBITED** | Software tests do not establish clinical safety. The platform must never be used to diagnose disease, prescribe medication, or replace a clinician. |
| **Institutional Authorization** | **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`** | No BMRC/DGHS submission, hospital partnership, patient recruitment, or real donor recruitment is authorized. |
| **External Cloud Deployment** | **NOT PERFORMED** | Prepared and verified for local loopback demonstration only. |

---

## 🧰 3. Technology Stack & Complete Feature Inventory

### Technology Stack
- **Frontend:** React `18.2`, Vite `5.4`, React Router `6.23`, Tailwind CSS `3.4`, Axios `1.6`, Lucide React icons, route-level `React.lazy` code splitting, custom bilingual `LanguageContext` (`262` matched English and Bengali keys in [`frontend/src/i18n.js`](frontend/src/i18n.js)).
- **Backend:** Python `3.14`, FastAPI `0.141`, Uvicorn `0.53`, SQLAlchemy `2.0`, Pydantic `2.13`, SQLite (`backend/vitaguard.db` for local runtime; `backend/presentation/vitaguard_presentation.db` for isolated demos) plus `DATABASE_URL` support (PostgreSQL / persistent SQLite) for live deployments.
- **Security & Auth:** `PyJWT 2.10` (`HS256` with `iss`/`aud` claims), `bcrypt 4.3`, `pyotp 2.9` (RFC 6238 TOTP 2FA for administrators), strict startup signing-key validation ([`backend/app/security_config.py`](backend/app/security_config.py)), fail-closed production CORS allowlist, and HTTP security headers middleware.
- **Machine Learning & Explainability:** `scikit-learn 1.9.1`, `xgboost 3.4.1`, `shap 0.52.0` (`TreeExplainer`), `scipy 1.18.1`, `numpy 2.5.3`, `pandas 3.0.5`, `joblib 1.6.0`.

<details>
<summary>📋 <b>Click to expand: Complete Feature Inventory Across the Platform</b></summary>

1. **Pathway Selector & Comparative Matrix (`/assessment`):** Side-by-side comparison of inputs, cohort origins, outputs, explainability methods, and clinical limitations across all 4 pathways with section jump-links.
2. **Bangladesh Non-Invasive Screening (`/bangladesh`):**
   - **DiaBD Non-Lab Diabetes Triage:** 6 user inputs + 2 derived blood-pressure features, cutoff `0.51` (`51%`), uncalibrated `0–100` screening index, local TreeSHAP contributions, explicit false-positive warnings, and synthetic demo presets.
   - **WHO South Asia 10-Year CVD Risk Chart (`/bangladesh#who-chart`):** Deterministic published non-laboratory lookup for ages `40–74`, hard safety exclusion when `prior_cvd == 1` (previous heart attack or stroke), and synthetic demo presets.
3. **Pima Historical Research Demonstration (`/predict/diabetes`):** Server-controlled synthetic profiles (`example_a`, `example_b`) demonstrating the historical model while disclosing target-conditioned insulin imputation leakage (`87.66%` invalid) and refusing personal measurements (`HTTP 410`).
4. **Cleveland Historical Heart Research Demonstration (`/predict/cardio`):** Server-controlled synthetic profiles (`example_a`, `example_b`) with 13 ordered cardiac features, global logistic regression coefficients, and referral-cohort bias disclosures (`HTTP 410` on legacy personal endpoint).
5. **Model Evaluation & Error Forensics Center (`/evaluation`):** Reader-lens filter (`All`, `Patient`, `Clinician`, `Auditor`), 95% Wilson confidence intervals, expandable confusion matrices, accuracy-paradox explanation (`69.04%` vs `93.7%` "always-no" baseline), `<DiaBDAgeEvidence>` young-adult subgroup callout (`13/53` vs `26/53`), Pima leakage quarantine card, Pabna unit-mismatch refusal card, and live SHA-256 artifact table.
6. **Explainability & SHA-256 Lineage Center (`/explain`):** Contrasts local TreeSHAP vs global coefficients vs chart lookup vs synthetic teaching scores, with expandable `<EvidenceDetails>` exposing engine type, file paths, and SHA-256 digests.
7. **Fairness & Suppressed Metrics Dashboard (`/fairness`):** Documents why demographic parity and equalized odds claims are ethically suppressed without approved ground-truth subgroup tables, alongside historical DiaBD subgroup evidence.
8. **Health Education, Devices & Awareness (`/awareness`, `/devices`, `/notices`):** Educational guides, Bangladesh health-device catalog (`HealthDevices.jsx`) with interactive blood-glucose (`mmol/L` $\leftrightarrow$ `mg/dL`) and blood-pressure helpers, and doctor-authored health notices with retry-capable loading states.
9. **Knowledge Hub & Interactive Concept Graph (`/knowledge`, `/knowledge/articles/:articleId`, `/knowledge/graph`):** Bilingual educational articles, lexical project-note search with source citations, and a keyboard-navigable governance/clinical concept graph.
10. **Bangladesh Hospital Directory (`/hospitals`, `/hospitals/:hospitalId`):** Multi-branch private hospital directory with district/specialty filters, race-condition-safe filter updates, and explicit badges where phone/address fields are unverified.
11. **Labeled Blood Network Simulation (`/blood`):** Synthetic donor directory (`STATIC_DONORS`), simulated blood-request workflow, 48-hour duplicate detection, and private donor preference toggle (never added to public synthetic listings).
12. **Patient, Doctor & TOTP-Admin Workspaces (`/dashboard`, `/doctors`, `/messages`, `/doctor/dashboard`, `/admin/dashboard`):** Read-only historical archive isolation (`ArchivedPima.jsx`), bilingual doctor specialty directory & appointment filtering (`specialties.js`), doctor BMDC certificate uploads & admin inspection (`DocumentPreviewModal.jsx`), patient NID & DOB certificate uploads (owner + admin only), relationship-scoped profile pictures across all 3 roles (`UserAvatar.jsx`), general appointments without prior screening (`kind="general"`), doctor blocked-time scheduling, bounded patient–doctor messaging, right-to-erasure deletion requests (including uploaded media cleanup), TOTP-gated admin verification, and AI governance registry inspection.
13. **Competition Briefing & Pitch Portal (`/presentation`, `/architecture`, `/security`, `/data`, `/governance`, `/audit`, `/pitchdeck`, `/app`, `/demo-user`, `/demo-doctor`, `/demo-admin`):** Public read-only briefing slides and architectural summaries.

</details>

---

## 🔄 4. System Architecture & End-to-End Workflows

### 1. Multi-Tier Architecture Topology

```mermaid
flowchart LR
    subgraph Client["💻 Frontend Tier (React 18 + Vite 5 · Lazy Route Chunks)"]
        UI_Public["Public Pages, Education & Briefing Views"]
        UI_Screen["Active DiaBD & WHO Tools + Synthetic Pima/Cleveland Demos"]
        UI_Roles["Role Workspaces (Patient / Doctor / Admin)"]
        UI_Audit["Evaluation, Explainability & Fairness Centers"]
    end

    subgraph Gateway["🛡️ API & Security Tier (FastAPI)"]
        SecHeaders["SecurityHeadersMiddleware & Fail-Closed CORS"]
        AuthGuard["JWT (HS256) + Bcrypt + Admin TOTP 2FA"]
        ConsentGate["Consent, Biological Bounds & Synthetic Profile Gates"]
        CareAccess["Doctor Chart Access Gate (care_access.py)"]
    end

    subgraph Engine["🧠 Inference, Lookup & Knowledge Tier"]
        DiaBD["DiaBD Classifier (0.51) + Local TreeSHAP"]
        WHOChart["WHO South Asia Deterministic Matrix (Ages 40–74)"]
        PimaDemo["Pima Synthetic Demo Service (example_a / example_b)"]
        CardioDemo["Cleveland Synthetic Demo Service (13 Ordered Features)"]
        LexicalKB["Lexical Knowledge Search & Concept Graph"]
    end

    subgraph Storage["🗄️ Persistence & Artifact Tier"]
        SQLite[("SQLite (vitaguard.db / vitaguard_presentation.db)")]
        Artifacts["Hash-Locked ML Artifacts & Registry (440 Protected Files)"]
    end

    Client -->|REST JSON / Bearer JWT| Gateway
    Gateway --> Engine
    Gateway --> Storage
    Engine -.->|Read-Only Load| Artifacts
```

### 2. End-to-End Screening, Synthetic Demo & Clinical Coordination Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User as Visitor / Patient
    participant UI as React Frontend
    participant API as FastAPI Router
    participant ML as Pathway / Demo Service
    participant DB as SQLite Database
    actor Doc as Approved Doctor

    User->>UI: Opens /assessment & selects pathway
    alt Active Community Screening (/bangladesh: DiaBD or WHO Chart)
        User->>UI: Enters non-lab measurements + checks explicit consent
        UI->>API: POST /api/bangladesh/diabetes or /api/bangladesh/cvd
        API->>ML: Validate bounds/eligibility (WHO refuses prior_cvd=1 or age outside 40-74)
        ML-->>API: Screening index (DiaBD + TreeSHAP) or 10-yr WHO chart band
        API->>DB: Log measurement-free consent row in screening_consents
        API-->>UI: HTTP 200 OK (Screen-only estimate; no clinical record saved)
    else Historical Synthetic Demos (/predict/diabetes or /predict/cardio)
        User->>UI: Selects server-controlled profile (example_a or example_b)
        UI->>API: POST /api/research/pima/demo or /api/research/cleveland/demo
        Note over API: Legacy POST /api/predict, /predict/diabetes, /predict/cardio return HTTP 410
        API->>ML: Score immutable server-side synthetic fixture
        ML-->>UI: HTTP 200 OK (research_only=true, saved=false, zero DB writes)
    end

    opt Signed-In Patient General Appointment & Doctor Coordination
        User->>API: GET /api/appointments/slots (5 SQL queries) & POST /api/appointments (kind="general")
        API->>DB: Enforce doctor/patient overlap & blocked-time checks (HTTP 409 on conflict)
        Note over Doc,DB: Pending appointment does NOT grant chart access
        Doc->>API: POST /api/doctor/appointments/{id}/confirm
        API->>DB: Set status="confirmed" & record AuditLog
        Doc->>API: View authorized patient archive (email omitted; legacy scores read-only)
    end
```

---

## 🧬 5. The Four Independent Screening & Research Pathways

The four pathways are **scientifically distinct** and **must never be compared on a single accuracy leaderboard**.

| Pathway | UI Route & Active API | Operational Mode | Cohort, Audited Metrics & Mandatory Boundaries |
|---|---|---|---|
| **1. Bangladesh DiaBD** | UI: `/bangladesh`<br>API: `POST /api/bangladesh/diabetes` | **Experimental Screening-Support Index (`0–100`)** with local **TreeSHAP** | **5,119 cleaned rows (`324` positives, ~6.33%).** Glucose is excluded from inputs. Locked test (`1,024` rows) at cutoff **`0.51`**: **accuracy `69.04%`**, **precision `11.59%`**, **recall `58.46%`**, **`38` TP**, **`290` FP**, **`27` FN**, **`669` TN**, **ROC-AUC `0.7038`**. Active model training OOF recall in ages `21–40` is **`32.08%`**. Screen-only output; not a calibrated probability or diagnosis. |
| **2. Pima Diabetes** | UI: `/predict/diabetes`<br>API: `POST /api/research/pima/demo`<br>*(Legacy `/api/predict` & `/api/predict/diabetes` $\rightarrow$ **HTTP 410**)* | **Historical Compromised Model — Synthetic Demo Only** (`example_a`, `example_b`) | **768 Phoenix-area women, ages 21–81 (`268` positives).** The legacy **`87.66%` accuracy claim is invalid** due to outcome-conditioned missing insulin imputation. Separate leakage-free canonical logistic 5-fold OOF (`614` train rows): **PR-AUC `0.7166`**, **Brier `0.1627`**. Arbitrary personal inputs are rejected (`HTTP 422`/`410`); results are never saved. |
| **3. Cleveland Cardiovascular** | UI: `/predict/cardio`<br>API: `POST /api/research/cleveland/demo`<br>*(Legacy `/api/predict/cardio` $\rightarrow$ **HTTP 410**)* | **Historical Referral Cohort Model — Synthetic Demo Only** (`example_a`, `example_b`) | **1984 Cleveland catheterization referral cohort (`297` rows: `237` train / `60` locked test).** Locked test: **`55/60` (`91.67%` accuracy)**, **`23` TP**, **`0` FP**, **`5` FN**, **`32` TN**, **recall `82.14%`**, **ROC-AUC `0.9542`**. Uses 13 ordered clinical/fluoroscopy features and global absolute logistic coefficients (not local SHAP). Restricted because a tertiary referral cohort is not community screening (no target leakage is claimed). |
| **4. WHO South Asia CVD Chart** | UI: `/bangladesh#who-chart`<br>API: `POST /api/bangladesh/cvd` | **Deterministic Published 10-Year Risk Chart Lookup** | **Adults aged `40–74` without prior heart attack or stroke.** Deterministic lookup across **`700 / 700` verified chart cells** (`<5%`, `5–<10%`, `10–<20%`, `20–<30%`, `>=30%`). Refuses ages `<40` or `>74` and immediately stops if `prior_cvd == 1`. Lookup consistency verifies code fidelity, not clinical outcome validation. |

<details>
<summary>🔍 <b>Click to expand: Feature Engineering, Explainability & Archive Isolation Rules</b></summary>

- **DiaBD Feature Engineering ([`backend/app/services/bd_diabetes_service.py`](backend/app/services/bd_diabetes_service.py)):** Accepts 6 observed non-laboratory inputs (`age` `21–80`, `sex`, `bmi`, `systolic_bp`, `diastolic_bp`, `family_diabetes`) and derives `pulse_pressure = systolic_bp - diastolic_bp` and `high_bp = 1 if (systolic_bp >= 140 or diastolic_bp >= 90) else 0`. Runs `shap.TreeExplainer` per request to return signed feature attributions relative to the model index.
- **Pima & Cleveland Synthetic Fixture Isolation ([`backend/app/routes/prediction.py`](backend/app/routes/prediction.py)):** `POST /api/research/pima/demo` and `POST /api/research/cleveland/demo` accept strictly `{"profile_id": "example_a"}` or `{"profile_id": "example_b"}` (`additionalProperties: false`). Extra body keys, personal measurements, or query parameters return `HTTP 422` (`PIMA_INVALID_PROFILE` / `CLEVELAND_INVALID_PROFILE`) without echoing submitted health numbers.
- **Historical Archive Handling ([`backend/app/services/pima_archive.py`](backend/app/services/pima_archive.py), [`frontend/src/components/ArchivedPima.jsx`](frontend/src/components/ArchivedPima.jsx)):** Pre-existing stored Pima and Cleveland rows remain viewable by their owner and authorized doctors with explicit provenance warnings (distinguishing Pima target leakage from Cleveland referral-cohort bias), are excluded from current risk summaries, and cannot trigger new score-linked appointments, reviews, or clinical guidelines.

</details>

---

## 📊 6. Dataset Inventory & Provenance Reconciliation

Every dataset in the repository is governed by [`docs/governance/DATA_CARDS.md`](docs/governance/DATA_CARDS.md) and [`docs/governance/DATA_LINEAGE.md`](docs/governance/DATA_LINEAGE.md). External redistribution licenses are marked **`NOT VERIFIED`** pending formal legal/custodian review.

| Dataset ID | Relative Path | Rows & Outcome | SHA-256 Digest | Provenance & Usage Boundary |
|---|---|---|---|---|
| **DS-06: DiaBD** | [`ML_Research/Phase06B/DiaBD/diabd_raw.csv`](ML_Research/Phase06B/DiaBD/diabd_raw.csv) | `5,288` raw / **`5,119` clean**<br>`324` pos (`6.33%`) | `d9f868c9ce8eefe545294156ed1626f60fdb33f507f9ca021fd34fa4b575741a` | Active DiaBD model (`4,095` train / `1,024` locked test) + offline development-fold experiments (`4,094` deduplicated dev rows). **Site-level provenance & sampling frame unverified** (CSV has no site/union/date column). License: `NOT VERIFIED`. |
| **DS-01: Legacy Pima** | [`dataset/raw/diabetes.csv`](dataset/raw/diabetes.csv) | `768` rows (`8` features)<br>`268` pos (`34.90%`) | `e25ebf48cce3c03cacbbdd007e356ad0a2f7818747cf471f79371f9753869697` | Historical Phoenix-area female cohort (ages 21–81). Linked to legacy target-conditioned insulin imputation (`dataset/processed/train.csv` & `test.csv`). Restricted to synthetic demo. License: `NOT VERIFIED`. |
| **DS-04: Canonical Pima** | [`ML_Research/Phase06B/Pima/pima_canonical_raw.csv`](ML_Research/Phase06B/Pima/pima_canonical_raw.csv) | `768` rows (`8` features)<br>`268` pos (`34.90%`) | `698c203a14aa31941d2251175330c9199f3ccdb31597abbba2a3e35416257a72` | Used strictly for offline leakage-free 5-fold OOF research (`614` development rows). License: `NOT VERIFIED`. |
| **DS-05: Cleveland** | [`dataset/raw/heart_cleveland_upload.csv`](dataset/raw/heart_cleveland_upload.csv) | `297` rows (`13` features)<br>`137` pos (`46.13%`) | `386015be85bcc9112cbac782dafd145aeef7abd4f8b9f2ee65f6c4c56ed82d9f` | 1984 Cleveland Clinic catheterization referral cohort (`237` train / `60` locked test). Restricted to synthetic demo. License: `NOT VERIFIED`. |
| **WHO South Asia Chart** | [`backend/app/services/bd_cvd_chart.py`](backend/app/services/bd_cvd_chart.py) | `700` reference cells<br>(Ages `40–74`) | `6571630535f80c508acfc7172981a5784db1e281a50738cc3b28d4563cfd5d7b` | Published deterministic 10-year non-laboratory CVD chart lookup. Redistribution: `NOT VERIFIED`. |
| **DS-09: Pabna Metadata** | [`ML_Model/evaluation/pabna_external.json`](ML_Model/evaluation/pabna_external.json) | Metadata only (`465` women) | `313669b64d7f0a63824c01bb4d54b7c95e32feec8a5477f8cfa8d276a6b5cd84` | Underlying CSV absent; intentionally **unscored** due to incompatible glucose/skinfold units. |

---

## 🔬 7. Machine Learning Methodology, Leakage Forensics & Offline Candidate Decisions

<details open>
<summary><b>1️⃣ Data Preprocessing & Target Leakage Forensics</b></summary>

- **Confirmed Historical Pima Leakage ([`ML_Research/ML_Engineering_Optimization/DATA_LEAKAGE_AUDIT.md`](ML_Research/ML_Engineering_Optimization/DATA_LEAKAGE_AUDIT.md), [`ML_Research/Advanced_Validation_Reliability/ACTIVE_MODEL_SAFETY_AUDIT.md`](ML_Research/Advanced_Validation_Reliability/ACTIVE_MODEL_SAFETY_AUDIT.md)):**
  - In the historical Pima pipeline (`ML_Model/train.py`), physiological zeros in `Insulin`, `SkinThickness`, `Glucose`, `BloodPressure`, and `BMI` were replaced using **outcome-conditioned (label-grouped) medians** (`169.5` vs `102.5` for insulin by diabetes outcome) before train/test splitting.
  - Because the target outcome label is unknown for a new patient at inference time, that imputation leaked target information into tree splits and inflated apparent test accuracy to **`87.66%`**. That figure is **invalid** and quarantined across the UI, API, and documentation.
- **DiaBD Feature Governance & Train/Test Partition Hygiene:**
  - Point-of-care `glucose` and pre-existing clinical diagnosis flags (`hypertensive`, `family_hypertension`, `cardiovascular_disease`, `stroke`, `pulse_rate`) are excluded from the non-laboratory DiaBD screening pathway so the model operates strictly on 6 non-invasive community inputs plus 2 derived blood-pressure indicators.
  - In offline development-fold optimization ([`ML_Research/ML_Engineering_Optimization/`](ML_Research/ML_Engineering_Optimization/)), 1 development row in DiaBD (`4,095` $\rightarrow$ `4,094` eligible rows) that duplicated a reserved holdout predictor vector was excluded to prevent cross-partition overlap.

</details>

<details>
<summary><b>2️⃣ Nested Cross-Validation, Hyperparameter Optimization, Calibration & Candidate Rejection</b></summary>

In [`ML_Research/ML_Engineering_Optimization/`](ML_Research/ML_Engineering_Optimization/) and [`docs/VITAGUARD_ML_BACKEND_FINAL_REPORT.md`](docs/VITAGUARD_ML_BACKEND_FINAL_REPORT.md), three fold-local spline/logistic candidates (`diabd_offline.joblib`, `pima_offline.joblib`, `cleveland_offline.joblib`) were evaluated strictly on development folds (`5` outer stratified folds $\times$ `3` inner folds for regularization, class weighting, calibration inputs, and $F_2$ operating thresholds; historical 20% holdouts excluded):

| Cohort | Eligible Dev Rows / Positives | Tuned Linear AP | Tuned Spline AP | 95% Paired Bootstrap CI ($\Delta\text{AP}$, `500` resamples) | Calibration / Brier Note | Promotion Decision |
|---|---:|---:|---:|---|---|---|
| **DiaBD** | `4,094 / 259` | `0.1386` | `0.1466` | `-0.0089` to `+0.0236` | Spline Brier `0.0568` vs Linear `0.0571` (`1,245` FP, `86` FN) | **RETAIN OFFLINE** (CI spans zero; no reliable improvement) |
| **Canonical Pima** | `614 / 214` | `0.7063` | `0.7009` | `-0.0368` to `+0.0306` | Clean fold-local median imputation (5-fold logistic OOF AP `0.7166`, Brier `0.1627`) | **RETAIN OFFLINE** (No gain; restricted cohort) |
| **Cleveland** | `237 / 109` | `0.8905` | `0.8776` | `-0.0288` to `+0.0028` | Referral-cohort logistic baseline preserved | **RETAIN OFFLINE** (Spline lower AP; referral bias) |

- **Scientific Rule Enforced:** Uncertainty intervals containing zero (`[-0.0089, +0.0236]`) represent **absence of a statistically reliable difference**, never proof of statistical equivalence. None of the offline candidates were promoted to production serving ([`docs/governance/MODEL_REGISTRY.json`](docs/governance/MODEL_REGISTRY.json)).

</details>

<details>
<summary><b>3️⃣ Fairness, Younger-Adult Subgroup Analysis (`DiaBD <= 40`) & Statistical Audit Records</b></summary>

- **DiaBD Age Subgroup Root-Cause Investigation ([`ML_Research/Advanced_Validation_Reliability/DIABD_AGE_SUBGROUP_ROOT_CAUSE_REPORT.md`](ML_Research/Advanced_Validation_Reliability/DIABD_AGE_SUBGROUP_ROOT_CAUSE_REPORT.md)):**
  - Across `4,094` development rows, adults aged $\le 40$ had `53 / 1,795` positives (`2.95%` prevalence) vs `206 / 2,299` (`8.96%` prevalence) in adults $> 40$.
  - On development folds, the offline spline **with age** detected **`13 / 53` (`24.5%`, 95% Wilson CI `14.9%–37.6%`)** younger positives vs **`160 / 206` (`77.7%`)** older positives.
  - **Age Ablation Trade-Off:** Removing `age` under the same nested procedure increased younger-adult detections from **`13 / 53` to `26 / 53`**, but overall false positives jumped by **`+276` (`1,245` $\rightarrow$ `1,521`)** and average precision dropped from **`0.1466` to `0.1326`**, failing the pre-registered follow-up rule.
  - These `13/53` vs `26/53` numbers apply strictly to **offline development-fold spline experiments** and must not be confused with the active production model (`bd_diabetes.joblib`, where training OOF recall for ages `21–40` at cutoff `0.51` was `32.08%`, and external subgroup validity remains unestablished).
- **Harmonized 7-Feature & Biostatistical Freeze Audit ([`ML_Research/Phase13_Final_Audit/`](ML_Research/Phase13_Final_Audit/), [`ML_Research/Phase14_Final_Statistical_Correction/`](ML_Research/Phase14_Final_Statistical_Correction/)):**
  - Investigated WHO STEPS 2018 and BDHS 2022 codebook compatibility (`family_diabetes` absent in both national surveys), nested Platt calibration, folded-normal $L_1$ ECE bootstrap bias, repeated-CV fold overlap, and OOF vs in-sample score distributions. Status: **`FROZEN WITH LIMITATIONS`** (external microdata validation pending authorized data licensing).

</details>

---

## 💻 8. Frontend Architecture, Responsive Navigation & Bilingual Support

- **Route-Level Code Splitting ([`frontend/src/App.jsx`](frontend/src/App.jsx)):** All 25 page/section components across the **38 route patterns** (`31` public content routes, `2` legacy redirects `/bangladesh-screen` and `/health-devices`, `5` role-protected routes, and `1` `*` fallback) are loaded on demand via `React.lazy` inside a single `<main id="main-content">` landmark with polite `role="status"` loading announcements.
- **Responsive, Informative Role-Specific Navigation ([`frontend/src/components/Navbar.jsx`](frontend/src/components/Navbar.jsx)):**
  - **Role-Scoped, Zero-Repetition Menus:** Guest (`8` clear items: *BD Screening*, *4 Risk Pathways*, *Find Hospitals*, *Videos & Guides*, *Health Articles*, *Home Devices*, *Blood (Demo)*, *Model Audit*), Patient (`7` role-only items: *My Dashboard*, *Check Risk*, *My Records*, *Appointments*, *Find Doctors*, *Care Messages*, *Profile & Privacy*), Doctor (`6` role-only items: *Doctor Home*, *Screening Queue*, *Appointments & Slots*, *Authorized Patients*, *Public Notices*, *Care Messages*), and Admin (`7` role-only items: *Admin Overview*, *Patient Accounts*, *BMDC Review*, *Appointments & Blood*, *Notice Moderation*, *Audit Logs*, *AI & Security*).
  - **Lightweight Rural-Friendly Clinical Theme & Interactive Dashboards:** Calm mint-white headers (`#F0FDFA` → `#FFFFFF` → `#EFF6FF`) with high-legibility `#102A43` typography, an interactive [`Home.jsx`](frontend/src/pages/Home.jsx) workspace (live South Asian BMI slider calculator + interactive 4-pathway tab explorer + Quick Start cards), and click-through KPI overview tiles across [`Dashboard.jsx`](frontend/src/pages/Dashboard.jsx), [`DoctorDashboard.jsx`](frontend/src/pages/DoctorDashboard.jsx), and [`AdminDashboard.jsx`](frontend/src/pages/AdminDashboard.jsx).
  - **Desktop ($\ge 1024\text{px}$), Tablet Drawer ($< 1024\text{px}$), and Mobile Quick Bar ($< 768\text{px}$):** Verified across **9 viewport widths (`320–1920 px`)** with zero document-level horizontal overflow ([`docs/FINAL_RELEASE_VERIFICATION.json`](docs/FINAL_RELEASE_VERIFICATION.json)).
- **Bengali & English Localization ([`frontend/src/i18n.js`](frontend/src/i18n.js), [`frontend/src/context/LanguageContext.jsx`](frontend/src/context/LanguageContext.jsx)):**
  - Contains **`267` matched English and `267` matched Bengali translation keys** (plus `13` matched keys in `frontend/src/locales/{en,bn}.json` and bilingual article/device/awareness catalogs), updating `document.documentElement.lang` (`en` / `bn`) dynamically.
- **Progressive Disclosure & Accessibility Primitives:**
  - [`EvidenceDetails.jsx`](frontend/src/components/ui/EvidenceDetails.jsx) (`<details><summary>` keyboard-accessible scientific disclosures), [`SectionLinks.jsx`](frontend/src/components/ui/SectionLinks.jsx) (in-page jump links), [`LoadFeedback.jsx`](frontend/src/components/ui/LoadFeedback.jsx) (distinguishing loading, empty, and retryable error states), [`AccessibleModal.jsx`](frontend/src/components/ui/AccessibleModal.jsx) (focus trap, `Tab` wrap, `Escape` close, trigger focus restoration), and [`ClinicalInput.jsx`](frontend/src/components/ui/ClinicalInput.jsx) / [`ClinicalSelect.jsx`](frontend/src/components/ui/ClinicalSelect.jsx) (`aria-describedby` linking labels, units, hints, and validation messages).

---

## 🏥 9. Role Workflows & Public Health Ecosystem Modules

| Module / Workspace | Routes | Target Users & Capabilities |
|---|---|---|
| **Patient Workspace** | `/dashboard`, `/doctors`, `/messages` | View saved history (with read-only archive warnings on historical Pima/Cleveland rows and exclusion from current risk summaries), filter and choose approved doctors by **medical specialty** (Medicine, Cardiology, Diabetology, etc.), upload a profile picture plus private **NID & DOB certificates** (viewable only by owner & admin), inspect clinical guidelines, book **general appointments (`kind="general"`, `record_id=0`)** without needing a screening score, message authorized doctors, withdraw consent, or request data deletion (wiping stored media). |
| **Doctor Workspace** | `/doctor/dashboard`, `/messages`, `/notices` | Requires administrator approval of registration/BMDC credentials. Select a structured medical specialty, upload a **BMDC certificate (`JPG/PNG/WebP/PDF`)** and profile picture during registration or resubmission, confirm/decline/reschedule/complete appointments, block unavailable time slots, view authorized patient avatars and records **strictly after a confirmed appointment or an authored clinical guideline** (patient email & NID/DOB documents are never exposed), and publish health notices. |
| **Administrator Workspace** | `/admin/dashboard` (`9` tabs) | Mandatory password + **6-digit TOTP authenticator code**. Upload admin profile picture, review pending doctor registrations and inspect uploaded **BMDC certificates** (internal review only—not an official government registry seal), inspect patient **NID & DOB documents** with automatic `ADMIN_DOCUMENT_VIEWED` audit logging, toggle user status, moderate notices and blood simulation rows, inspect coordination health (`bodies_exposed: false`), review privacy requests, audit logs, and inspect the AI Governance registry. |
| **Healthcare Education & Devices** | `/awareness`, `/devices`, `/notices` | Multimedia awareness guides, practical reference ranges, Bangladesh home health-device catalog ([`HealthDevices.jsx`](frontend/src/pages/HealthDevices.jsx)) with glucose (`mmol/L` $\leftrightarrow$ `mg/dL`) and BP unit converters, and clinician-authored health notices. |
| **Knowledge Hub & Concept Graph** | `/knowledge`, `/knowledge/articles/:articleId`, `/knowledge/graph` | 39 bilingual educational articles, lexical project-document search ([`knowledge.py`](backend/app/services/knowledge.py)), and an interactive concept graph with keyboard node selection citing repository source files. |
| **Bangladesh Hospital Directory** | `/hospitals`, `/hospitals/:hospitalId` | 73-branch private hospital catalog ([`bd_private_hospitals.py`](backend/app/data/bd_private_hospitals.py)) with search/district filtering, clipboard contact copy, and explicit unverified-field notices. |
| **Blood Network Simulation** | `/blood` | Explicitly labeled synthetic donor simulation (`16` static synthetic donors). Patients can submit simulated requests or save a private donor preference (never exposed on the public donor list; no phone/email returned in matches). |

---

## ⚙️ 10. Backend Architecture, API Reference & Security Controls

The backend ([`backend/app/main.py`](backend/app/main.py)) mounts 13 modular routers under `/api` and enforces defense-in-depth security controls:
- **Fail-Closed Signing Key & Production CORS ([`backend/app/security_config.py`](backend/app/security_config.py)):** Refuses startup if `JWT_SECRET` / `JWT_SECRET_KEY` is missing, shorter than 32 characters, or matches known weak placeholders. In production (`VITAGUARD_ENV=production`), startup fails closed if `CORS_ORIGINS` is missing, blank, or separator-only, and wildcard Vercel regexes are disabled outside local development.
- **Authentication & Role Isolation ([`backend/app/auth.py`](backend/app/auth.py), [`backend/app/services/care_access.py`](backend/app/services/care_access.py)):** `bcrypt` password hashing, `HS256` JWT validation (`iss="vitaguard-ai"`, `aud="vitaguard-api"`), RFC 6238 TOTP verification for administrators, and strict patient–doctor chart access verification.
- **HTTP Security Headers:** Every response includes `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, and `Cache-Control: no-store`.

<details>
<summary>📡 <b>Click to expand: Complete FastAPI Router & Endpoint Reference (`/api` Prefix)</b></summary>

| Router Module | Mounted Endpoints | Core Responsibility |
|---|---|---|
| [`routes/auth.py`](backend/app/routes/auth.py) | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/admin/totp/enroll`, `POST /api/auth/admin/totp/confirm`, `GET /api/auth/google-config`, `POST /api/auth/google`, `GET /api/auth/me` | User registration, role-aware login, admin TOTP enrollment & verification, optional Google OAuth login. |
| [`routes/bangladesh.py`](backend/app/routes/bangladesh.py) | `GET /api/bangladesh/diabetes/limits`, `POST /api/bangladesh/diabetes`, `POST /api/bangladesh/cvd` | DiaBD non-lab screening + local TreeSHAP ([`bd_diabetes_service.py`](backend/app/services/bd_diabetes_service.py)) and WHO South Asia 10-year CVD chart lookup ([`bd_cvd_chart.py`](backend/app/services/bd_cvd_chart.py)). Logs measurement-free consent in `screening_consents` and saves results in `bangladesh_screenings` when signed in (`saved: false` for guests). |
| [`routes/prediction.py`](backend/app/routes/prediction.py) | `POST /api/research/pima/demo`, `POST /api/research/cleveland/demo`, `POST /api/predict` (**410**), `POST /api/predict/diabetes` (**410**), `POST /api/predict/cardio` (**410**), `GET /api/shap-importance`, `POST /api/reviews`, `GET /api/doctor/reviews`, `POST /api/doctor/reviews/{id}/seen` | Server-controlled synthetic demos (`example_a`, `example_b`) for Pima and Cleveland; retires personal inference routes with HTTP `410`; blocks new clinical actions on archived records. |
| [`routes/evaluation.py`](backend/app/routes/evaluation.py) | `GET /api/evaluation` | Serves locked-test confusion matrices, Wilson 95% intervals, DiaBD offline age-subgroup metadata, Pima leakage quarantine metadata, WHO `700/700` chart audit, and Pabna refusal metadata. |
| [`routes/appointments.py`](backend/app/routes/appointments.py) | `GET /api/appointments/meta`, `GET /api/appointments/doctors`, `GET /api/appointments/slots`, `POST /api/appointments`, `GET /api/appointments/mine`, `POST /api/appointments/{id}/cancel`, `POST /api/appointments/{id}/reschedule`, `POST /api/appointments/{id}/accept-suggestion`, `GET /api/doctor/appointments`, `POST /api/doctor/appointments/{id}/confirm`, `POST /api/doctor/appointments/{id}/decline`, `POST /api/doctor/appointments/{id}/suggest`, `POST /api/doctor/appointments/{id}/note`, `POST /api/doctor/appointments/{id}/complete`, `POST /api/doctor/availability` | Bulk-optimized 16-slot availability check (`5` SQL queries), general appointments without screening (`kind="general"`), blocked-time protection, and concurrent conflict protection (`HTTP 409`). |
| [`routes/dashboard.py`](backend/app/routes/dashboard.py) | `GET /api/patient/dashboard`, `DELETE /api/patient/my-data`, `GET /api/doctor/records`, `POST /api/doctor/assign-guideline`, `POST /api/doctor/resubmit-verification`, `GET /api/admin/dashboard`, `POST /api/admin/users/{id}/toggle-status`, `POST /api/admin/users/{id}/send-warning`, `POST /api/admin/users/{id}/clear-warning`, `POST /api/admin/doctors/{id}/review` | Patient, doctor, and admin workspaces, archive metadata attachment, clinical guideline authoring, and doctor verification review. |
| [`routes/coordination.py`](backend/app/routes/coordination.py) | `GET /api/messages/threads`, `POST /api/messages/threads`, `POST /api/doctor/messages/threads`, `GET /api/messages/threads/{id}`, `POST /api/messages/threads/{id}`, `POST /api/messages/threads/{id}/read`, `GET /api/admin/messages/health`, `GET /api/admin/appointments/overview`, `POST /api/admin/blood/donors` | Authorized patient–doctor messaging threads and privacy-redacted admin coordination metrics. |
| [`routes/platform.py`](backend/app/routes/platform.py) | `GET /api/ai/explain`, `GET /api/ai/fairness`, `GET /api/ai/lineage`, `GET /api/admin/ai-governance`, `GET /api/knowledge/search`, `POST /api/knowledge/search`, `GET /api/knowledge/graph`, `GET /api/knowledge/graph/nodes/{id}`, `GET /api/notifications`, `POST /api/notifications/read-all`, `POST /api/notifications/{id}/read`, `GET /api/patient/journey`, `GET /api/doctors/directory`, `GET /api/admin/audit-logs`, `GET /api/admin/privacy-requests`, `GET /api/admin/security`, `GET /api/admin/doctors/{id}/verification`, `GET /api/admin/demo/doctor-applications`, `POST /api/blood/requests/{id}/status` | Explainability, fairness, SHA-256 artifact lineage (cached manifest read), lexical knowledge search, concept graph, notifications, care journey, and admin audit/security endpoints. |
| [`routes/directory.py`](backend/app/routes/directory.py) | `GET /api/knowledge/categories`, `GET /api/knowledge/articles`, `GET /api/knowledge/articles/{id}`, `GET /api/knowledge/suggestions`, `POST /api/knowledge/articles`, `GET /api/hospitals`, `GET /api/hospitals/filters`, `GET /api/hospitals/{id}` | Bilingual knowledge article catalog and 73-branch Bangladesh private hospital directory. |
| [`routes/blood.py`](backend/app/routes/blood.py) | `GET /api/blood/locations`, `GET /api/blood/requests`, `GET /api/blood/requests/mine`, `POST /api/blood/requests`, `POST /api/blood/requests/{id}/cancel`, `GET /api/blood/requests/{id}/history`, `DELETE /api/blood/requests/{id}`, `GET /api/blood/donors`, `GET /api/blood/donor-profile`, `PUT /api/blood/donor-profile`, `GET /api/blood/requests/{id}/matches`, `POST /api/blood/requests/{id}/interest`, `POST /api/blood/requests/{id}/report` | Labeled blood network simulation with synthetic donors and 48-hour duplicate window flagging. |
| [`routes/notices.py`](backend/app/routes/notices.py) | `GET /api/notices`, `POST /api/notices`, `POST /api/notices/{id}/replies`, `POST /api/notices/{id}/report`, `GET /api/admin/notices`, `POST /api/admin/notices/{id}/hide`, `POST /api/admin/replies/{id}/hide` | Doctor-published educational notices, replies, and admin moderation. |
| [`routes/privacy.py`](backend/app/routes/privacy.py) | `GET /api/patient/privacy`, `POST /api/patient/consent/withdraw`, `POST /api/patient/deletion-request` | Patient consent withdrawal and privacy deletion request logging (including media cleanup on account deletion). |
| [`routes/media.py`](backend/app/routes/media.py) | `GET /api/media/me`, `POST /api/media/me/upload`, `DELETE /api/media/me/{kind}`, `GET /api/media/users/{id}/avatar`, `GET /api/media/public/doctors/{id}/avatar`, `GET /api/media/users/{id}/documents/{kind}` | Magic-byte-validated profile pictures (`JPG/PNG/WebP`, max 2 MB) and BMDC/NID/DOB certificates (`JPG/PNG/WebP/PDF`, max 5 MB) stored outside SQLite (`backend/uploads/user_media/`), with relationship-scoped avatar RBAC and owner/admin-only document inspection. |

</details>

---

## ⚡ 11. Performance Engineering (Backend SQL & Frontend Bundle Optimization)

All performance figures below come from local loopback benchmarks on synthetic fixtures ([`docs/BACKEND_OPTIMIZATION_REPORT.md`](docs/BACKEND_OPTIMIZATION_REPORT.md), [`docs/FRONTEND_PERFORMANCE_REPORT.md`](docs/FRONTEND_PERFORMANCE_REPORT.md)) and **must not be extrapolated as real-world production capacity or clinical throughput**.

| Engineering Area | Metric | Before Optimization | After Optimization | Scope & Interpretation Caveat |
|---|---|---:|---:|---|
| **Backend Slot Availability (`GET /api/appointments/slots`)** | SQL statements per request (`16` slots evaluated) | `50` SQL statements | **`5` SQL statements** (`-90%`) | Bulk-loads day reservations for doctor and patient plus active doctor time blocks. |
| **Backend Slot Availability Latency (Local Synthetic Fixture)** | Warm `TestClient` median (`p50`) latency | `25.03 ms` | **`9.60 ms`** *(and `5.41–7.90 ms` in later 100-sample checks)* | Local single-process SQLite benchmark; does not measure remote network or multi-worker contention. |
| **Concurrent Booking Protection (`POST /api/appointments`)** | 4 simultaneous colliding requests (duplicate, doctor overlap, patient overlap) | Checked for race conditions | **`1` HTTP `200` + `3` HTTP `409`** per scenario | Prevents double-booking and rejects booking or rescheduling into doctor-blocked slots. |
| **Frontend Main JS Entry Bundle (Vite `5.4.21`)** | Uncompressed / Gzip entry bundle size | `979.56 kB` (`313.34 kB` gzip) | **`240.47 kB` (`~78.7 kB` gzip)** baseline *(current build with shared avatar/media modules: `296.36 kB` / `99.53 kB` gzip)* | **~68–75% reduction in the main compressed entry bundle size** via `React.lazy` route splitting (`0` chunks $>500\text{ kB}$). This is a compressed entry-bundle reduction, **not** a total website loading speed multiplier claim. |

---

## 🧪 12. Automated Verification, Reproducibility & Protected Artifact Integrity

- **Automated Test Suites (`66` Passing Tests Across `11` Suites + `2` Live Smoke Entrypoints):**
  - `backend/tests/test_final_model_safety.py` (`9` tests: HTTP `410` retirement for Pima & Cleveland across all roles, synthetic demo validation, archive isolation, general appointments, concurrent booking collisions, slot query count `= 5`, protected hashes)
  - `backend/tests/test_phase_a_security.py` (`14` tests: JWT, bcrypt, TOTP, RBAC, fail-closed production CORS)
  - `backend/tests/test_phase_b_privacy.py` (`6` tests: consent withdrawal, deletion requests, doctor chart access boundary)
  - `backend/tests/test_phase_c_platform.py` (`8` tests), `test_phase_d_coordination.py` (`5` tests), `test_phase_e_intelligence.py` (`8` tests), `test_phase_f_readiness.py` (`4` tests), `test_phase_g_ecosystem.py` (`4` tests)
  - `backend/tests/test_user_media_and_relationships.py` (`1` end-to-end 3-role workflow test: BMDC/NID/DOB uploads, doctor specialty directory visibility, relationship-scoped avatar & document RBAC, magic-byte rejection, admin inspection audit logs, and account-deletion media cleanup)
  - `backend/tests/test_assessment_persistence_and_db_url.py` (`2` tests: signed-in DiaBD & WHO screening persistence across Patient/Doctor/Admin dashboards & deletion cleanup, guest non-persistence, and `DATABASE_URL` live-deployment resolution)
  - `ML_Research/ML_Engineering_Optimization/test_research.py` (`5` research regression tests)
  - Live HTTP smoke scripts: `backend/test_api.py` and `tests/test_api.py`.
- **Protected File Baseline (`440 / 440` Verified):**
  - [`ML_Research/Advanced_Validation_Reliability/protected.json`](ML_Research/Advanced_Validation_Reliability/protected.json) locks **440 files** (raw datasets, 6 production runtime artifacts, 3 Phase 06B research artifacts, 3 offline spline bundles, evaluation JSONs, and `backend/vitaguard.db` at SHA-256 `14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8`).
  - [`ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json`](ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json) (`9` ML artifacts) and [`docs/governance/MODEL_REGISTRY.json`](docs/governance/MODEL_REGISTRY.json) (`7` registered model entries, `10` artifact hashes) match **100%**.
- **Historical vs. Current Database Digest Verification ([`backend/scripts/verify_demo_database.py`](backend/scripts/verify_demo_database.py)):**
  - `backend/venv/Scripts/python.exe backend/scripts/verify_demo_database.py current backend/vitaguard.db` $\rightarrow$ **`PASS`** (`14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8`).
  - An older archived presentation test (`ML_Research/Final_Round_Preparation/tests/test_p0_presentation_readiness.py`) pins a historical snapshot digest (`48dede66e0a38c3efb3d1a531b42be341e9af02d4903922b9fb0a7f61037e2b5`) whose original file is unavailable among local database copies; exact replay of that historical snapshot remains **`BLOCKED`** and is kept separate from current database integrity.

---

## 🚀 13. Local Installation & Competition Demonstration Instructions

### A. Standard Local Development Setup (Cross-OS Double-Click or Manual)

<details open>
<summary><b>Option 1: Cross-OS Double-Click Local Launch (Windows · macOS · Linux)</b></summary>

| Operating System | File to Double-Click / Run | Behavior |
|---|---|---|
| **Windows** | [`start-local.bat`](start-local.bat) (double-click in File Explorer) | Parenthesis-safe CMD launcher; creates/reuses `backend\venv`, skips `pip install` when dependencies are already installed, auto-generates `backend\.env` with `VITAGUARD_APPLY_PHASE2_SCHEMA=1`, checks ports `8000`/`5173`, starts FastAPI + Vite, and opens `http://127.0.0.1:5173/`. |
| **macOS** | [`start-local.command`](start-local.command) (double-click in Finder) | Native macOS executable launcher (LF line endings) that delegates to [`start-local.sh`](start-local.sh), sets up `backend/venv` & `.env` if absent, checks ports, opens `http://127.0.0.1:5173/` via `open`, and cleanly stops both servers on `Ctrl+C`. |
| **Linux / WSL** | [`start-local.sh`](start-local.sh) (`./start-local.sh` or double-click in terminal) | Portable POSIX bash launcher (LF line endings via [`.gitattributes`](.gitattributes)); sets up `backend/venv` & `.env` if absent, starts API (`:8000`) + Vite (`:5173`), opens browser via `xdg-open`, and cleans up both processes on exit. |

> **First-Time Registration & Privacy:** Registration ([`Register.jsx`](frontend/src/pages/Register.jsx)) separates **Required (`*`)** fields from collapsible **Optional** fields (profile photo, district, blood group, NID/DOB documents, blood donor simulation opt-in) so new users can sign up quickly and add optional details later from their dashboard.
</details>

<details>
<summary><b>Option 2: Manual Terminal Setup (Windows / macOS / Linux)</b></summary>

```bash
# 1. Create Python 3.14 virtual environment from repository root (Python 3.15 is incompatible with numba)
py -3.14 -m venv backend/venv

# 2. Terminal 1 — Start FastAPI Backend (must run from inside backend/)
cd backend
./venv/Scripts/python.exe -m pip install -r requirements.txt
./venv/Scripts/python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# 3. Terminal 2 — Start React + Vite Frontend
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```
</details>

### B. Isolated Offline Competition Demonstration (`start-demo-presentation.bat`)

For live stage or judge demonstrations, use [`start-demo-presentation.bat`](start-demo-presentation.bat) (documented in [`docs/COMPETITION_DEMO_GUIDE.md`](docs/COMPETITION_DEMO_GUIDE.md)):
```powershell
.\start-demo-presentation.bat
```
- **Strict Database Isolation:** Connects exclusively to `backend/presentation/vitaguard_presentation.db` (`9` synthetic accounts: `demo.patient.one`..`five`, `demo.doctor.one`..`three`, `demo.admin` with TOTP) and never opens `backend/vitaguard.db`.
- **Dedicated Ports & Conflict Guard:** Checks ports `8000, 5173, 8015, 5175` without killing existing processes, binds the presentation API to `http://127.0.0.1:8015` and Vite UI to `http://127.0.0.1:5175`, and runs 100% offline.

---

## 📂 14. Project Directory Structure

```text
TriNexus-VitaGuard-AI/
├── start-local.bat                # Windows double-click local launcher (ports 8000 / 5173)
├── start-local.command            # macOS Finder double-click local launcher (ports 8000 / 5173)
├── start-local.sh                 # Linux & macOS local launcher (ports 8000 / 5173)
├── start-demo-presentation.bat    # Isolated offline competition demo launcher (ports 8015 / 5175)
├── .gitattributes                 # Enforces LF on .sh/.command and CRLF on .bat across OS clones
├── README.md                      # Comprehensive project, scientific & architecture reference
├── frontend/                      # React 18 + Vite 5 + Tailwind CSS application
│   ├── src/
│   │   ├── components/            # Navbar, Footer, Appointments, ArchivedPima, DiaBDAgeEvidence, ShapChart, UserAvatar, DocumentPreviewModal & UI primitives
│   │   ├── constants/             # Bilingual medical specialty catalog (specialties.js)
│   │   ├── context/               # AuthContext.jsx & LanguageContext.jsx
│   │   ├── data/                  # Bangladesh health devices catalog (healthDevices.js)
│   │   ├── pages/                 # Lazy-loaded route views (Assessment, BangladeshScreen, DiabetesPredict, CardioPredict, Dashboards, DoctorDirectory, etc.)
│   │   ├── services/              # Axios API client (api.js)
│   │   ├── utils/                 # Validation schemas, role helpers & mediaUpload.js
│   │   ├── App.jsx                # 38-pattern router with React.lazy code splitting & single main landmark
│   │   └── i18n.js                # Bilingual dictionary (267 English & 267 Bengali keys)
│   └── package.json
├── backend/                       # FastAPI backend, SQLite database & active ML artifacts
│   ├── app/
│   │   ├── data/                  # 73-branch Bangladesh private hospital catalog
│   │   ├── database/              # SQLAlchemy engine & VITAGUARD_DB_PATH isolation
│   │   ├── ml_models/             # bd_diabetes.joblib, cardio_model.joblib, cardio_scaler.joblib
│   │   ├── models/                # SQLAlchemy ORM models (models.py, phase2.py) & schemas
│   │   ├── routes/                # 13 modular API routers mounted under /api (including media.py)
│   │   ├── services/              # Inference, TreeSHAP, WHO chart, archive isolation, care access, knowledge & user_media.py
│   │   ├── auth.py                # JWT, Bcrypt, TOTP 2FA & Google OAuth verification
│   │   ├── security_config.py     # Fail-closed signing secret & CORS policy enforcement
│   │   └── main.py                # FastAPI entrypoint & SecurityHeadersMiddleware
│   ├── scripts/                   # seed_presentation.py & verify_demo_database.py
│   ├── tests/                     # 10 backend test suites (61 tests: security, privacy, safety, concurrency, readiness, 3-role media RBAC, screening persistence)
│   ├── uploads/                   # Gitignored runtime user media/certificate storage (outside SQLite schema)
│   └── vitaguard.db               # Local application SQLite database (protected; never used by tests)
├── ML_Model/                      # Evaluation JSON records & historical Pima artifacts
├── ML_Research/                   # Offline research pipelines, leakage audits, calibration & 440-file protected.json
│   ├── Accuracy_Improvement/      # Leakage-free baseline comparisons
│   ├── Advanced_Validation_Reliability/ # Age subgroup study, concurrency/load audits & protected.json (440 hashes)
│   ├── Competition_Readiness/     # ML_ARTIFACT_BASELINE.json (9 core ML artifacts)
│   ├── Ethical_Model_Improvement/ # STEPS 2018 & BDHS 2022 codebook harmonization audits
│   ├── Final_Round_Preparation/   # Presentation readiness & rehearsal audit records
│   ├── ML_Engineering_Optimization/ # Nested CV linear vs spline study, slot SQL benchmark & test_research.py
│   ├── Model_Excellence/          # Calibration & bootstrap uncertainty records
│   ├── Phase06B/                  # DiaBD & canonical Pima raw CSVs and research-only pickles
│   ├── Phase13_Final_Audit/       # Reproducibility verification records
│   └── Phase14_Final_Statistical_Correction/ # ECE folded-normal, CV overlap & threshold provenance audit
├── dataset/                       # Historical Pima and Cleveland CSV tables & data dictionary
├── docs/                          # Release verification, governance registry, data cards, viva & demo guides
├── Clinical_Governance_and_Cohort_Protocols/ # BMRC/DGHS governance, external validation & cohort protocols
├── Presentation_and_Repo_Assets/  # Presentation briefs, project guide & repository assets
├── Project_Audits_and_ML_Verification/ # Phase-by-phase ML & project audit records
├── Security_and_API_Safety_Reports/ # Security, privacy, RBAC & API safety verification records
├── UI_UX_and_Architecture_Specs/  # UI/UX audits, architecture specs & design records
├── submission/                    # Earlier readiness and consistency audit records
└── tests/                         # Root API smoke script (test_api.py)
```

---

## 👥 15. Contributors

| Name | Work described by the team |
|---|---|
| **Tanvir Hosen Nishat** | Model work, data review, and explainability |
| **Zayed** | Healthcare research notes |
| **Farhan** | Backend and API |
| **Siam** | Frontend |
| **Monima** | Documentation, interface writing, and presentation |
| **Fardin** | Data support |

*These are contributor descriptions. They are not clinical credentials, and they are not evidence of medical validation.*

---

## ⚠️ 16. Known Limitations, Outstanding Human Reviews & Future Research Requirements

### Known Technical & Scientific Limitations
1. **No Clinical or External Bangladesh Validation:** Zero pathways have been prospectively or externally validated on an independent Bangladesh clinical cohort.
2. **High DiaBD False-Positive Burden & Younger-Adult Miss Rate:** At cutoff `0.51`, DiaBD locked-test precision is `11.59%` (`290` false positives vs `38` true positives), and development-fold sensitivity in adults aged $\le 40$ is low (`13/53` on the offline spline; `32.08%` training OOF recall on the active model).
3. **Unverified DiaBD Sampling Frame & Dataset Redistribution Licenses:** `diabd_raw.csv` contains no site, union, or date column, and external redistribution rights across `DS-01`, `DS-04`, `DS-05`, `DS-06`, and WHO chart cells remain `NOT VERIFIED`.
4. **Historical Pima & Cleveland Restrictions:** Both models remain restricted to fixed server-side synthetic profiles (`example_a`, `example_b`).
5. **Archived Database Snapshot (`BLOCKED`):** Exact verification against the older `48dede66...` snapshot pin remains blocked because that historical snapshot file is not present on disk; current database integrity is verified against `14b7d540...` in `protected.json`.

### Outstanding Human Reviews Required Before Any Beyond-Demo Use
- **Assistive-Technology Review:** Manual testing with a human screen-reader user (NVDA / VoiceOver) in both English and Bengali.
- **Clinical & Linguistic Review:** Qualified Bengali healthcare professional review of clinical terminology, reading level, and legacy `normalRange` / cutoff wording.
- **Biostatistical, Data-Custodian & Ethics Review:** Formal BMRC/IRB protocol approval, data-licensing verification, and health-economic referral threshold evaluation.

---

## 📚 17. Supporting Engineering, Governance & Research Reports

- **Release Freeze & Handover Deliverables:**
  - [`docs/FINAL_PROJECT_FREEZE_REPORT.md`](docs/FINAL_PROJECT_FREEZE_REPORT.md) — Master cross-agent handover, scientific audit, and release freeze assessment.
  - [`docs/RELEASE_MANIFEST.json`](docs/RELEASE_MANIFEST.json) & [`docs/FINAL_FREEZE_VERIFICATION.json`](docs/FINAL_FREEZE_VERIFICATION.json) — Machine-readable release metadata and test/hash verification records.
  - [`docs/GITHUB_PUBLICATION_SAFETY_CHECKLIST.md`](docs/GITHUB_PUBLICATION_SAFETY_CHECKLIST.md) — Secret, database, dataset-licensing, and repository publication safety audit.
  - [`docs/TECHNICAL_VIVA_PREPARATION.md`](docs/TECHNICAL_VIVA_PREPARATION.md) — Three-level (Beginner / Intermediate / Advanced) technical viva guide and Q&A bank.
  - [`docs/COMPETITION_DEMO_GUIDE.md`](docs/COMPETITION_DEMO_GUIDE.md) — Step-by-step synthetic competition demonstration playbook.
- **Engineering, Safety & UX Reports:**
  - [`docs/VITAGUARD_FINAL_RESEARCH_DEMONSTRATION_READINESS.md`](docs/VITAGUARD_FINAL_RESEARCH_DEMONSTRATION_READINESS.md) & [`docs/FINAL_RELEASE_VERIFICATION.json`](docs/FINAL_RELEASE_VERIFICATION.json)
  - [`docs/VITAGUARD_FINAL_MODEL_SAFETY_AND_STABILIZATION_REPORT.md`](docs/VITAGUARD_FINAL_MODEL_SAFETY_AND_STABILIZATION_REPORT.md) & [`docs/final_safety_checks.json`](docs/final_safety_checks.json)
  - [`docs/VITAGUARD_UX_HEALTH_ETHICS_IMPROVEMENT_REPORT.md`](docs/VITAGUARD_UX_HEALTH_ETHICS_IMPROVEMENT_REPORT.md) & [`docs/FRONTEND_PERFORMANCE_REPORT.md`](docs/FRONTEND_PERFORMANCE_REPORT.md)
  - [`docs/VITAGUARD_ML_BACKEND_FINAL_REPORT.md`](docs/VITAGUARD_ML_BACKEND_FINAL_REPORT.md), [`docs/BACKEND_OPTIMIZATION_REPORT.md`](docs/BACKEND_OPTIMIZATION_REPORT.md), [`docs/AUTOMATED_TESTING_REPORT.md`](docs/AUTOMATED_TESTING_REPORT.md), & [`docs/ML_BACKEND_SECURITY_REVIEW.md`](docs/ML_BACKEND_SECURITY_REVIEW.md)
- **Governance & Deep Research Records:**
  - [`docs/governance/MODEL_REGISTRY.json`](docs/governance/MODEL_REGISTRY.json), [`docs/governance/DATA_CARDS.md`](docs/governance/DATA_CARDS.md), [`docs/governance/DATA_LINEAGE.md`](docs/governance/DATA_LINEAGE.md), & [`docs/governance/DATA_RETENTION_AND_DELETION.md`](docs/governance/DATA_RETENTION_AND_DELETION.md)
  - [`ML_Research/Advanced_Validation_Reliability/VITAGUARD_ADVANCED_RESEARCH_FINAL_REPORT.md`](ML_Research/Advanced_Validation_Reliability/VITAGUARD_ADVANCED_RESEARCH_FINAL_REPORT.md) & [`ML_Research/Advanced_Validation_Reliability/INDEPENDENT_VALIDATION_PROTOCOL.md`](ML_Research/Advanced_Validation_Reliability/INDEPENDENT_VALIDATION_PROTOCOL.md)
  - [`ML_Research/Phase14_Final_Statistical_Correction/PHASE14_FINAL_AUDIT_REPORT.md`](ML_Research/Phase14_Final_Statistical_Correction/PHASE14_FINAL_AUDIT_REPORT.md) & [`ML_Research/Phase14_Final_Statistical_Correction/RESEARCH_FREEZE_VERIFICATION.md`](ML_Research/Phase14_Final_Statistical_Correction/RESEARCH_FREEZE_VERIFICATION.md)
