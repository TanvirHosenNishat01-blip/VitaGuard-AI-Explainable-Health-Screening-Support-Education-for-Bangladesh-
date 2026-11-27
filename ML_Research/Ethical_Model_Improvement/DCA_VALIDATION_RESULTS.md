# Decision Curve Analysis (DCA) Independent Validation & Results (`Section 4`)

**Audit Date:** `2026-11-26`  
**Evaluation Partition:** `DiaBD` Training Partition (`n = 4,095`, `259` positives, prevalence `0.063248`), strictly out-of-fold predictions across 5 stratified outer folds (`random_state = 42`).  
**Locked Test Protection:** `DiaBD` locked test set (`n = 1,024`) untouched.  
**Historical Table Preserved:** `validation/decision_curve_table.csv`  
**Independently Verified & Corrected Table:** `validation/dca_corrected_results.csv` (`2,000` paired i.i.d. bootstrap resamples, `seed = 42`).

---

## 1. Formula, Alignment & Partition Audit

We audited `scripts/phase6_run_experiments.py` (`lines 522–547`) and independently re-verified every mathematical identity in `scripts/phase10_validation_and_corrections.py`:

1. **Net Benefit Definition (Vickers & Elkin, 2006):**
   $$\text{NB}(p_t) = \frac{\text{TP}(p_t)}{N} - \frac{\text{FP}(p_t)}{N} \cdot \frac{p_t}{1 - p_t}$$
   - Verified `NB(Test None) == 0.00000` identically across all $p_t$.
   - Verified `NB(Test All)` $= \bar{y} - (1 - \bar{y})\frac{p_t}{1 - p_t}$ equals `+0.04413` at $p_t = 0.02$, `+0.00346` at $p_t = 0.06$, crosses `0.00000` at exact sample prevalence $p_t = \bar{y} = 0.06325$, and becomes negative (`-0.01821` at $p_t = 0.08$, `-0.04084` at $p_t = 0.10$) when $p_t > \bar{y}$.
   - Verified exact row-by-row index alignment (`i = 0..4,094`) between `y` and out-of-fold predictions `cal_oof[model_key]`; zero in-sample training predictions were reused.
2. **Corrections Applied Over Earlier `decision_curve_table.csv`:**
   - Replaced pre-averaged single-fold Platt probabilities (`Defect 2B`) with **properly nested 5-fold `CalibratedClassifierCV` outer-OOF probabilities**.
   - Added explicit **Net Benefit per `1,000` screened individuals**, **`ΔNB vs Test All`**, **`ΔNB vs Test None`**, **`Net Unnecessary Referrals Avoided per 1,000`** ($1000 \times \frac{\text{NB}_{\text{model}} - \text{NB}_{\text{all}}}{p_t / (1 - p_t)}$), and **2,000-resample paired bootstrap 95% confidence intervals** on both `NB` and `ΔNB` over `max(Test All, Test None)`.

---

## 2. Clinical Meaning & Scope Caveat on Threshold Probabilities ($p_t$)

> [!WARNING]
> **Screening-Support Caveat — No Threshold Is Clinically Approved:**  
> VitaGuard AI is a **non-diagnostic community screening-support system** whose sole action is suggesting confirmatory venous `FPG` / `HbA1c` testing with a qualified clinician — **not** diagnosing diabetes or initiating medication. Threshold probabilities $p_t \in [0.02, 0.20]$ (`2%` to `20%`) represent an **illustrative sensitivity-analysis range** corresponding to valuing `1` missed undiagnosed diabetes case as `49` down to `4` unnecessary confirmatory blood tests ($\text{Harm}_{\text{FN}} : \text{Harm}_{\text{FP}} = (1 - p_t) : p_t$). **Specific values such as `6%` (`pt = 0.06`) or `10%` (`pt = 0.10`) are NOT clinically approved or guideline-mandated decision thresholds.**

---

## 3. Independently Verified DCA Comparison Table (`n = 4,095` Outer OOF)

All values below are expressed **per `1,000` screened adults** (`NB × 1,000`) for direct public-health interpretability (exact raw proportions in `validation/dca_corrected_results.csv`):

