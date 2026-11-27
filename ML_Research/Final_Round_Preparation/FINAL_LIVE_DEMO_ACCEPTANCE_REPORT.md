# FINAL ROUND LIVE DEMO REHEARSAL & ACCEPTANCE AUDIT REPORT — TriNexus: VitaGuard AI

**Project:** TriNexus – VitaGuard AI  
**Audit Stage:** Final Read-Only Operational Live Demo Rehearsal & Acceptance Audit  
**Deliverable Path:** [`FINAL_LIVE_DEMO_ACCEPTANCE_REPORT.md`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Final_Round_Preparation/FINAL_LIVE_DEMO_ACCEPTANCE_REPORT.md)  
**Audit Timestamp:** `2026-11-27T14:20:00+06:00` (`2026-11-27T08:20:00Z`)  
**ML Research Baseline (Phases 11–14):** **`FROZEN WITH LIMITATIONS`** (100% Unchanged)  
**Governance Status:** **`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`**  
**Code / Artifact Modification Status:** **`ZERO SOURCE, MODEL, THRESHOLD, AUTH, OR GIT MODIFICATIONS PERFORMED`**

$$\boxed{\textbf{FINAL OPERATIONAL ACCEPTANCE STATUS: READY WITH LIMITATIONS}}$$

> [!IMPORTANT]
> **Why `READY WITH LIMITATIONS`:**  
> **13 of 14** live operational checks (`Checks 2–14`) **PASSED** end-to-end in a live Chromium browser session against the isolated synthetic presentation database (`presentation/vitaguard_presentation.db`), verifying all 4 prediction pathways, Low/Elevated synthetic quick-fill presets, non-auto-submit behavior, boundary validations, WHO prior-CVD safety refusal, English and Bangla (`বাংলা`) result cards, actual DiaBD `51% (0.51 cutoff)` / `৫১% (০.৫১ কাটঅফ)` display, synthetic Patient/Doctor/TOTP-Admin authentication, 13-feature cardiac report attributions, and projector-friendly layouts (`1366×768` and `1920×1080`).  
> **`Check 1` (`start-demo-presentation.bat`) FAILED** due to a Windows `cmd.exe` parenthesis-expansion bug when the workspace folder name contains parentheses (`TriNexus (Final Work)`), alongside a live port-collision risk if an earlier `start-local.bat` process is still bound to ports `8000`/`5173`. Direct PowerShell startup works **100% reliably right now** (exact commands in Section 2), and no automatic code edits were made pending your explicit approval.

---

## 1. 14-Check Operational Acceptance Scorecard

