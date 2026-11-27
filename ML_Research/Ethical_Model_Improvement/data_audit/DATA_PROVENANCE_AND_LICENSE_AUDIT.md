# Data Provenance, Sampling-Frame Discrepancy & License Audit

**Audit Date:** 2026-11-26  
**Auditor Role:** Independent ML Validation & Governance Auditor

---

## 1. DiaBD Provenance & Sampling-Frame Investigation

1. **Published Literature Description**:
   - Dataset descriptor: Prama TT, Rahman MJ, Zaman M, Sarker F, Mamun KA, *"DiaBD: A diabetes dataset for enhanced risk analysis and research in Bangladesh"*, Mendeley Data (`DOI: 10.17632/m8cgwxs9s6`) and *Data in Brief* (Elsevier, PMC12221696).
   - Describes `5,288` records collected through digital community health screening initiatives (Enriched Sastho / CMED Health smart health kits) across **63 unions** in Bangladesh.
2. **Unresolved Repository Discrepancy**:
   - An older internal note (`PHASE06C0_DATASET_INVENTORY.md`) described the file as an urban outpatient survey in a BIRDEM Dhaka/Mymensingh catchment, whereas `ML_Model/evaluation/bd_diabetes_metrics.json` cites the 63-union Mendeley descriptor.
   - **What the CSV Proves & Cannot Prove**: `diabd_raw.csv` has exactly `5,288` rows and `15` columns (`SHA-256: d9f868c9ce8eefe545294156ed1626f60fdb33f507f9ca021fd34fa4b575741a`). Because it contains **no union, district, clinic, date, or collector ID column**, row-level geographic provenance cannot be audited from the CSV alone, nor was a fresh byte-comparison against a live Mendeley download performed inside this sandboxed workspace.
3. **Licensing & Redistribution Status**:
   - Although the *Data in Brief* article and Mendeley page state **CC BY 4.0**, independent legal verification of participant consent scope for commercial/clinical software redistribution has not been completed in this repository. Status remains **`UNVERIFIED`** for public clinical deployment.

---

## 2. Cleveland, Pima, WHO Chart & Pabna Provenance Summary

| Pathway / File | Provenance & Origin | Redistribution / License Status | Governance Constraint |
| --- | --- | --- | --- |
| `dataset/raw/heart_cleveland_upload.csv` | Derived from Robert Detrano et al. (1984), Cleveland Clinic Foundation (`297` complete cases of `303`). | `UNVERIFIED` in repo (commonly distributed via UCI under CC BY 4.0, unverified for this exact CSV upload) | Must be labeled as a 1984 US angiographic referral cohort, never Bangladesh population screening. |
| `ML_Research/Phase06B/Pima/pima_canonical_raw.csv` | NIDDK Phoenix-area Akimel O'odham (Pima) study (`768` women aged `21–81`, Smith et al., 1988). | `UNVERIFIED` | Legacy `87.66%` leaked result in `ML_Model/evaluation/metrics.json` is permanently quarantined. |
| `backend/app/services/bd_cvd_chart.py` | Transcribed cell values (`700` cells) from WHO CVD Risk Chart Working Group (*Lancet Global Health*, 2019) South Asia non-laboratory chart. | `UNVERIFIED` for standalone commercial redistribution | Deterministic table lookup (`ages 40–74`, no prior MI/stroke); never presented as a trained ML model. |
| `ML_Model/evaluation/pabna_external.json` | Metadata summary of a `465`-row public table from Pabna Diabetes Hospital, Bangladesh. | `UNVERIFIED` | Refused for Pima model scoring due to incompatible `glucose` (`5–45`), `skin_thickness` (`29–406 mm`), zero-insulin (`334/465`), and `family_history` (`0–8` count) definitions. |

---

## 3. Governance Rules for External Datasets Identified in Phase 2

- **WHO STEPS (`BGD_2018_STEPS_v01`) & BDHS (`2017–18`, `2022`)**: Both are **Registered-Access** microdata sets. Raw participant-level files **must never be committed to a public GitHub repository** even after researcher approval; only aggregate validation tables, calibration curves, and permitted model parameters (subject to DHS/WHO terms) may be published.
- **CARRS (`HLB01581717a`) & NIHR South Asia Biobank**: **Controlled / Restricted** access requiring formal institutional data-use agreements and ethics board review.