| Illustrative $p_t$ (`FN:FP` Ratio) | `Test None` (`/1k`) | `Test All` (`/1k`) | Uncalibrated `C0` *(Invalid Prob Scale)* (`/1k`) | **Nested-Platt `C0` (XGB) `/1k` `[95% CI]`** | `C0` Gain vs Best Default `[95% CI]` (`/1k`) | `C0` Net Referrals Avoided `/1k` vs `Test All` | **Nested-Platt `C3` (Spline GAM) `/1k` `[95% CI]`** | **Nested-Platt `C4` (Monotonic) `/1k` `[95% CI]`** |
| --- | ---: | ---: | ---: | --- | --- | ---: | --- | --- |
| `0.02` (`49.0 : 1`) | `0.00` | `44.13` | `44.13` | `43.89` `[36.61, 51.45]` | `-0.24` `[-1.43, +0.73]` *(NS)* | `-12.0` | `44.70` `[37.59, 52.01]` | `44.33` `[37.07, 51.50]` |
| `0.03` (`32.3 : 1`) | `0.00` | `34.28` | `34.28` | **`37.84`** `[30.97, 44.88]` | **`+3.56`** `[+1.16, +5.74]` | `+115.1` | **`37.15`** `[30.26, 44.23]` | **`36.79`** `[29.86, 43.87]` |
| `0.04` (`24.0 : 1`) | `0.00` | `24.22` | `24.00` | **`31.91`** `[25.25, 38.76]` | **`+7.69`** `[+4.45, +10.68]` | `+184.6` | **`31.70`** `[24.77, 38.52]` | **`31.59`** `[24.72, 38.56]` |
| `0.05` (`19.0 : 1`) | `0.00` | `13.95` | `13.73` | **`27.11`** `[20.54, 33.93]` | **`+13.16`** `[+9.48, +16.71]` | `+250.1` | **`27.35`** `[20.65, 34.07]` | **`26.87`** `[20.18, 33.69]` |
| `0.06` (`15.7 : 1`) | `0.00` | `3.46` | `3.44` | **`22.04`** `[15.65, 28.33]` | **`+18.58`** `[+13.85, +22.21]` | `+291.1` | **`22.55`** `[16.35, 29.18]` | **`22.75`** `[16.08, 29.50]` |
| `0.08` (`11.5 : 1`) | `0.00` | `-18.21` | `-15.65` | **`15.18`** `[9.25, 21.09]` | **`+15.18`** `[+9.25, +21.09]` | `+384.0` | **`14.80`** `[9.26, 20.79]` | **`14.21`** `[8.53, 20.25]` |
| `0.10` (`9.0 : 1`) | `0.00` | `-40.84` | `-33.43` | **`10.64`** `[5.13, 16.09]` | **`+10.64`** `[+5.13, +16.09]` | `+463.3` | **`9.20`** `[4.12, 14.52]` | **`11.04`** `[5.86, +16.36]` |
| `0.12` (`7.3 : 1`) | `0.00` | `-64.49` | `-49.24` | **`7.31`** `[2.50, 12.22]` | **`+7.31`** `[+2.50, +12.22]` | `+526.6` | **`7.31`** `[3.11, 11.97]` | **`9.45`** `[4.93, 14.22]` |
| `0.15` (`5.7 : 1`) | `0.00` | `-102.06` | `-71.05` | `2.10` `[-1.05, +5.59]` *(NS)* | `+2.10` `[-1.05, +5.59]` *(NS)* | `+590.2` | `2.46` `[-0.69, +5.96]` *(NS)* | `2.23` `[-0.35, +4.97]` *(NS)* |
| `0.20` (`4.0 : 1`) | `0.00` | `-170.94` | `-107.20` | `0.43` `[-0.49, +1.59]` *(NS)* | `+0.43` `[-0.49, +1.59]` *(NS)* | `+685.5` | `0.06` `[-1.16, +1.53]` *(NS)* | `-0.18` `[-0.67, +0.49]` *(NS)* |

*(Note: `C1 L2 Logistic + Nested Platt` achieved virtually identical Net Benefit: `37.27`, `31.68`, `26.90`, `20.27`, `15.32`, `10.72`, `7.30` per `1,000` across `pt = 0.03..0.12`.)*

---

## 4. Verified Conclusions & Limitations of DCA

1. **Uncalibrated Scores Cannot Be Used as Probabilities:** Applying probability thresholds $p_t \ge 0.08$ directly to uncalibrated `scale_pos_weight` scores yields **negative Net Benefit (`-15.65` to `-107.20` per `1,000`)** — worse than screening nobody (`Test None = 0`).
2. **Statistically Supported Internal Window Is `pt = 0.03` to `0.12` (Not `0.15`):** Adding paired bootstrap 95% CIs corrected an earlier overstatement: while point Net Benefit at $p_t = 0.15$ is `+2.10 / 1,000`, its 95% CI (`[-1.05, +5.59]`) includes zero. Reliable internal Net Benefit holds across **`3%` to `12%` illustrative risk thresholds**, where calibrated models avoid `115` to `527` unnecessary confirmatory referrals per `1,000` adults compared to `Test All`.
3. **Zero Algorithmic Advantage Among Calibrated Candidates:** Across `C0` (XGBoost), `C1` (L2 Logistic), `C3` (Spline GAM), and `C4` (Monotonic HistGB), Net Benefit curves overlap within `~1–2` cases per `1,000` screened (`well inside bootstrap CIs`). Thus, DCA provides **zero justification for replacing `C0` with a new algorithm**.
4. **Prevalence-Shift Vulnerability:** If deployed in an outpatient setting with `12%` true diabetes prevalence without recalibrating the intercept, a model calibrated on `6.32%` DiaBD prevalence will systematically under-refer, eroding Net Benefit. External cohort DCA remains mandatory future work.
