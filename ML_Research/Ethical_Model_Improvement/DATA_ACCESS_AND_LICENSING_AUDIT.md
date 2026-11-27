# Data Access, Governance & Licensing Audit (`Section 2` & `Section 10`)

**Audit Date:** `2026-11-26`  
**Compliance Verification:** Zero login portals, credential checks, or access controls were bypassed during this investigation. Zero restricted participant-level microdata files were downloaded, stored, or committed.

---

## 1. Dataset-by-Dataset Legal & Access Matrix

| Dataset | Official Portal & Study ID | Access Tier | Microdata Currently in Repo? | Key Binding License & Data-Use Conditions | Permitted for Academic / Public-Health Research? | Permitted for Commercial Software or Open Redistribution of Microdata? | Human Governance Sign-Off Flag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **1. Bangladesh WHO STEPS 2018** | WHO NCD Microdata Repository (`BGD_2018_STEPS_v01`, Catalog `770`) | **Licensed / Registered Access** (`/auth/login` + formal study request) | **NO** (Only public DDI XML/JSON codebook inspected) | User must formally undertake: **(1)** Acknowledge NIPSOM & WHO (`"This paper uses data from the Bangladesh 2018 STEPS survey, implemented by NIPSOM with the support of the World Health Organization."`); **(2)** **Share any planned publications with WHO prior to publication** (`ncdmonitoring@who.int`); **(3)** **Offer co-authorship of any reports or publications using the survey results to the survey coordinator** (NIPSOM PI); **(4)** **Use the data for non-commercial, not-for-profit public health purposes only**; **(5)** Never redistribute raw microdata. | **YES — Conditional** on researcher registration, formal acceptance of all 4 WHO conditions, and coordinator notification. | **NO** — Commercial use is explicitly prohibited by Condition `(4)`, and shipping trained weights in a commercial app or publishing results without prior WHO sharing & coordinator co-authorship offer violates the DUA. | **`HUMAN LEGAL & PI REVIEW REQUIRED`** before submitting microdata request or publishing competition papers using STEPS results. |
| **2. Bangladesh DHS 2022 (`BDHS 2022`)** | The DHS Program (`FR386`, `BDPR81` Biomarker/Household Member Recode) | **Registered Access** (DHS Program researcher account + project proposal approval) | **NO** (Only public `FR386` methodology & variable specs audited) | **(1)** Use strictly restricted to the approved research project title & registered co-investigators; **(2)** **Zero redistribution** of `.DTA`/`.SAV`/`.CSV` microdata in GitHub repos, Docker images, or competition zip bundles; **(3)** Protect cluster/respondent anonymity; **(4)** Cite NIPORT & ICF (`2024`) and submit resulting publications to DHS. | **YES — Conditional** on DHS Program project approval for non-commercial public-health validation. | **NO** — Raw microdata may never be bundled; commercial model licensing requires separate written clearance. | **`HUMAN PI REGISTRATION REQUIRED`** at `dhsprogram.com`. |
| **3. DiaBD (`Current Baseline`)** | Mendeley Data (`DOI: 10.17632/m8cgwxs9s6`) & *Data in Brief* (`PMC12221696`) | **Open Data** | **YES** (`ML_Research/Phase06B/DiaBD/diabd_raw.csv`, read-only SHA-256 locked) | Published under **CC BY 4.0** attribution (`Prama et al., UIU / CMED Health`). However, original participant informed-consent wording for clinical decision-support redistribution is not included in the repository. | **YES** (with full DOI & author attribution). | **Open research attribution permitted under CC BY 4.0**; clinical medical-device (`SaMD`) deployment remains **`UNVERIFIED`** pending ethics/legal review. | **`RETAIN NON-DIAGNOSTIC RESEARCH STATUS`**. |
| **4. CARRS South Asia Cohort** | NHLBI BioLINCC (`HLB01581717a`) | **Controlled Access** | **NO** | Requires **local IRB/Ethics Board approval** + institutional signing official on NHLBI **Research Materials Distribution Agreement (RMDA)**. | **YES — Only after IRB + RMDA execution**. | **NO**. | **`INSTITUTIONAL IRB + RMDA REQUIRED`**. |

---

## 2. Specific Competition & Open-Source Repository Safeguards

Because **TriNexus — VitaGuard AI** is hosted in a source-controlled software workspace and prepared for engineering/AI competition evaluation:

1. **Git `.gitignore` Quarantine Rule (Mandatory Before Any Approved Download):**
   - If the project PI formally registers and receives approval for `BGD_2018_STEPS_v01` (`bgd2018.dta`) or `BDHS 2022` (`BDPR81FL.DTA`), files must be stored **outside Git tracking** (or in a strictly `.gitignore`-protected read-only folder with SHA-256 verification) — **never committed, pushed, or uploaded in competition source archives**.
2. **WHO STEPS Co-Authorship & Pre-Publication Gate:**
   - Under WHO Condition `(2)` and `(3)`, **even aggregate external validation tables computed from `bgd2018` microdata** trigger the obligation to share planned reports/publications with WHO (`ncdmonitoring@who.int`) prior to external publication and to offer co-authorship to the NIPSOM survey coordinator. Do **not** publish external STEPS microdata results publicly without fulfilling those two clauses.
3. **Non-Commercial Competition Eligibility Check:**
   - Entering VitaGuard AI as a **student / academic / non-profit public-health research prototype** aligns with non-commercial public-health intent, **provided** the team confirms competition rules do not transfer commercial IP licenses over STEPS-derived artifacts. Until human review confirms this, STEPS 2018 must **not** be used to train shipped weights (`external validation only` after DUA approval).