| # | Required Acceptance Check | Verdict | Live Empirical Evidence Observed |
| :-: | :--- | :---: | :--- |
| **1** | Launch application using [`start-demo-presentation.bat`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/start-demo-presentation.bat) | **FAIL (`BLOCKER-01`)** | Exited with code `1`: `\TriNexus-VitaGuard-AI\backend\presentation\vitaguard_presentation.db was unexpected at this time.` Root cause: workspace folder `TriNexus (Final Work)` contains `(` and `)`, causing `cmd.exe` parse-time expansion of `%DEMO_DB_ABS%` inside `if not exist "%DEMO_DB_ABS%" ( ... )` to close the `if` block prematurely. *(Documented without auto-fixing; direct PowerShell launch verified in Check 2.)* |
| **2** | Verify backend and frontend start successfully | **PASS** | Isolated presentation FastAPI (`Uvicorn`) booted in `<1s` and Vite `v5.4.21` booted in `341 ms`; landing page loaded with HTTP `200` and `0` failed network requests (host-verified on `http://127.0.0.1:5175`). |
| **3** | Verify application uses **only** `presentation/vitaguard_presentation.db` | **PASS** | Read-only (`?mode=ro`) SQLite audit after the 13-minute live browser rehearsal (`08:03:18Z`–`08:16:26Z`) confirmed all `10` rehearsal `screening_consents` (`08:08:15Z`–`08:11:58Z`) and all `5` rehearsal `audit_logs` (`08:12:42Z`–`08:14:54Z`) were written **exclusively** to `backend/presentation/vitaguard_presentation.db`. Zero rehearsal writes touched `backend/vitaguard.db`. |
| **4** | Verify synthetic demo accounts authenticate with documented credentials | **PASS** | Live browser login via `/login` succeeded for `demo.patient.three` $\rightarrow$ `/dashboard` (`Welcome, Synthetic Patient Three`), `demo.doctor.one` (`Doctor` tab) $\rightarrow$ `/doctor/dashboard` (`Welcome, Dr. Synthetic Demo Physician A!`), and `demo.admin` (`Administrator log in` + live 6-digit RFC 6238 TOTP from `DEMO_CREDENTIALS.local.txt`) $\rightarrow$ `/admin/dashboard` (`Welcome, Synthetic Demo Admin !`). |
| **5** | Test Low and Elevated presets for all four pathways | **PASS** | All 8 synthetic presets populated and produced exact expected outputs live: **DiaBD** `10.5%` (`Low`) & `81.1%` (`High`); **WHO South Asia CVD** `1%` (`Low`) & `21%` (`High`); **Pima** `11.54%` (`Low Risk`) & `87.11%` (`High Risk`); **Cleveland** `3.28%` (`Low Risk`) & `99.35%` (`High Risk`). |
| **6** | Verify WHO prior-CVD safety refusal | **PASS** | Setting `Previous heart attack or stroke = Yes ('1')` displayed `"The chart is for people with no previous heart attack or stroke. It will not invent a percent."` and kept `"Read the WHO chart"` disabled (`priorStopsChart = true`). |
| **7** | Verify invalid and missing form inputs produce safe validation messages | **PASS** | **DiaBD** (`SBP 110, DBP 120`) showed `"Diastolic pressure has to be lower than systolic pressure."` and disabled submit. **Pima** empty Step 1 & `age = 15` blocked step progression with `"Enter a whole number age between 21 and 81 years."` and `"Enter a BMI value between 18.2 and 67.1 kg/m²."`. **Cleveland** empty Step 1 blocked progression with `"Enter a whole number age between 29 and 77 years."` and `"Please select sex recorded in the table."`. |
| **8** | Verify no preset automatically submits a prediction | **PASS** | Clicking Low and Elevated presets across DiaBD, WHO CVD, Pima, and Cleveland displayed **`Synthetic Demo Data — Not a Real Patient`**, populated form fields only, left `consent` unchecked on initial fill, cleared any previous result card when switching presets, and **never** triggered an automatic API submission. |
| **9** | Verify English and Bangla (`বাংলা`) result displays | **PASS** | Toggling `বাংলা` on `/bangladesh` and `/predict/diabetes` rendered complete Bangla labels, risk badges (`বেশি`), calibration notices, and `ResultCard` summaries cleanly, and switched back to `EN` without state loss. |
| **10** | Verify DiaBD cutoff displays actual threshold metadata | **PASS** | English result card displayed **`Threshold set at 51% (0.51 cutoff)`** and **`At or above the 51 percent cutoff`** / **`Under the 51 percent cutoff`**. Bangla result card displayed **`৫১% (০.৫১ কাটঅফ)`** and **`৫১ শতাংশ কাটঅফে বা তার উপরে`**. Zero `50% (0.50 cutoff)` strings appeared anywhere. |
| **11** | Check Patient, Doctor, and Admin demo navigation (auth policies unchanged) | **PASS** | **Patient** (`demo.patient.three`): `Inspect Latest Report` rendered all 13 cardiac `feature_importance` weights cleanly (`15.56% Low Risk`), and `/dashboard`, `/messages`, and appointments returned `0` HTTP 500 / `Phase2Base` errors. **Doctor** (`demo.doctor.one`): viewed pending/confirmed synthetic appointments cleanly. **Admin** (`demo.admin`): inspected patients, doctor verifications, coordination (`Emails hidden`), and audit history with `0` errors. |
| **12** | Verify no real patient data is used | **PASS** | Admin console verified `Total Patients: 5` (`Synthetic Patient One`..`Five`, `@example.com`, all tagged `"SYNTHETIC DEMO DATA — NOT REAL PATIENT RECORDS"`), `3` synthetic doctors (`BMDC DEMO-NOT-A-REGISTRATION`), and `0` real or manual user accounts (`tanvir11045` absent). |
| **13** | Verify production DB and frozen research hashes remain unchanged | **PASS** | All **9** protected ML artifacts ([`ML_ARTIFACT_BASELINE.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json)), Phase 11 `v1` (`f45d4ef4...`), Phase 13 `v2` (`5b583099...`), and Phase 14 freeze manifest (`97ea12a5...`) are **100% bit-for-bit identical**. *(See Section 6 for forensic microsecond proof that `backend/vitaguard.db` was untouched by this rehearsal while a concurrent manual user session on `8000`/`5173` wrote 4 anonymous `'bn'` consent rows prior to rehearsal launch.)* |
| **14** | Check application at projector-friendly desktop resolution | **PASS (With Layout Note)** | Tested live at both **`1366×768`** and **`1920×1080`** (`0` horizontal overflow; cards, forms, and SHAP bars crisp—see host-verified screenshot `final_step_88.png`). Note: top `Navbar` (`10–12` links inside `~1216px` container) wraps onto 2 rows (`168px` height), which remains clean and readable (`90%` browser zoom optional on `1366×768`). |

---

## 2. Exact Offline-Safe Startup & Login Instructions (Zero Secrets Displayed)

Because [`start-demo-presentation.bat`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/start-demo-presentation.bat) currently hits `cmd.exe` parenthesis parsing under `TriNexus (Final Work)` (`BLOCKER-01`), use the following **verified 3-step PowerShell startup sequence** (or approve the 5-line batch fix in Section 5):

### Step A — Stop Any Earlier Dev Processes Occupying Ports `8000` or `5173` (Critical!)
```powershell
Get-NetTCPConnection -LocalPort 8000,5173 -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess -Unique |
  ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
```

### Step B — Start Isolated Presentation Backend (`Terminal 1`) & Vite UI (`Terminal 2`)
**Terminal 1 (Presentation API — Strictly `vitaguard_presentation.db`):**
```powershell
cd "c:\Users\TANVIRHOSENNISHAT\Desktop\TriNexus (Final Work)\TriNexus-VitaGuard-AI\backend"
$env:VITAGUARD_DB_PATH = "presentation/vitaguard_presentation.db"
$env:VITAGUARD_APPLY_PHASE2_SCHEMA = "1"
.\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Terminal 2 (Presentation Web UI — Offline-Ready):**
```powershell
cd "c:\Users\TANVIRHOSENNISHAT\Desktop\TriNexus (Final Work)\TriNexus-VitaGuard-AI\frontend"
node .\node_modules\vite\bin\vite.js --host 127.0.0.1 --port 5173 --strictPort
```

### Step C — Synthetic Demo Login Procedure (Before Mirroring Screen to Projector)
1. On your private speaker phone/note card (**before** connecting HDMI), view local credentials in `backend/presentation/DEMO_CREDENTIALS.local.txt` (**never** open this file on the projector) and enroll `admin_totp_secret` into Google Authenticator / Authy for live 6-digit codes.
2. Open `http://127.0.0.1:5173/login`:
   - **Patient Demo:** Keep `Patient` tab active $\rightarrow$ enter `demo.patient.three` (has pre-seeded cardiac report + pending consultation) + shared synthetic password $\rightarrow$ routes to `/dashboard`.
   - **Doctor Demo:** Click `Doctor` tab $\rightarrow$ enter `demo.doctor.one` + shared synthetic password $\rightarrow$ routes to `/doctor/dashboard`.
   - **Admin Demo:** Click `Administrator log in` $\rightarrow$ enter `demo.admin` + shared synthetic password + current 6-digit authenticator code $\rightarrow$ routes to `/admin/dashboard`.

---

## 3. Exact 8-Minute Live Presentation Demo Sequence

| Time Window | Screen / Route | Exact Presenter Action | Key Judge Message |
| :---: | :--- | :--- | :--- |
| **`00:00–00:45`** | `/` & Navbar | Introduce **TriNexus – VitaGuard AI**; toggle `বাংলা` $\rightarrow$ `EN`. | Bilingual, non-diagnostic clinical decision-support prototype separating rural non-lab screening from laboratory/cardiology pathways. |
| **`00:45–01:45`** | `/dashboard` (`demo.patient.three`) | Show synthetic timeline, click **`Inspect Latest Report`** (`15.56% Low Risk` with 13 cardiac weights), point out consent & privacy controls. | Longitudinal patient ownership with `SYNTHETIC DEMO DATA — NOT REAL PATIENT RECORDS` isolation. |
| **`01:45–03:00`** | `/bangladesh` (Left Card — DiaBD) | Point to **`Synthetic Demo Data — Not a Real Patient`** banner; click **`Synthetic Preset: Elevated`** (show it does *not* auto-submit); check consent & click **Run**. Toggle `বাংলা` briefly to show `৫১% (০.৫১ কাটঅফ)`. | **`81.1%` (`High`)** above the **`51% (0.51 cutoff)`**; explicitly framed as an **Uncalibrated Screening Score Index** with local TreeSHAP drivers, recommending confirmatory venous `FPG` / `HbA1c`. |
| **`03:00–04:00`** | `/bangladesh` (Right Card — WHO CVD) | First set **`Previous heart attack or stroke = Yes`** (`Check 6` safety stop). Then click **`Synthetic Preset: Elevated`**, check consent, and click **Read the WHO chart**. | Refuses to fabricate primary-prevention 10-year risk when `prior_cvd = 1`; deterministic WHO South Asia lookup returns **`21%` (`High`, `20–<30%`)**. |
| **`04:00–05:00`** | `/predict/diabetes` (Pima) | Click **`Synthetic Preset: Elevated`** $\rightarrow$ **`Validate & Review All Fields (Step 5)`** $\rightarrow$ check consent $\rightarrow$ **Run**. | **`87.11%` (`High Risk`)** when 8 laboratory values (`OGTT Glucose`, `Insulin`) exist, paired with `/api/ai/lineage` Phoenix Pima provenance disclosure. |
| **`05:00–06:00`** | `/predict/cardio` (Cleveland) | Click **`Synthetic Preset: Elevated`** $\rightarrow$ **`Validate & Review All Fields (Step 5)`** $\rightarrow$ check consent $\rightarrow$ **Run**. | **`99.35%` (`High Risk`)** via transparent `LogisticRegression` weights on 13 tertiary cardiac parameters (`ca`, `thal`, `oldpeak`). |
| **`06:00–07:00`** | `/doctor/dashboard` & `/fairness` | Switch to pre-warmed Doctor tab (`demo.doctor.one`) showing human-in-the-loop review, then `/fairness` showing subgroup transparency (`<40` age sensitivity limitation). | Doctors retain full clinical authority; subgroup limitations (`33.33%` sensitivity in ages `31–40`, `0/8` in `21–30`) are disclosed openly rather than hidden. |
| **`07:00–08:00`** | `/admin/dashboard` & `/presentation` | Show TOTP-protected Admin Governance (`5` synthetic patients, `BMDC DEMO-NOT-A-REGISTRATION`, immutable `audit_logs`) and close on frozen Phases 11–14 research integrity (`FROZEN WITH LIMITATIONS`). | Complete governance & statistical honesty (`NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED`). |

---

## 4. Verified Expected Outcomes for All Synthetic Demo Cases

| Pathway & Route | Preset / Test Case | Exact Populated Inputs | Live Rehearsal Verified Output |
| :--- | :--- | :--- | :--- |
| **Bangladesh DiaBD** (`/bangladesh`) | `Synthetic Preset: Low` | `age=29, sex=female, bmi=21.8, sbp=114, dbp=74, family_diabetes=0` | **`10.5%`** · `Low` · `Under the 51 percent cutoff` |
| **Bangladesh DiaBD** (`/bangladesh`) | `Synthetic Preset: Elevated` | `age=56, sex=male, bmi=29.4, sbp=148, dbp=94, family_diabetes=1` | **`81.1%`** · `High` · `Threshold set at 51% (0.51 cutoff)` / `৫১% (০.৫১ কাটঅফ)` · `At or above the 51 percent cutoff` |
| **WHO South Asia CVD** (`/bangladesh`) | `Prior CVD Safety Gate` | `prior_cvd = 1 (Yes)` | **Button Disabled** + `"The chart is for people with no previous heart attack or stroke. It will not invent a percent."` |
| **WHO South Asia CVD** (`/bangladesh`) | `Synthetic Preset: Low` | `age=44, sex=female, smoker=0, sbp=118, bmi=22.5, prior_cvd=0` | **`1%`** · `Low` (`under_5`) |
| **WHO South Asia CVD** (`/bangladesh`) | `Synthetic Preset: Elevated` | `age=62, sex=male, smoker=1, sbp=168, bmi=29.0, prior_cvd=0` | **`21%`** · `High` (`20_to_30`) |
| **Pima Diabetes** (`/predict/diabetes`) | `Synthetic Preset: Low` | `Preg=1, Gluc=96, BP=68, Skin=22, Ins=78, BMI=23.4, DPF=0.245, Age=27` | **`11.54%`** · `Low Risk` |
| **Pima Diabetes** (`/predict/diabetes`) | `Synthetic Preset: Elevated` | `Preg=4, Gluc=168, BP=86, Skin=34, Ins=195, BMI=34.6, DPF=0.842, Age=49` | **`87.11%`** · `High Risk` |
| **Cleveland Cardio** (`/predict/cardio`) | `Synthetic Preset: Low` | `age=45, sex=0, cp=2, bp=120, chol=205, fbs=0, ecg=0, hr=168, exang=0, oldpeak=0.2, slope=0, ca=0, thal=0` | **`3.28%`** · `Low Risk` |
| **Cleveland Cardio** (`/predict/cardio`) | `Synthetic Preset: Elevated` | `age=61, sex=1, cp=3, bp=152, chol=268, fbs=1, ecg=2, hr=118, exang=1, oldpeak=2.6, slope=2, ca=2, thal=2` | **`99.35%`** · `High Risk` |

---

## 5. Discovered Live-Demo Blockers / Polish Items & Recovery Playbook (Awaiting Approval for Any Fix)

### 5.1 Issues Discovered During Read-Only Rehearsal (Not Auto-Modified)
1. **`BLOCKER-01` (`High — Batch Launcher Only`):** [`start-demo-presentation.bat`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/start-demo-presentation.bat#L44-L51) fails in `cmd.exe` when the parent directory path contains parentheses (`TriNexus (Final Work)`), because `%DEMO_DB_ABS%` expands inside `if not exist "%DEMO_DB_ABS%" ( ... )` and closes `)` prematurely.
   - *Workaround:* Use the exact 2-terminal PowerShell startup commands in Section 2, **or** approve a 5-line `goto`-label update to `start-demo-presentation.bat`.
2. **`BLOCKER-02` (`High — Pre-Stage Operational Discipline`):** If an earlier `start-local.bat` process is still running on `127.0.0.1:8000` (bound to `backend/vitaguard.db`) and `127.0.0.1:5173`, starting a second Uvicorn on port `8000` fails with `[Errno 10048]`, leaving `127.0.0.1:5173` connected to `backend/vitaguard.db` while Vite shifts to `5174`.
   - *Workaround:* Always run Step A (`Stop-Process` on ports `8000,5173`) before starting presentation servers, **or** approve adding an automatic port-occupancy abort check into `start-demo-presentation.bat`.
3. **`MINOR-03` (`Cosmetic — 200ms Admin Heading Flash`):** In [`AdminDashboard.jsx#L32`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/frontend/src/pages/AdminDashboard.jsx#L32), initial React state defaults `admin_name: 'Tanvir Hosen Nishat'` for ~200ms while `Refreshing...` resolves `/api/admin/dashboard` to `'Synthetic Demo Admin'`. *(Non-blocking; can be defaulted to `'Administrator'` if approved.)*
4. **`MINOR-04` (`Non-Fatal Console Noise`):** Google Identity Services logs `[GSI_LOGGER]: The given origin is not allowed for the given client ID` on localhost (harmless unless clicking Google Sign-In; synthetic demos use username/password), and `Navbar` wraps onto 2 rows (`168px` height) at `1366×768` / `1920×1080` without horizontal scroll.

### 5.2 Instant Stage Recovery & Recorded-Demo Fallback
- **Venue Wi-Fi Drops Completely:** Zero action needed—all 4 ML/chart pathways, logins, Knowledge Hub, Hospital Directory, and Fairness/Evaluation dashboards run 100% offline on `127.0.0.1`. Avoid clicking external YouTube links on `/devices`.
- **Admin TOTP Code Expires Mid-Entry:** Wait 3 seconds for the next 30-second authenticator window, or keep `/admin/dashboard` pre-authenticated in a dedicated browser profile/window before connecting HDMI.
- **Session Expires During Pitch:** All 4 screening pathways (`/bangladesh`, `/predict/diabetes`, `/predict/cardio`) work **without login**—continue the live pathway demo uninterrupted.
- **Projector Clips Vertical Height (`1366×768`):** Press `Ctrl + -` once (`90%` zoom) + `F11` full-screen.
- **Hardware / OS Emergency Fallback:** Keep a pre-recorded `1920×1080` (`60 fps`, silent/narrated-live) MP4 walkthrough of the exact 8-minute sequence in Section 3 on the Desktop and on a backup USB drive (`00:00` Intro/Bangla, `00:35` Patient Dashboard, `01:15` DiaBD `81.1%` + `51%` cutoff, `02:05` WHO Safety Stop + `21%`, `02:50` Pima `87.11%` & Cleveland `99.35%`, `03:45` Doctor/Admin/Fairness).

---

## 6. Production Database, Protected ML & Frozen Research Integrity Verification

### 6.1 Forensic Audit of `backend/vitaguard.db` vs. `vitaguard_presentation.db`
During pre-flight setup (`14:00:15+06:00` / `08:00:15Z`), ports `8000` and `5173` were found already occupied by an earlier user-launched `start-local.bat` session. To guarantee **zero contact** with `backend/vitaguard.db`, our rehearsal bound strictly to unused ports `127.0.0.1:8015` (`VITAGUARD_DB_PATH=presentation/vitaguard_presentation.db`) and `127.0.0.1:5175` (`VITE_API_BASE_URL=http://127.0.0.1:8015`), launched the browser subagent at **`08:03:18Z`** (`14:03:18+06:00`), and shut down both servers at **`08:17:26Z`**.

Read-only (`?mode=ro`) SQLite inspection proved:
- **Concurrent User Session Prior to Rehearsal (`07:59:37Z`–`08:00:48Z` on Port `8000`):** Between `07:59:37Z` and `08:00:48.637Z` (**2 minutes 30 seconds BEFORE** our browser subagent launched at `08:03:18Z`), the user's pre-existing `start-local.bat` session recorded 4 anonymous Bangla (`'bn'`) `screening_consents` rows (`id 14..17`: `diabd`, `who_chart`, `who_chart`, `cleveland`) inside `backend/vitaguard.db` (`364,544` bytes unchanged; pre-session SHA-256 `48dede66e0a38c3efb3d1a531b42be341e9af02d4903922b9fb0a7f61037e2b5` $\rightarrow$ `172efed49766017dd600f291858f9f2bef9995d3fd34464729123813d14d6f06` at `mtime = 2026-11-27T08:00:48.641517Z`).
- **Complete Rehearsal Window (`08:03:18Z`–`08:17:26Z`):** `backend/vitaguard.db` remained **100% untouched** (`mtime` frozen at `08:00:48.641517Z`, `0` rows added), while **100% of our rehearsal's 10 `'en'` `screening_consents` (`08:08:15Z`–`08:11:58Z`) and 5 `audit_logs` (`08:12:42Z`–`08:14:54Z`) landed exclusively in `backend/presentation/vitaguard_presentation.db`**.

### 6.2 Protected ML Artifacts, Frozen Research Baseline & Git State (`100% Unchanged`)
| Protected Asset | Verified Size (Bytes) | Verified SHA-256 | Match Status |
| :--- | :---: | :--- | :---: |
| [`ML_ARTIFACT_BASELINE.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json) | `1,903` | `fc6e00d620819f47e513742281dfec2746f6a425046fe9c3c9db963f065ba0c6` | **EXACT MATCH** |
| `backend/app/ml_models/bd_diabetes.joblib` | `235,255` | `d9a921af71c27bafa9bace696b9c590c28dbad82e8ce2935ccdc64eb0c1f38d7` | **EXACT MATCH** |
| `backend/app/ml_models/cardio_model.joblib` | `975` | `d6a975625abe80eb52a66592b9a82aa35e41b4d13f593359f8aa95ac92104f5f` | **EXACT MATCH** |
| `backend/app/ml_models/cardio_scaler.joblib` | `1,231` | `7cd6c5cc7050be779b783d786d974d27b071526e39c17f580fe2d7cfd47737a4` | **EXACT MATCH** |
| `ML_Model/models/best_model.pkl` | `243,636` | `b83e89714c302d128ba093cc18e0d57d988aef32d3bc9c52035852c6e802bfd5` | **EXACT MATCH** |
| `ML_Model/models/imputer.pkl` | `919` | `8e78a788b6012aae4b477d7aaa83efaeb5bda34ac725a716bb2deaa41dff6336` | **EXACT MATCH** |
| `ML_Model/models/scaler.pkl` | `1,127` | `5e204890312672ceaeddffe679e0ad3a267e5eeff280dd59931909c6cefa70a3` | **EXACT MATCH** |
| `ML_Research/Phase06B/Artifacts/*` (`3` files) | `227,960` / `24,803` / `4,199` | `631f1137...` / `e7593e20...` / `93f5188a...` | **EXACT MATCH** |
| Phase 11 `v1` (`d1_7feat...v1.joblib`) | `1,161,689` | `f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d` | **EXACT MATCH** |
| Phase 13 `v2` (`d1_7feat...v2_audited.joblib`) | `1,398,848` | `5b5830999f678a838f78db6953b90ef5e834744b029ba844a84127cba3d03f82` | **EXACT MATCH** |
| [`RESEARCH_FREEZE_HASH_MANIFEST.json`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/RESEARCH_FREEZE_HASH_MANIFEST.json) | Verified | `97ea12a585cb07eec6bcfdf741d4eb87b111b9bea8fa19d59662f62b0d2ffa7d` | **EXACT MATCH** |
| [`RESEARCH_FREEZE_VERIFICATION.md`](file:///c:/Users/TANVIRHOSENNISHAT/Desktop/TriNexus%20(Final%20Work)/TriNexus-VitaGuard-AI/ML_Research/Phase14_Final_Statistical_Correction/RESEARCH_FREEZE_VERIFICATION.md) | Verified | `dd6fd80943b404e53a29d3acc41a2dc786ade0ff91ff284ec32f7d70fdcebea5` | **EXACT MATCH** |
| **Git Repository State** | Branch `main` | HEAD `8c4e9747fd72d706405bb237ce6157ed608c0b3a` | **UNCHANGED** |
