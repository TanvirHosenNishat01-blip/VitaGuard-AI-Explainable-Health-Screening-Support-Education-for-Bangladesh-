# Official Variable, Protocol & Quality Audit — Bangladesh WHO STEPS 2018 (`BGD_2018_STEPS_v01`)

**Official Catalog Source:** `https://extranet.who.int/ncdsmicrodata/index.php/catalog/770`  
**Official Public Metadata Inspected:** `DDI_BGD_2018_STEPS_v01_M` (`metadata/export/770/ddi` & `metadata/export/770/json`, `bgd2018` data dictionary: **`8,185` cases, `425` variables**)  
**Producer & Sponsor:** National Institute of Preventive and Social Medicine (**NIPSOM**), Ministry of Health and Family Welfare (MoHFW), Bangladesh, with World Health Organization (WHO) technical support.  
**Microdata File Access Status:** **RESTRICTED BEHIND WHO LOGIN & LICENSED ACCESS AGREEMENT (`NOT DOWNLOADED`)** — In strict compliance with Section 2 rules (`6` & `7`), login/access gates on `/catalog/770/get-microdata` were **not** bypassed, and zero participant-level records were downloaded. All variable counts, ranges, and codes below come directly from the public WHO DDI XML codebook.

---

## 1. Survey Architecture, Sampling & Multi-Step Weights

- **Fieldwork Window:** March – May 2018 (`2018-03` to `2018-05`).
- **Target Universe:** Non-institutionalized adults aged **`18–69` years** across all **8 administrative divisions** of Bangladesh (`Barisal [986]`, `Chittagong [1,053]`, `Dhaka [997]`, `Khulna [1,040]`, `Mymensingh [1,021]`, `Rajshahi [1,066]`, `Rangpur [1,009]`, `Sylhet [1,013]`), stratified evenly across **`Rural (4,183)`** and **`Urban (4,002)`** enumeration areas.
- **Primary Sampling Units (`psu`):** `496` designated (`495` completed; coded `1..496`), nested inside `stratum` (`101..602`); overall response rate **`83.8%`**.
- **Step-Specific Sample Attrition & Weights:**
  - `wstep1` (Step 1 Questionnaire): `valid = 8,185`, `missing = 0` (`range: 568.08 – 260,925.00`, `mean = 13,949.55`).
  - `wstep2` (Step 2 Physical/Anthropometric): `valid = 8,185` weights (`m4a–m6b` BP measured in `8,154–8,157`; `m11–m15` height/weight/waist/hip measured in `8,018` [`98.0%`]).
  - `wstep3` (Step 3 Venous Biochemistry): `valid = 7,199`, `missing = 986` (`range: 934.21 – 191,987.44`, `mean = 16,109.95`); venous fasting blood glucose (`b5`) valid in **`7,057`** participants (`13.8%` attrition from Step 1, corrected for age-sex drop-out by `wstep3`).

---

## 2. Exact Variable Audit & Critical Data-Engineering Traps Discovered in Official DDI

