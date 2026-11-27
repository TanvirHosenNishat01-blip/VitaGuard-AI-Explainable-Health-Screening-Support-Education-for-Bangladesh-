# Active pathway safety and artifact identity

**The live Pima route loads the legacy champion.** Both POST aliases call diabetes_service, which loads best_model.pkl, imputer.pkl and scaler.pkl. The current champion SHA-256 and both processed dataset hashes exactly match the legacy training metadata. Its default preprocessing input is the legacy diabetes table with outcome-conditioned insulin. Mapping zero to missing at inference cannot remove information used during training. The canonical Pima offline results belong to different models.

Recommend restricting both aliases and the linked interface to an explicitly synthetic, non-persistent research demonstration and removing the compromised score from clinical follow-up surfaces until a replacement receives independent review. This is a proposed product restriction. Current calls still produce scores and can save them for signed-in patients. Consent and interface disclaimers do not repair the artifact. Clinical review should determine handling of historical records without modifying them in place.

| Pathway | Input and scope | Rule and explanation |
| --- | --- | --- |
| DiaBD | Ages 21–80, observed sex, BMI, systolic and diastolic BP, family diabetes history. Derives pulse pressure and high BP. | Frozen XGBoost, cutoff 0.51, local TreeSHAP, uncalibrated screening score with clinical limitations in response. Internal subgroup finding belongs to the offline spline. |
| Pima | Eight historical Pima predictors, age 21–81, five zero-as-missing fields, frozen imputer and scaler. Historical Phoenix-area women; API has no sex input. | XGBoost decision 0.5, display boundaries 35/60%, global weights. Origin and leakage limit all individual interpretation. |
| Cleveland | Ages 29–77 and 13 ordered clinical/exercise-test inputs, categorical/range checks, frozen scaler and logistic model. Referral cohort. | Decision 0.5, display boundaries 40/70%, global absolute coefficient weights. Community screening and calibrated personal risk are unsupported. |
| WHO non-laboratory chart | Ages 40–74, sex, smoking, systolic BP and BMI, excludes prior heart attack or stroke. | Deterministic South Asia chart lookup. Published cell, no fitted classifier, learned cutoff or patient-specific SHAP. |

All four screening routes require consent. [Actual runtime file hashes](active_manifest.json) · [Source-to-route lineage](../../docs/governance/DATA_LINEAGE.md)
