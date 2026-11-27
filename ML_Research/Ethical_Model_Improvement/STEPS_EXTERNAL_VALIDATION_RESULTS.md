# Track A — STEPS 2018 External Validation Results (`Sections 4 & 5`)

**Microdata Execution Status:** **`NOT EXECUTED — ACCESS PENDING`** (`WHO NCD Microdata Catalog 770 Licensed Access Undertaking Required`)  
**Official Codebook Denominator & Internal Reference Verification Status:** **`COMPLETED`**

---

## 1. Access Blocker & Verified `BGD_2018_STEPS_v01` Codebook Denominators

Because `bgd2018` participant-level microdata requires logging into `https://extranet.who.int/ncdsmicrodata/index.php/catalog/770/get-microdata` and formally accepting the 4-clause WHO Licensed Access undertaking (non-commercial public-health use, source acknowledgement, pre-publication sharing with WHO, and co-authorship offer to the NIPSOM survey coordinator), **external model scoring on `bgd2018` has not been executed and zero numbers have been fabricated**.

From our direct inspection of the official `425`-variable DDI XML (`DDI_BGD_2018_STEPS_v01_M`), the exact sample cascade for Track A is verified as follows:

| `BGD_2018_STEPS_v01` Sample Cascade Stage | Verified DDI Variable(s) | Exact Unweighted Count | Missing / Excluded Count | Notes |
| --- | --- | ---: | ---: | --- |
| **Total Step 1 & Step 2 Participants (`ages 18–69`)** | `pid`, `wstep1`, `wstep2`, `age`, `sex` | `8,185` | `0` | `4,381` women (`sex=0`), `3,804` men (`sex=1`) across `495` PSUs & `8` divisions (`4,183` Rural / `4,002` Urban). |
| **Valid Step 2 Blood Pressure (`Readings 2 & 3`)** | `m5a, m5b, m6a, m6b` | `8,154` | `31` | Strip `>= 777` refusal sentinels before averaging R2 and R3. |
| **Valid Step 2 Height & Weight (`BMI`)** | `m11` (`cm`), `m12` (`kg`) | `8,018` | `167` *(plus `888` sentinels)* | Exclude `139` pregnant women (`m8 == 1`) prior to BMI calculation. |
| **Step 3 Biochemical Weight & Venous Fasting Glucose** | `wstep3` (`7,199`), `b1` (`12h` fast: `2=no intake [7,056]`), `b5` (`mg/dL`) | **`7,057`** (`b5`), **`7,056`** (`b1==2`) | `1,128` (`13.8%` Step 3 attrition) | `wstep3` re-weights the `7,056` biochemical participants for Step 1->3 drop-out. |
| **Previously Diagnosed or Medicated Diabetes** | `h7a == 1` (`538` told high glucose), `h8 == 1` (`307` oral meds), `h9 == 1` (`109` insulin), `b6 == 1` (`332` insulin today) | `538` (`prior dx`) | Excluded from `Label L1`; included in `Label L2` | `5,799 / 8,185` (`70.85%`) had never had blood glucose tested (`h6 == 2`). |
| **Approximate Eligible `Label L1` (Undiagnosed) Denominator** | `b1 == 2`, `m8 != 1`, `h7a != 1`, valid `b5`, `BMI`, `BP` | **`~6,400 – 6,519`** | `~1,666 – 1,785` | Primary community screening validation cohort (`FPG >= 126 mg/dL`). |
| **Approximate Eligible `Label L2` (Composite Prevalent) Denominator** | `b1 == 2` (or active DM meds), `m8 != 1`, valid `b5`, `BMI`, `BP` | **`~6,900 – 7,057`** | `~1,128 – 1,285` | Secondary epidemiological benchmark (`FPG >= 126 mg/dL OR current DM meds`). |

---

## 2. Verified Internal Reference vs. Pending STEPS 2018 External Evaluation Table

The table below reports the **verified in-repository `DiaBD` 5×5 outer-OOF reference baseline** for the frozen 7-feature harmonized architecture (`D1_7F_Harmonized_XGB`, `n = 4,095` all ages `21–80` and `n = 3,855` STEPS age-overlap `21–69`) alongside the **pending `STEPS 2018` external validation slots** (`from EXTERNAL_VALIDATION_METRICS.csv`):

| Evaluation Slice | Status | Eligible $N$ (`Pos` / `Neg`) | Prevalence *(Maj. Base)* | Confusion Matrix (`TN, FP, FN, TP`) | Sensitivity `[95% CI]` | Specificity `[95% CI]` | PPV `[95% CI]` | NPV `[95% CI]` | `ROC-AUC` `[95% CI]` | `PR-AUC` `[95% CI]` | Calibrated Brier (`BSS`) | Cox Intercept & Slope |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **DiaBD Internal Ref (`All Ages 21–80`, `7F`)** | **`EXECUTED_INTERNAL_REFERENCE`** | `4,095` (`259` / `3,836`) | `6.32%` *(`93.68%`)* | `2690, 1146, 96, 163` | `62.93%` `[56.90%–68.59%]` | `70.13%` `[68.66%–71.55%]` | `12.45%` `[10.77%–14.35%]` | `96.55%` `[95.81%–97.17%]` | `0.7230` `[0.6900–0.7532]` | `0.1474` `[0.1260–0.1770]` | `0.05677` (`+4.18%`) | `-0.0040`, `1.1568` |
| **DiaBD Internal Ref (`STEPS Overlap 21–69`, `7F`)** | **`EXECUTED_INTERNAL_REFERENCE`** | `3,855` (`239` / `3,616`) | `6.20%` *(`93.80%`)* | `2575, 1041, 89, 150` | `62.76%` `[56.48%–68.64%]` | `71.21%` `[69.71%–72.66%]` | `12.59%` `[10.83%–14.60%]` | `96.66%` `[95.91%–97.28%]` | `0.7262` `[0.6908–0.7582]` | `0.1504` `[0.1271–0.1854]` | `0.05562` (`+4.36%`) | `-0.0071`, `1.1676` |
| **STEPS 2018 Track A1:** `Label L1` Undiagnosed (`Ages 21–69`, Unweighted + PSU CI) | **`NOT EXECUTED — ACCESS PENDING`** | `~6,519` *(Pending)* | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` |
| **STEPS 2018 Track A2:** `Label L1` Undiagnosed (`Ages 21–69`, `wstep3` Weighted + PSU CI) | **`NOT EXECUTED — ACCESS PENDING`** | `~6,519` *(Pending)* | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` |
| **STEPS 2018 Track A3:** `Label L2` Composite (`Ages 21–69`, Unweighted + PSU CI) | **`NOT EXECUTED — ACCESS PENDING`** | `~7,057` *(Pending)* | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` |
| **STEPS 2018 Track A4:** `Label L2` Composite (`Ages 21–69`, `wstep3` Weighted + PSU CI) | **`NOT EXECUTED — ACCESS PENDING`** | `~7,057` *(Pending)* | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` | `Pending` |

---

## 3. Exact Execution Command Once `bgd2018` Microdata Is Authorized

Once the human Principal Investigator obtains WHO approval and places `bgd2018.dta` or `bgd2018.csv` inside `ML_Research/Ethical_Model_Improvement/external_microdata_readonly/` (strictly excluded from Git), run:
```powershell
.\backend\venv\Scripts\python.exe ML_Research\Ethical_Model_Improvement\scripts\phase11_bangladesh_dataset_audit_and_harmonization.py
```
which invokes `harmonize_steps_2018_dataframe()` and scores `models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib` with zero tuning.
