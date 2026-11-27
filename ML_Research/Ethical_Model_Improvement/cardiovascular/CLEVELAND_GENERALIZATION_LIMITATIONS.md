# Cleveland Cardiovascular Pathway: Generalization Limitations & Non-Fluoroscopy Ablation Audit

**Pathway Audited:** Pathway B — Historical Cleveland Catheterization Referral Model (`backend/app/ml_models/cardio_model.joblib`, `cardio_scaler.joblib`)  
**Governance Rule:** Production artifacts (`cardio_model.joblib` SHA-256 `d6a975625abe80eb52a66592b9a82aa35e41b4d13f593359f8aa95ac92104f5f`, `cardio_scaler.joblib` SHA-256 `7cd6c5cc7050be779b783d786d974d27b071526e39c17f580fe2d7cfd47737a4`) remain strictly untouched and separate from Pathway A (`DiaBD`) and Pathway C (`WHO South Asia CVD Lookup`).

---

## 1. Cohort Provenance & Spectrum Bias

| Dimension | Historical Cleveland Referral Cohort (1984) | Bangladesh Community / Primary-Care Reality | Generalization Impact |
| --- | --- | --- | --- |
| **Sample Size** | `297` clean records (`237` train / `60` locked test) | Tens of millions of adults across urban/rural divisions | `n = 60` test set yields wide binomial uncertainty even at high point accuracy |
| **Clinical Setting** | Tertiary cardiology catheterization lab referral (Ohio, USA, 1981–1984) | Upazila Health Complex / Community Clinic / urban outpatient triage | Severe **referral spectrum bias**: pre-selected symptomatic chest-pain patients |
| **Outcome Definition** | Angiographic coronary artery diameter narrowing `>= 50%` | 10-year incident MI / stroke / CVD mortality (primary care) | Cross-sectional angiographic stenosis is not equivalent to 10-year primary-prevention CVD risk |
| **Outcome Prevalence** | **`46.67%`** (`28 / 60` positives in locked test; `46.0%` overall) | ~`4%–10%` 10-year major CVD risk in general adult community | Unadjusted `class_weight='balanced'` posterior probabilities wildly overestimate community risk |
| **Age Distribution** | Ages `29–77` (predominantly middle-aged/older US men) | Young demographic structure in Bangladesh with South Asian early-onset cardiometabolic phenotype | Unvalidated for South Asian visceral adiposity and tobacco/smokeless-tobacco (`zarda`/`gul`) patterns |

---

## 2. Locked-Test Uncertainty Audit (`n = 60` — Verification Only)

Reproduced exactly from `dataset/raw/heart_cleveland_upload.csv` (`random_state = 42`, stratified 80/20 split, zero refitting):

- **Confusion Matrix:** `TN = 32`, `FP = 0`, `FN = 5`, `TP = 23` (`28` positives, `32` negatives; majority-class accuracy baseline `53.33%`).
- **Accuracy:** `91.67%` (Wilson 95% CI: **`81.93%–96.39%`**).
- **Sensitivity / Recall:** `82.14%` (`23 / 28`; Wilson 95% CI: **`64.41%–92.12%`** — `5` angiographic positives missed).
- **Specificity:** `100.00%` (`32 / 32`; Wilson 95% CI: **`89.28%–100.00%`** — sample-size-limited; true population specificity is not `100%`).
- **Precision / PPV:** `100.00%` (Wilson 95% CI: **`85.69%–100.00%`** at `46.67%` referral prevalence).
- **NPV:** `86.49%` (Wilson 95% CI: **`72.02%–94.09%`**).
- **ROC-AUC:** `0.9542` (Stratified bootstrap 95% CI: **`0.8940–0.9978`**).
- **PR-AUC (Average Precision):** `0.9626` (Stratified bootstrap 95% CI: **`0.9173–0.9975`**; Trapezoidal PR-AUC `0.9621`).
- **Brier Score:** `0.0797` (research probability estimate within a `46.67%` prevalence catheterization cohort — **not** a calibrated individual probability for Bangladesh community screening).

