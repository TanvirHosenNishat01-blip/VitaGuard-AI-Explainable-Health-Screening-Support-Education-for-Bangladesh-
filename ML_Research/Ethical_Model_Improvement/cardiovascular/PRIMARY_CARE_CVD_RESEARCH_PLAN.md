# Primary-Care Non-Fluoroscopy Cardiovascular Risk Research Plan (`PART 7`)

**Status:** `RESEARCH ROADMAP — NO INVENTED ENDPOINTS — CLEVELAND & WHO PATHWAYS UNCHANGED`

---

## 1. Problem Statement: Why Bangladesh Needs a Distinct Primary-Care CVD Pathway

VitaGuard AI currently exposes two strictly separated cardiovascular tools:
1. **Cleveland Historical Referral Model (`LogisticRegression`, `n = 297`)**: Predicts angiographic coronary stenosis (`>= 50%`) using `13` variables that include specialist hospital workups (`ca` = major vessels colored by fluoroscopy, `thal` = thallium scintigraphy defect, `oldpeak` & `slope` & `exang` & `thalach` from treadmill exercise ECG). Unavailable in community clinics and biased toward `46.1%` referral prevalence.
2. **WHO South Asia Non-Laboratory CVD Chart (`700` deterministic cells)**: Uses `age`, `sex`, `smoking`, `systolic_bp`, and `bmi` to return published 10-year fatal/non-fatal MI or stroke risk bands—**but** strictly covers **ages `40–74` only**, does not incorporate diabetes status (because the non-lab WHO chart omits diabetes, whereas the lab-based WHO chart includes diabetes + total cholesterol), and cannot be extrapolated to adults aged `25–39` who experience premature South Asian coronary events.

---

## 2. Scientific Rules Against Shortcut Modeling

1. **Do NOT train an ML model on the 700 WHO chart cells**: Fitting XGBoost or a neural network to `bd_cvd_chart.py` cells merely curve-fits a deterministic lookup table without adding a single real patient event.
2. **Do NOT strip fluoroscopy/thallium from Cleveland and call it a Bangladesh community model**: As quantified in `CLEVELAND_GENERALIZATION_LIMITATIONS.md`, even if reduced to 5 routine variables (`age`, `sex`, `trestbps`, `chol`, `fbs`), the outcome remains **1984 US catheterization-lab stenosis** (`46%` base rate), which severely over-predicts absolute risk in primary care.
3. **Do NOT use cross-sectional `cardiovascular_disease` self-report in DiaBD as an incident risk endpoint**: Cross-sectional prevalent CVD suffers survival bias (fatal MIs/strokes are absent) and reverse causation (post-MI patients are on statins/antihypertensives that lower SBP and cholesterol).

---

## 3. Proposed Non-Fluoroscopy Primary-Care Architecture (Research Roadmap)

### 3.1 Defensible Clinical Endpoint
- **Primary Endpoint**: **10-year (or 5-year) incident first fatal or non-fatal Major Adverse Cardiovascular Event (MACE)** — comprising adjudicated myocardial infarction (ICD-10 `I21–I22`), fatal coronary heart disease (`I20–I25`), or fatal/non-fatal stroke (`I60–I69`), among adults free of baseline established CVD.

### 3.2 Realistic Bangladesh Primary-Care Feature Tiers
- **Office / Non-Laboratory Primary-Care Model**:
  - `age` (target validated span: `30–74` years, extending below 40 only if prospective cohort events in `30–39` meet minimum event-per-variable `EPV >= 20` criteria)
  - `sex`
  - `current_tobacco_use` (both **smoked tobacco [bidi/cigarette]** AND **smokeless tobacco [jorda/gul/sada pata]**, which is highly prevalent among Bangladeshi women and missed by Western smoking-only flags!)
  - `systolic_bp` (mean of 2nd and 3rd seated automated upper-arm readings)
  - `antihypertensive_medication_use` (`0/1` — critical because treated SBP `130 mmHg` carries higher residual vascular risk than untreated `130 mmHg`)
  - `waist_to_height_ratio` (or `bmi`)
  - `established_diabetes` (verified via FPG/HbA1c/Rx where known)
- **Optional Point-of-Care Lipid Extension**:
  - Adds `non_hdl_cholesterol` (`total_cholesterol - hdl_cholesterol`, which does **not** require fasting!).

### 3.3 Candidate Longitudinal Cohorts for Development & Recalibration
1. **Model Derivation / South Asian Survival Equation**: Request controlled research access to **CARRS (`NHLBI BioLINCC HLB01581717a`, `n > 30,000` South Asian adults aged `20+` with longitudinal CVD/mortality follow-up)** or collaborate with **NIHR South Asia Biobank (`GHRU-South Asia` Bangladesh sites)** using Fine–Gray competing-risks / Cox proportional-hazards modeling.
2. **Bangladesh Population Recalibration**: Recalibrate baseline survival $S_0(10)$ and risk-factor means using nationally weighted risk-factor distributions from **`WHO Bangladesh STEPS 2018 (BGD_2018_STEPS_v01)`** and national age-sex-specific IHD/stroke mortality rates (following the exact WHO CVD Risk Chart Working Group / Globorisk recalibration methodology), followed by prospective cohort validation before any clinical deployment.
