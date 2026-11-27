# Two-Tier Sequential Diabetes Screening Architecture Design

**Status:** `RESEARCH DESIGN PROPOSAL — NOT DEPLOYED TO PRODUCTION`  
**Scope:** Scientifically and technically separated Tier-1 (Non-Laboratory Community Triage) → Optional Tier-2 (Device/Laboratory-Assisted Assessment) → Licensed Clinician Confirmation.

---

## 1. Architectural Rationale: Why Two Tiers Must Never Be Merged Into One Model

In resource-constrained Bangladesh community settings (household CHCP visits, union health sub-centres, workplace awareness booths), capillary blood strips and venous HbA1c assays are not universally available at first contact. Conversely, when a person *does* have a validated glucometer reading, waist tape measurement, or point-of-care lipid/HbA1c test, discarding those measurements wastes strong physiological signal.

Merging non-laboratory and laboratory inputs into a **single imputed model** is scientifically invalid because:
1. **Severe missingness asymmetry**: Imputing `glucose` or `HbA1c` for non-lab users regresses predictions toward the training mean and hides uncertainty.
2. **Incorporation bias (target entanglement)**: When a dataset defines `diabetic = 1` using capillary/venous glucose at the same visit, putting that same `glucose` column into the predictor causes the model to circularly rediscover the label rule rather than predict underlying disease risk.

Therefore, VitaGuard AI enforces strict physical, schema, and UI separation between **Tier 1** and **Tier 2**.

---

## 2. Structural Comparison of Tier 1 vs. Tier 2

| Dimension | Tier 1 — Non-Laboratory Community Triage | Tier 2 — Optional Device / Lab-Assisted Assessment |
| --- | --- | --- |
| **Clinical Setting** | Home self-check, Community Clinic (CHCP), outreach booth | Upazila Health Complex NCD corner, pharmacy/diagnostic booth, home with validated glucometer |
| **Equipment Required** | Digital upper-arm BP cuff, weighing scale, stadiometer, tailor's tape (v2) | Tier-1 tools **plus** ISO 15197-compliant glucometer (fasting ≥ 8h) and/or NGSP-certified HbA1c / lipid panel |
| **Permitted Inputs** | `age`, `sex`, `bmi`, `systolic_bp`, `diastolic_bp`, `family_diabetes`, `pulse_pressure`, `high_bp` *(+ `waist_cm`, `waist_to_height_ratio` in future v2)* | Tier-1 inputs + `waist_cm`, `waist_to_height_ratio`, `fasting_capillary_glucose_mmol` (with explicit `fasting_hours >= 8` gate), optional `triglyceride_hdl_ratio` |
| **Strictly Excluded Inputs** | All blood/urine biomarkers (`glucose`, `HbA1c`, `lipids`), post-diagnosis flags (`hypertensive`, `stroke`, medication history) | Any unverified random/post-meal glucose entered without meal-timing tag; any post-treatment glucose from already-diagnosed insulin users |
| **Valid Outcome Endpoint** | Adjudicated undiagnosed dysglycemia (`HbA1c >= 6.5%` or venous `FPG >= 7.0 mmol/L` / `2h-OGTT >= 11.1 mmol/L`) | Independent confirmatory laboratory diagnosis (`venous HbA1c` + repeat `venous FPG` or `75g OGTT`) **not** derived from the Tier-2 capillary input itself |
| **Model Artifact & Route** | Separate artifact (`bd_diabetes_tier1_vX.joblib`) | Separate artifact (`bd_diabetes_tier2_vX.joblib`) — **never overwrites Tier 1** |
| **Output Semantics** | Screening triage index / calibrated referral probability + referral prompt for Tier-2 / lab test | Pre-diagnostic risk stratification + mandatory physician referral (still **not** a standalone clinical diagnosis, especially given Hb-E / thalassaemia caveats in Bangladesh) |

---

## 3. Sequential Referral Flow & Expected Burden Trade-Off

```
[Adult 21-80 without prior diabetes diagnosis]
                 │
                 ▼
   ┌─────────────────────────────┐
   │ TIER 1: Non-Lab Triage      │ (Free / zero consumables: Age, Sex, BMI, BP, Waist)
   └─────────────┬───────────────┘
                 ├── Below triage threshold ──► Routine annual lifestyle prevention + re-screen in 12 months
                 │                              (Explicitly warn: ~26-41% of cases may still be missed; test if symptomatic)
                 ▼ Above triage threshold (~31% of screened adults at cutoff 0.51)
   ┌─────────────────────────────┐
   │ TIER 2: Capillary FPG +     │ (Low-cost strip ~৳20-35 at NCD corner / pharmacy; requires >=8h fast)
   │ Waist-to-Height Triage      │
   └─────────────┬───────────────┘
                 ├── Normal fasting (<5.6 mmol/L) & low Tier-2 risk ──► De-escalate false alarm; repeat in 6-12m
                 ▼ Impaired (5.6-6.9 mmol/L) or Elevated (>=7.0 mmol/L)
   ┌─────────────────────────────┐
   │ Confirmatory Venous Lab     │ (Venous FPG / OGTT / NGSP HbA1c + Physician clinical evaluation)
   └─────────────────────────────┘
```

### Empirical Warning on DiaBD Target Entanglement
In our Phase 6 training-split check (`dia_bd/experiment_summary.json`), adding the excluded `glucose` column inside DiaBD jumps apparent training OOF discrimination sharply—**but** because `diabd_raw.csv` was collected with smart health kits where blood glucose at that same visit likely informed the `diabetic` label (and fasting vs. random state is undocumented), treating that jump as genuine predictive performance would commit **incorporation bias**. Consequently, a Tier-2 model **cannot** be trained on `diabd_raw.csv`; it requires a dataset where capillary screening inputs and venous confirmatory reference standards (`HbA1c` / `OGTT`) are recorded separately.
