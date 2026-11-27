# Bangladesh Dataset Integration & Model Effectiveness Research Strategy (`Section 11.1`)

**Program:** TriNexus — VitaGuard AI (`ML_Research/Ethical_Model_Improvement/`)  
**Governance Boundary:** `STRICT_READ_ONLY` on all production ML models, thresholds, APIs, frontend, and `backend/vitaguard.db`. Zero commits/pushes; zero unauthorized microdata downloads.

---

## 1. Core Scientific Thesis: Why Quality, Compatibility & Validation Beat Row Count

Adding rows from mismatched hospital convenience tables (`Sylhet n=520`, `Pabna n=465`) or naively pooling heterogeneous surveys degrades calibration, introduces target/incorporation bias, and destroys valid external validation. Improving VitaGuard AI's real-world effectiveness in Bangladesh requires answering **three sequential questions in strict order**:

1. **External Generalization First (`Experiments B & C` before any pooling):** Does our existing non-laboratory DiaBD screening concept (`age, sex, BMI, SBP, DBP, pulse_pressure, high_bp` — harmonized to 7 features because neither STEPS 2018 nor BDHS 2022 collected `family_diabetes`) maintain discrimination (`ROC-AUC`, `PR-AUC`, `Sensitivity`) and how severely does its calibration intercept shift across:
   - **Geographic/Sampling-Frame External Validation (`Experiment B`):** Nationally representative **WHO Bangladesh STEPS 2018 (`BGD_2018_STEPS_v01`, `n = 8,185` total / `n = 7,057` venous FPG, ages `18–69`, `495` PSUs across all `8` divisions)**, and
   - **Temporal External Validation (`Experiment C`):** Nationally representative **Bangladesh DHS 2022 (`FR386`, `~13,760` biomarker-tested adults aged `18+` across `674` clusters, collected `4.5` years later under higher diabetes prevalence)**?
2. **Feature Signal Expansion Second (`Experiment D1-Extended` on STEPS 2018):** Because all 8 non-lab model families plateaued at `ROC-AUC ≈ 0.72` and `PR-AUC ≈ 0.15` on DiaBD (`with 21–30 sensitivity = 0/8` and `31–40 sensitivity = 37.8%`), does adding measured **Waist Circumference (`m14`)**, **Waist-to-Height Ratio (`m14/m11`)**, **Smokeless Tobacco (`t12`: zarda/gul/sadapata)**, **Smoked Tobacco (`t1`)**, and **GPAQ Physical Activity (`p1–p16b`)** in `STEPS 2018` produce a statistically meaningful paired `ΔPR-AUC >= +0.010` and higher young-adult sensitivity?
3. **Domain-Aware Pooled Development Last (`Experiment D` — Only If Justified):** Only if `DiaBD`, `STEPS 2018`, and `BDHS 2022` show compatible predictor-outcome relationships without destructive label/measurement shift may a **source-indicator, PSU-cluster-grouped** development study be run — while permanently holding out **one entire untouched survey** (`preferably BDHS 2022` as temporal holdout) so external validation is never sacrificed!

---

## 2. Four-Pathway Architecture Preservation Plan

| Existing VitaGuard Pathway | Impact of Bangladesh Dataset Research Program | Production Change? |
| --- | --- | --- |
| **1. DiaBD Non-Lab Diabetes (`bd_diabetes.joblib`, cutoff `0.51`)** | Evaluated internally via `7-feature` vs `8-feature` harmonization (`bangladesh_7f_vs_8f_harmonization_ablation.csv`) and `10-year` age bands (`diabd_fine_grained_age_subgroup_audit.csv`); targeted for frozen external validation on `STEPS 2018` & `BDHS 2022` once DUAs are approved. | **NONE (`Uncalibrated Screening Index` preserved)** |
| **2. Pima Historical Diabetes (`best_model.pkl`)** | Kept strictly quarantined from Bangladesh population claims (`leaked 87.66%` blocked; `Pabna` refused). | **NONE** |
| **3. Cleveland Referral CVD (`cardio_model.joblib`)** | Kept strictly as a historical 1984 US catheterization benchmark; never mixed with `STEPS` or `BDHS` data. | **NONE** |
| **4. WHO South Asia CVD Lookup (`bd_cvd_chart.py`)** | Preserved as a deterministic `700`-cell chart (`ages 40–74`); `STEPS 2018` (`m11/m12, m5a/m6a, t1, b8, b5`) can quantify population risk-band distributions descriptively (`CVD_DATA_FEASIBILITY_REPORT.md`). | **NONE** |

---

## 3. Staged Execution Roadmap & Anti-Leakage Firewalls

```
STAGE 0 (Completed in Repo): Production SHA-256 Lock + Official Codebook & Protocol Audits
   ├── Verified 0/425 STEPS 2018 vars & 0 BDHS 2022 vars contain `family_diabetes`
   └── Verified DiaBD 7-Feature Harmonized Schema (`D1-7F`) matches 8-Feature (`ΔPR-AUC = +0.0006`)

STAGE 1 (Human Governance Gate — Required Next):
   ├── Submit WHO NCD Microdata Licensed Request (`BGD_2018_STEPS_v01`, non-commercial + WHO review + coordinator co-authorship terms)
   └── Submit DHS Program Registered Project Request (`BDHS 2022` `BDPR81FL`, non-redistribution terms)

STAGE 2 (Untouched External Validations — Zero Refitting or Threshold Tuning!):
   ├── Experiment B: Score frozen `D1-7F` on STEPS 2018 (`ages 21–69`, `Label L1` undiagnosed & `Label L2` prevalent, `wstep3` + `psu` bootstrap)
   └── Experiment C: Score frozen `D1-7F` on BDHS 2022 (`ages 21–80`, `Label L1` & `Label L2`, biomarker weights + `hv001` cluster bootstrap)

STAGE 3 (Separate Bangladesh Research Pathways — Never Overwriting External Benchmarks):
   ├── Experiment D1-Extended (STEPS 2018 `StratifiedGroupKFold` by `psu`): Test `+ waist (m14) + WHtR + smokeless tobacco (t12) + GPAQ`
   ├── Experiment D2-Lipid (STEPS 2018 Separate Pathway): Test `Tier-1 + TG (b16) + HDL (b17)` predicting `Label L1` (never `b5 -> b5` tautology!)
   └── Experiment D-Pooled (Conditional): Train on `DiaBD + STEPS 2018` (`7F`), validate temporally on **untouched `BDHS 2022`**
```
