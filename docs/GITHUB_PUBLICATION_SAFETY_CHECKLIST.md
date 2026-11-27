# GitHub Publication Safety Audit & Checklist — TriNexus | VitaGuard AI

**Release Stage:** `v1.0.0-research-demo` (Local Research Demonstration Freeze)  
**Audit Date:** `2026-11-27`  
**Governance Status:** **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**

This document records the repository-wide publication safety audit conducted across tracked files, untracked workspaces, `.gitignore` rules, environment configurations, SQLite databases, datasets, serialized model artifacts, and documentation. **No secret values are displayed in this report, and no files were automatically deleted, committed, or uploaded.**

---

## 1. Executive Summary of Audit Findings

1. **Zero Tracked Secrets or Databases in Git Index (`PASS`):**
   - Inspection of `git ls-files` confirmed that **zero** `.env`, `.db`, `.sqlite`, `.sqlite3`, `.pem`, `.key`, or `DEMO_CREDENTIALS.local.txt` files are tracked in Git.
2. **Local Sensitive Files Properly Ignored by [`.gitignore`](../.gitignore) (`PASS`):**
   - `git check-ignore` verified that all local sensitive and database files are excluded from Git tracking:
     - `backend/.env` (local `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `CORS_ORIGINS`, `VITAGUARD_ENV`) — **Ignored (`True`)**
     - `backend/vitaguard.db` (local runtime SQLite database) — **Ignored (`True`)**
     - `backend/presentation/vitaguard_presentation.db` & `*.bak` backups — **Ignored (`True`)**
     - `backend/presentation/DEMO_CREDENTIALS.local.txt` (randomly generated local synthetic demo password & Base32 TOTP secret) — **Ignored (`True`)**
     - `backend/venv/` and `frontend/node_modules/` — **Ignored (`True`)**
3. **Current-Facing Documentation Free of Machine-Specific Absolute Paths (`PASS`):**
   - Scanning [`README.md`](../README.md) and all Markdown files under `docs/` confirmed **zero** machine-specific absolute workstation paths. All current-facing documentation uses relative repository paths.
   - *Note on Historical Research Reports:* Older local audit transcripts under untracked directories (`ML_Research/Ethical_Model_Improvement/`, `ML_Research/Phase13_Final_Audit/`, `ML_Research/Phase14_Final_Statistical_Correction/`, `ML_Research/Final_Round_Preparation/`) contain local `file:///` links created during interactive audit sessions. In accordance with the project freeze policy, historical audit files were preserved untouched and are classified below as **Suitable Only for Private Repository / Local Archival** unless paths are scrubbed prior to public open-source hosting.
4. **Dataset & Model Redistribution Rights (`PENDING LICENSE VERIFICATION`):**
   - As documented in [`docs/governance/DATA_CARDS.md`](governance/DATA_CARDS.md), local academic/competition availability of `DiaBD` (`DS-06`), `Pima` (`DS-01` / `DS-04`), `Cleveland` (`DS-05`), and published `WHO South Asia` chart cells does **not** establish verified public redistribution rights (`status = NOT VERIFIED`), nor does it grant redistribution rights for serialized model pickles derived from them.

---

## 2. Repository File Classification Matrix

| Classification Tier | Repository Paths / Patterns | Audit Rationale & Handling Rule |
|---|---|---|
| **1. Suitable for Public Release** | • `frontend/src/**`, `frontend/package.json`, `frontend/vite.config.*`<br>• `backend/app/**` *(excluding `ml_models/` pending model-redistribution review)*<br>• `backend/tests/**`, `backend/scripts/**`, `tests/test_api.py`<br>• `README.md`, `docs/**` *(including `docs/ux-verification/assessment-mobile.png`, which shows only a public unauthenticated page)*<br>• `start-local.bat`, `start-demo-presentation.bat`, `.gitignore` | Pure application source code, synthetic test suites, and technical/governance documentation containing zero secrets, zero patient records, and relative paths only. |
| **2. Suitable Only for Private Repository Storage** | • `ML_Research/Ethical_Model_Improvement/**`<br>• `ML_Research/Phase13_Final_Audit/**`<br>• `ML_Research/Phase14_Final_Statistical_Correction/**`<br>• `ML_Research/Final_Round_Preparation/**`<br>• `submission/**` and root `PHASE04_*`..`PHASE06*` historical reports | Historical audit reports and verification manifests preserved as immutable research evidence. Some contain local workstation path strings (`file:///` links) or historical database SHA-256 references and should remain in private competition/academic storage unless path-redacted. |
| **3. Required to Remain Strictly Local (Never Commit or Upload)** | • `backend/.env` and `.env`<br>• `backend/vitaguard.db` (`364,544` bytes)<br>• `backend/presentation/vitaguard_presentation.db` and `*.bak`<br>• `backend/presentation/DEMO_CREDENTIALS.local.txt`<br>• `backend/venv/`, `frontend/node_modules/`, `frontend/dist/`, `**/__pycache__/` | Contains active signing secrets, OAuth client IDs, TOTP secrets, local SQLite application tables, or bulky local build/runtime environments. Already enforced by [`.gitignore`](../.gitignore). |
| **4. Pending External License & Redistribution Verification (`NOT VERIFIED`)** | • `ML_Research/Phase06B/DiaBD/diabd_raw.csv` (`DS-06`)<br>• `dataset/raw/diabetes.csv` (`DS-01`), `dataset/processed/{train,test}.csv`<br>• `ML_Research/Phase06B/Pima/pima_canonical_raw.csv` (`DS-04`)<br>• `dataset/raw/heart_cleveland_upload.csv` (`DS-05`)<br>• `backend/app/ml_models/*.joblib`, `ML_Model/models/*.pkl`, `ML_Research/**/results/*.joblib`, `ML_Research/Phase06B/Artifacts/*.pkl`<br>• `backend/app/services/bd_cvd_chart.py` (WHO cell values) | While `.gitignore` currently allows tracking the 6 runtime model artifacts (`!ML_Model/models/*.pkl`, `!backend/app/ml_models/*.joblib`) for self-contained team evaluation, public redistribution of third-party datasets and derived model weights requires formal license confirmation by the data custodian. |
| **5. Potentially Sensitive / Requires Pre-Push Review** | • `screenshots/**` (if any local workspace screenshots exist outside `docs/ux-verification/assessment-mobile.png`)<br>• `TriNexus_VitaGuard_5Part_Presentation.pptx`, `TriNexus_VitaGuard_One_Page_Project_Summary.docx` | Verify that slide decks or local screenshots contain only synthetic profiles and contributor names before public sharing. |

---

## 3. Security & Privacy Controls Verified in Code

- **No Hardcoded Signing Secrets in Source:** [`backend/app/security_config.py`](../backend/app/security_config.py) reads `JWT_SECRET` / `JWT_SECRET_KEY` strictly from environment variables, enforces a minimum length of 32 characters, and explicitly rejects known placeholder strings.
- **No Echoed Health Values in Synthetic Demo Errors:** [`backend/app/routes/prediction.py`](../backend/app/routes/prediction.py) rejects extra or personal inputs on `POST /api/research/pima/demo` and `POST /api/research/cleveland/demo` with a static error code (`PIMA_INVALID_PROFILE` / `CLEVELAND_INVALID_PROFILE`) without reflecting submitted values in the response body or logs.
- **No Measurement Storage in Consent Logs:** `screening_consents` records only pathway name, consent version (`2026-11-19.screening.v1`), language (`en` / `bn`), and timestamp—never personal clinical measurements.
- **Fail-Closed Production CORS:** [`backend/app/security_config.py`](../backend/app/security_config.py) and [`backend/app/main.py`](../backend/app/main.py) reject missing, blank, or separator-only `CORS_ORIGINS` when `VITAGUARD_ENV=production` and disable broad wildcard origin matching in production.

---

## 4. Pre-Publication Action Checklist (Before Any Future `git commit` or `git push`)

- [x] **1. Verify `.gitignore` Enforcement:** Confirm `git status -s` never lists `backend/.env`, `*.db`, `*.bak`, or `DEMO_CREDENTIALS.local.txt`.
- [x] **2. Verify Protected Artifact Integrity:** Run `backend/venv/Scripts/python.exe ML_Research/Advanced_Validation_Reliability/verify.py` (or `test_final_model_safety.py`) to confirm all `440` protected files match [`ML_Research/Advanced_Validation_Reliability/protected.json`](../ML_Research/Advanced_Validation_Reliability/protected.json).
- [ ] **3. Remove `__pycache__` Before Packaging:** Exclude `**/__pycache__/` and `*.pyc` files inside untracked `ML_Research/` folders before zipping or staging research directories.
- [ ] **4. Confirm Repository Visibility vs. Dataset Licenses:** Keep the repository **private** (or exclude raw CSV datasets and derived `.joblib`/`.pkl` weights) until redistribution licenses for `DiaBD` (Mendeley DOI `10.17632/m8cgwxs9s6`), `Pima`, `Cleveland`, and `WHO South Asia` chart cells are formally verified.
- [ ] **5. Rotate Local Development Secrets If Ever Shared:** If a machine used for live stage demonstrations is shared, regenerate `JWT_SECRET` in `backend/.env` and re-run `backend/scripts/seed_presentation.py` to rotate synthetic presentation credentials in `backend/presentation/DEMO_CREDENTIALS.local.txt`.
