# Bangladesh Cardiovascular Risk Data Feasibility Report (`Section 5`)

**Status:** `FEASIBILITY & ENDPOINT AUDIT — NO 10-YEAR EVENT MODEL TRAINED ON CROSS-SECTIONAL DATA`  
**Pathway Protection:** Production Cleveland referral model (`cardio_model.joblib`) and deterministic WHO South Asia CVD chart (`bd_cvd_chart.py`, `700` cells, ages `40–74`) remain **100% untouched**.

---

## 1. Audit of Cardiovascular Variables in `STEPS 2018` vs. `BDHS 2022`

| CVD-Relevant Variable | `WHO STEPS 2018` (`BGD_2018_STEPS_v01`) | `BDHS 2022` (`FR386`) | Valid Use Case |
| --- | --- | --- | --- |
| **10-Year Incident Fatal/Non-Fatal MI or Stroke (Prospective Follow-Up)** | **NOT AVAILABLE (`Cross-sectional survey`)** | **NOT AVAILABLE (`Cross-sectional survey`)** | **BLOCKS training a 10-year CVD event prediction model on either dataset.** |
| **Self-Reported Prior CVD History (`h17`)** | `h17`: *"Have you ever had a heart attack or chest pain from heart disease (angina) or a stroke?"* — `1:yes (859 / 8,185 = 10.49% unweighted)`, `2:no (7,326)` | **NOT COLLECTED** | Descriptive survivor prevalence & secondary-prevention treatment-gap audit (`h18` aspirin, `h19` statins) **only**. |
| **Seated Automated Blood Pressure & Meds** | `m4a–m6b` (3 readings) + `m7` (`834` on BP meds) | `UA-767F/FAC` (3 readings) + antihypertensive med flag | Hypertension screening & risk-factor clustering. |
| **Anthropometrics (`BMI`, `Waist`, `Hip`)** | `m11` height, `m12` weight, **`m14` waist (`8,018`)**, **`m15` hip (`8,018`)** | Height & weight (`BMI`) in `18+` biomarker subsample (**no waist/hip**) | Central vs. general obesity cardiometabolic profiling (STEPS). |
| **Tobacco (`Smoked` & `Smokeless`)** | **`t1` current smoking (`1,923`)** + **`t12` smokeless tobacco (`2,622`: zarda/gul/sadapata)** | Partial (`IR`/`MR` age-restricted; incomplete for older `50–80` biomarker adults) | Crucial Bangladesh-specific vascular risk factor (WHO chart only counts smoked tobacco!). |
| **Venous Lipid Profile (`TC, TG, HDL, LDL`)** | **`b8` TC, `b16` TG, `b17` HDL (`n = 7,199`)**, `ldl` (`mask when b16 > 400`), `h19` statins (`172`) | **NOT COLLECTED** | Enables **WHO South Asia Lab-Based vs. Non-Lab Risk Concordance Study** in STEPS (`ages 40–69`). |
| **Venous / Capillary Fasting Glucose** | `b5` venous FPG (`n = 7,057`, `mg/dL`) + `h8/h9` meds | Capillary plasma-equiv FPG (`~13,760` tested, `mmol/L`) + meds | Co-morbid diabetes + hypertension vascular burden mapping. |

---

## 2. Why `STEPS 2018` Variable `h17` MUST NEVER Be Used to Train a Primary-Care CVD Risk Model

Training a classifier to predict `h17 == 1` (`859` affirmative responses in `bgd2018`) and calling it a "cardiovascular risk prediction model" would commit **four severe epidemiological errors**:

1. **Incidence–Prevalence (Neyman / Survivor) Bias:** Fatal myocardial infarctions and fatal strokes—which represent a large fraction of first CVD events in rural Bangladesh—are systematically absent from a household cross-sectional survey.
2. **Non-Specific Angina / Chest-Wall Pain Misclassification:** Unadjudicated self-report of *"chest pain from heart disease"* in community questionnaires (`10.49%` unweighted `h17 == 1`, an unusually high figure for a mean age of `39.1` years!) frequently captures non-cardiac musculoskeletal, gastroesophageal, or anxiety-related chest pain alongside true ischemic heart disease.
3. **Post-Event Reverse Causation (Treatment & Behavior Inversion):** Survivors with `h17 == 1` are disproportionately prescribed antihypertensives (`m7`), aspirin (`h18 = 223`), and statins (`h19 = 172`) and advised to quit smoking (`h20a`) and reduce salt/fat (`h20b, h20d`). A cross-sectional ML model trained on `h17` can perversely learn that lower untreated cholesterol or smoking cessation "predicts" heart disease!
4. **Incompatibility With WHO 10-Year Primary-Prevention Semantics:** VitaGuard AI's Pathway C (`WHO South Asia CVD Lookup`) estimates **10-year incident first fatal/non-fatal MI or stroke among adults FREE of prior MI/stroke (`h17 == 2`)** — the exact opposite population from `h17 == 1`.

---

## 3. Scientifically Defensible Cardiovascular Research Studies Using Verified Datasets

Because compatible prospective 10-year event labels are **absent** in `DiaBD`, `STEPS 2018`, and `BDHS 2022`:

1. **Permitted Study C1 — Bangladesh Cross-Sectional Cardiometabolic Risk-Factor & WHO Chart Concordance Study (`STEPS 2018`, Ages `40–69`, `h17 == 2`):**
   - Strictly named a **Cardiovascular Risk-Factor Assessment & Chart Concordance Research Study** (never an event-prediction validation).
   - Quantifies survey-weighted (`wstep3`) agreement in Bangladeshi adults aged `40–69` (`free of prior MI/stroke, h17 == 2`) between:
     - VitaGuard's existing **WHO South Asia Non-Laboratory Chart** (`age, sex, t1 smoking, SBP, BMI`), and
     - The published **WHO South Asia Laboratory-Based Chart** (`age, sex, t1 smoking, SBP, b5/h8 diabetes, b8 total cholesterol`), measuring how often omitting diabetes and dyslipidemia (`low HDL mean = 38.2 mg/dL`, `high TG mean = 146.6 mg/dL` in STEPS!) reclassifies Bangladeshi adults across `<5%`, `5–<10%`, `10–<20%`, and `>=20%` risk strata.
   - Audits the **Secondary-Prevention Statin/Aspirin Gap** among the `859` respondents with `h17 == 1` (descriptive public-health insight only).
2. **Permitted Study C2 — Longitudinal South Asian Event Model (`External Controlled Cohort Required`):**
   - Training an actual **10-year incident CVD event model** without fluoroscopy/thallium requires controlled access to a **longitudinal South Asian cohort with adjudicated incident MI/stroke/CVD death** — specifically **`CARRS` (`NHLBI BioLINCC HLB01581717a`)** or **`NIHR South Asia Biobank` (`GHRU-South Asia` Bangladesh sites)**, recalibrated to Bangladesh baseline risk-factor distributions from `STEPS 2018` (`see cardiovascular/PRIMARY_CARE_CVD_RESEARCH_PLAN.md`).
