# PHASE 13 — EXTERNAL VALIDATION READINESS & GOVERNANCE AUDIT

**Project:** TriNexus — VitaGuard AI (Bangladesh Diabetes & Cardiovascular Risk Screening Research)  
**Phase:** Phase 13 — Final Scientific Integrity, Implementation Verification & Reproducibility Audit  
**Isolation Directory:** `ML_Research/Phase13_Final_Audit/`  
**External Microdata Execution Status:** **`BLOCKED_PENDING_AUTHORIZED_MICRODATA` (Zero Unauthorized Data Downloaded or Fabricated)**

---

## 1. Real Data Access Audit (WHO STEPS 2018 & DHS BDHS 2022)

A complete local filesystem and workspace inspection was executed across the repository and scratch directories.

| Dataset / Asset | Study ID / Catalog Reference | Public Documentation / Codebook Locally Verified? | Participant-Level Microdata Locally Present? | Legal & Governance Status | Phase 13 Execution Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WHO STEPS 2018 Bangladesh** | `BGD_2018_STEPS_v01` (NCD Microdata Repository Catalog ID `772`, `bgd2018`) | **YES** — Official 425-variable WHO DDI XML metadata codebook (`bgd_2018_steps_ddi.xml`, `833,893` bytes) verified. | **NO (`0` participant rows)** — No `.csv`, `.dta`, `.sav`, or `.rds` microdata file exists locally. | **Licensed Data (` Licensed Access Undertaking `):** Requires formal WHO NCD Microdata Repository approval, non-commercial use undertaking, mandatory study acknowledgment, and country survey coordinator consultation/co-authorship consideration. | **`BLOCKED_PENDING_AUTHORIZED_MICRODATA`** |
| **Bangladesh DHS 2022 (BDHS 2022)** | `BD_2022_DHS_03042025_919` (`BDPR81FL`, `BDIR81FL`, `BDMR81FL`) | **YES** — Official NIPORT / ICF Final Report (`FR386.pdf`, Chapter 14 NCD & Biomarker module) verified. | **NO (`0` participant rows)** — No `.DTA`, `.SAV`, or `.CSV` recode files exist locally. | **Registered Research Access:** Requires approved DHS Program project registration (`dhsprogram.com`) with explicit Biomarker/Household Recode authorization and project-bound non-redistribution agreement. | **`BLOCKED_PENDING_AUTHORIZED_MICRODATA`** |
| **DiaBD Bangladesh Community Cohort** | Mendeley Data (`DOI: 10.17632/m8cgwxs9s6`, `CC BY 4.0`) | **YES** — Public schema and provenance verified. | **YES (`5,288` raw rows; `5,119` cleaned rows)** — `ML_Research/Phase06B/DiaBD/diabd_raw.csv` (`286,998` bytes, SHA-256 `d9f868c9ce8eefe545294156ed1626f60fdb33f507f9ca021fd34fa4b575741a`). | **Open Access (`CC BY 4.0`)** — Permitted for internal cross-validation and model development. | **`EXECUTED_INTERNAL_DIABD_OOF_ONLY`** |

> [!IMPORTANT]
> **Strict Scientific Integrity Confirmation:**
> 1. No restricted participant-level data from WHO STEPS 2018 or BDHS 2022 were downloaded without authorization, simulated, reconstructed from published tables, or fabricated.
> 2. All internal DiaBD out-of-fold (`n = 4,095`) and locked-test (`n = 1,024`) metrics are explicitly labeled as **Internal DiaBD Cross-Validation / Locked Holdout Evaluations** and are **never** presented as external validation on STEPS 2018 or BDHS 2022.

---

## 2. Deterministic Readiness Checklist for Immediate Execution Once Authorized Microdata Arrive

All preprocessing, sentinel filtering, unit conversion, and scoring pipelines have been audited and verified against the official 425-variable WHO STEPS 2018 DDI XML (`bgd_2018_steps_ddi.xml`) and BDHS 2022 recode specifications:

1. **Exact Frozen Research Artifacts Ready for Zero-Refit External Scoring:**
   - **Phase 11 Frozen v1 Artifact (Immutable Baseline):**  
     `ML_Research/Ethical_Model_Improvement/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`  
     (`1,161,689` bytes, SHA-256: `f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d`)
   - **Phase 13 Audited v2 Artifact (Research-Only Dual Uncalibrated + Fold-Local Dynamic `scale_pos_weight` Calibrated Bundle):**  
     `ML_Research/Phase13_Final_Audit/models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib`
2. **Exact 7-Feature Harmonized Schema & Order:**
   - `["age", "sex", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure", "high_bp"]`
3. **Deterministic Variable Mapping for WHO STEPS 2018 (`BGD_2018_STEPS_v01`):**
   - **Pregnancy Exclusion:** Drop rows where `m8 == 1` (`"Are you pregnant? Yes"`).
   - **Sentinel Missing-Code Filtering:** Convert WHO numeric sentinel codes (`>= 777`, including `777`, `888`, `999`, `888.8`, `999.9`) in `m5a`, `m5b`, `m6a`, `m6b`, `m11`, `m12`, `m14`, `b5` to `NaN` prior to arithmetic transformation.
   - **Feature Transformations:**
     - `age`: `age` (years; primary overlap evaluation on `21 <= age <= 69`, separate extrapolation evaluation on `18 <= age <= 20`).
     - `sex`: `sex` mapped as `Female -> 0`, `Male -> 1`.
     - `bmi`: `m12 / ((m11 / 100.0) ** 2)` (weight in `kg` divided by squared height in `m`).
     - `systolic_bp`: `0.5 * (m5a + m6a)` (mean of Reading 2 and Reading 3 in `mmHg`; fallback to `m4a` only if `m6a` is missing).
     - `diastolic_bp`: `0.5 * (m5b + m6b)` (mean of Reading 2 and Reading 3 in `mmHg`; fallback to `m4b` only if `m6b` is missing).
     - `pulse_pressure`: `systolic_bp - diastolic_bp`.
     - `high_bp`: `int((systolic_bp >= 140) or (diastolic_bp >= 90))`.
   - **Target Labels (`L1` and `L2`):**
     - `Label L1` (Undiagnosed 12h-Fasting Hyperglycaemia): `b1 == 2` AND `h7a != 1` AND `h8 != 1` AND `h9 != 1` AND `b6 != 1` AND `b5 >= 126.0` (`mg/dL`).
     - `Label L2` (Prevalent Total Diabetes): `((b1 == 2) & (b5 >= 126.0)) | (h7a == 1) | (h8 == 1) | (h9 == 1) | (b6 == 1)`.
   - **Complex Survey Weighting:** Report both unweighted sample metrics and Taylor-linearized / PSU-cluster bootstrap (`psu`, `stratum`, `wstep3`) weighted metrics.
4. **Deterministic Variable Mapping for BDHS 2022 (`BDPR81FL` Biomarker Subsample):**
   - Filter to de facto adult biomarker subsample (`age >= 18`, non-pregnant women, valid fasting plasma-equivalent glucose and 3-reading LifeSource UA-767 Plus blood pressure averages), construct the identical 7 features, and evaluate on both `T1` (undiagnosed fasting hyperglycaemia `FPG >= 7.0 mmol/L`) and `T2` (prevalent diabetes `FPG >= 7.0 mmol/L` or prior diagnosis/medication) using DHS biomarker sample weights (`hv005 / 1e6`, `hv021` PSU, `hv022` strata).