| Domain | Official `bgd2018` Variable(s) | Exact DDI Definition & Unweighted Summary (`N = 8,185`) | Compatibility & Critical Coding Traps |
| --- | --- | --- | --- |
| **IDs & Design** | `pid`, `psu`, `stratum`, `division`, `urbanrural` | Unique ID (`8,185`), PSU (`1–496`), Stratum (`101–602`), 8 Divisions, Rural (`4,183`) / Urban (`4,002`) | **Trap:** `division == 3` has DDI label typo `"Dhaka Rural"` even though urban & rural strata are both present; use `division` + `urbanrural` jointly. Group-split by `psu` to prevent cluster leakage. |
| **Demographics** | `sex`, `age`, `agerange`, `c4`, `c5`, `c7`, `c8` | `sex`: **`0 = women (4,381)`, `1 = men (3,804)`**; `age`: `18–69` (`mean = 39.08`); `agerange`: `18–29 (1,942)`, `30–44 (3,505)`, `45–59 (2,152)`, `60–69 (586)` | **`sex` matches DiaBD (`0=Female, 1=Male`) identically!** Age spans `18–69` (adds `18–20`, omits DiaBD's `70–80` band). |
| **Family History** | **NONE (`0 / 425` variables)** | Verified across all `425` `<var>` entries in `DDI_BGD_2018_STEPS_v01_M`: **no family history of diabetes, hypertension, or CVD exists** | **CRITICAL BLOCKER FOR 8-FEATURE DIABD:** Never impute `family_diabetes = 0`. Score STEPS using our pre-registered **7-feature harmonized DiaBD model (`D1-7F`)**. |
| **Blood Pressure** | `m4a/m4b` (R1), `m5a/m5b` (R2), `m6a/m6b` (R3), `m7` (BP meds) | R1 (`valid=8,157`, `mean=124.5/80.9`), R2 (`valid=8,154`, `mean=121.7/79.8`), R3 (`valid=8,154`, `mean=120.5/79.2`); `m7`: `1=yes (834)` took BP meds in past 2w | **Trap 1:** `m4a` and `m4b` contain **`max = 888` refusal sentinel codes**! Strip `>= 777` before averaging. **Trap 2:** Use WHO standard **mean of Readings 2 & 3 (`0.5*(m5a+m6a)`, `0.5*(m5b+m6b)`)**; R1 runs `+3.5 mmHg` higher due to white-coat effect. |
| **Anthropometry & Pregnancy** | `m8` (pregnant), `m11` (height cm), `m12` (weight kg), `m14` (waist cm), `m15` (hip cm) | `m8`: **`1 = yes (139 pregnant women)`**, `2 = no (4,215)`; `m11`, `m12`, `m14`, `m15`: `valid = 8,018`, `invd = 167`, **`max = 888` sentinel!** (`mean m11=157.0 cm`, `m12=57.2 kg`, `m14=80.6 cm`, `m15=92.1 cm`) | **Trap 1:** Exclude `m8 == 1` (`139` pregnant women) before computing BMI or waist! **Trap 2:** Strip `>= 777` sentinels (`max=888`) before computing `bmi = m12 / (m11/100)^2` and `whtr = m14 / m11`. |
| **Glycemic History & Meds** | `h6`, `h7a`, `h7b`, `hx5`, `h8`, `h9`, `b6` | `h6` ever glucose tested: `1=yes (2,386)`, **`2=no (5,799 = 70.8% never tested!)`**; `h7a` told high glucose: `1=yes (538)`; `h8` DM meds past 2w: `1=yes (307)`; `h9` insulin: `1=yes (109)`; `b6` insulin today: `1=yes (332)` | **Skip-pattern alert:** `h7a` is `Sysmiss` for the `5,799` respondents with `h6 == 2` (`never tested`)! Coding `h7a == 1` vs `!= 1` must treat `h6 == 2` as `0 (not previously diagnosed)`, **not** missing! |
| **Venous Fasting Glucose** | `b1` (fasting check), `b5` (venous FPG) | `b1`: `valid=7,056`, **`1:yes (0); 2:no (7,056)`**; `b5`: **venous blood draw analysed in lab (`mg/dL`!)**, `valid=7,057`, `min=0`, `max=535`, `mean=99.583 mg/dL` | **CRITICAL TRAP 1 (`b1` label inversion):** WHO Question `B1` asks *"During the past 12 hours have you had anything to eat or drink, other than water?"* (`2 = No` means **fasted 12 hours**!), but the short DDI label reads `"fasting for past 12 hrs"`. Filtering `b1 == 1` would delete `100%` of the cohort! **CRITICAL TRAP 2 (`b5` units):** `b5` is in **`mg/dL`** (`>= 126 mg/dL` = `>= 7.0 mmol/L`), with `min = 0` requiring `b5 >= 30` validity floor. |
| **Venous Lipid Panel** | `b8` (TC), `b16` (TG), `b17` (HDL), `ldl`, `h12–h14`, `h19` | All in **`mg/dL`** (`valid=7,199`): `b8` TC (`mean=169.3`), `b16` TG (`mean=146.6, max=1,364`), `b17` HDL (`mean=38.2`), `ldl` (`valid=7,192, min=-192, mean=101.8`); `h19` statins (`172 yes`) | **Trap:** `ldl` reaches **`-192 mg/dL`** because Friedewald (`TC - HDL - TG/5`) turns negative when `b16` triglycerides exceed `400 mg/dL`. Use **non-HDL cholesterol (`b8 - b17`)** or mask `ldl` when `b16 > 400`. |
| **Tobacco, Diet, GPAQ & Salt** | `t1–t15` (tobacco), `d1–dx8` (diet/salt), `p1–p16b` (GPAQ), `b14/b15` (urine Na/Cr) | Smoked tobacco `t1=1` (`1,923 = 23.5%`); **Smokeless tobacco `t12=1` (`2,622 = 32.0%`: zarda `t14a`, sadapata `t14b`, gul `t14e`)**; added table salt `d5a`; GPAQ work/transport/leisure `p1–p16b`; spot urinary Na `b14` (`7,026`) | Rich Bangladesh-specific lifestyle predictors (`smokeless tobacco`, `GPAQ MET-minutes`, `waist m14`) available for a **separate research model (`Decision Gate B`)**. |
| **Cardiovascular History** | `h17` (prior MI/angina/stroke), `h18` (aspirin) | `h17`: `1=yes (859 = 10.5% unweighted)`, `2=no (7,326)`; `h18` aspirin: `1=yes (223)` | **Cross-sectional prevalent history only** (combines prior heart attack, angina chest pain, and stroke among survivors). **Cannot** train a 10-year incident CVD risk model (`see CVD_DATA_FEASIBILITY_REPORT.md`). |

---

## 3. Suitability Verdict for VitaGuard AI

- **External Validation of Harmonized 7-Feature DiaBD Concept (`Experiment D1`):** **HIGHLY SUITABLE (`Decision Gate A` — conditional on authorized WHO microdata access)** across ages `21–69` (`~6,500+` non-pregnant fasted biochemical adults), using `wstep3` weights and `psu` cluster-aware bootstrap CIs.
- **Separate Bangladesh Central-Adiposity & Lifestyle Research (`Experiment B-Dev` & `D2`):** **HIGHLY SUITABLE (`Decision Gate B`)** to test incremental value of `waist_circumference (m14)`, `waist_to_height_ratio (m14/m11)`, `smokeless_tobacco (t12)`, and `GPAQ physical activity (p1–p16b)` — strictly isolated from any partition used as an untouched external test set.