### Bayes' Theorem Prevalence-Shift Demonstration
Even if sensitivity (`82.14%`) and a realistic upper-bound specificity (`95.0%` near the Wilson interval midpoint) held unchanged in a Bangladesh primary-care population with **`5.0%`** true coronary disease prevalence:
$$\text{PPV}_{\text{community}} = \frac{0.8214 \times 0.05}{0.8214 \times 0.05 + (1 - 0.95) \times 0.95} = \frac{0.04107}{0.08857} \approx 46.37\%$$
And if specificity drifted to `85.0%` under primary-care symptom noise, community PPV would fall to **`22.4%`**. Thus, Cleveland's `100%` locked-test PPV is an artifact of **`n = 32` negatives** and **`46.67%` catheterization referral prevalence**, never a community screening benchmark.

---

## 3. Training-Partition (`n = 237`) Specialist-Feature Dependency Ablation

To quantify how heavily Pathway B relies on hospital-only cardiac workup variables unavailable in Bangladesh primary care (`ca`: fluoroscopy major vessels `0–3`; `thal`: thallium-201 myocardial perfusion scintigraphy; `oldpeak`, `slope`, `thalach`, `exang`: Bruce-protocol treadmill stress ECG; `cp`, `restecg`), we ran a leakage-free 5-fold stratified OOF ablation **strictly on the Cleveland training partition (`n = 237`, `seed = 42`)** using fold-local `StandardScaler` + `LogisticRegression(class_weight='balanced', max_iter=1000)`:

| Feature Set (`n = 237` Train 5-Fold OOF) | Included Variables | ROC-AUC | PR-AUC (AP) | Sensitivity | Specificity | Brier Score |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| **Full 13-Feature Referral Workup** | `age, sex, cp, trestbps, chol, fbs, restecg, thalach, exang, oldpeak, slope, ca, thal` | `0.8741` | `0.8523` | `80.73%` | `82.81%` | `0.1390` |
| **5-Feature Primary-Care Subset (Non-Fluoroscopy / Non-Stress-ECG)** | `age, sex, trestbps, chol, fbs` | **`0.6634`** | **`0.5982`** | **`62.39%`** | **`61.72%`** | **`0.2320`** |
| **Degradation from Removing Specialist Tests** | `-8` hospital/nuclear/fluoroscopy variables | **`-0.2107`** | **`-0.2541`** | **`-18.34 pp`** | **`-21.09 pp`** | **`+0.0930` (worse)** |

### Key Scientific Takeaway
1. **Over three-quarters of Cleveland's discrimination above chance (`0.3741` -> `0.1634` excess ROC-AUC) comes from treadmill stress-ECG, fluoroscopy (`ca`), and nuclear thallium (`thal`) variables.**
2. **Never Impute Specialist Tests in Community Triage:** Setting missing `ca`, `thal`, or `oldpeak` to training medians so community users can "run the 13-feature Cleveland model without hospital tests" destroys discrimination while creating dangerous false precision.
3. **Strict Architectural Separation Required:**
   - **Pathway B (Cleveland 13-Feature)** must remain labeled a **Historical Tertiary Referral Benchmark** requiring documented cardiology workup inputs.
   - **Pathway C (WHO South Asia Non-Lab Lookup, ages `40–74`)** remains the deterministic published South Asian community risk chart (`700/700` cells verified).
   - **Proposed Primary-Care CVD Research Pathway** (`cardiovascular/PRIMARY_CARE_CVD_RESEARCH_PLAN.md`) must be trained and externally validated from scratch on South Asian longitudinal cohorts (e.g., `CARRS` `NHLBI BioLINCC HLB01581717a` + `WHO Bangladesh STEPS 2018`) without fluoroscopy or nuclear-imaging dependencies.
