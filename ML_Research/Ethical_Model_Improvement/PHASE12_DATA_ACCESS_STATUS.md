# Phase 12 — Data Access Gate & Governance Status Report (`Section 3`)

**Audit Date:** `2026-11-26`  
**Verification Script:** `scripts/phase12_audit_and_deliverables_runner.py`  
**Compliance Status:** `ZERO_LOGINS_BYPASSED_ZERO_SYNTHETIC_DATA_SUBSTITUTED`

---

## 1. Automated Workspace Microdata Scan

Before attempting any external model execution, we performed an automated recursive scan across the workspace (`ROOT.rglob`) and `ML_Research/Ethical_Model_Improvement/external_microdata_readonly/` for authorized participant-level files:

| Target Survey | Official Reference ID | Expected Microdata File Pattern | Files Found in Workspace | Access Gate Status |
| --- | --- | --- | ---: | --- |
| **Bangladesh WHO STEPS 2018** | `BGD_2018_STEPS_v01` (Catalog `770`) | `*bgd2018*.dta`, `*bgd2018*.sav`, `*bgd2018*.csv` | **`0`** | **`NOT EXECUTED — ACCESS PENDING`** (`Blocked behind WHO NCD Microdata Repository login & Licensed Access Undertaking`) |
| **Bangladesh DHS 2022 (`BDHS 2022`)** | `FR386` / `BDPR81FL` (Household Member / Biomarker Recode) | `*BDPR81*.DTA`, `*BDPR81*.sav`, `*BDPR81*.csv` | **`0`** | **`NOT EXECUTED — ACCESS PENDING`** (`Blocked behind The DHS Program registered researcher login & approved project request`) |

### What Data WERE Actually Accessed in Phase 11–12
1. **In-Repository Datasets (Read-Only, SHA-256 Verified):**
   - `ML_Research/Phase06B/DiaBD/diabd_raw.csv` (`5,288` raw -> `5,119` clean rows; `4,095` training partition / `1,024` locked test partition, `SHA-256: d9f868c9ce8eefe545294156ed1626f60fdb33f507f9ca021fd34fa4b575741a`).
   - `dataset/raw/heart_cleveland_upload.csv` (`297` rows), `ML_Research/Phase06B/Pima/pima_canonical_raw.csv` (`768` rows), and `ML_Model/evaluation/pabna_external.json` (`465`-row summary).
2. **Official Public Metadata & Codebooks (Unauthenticated HTTP 200 Public Documentation Only):**
   - **WHO NCD Microdata Repository Catalog `770` Public DDI XML & JSON:** `DDI_BGD_2018_STEPS_v01_M` (`826,894` bytes, documenting all **`425` variable definitions, question literals, valid/missing counts, min/max/mean summary statistics, and category frequencies** for the `8,185` STEPS 2018 participants — **zero participant-level rows**).
   - **NIPORT & ICF (January 2024) Public Final Report `FR386.pdf`:** *Bangladesh Demographic and Health Survey 2022 Final Report* (`Chapter 1` survey design & `Chapter 14` *"Blood Pressure and Diabetes"*, documenting the `674` completed clusters, `30,018` interviewed households, and the biomarker subsample of `7,727` eligible women `18+` and `6,253` eligible men `18+`).

---

## 2. Mandatory Legal & Ethical Undertakings Required Before Microdata Download

### A. WHO Bangladesh STEPS 2018 (`BGD_2018_STEPS_v01`)
Per the official WHO `DDI_BGD_2018_STEPS_v01_M` `Access Conditions` block (`lines 146–155` of the public catalog), downloading or using `bgd2018` microdata requires a human investigator to log in at `https://extranet.who.int/ncdsmicrodata/index.php/catalog/770/get-microdata` and formally accept four binding conditions:
1. **Source Acknowledgement:** Cite the survey report and acknowledge NIPSOM and WHO using the mandatory formula: *"This paper uses data from the Bangladesh 2018 STEPS survey, implemented by the National Institute of Preventive and Social Medicine (NIPSOM) with the support of the World Health Organization."*
2. **Pre-Publication WHO Review:** Share any planned publications or public reports with the WHO NCD Surveillance Team (`ncdmonitoring@who.int`) **prior to publication**.
3. **Survey Coordinator Co-Authorship Offer:** Offer co-authorship of any reports or publications using the survey results to the **coordinator of the survey** (NIPSOM Principal Investigator).
4. **Strict Non-Commercial Restriction:** Use the microdata **strictly for non-commercial, not-for-profit public-health purposes only**, with zero redistribution of participant-level records.

### B. Bangladesh DHS 2022 (`BDHS 2022`)
Downloading `BDPR81FL.DTA` from `https://dhsprogram.com/data/` requires:
1. Formal researcher registration and written project-description approval from **The DHS Program**.
2. Strict scoping of analysis to the approved public-health research question.
3. Absolute prohibition on committing, bundling, or redistributing `.DTA`/`.SAV`/`.CSV` microdata files in public Git repositories or software archives.

---

## 3. Anti-Fabrication Enforcement

In compliance with Section 3 & Section 12:
- **Zero synthetic or simulated rows** were generated to mimic `STEPS 2018` or `BDHS 2022`.
- All external microdata evaluation outputs (`STEPS_EXTERNAL_VALIDATION_RESULTS.md`, `BDHS_TEMPORAL_VALIDATION_RESULTS.md`, `WAIST_FEATURE_ABLATION_REPORT.md`, and the external rows of `EXTERNAL_VALIDATION_METRICS.csv`) are explicitly marked **`NOT EXECUTED — ACCESS PENDING`**.
