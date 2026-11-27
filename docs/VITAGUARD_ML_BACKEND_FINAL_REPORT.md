# VitaGuard AI research and backend evaluation · 27 November 2026

**Keep the three candidates offline.** Independent replay reproduced the results, but the prespecified comparison found no reliable model improvement. The verified engineering gain was in appointment availability. Median local latency fell from 25.03 to 9.60 ms and the query count fell from 50 to five. A production CORS configuration defect was also resolved.

## Scientific findings

| Cohort | Eligible development rows / positives | Linear AP | Spline AP | 95% interval for paired AP change |
| --- | ---: | ---: | ---: | --- |
| DiaBD | 4,094 / 259 | 0.1386 | 0.1466 | −0.0089 to 0.0236 |
| Canonical Pima | 614 / 214 | 0.7063 | 0.7009 | −0.0368 to 0.0306 |
| Cleveland | 237 / 109 | 0.8905 | 0.8776 | −0.0288 to 0.0028 |

Five outer folds estimate performance on development records. Three inner folds select regularization, class weight, calibration inputs and F2 operating points. The 500-resample paired intervals condition on fitted out-of-fold predictions. The historical 20% partitions were excluded. One extra DiaBD training record matched a reserved predictor vector. Historical outcome-conditioned Pima imputation invalidates the legacy accuracy claim. WHO chart evaluation verifies lookup consistency in its supported age range. Its clinical outcome performance was not estimated.

The DiaBD spline reduced Brier score to 0.0568, close to the tuned linear model at 0.0571. It yielded 1,245 false positives and 86 false negatives. It detected 13 of 53 positive cases aged 40 or younger. Calibration, operating burden and this age difference require review before prospective use. Canonical Pima's restricted population and Cleveland's small referral cohort also limit generalization.

## Research evidence

- [Dataset inventory](../ML_Research/ML_Engineering_Optimization/DATASET_INTELLIGENCE_REPORT.md), [leakage audit](../ML_Research/ML_Engineering_Optimization/DATA_LEAKAGE_AUDIT.md) and [initial baselines](../ML_Research/ML_Engineering_Optimization/BASELINE_EVALUATION.md)
- [Preprocessing](../ML_Research/ML_Engineering_Optimization/PREPROCESSING_EXPERIMENTS.md), [training design](../ML_Research/ML_Engineering_Optimization/MODEL_TRAINING_REPORT.md) and [hyperparameter selection](../ML_Research/ML_Engineering_Optimization/HYPERPARAMETER_OPTIMIZATION_REPORT.md)
- [Candidate comparison and uncertainty](../ML_Research/ML_Engineering_Optimization/CANDIDATE_MODEL_COMPARISON.md), [calibration](../ML_Research/ML_Engineering_Optimization/MODEL_CALIBRATION_REPORT.md) and [fairness and errors](../ML_Research/ML_Engineering_Optimization/FAIRNESS_AND_ERROR_ANALYSIS.md)
- [Promotion decision and external validation requirements](../ML_Research/ML_Engineering_Optimization/MODEL_PROMOTION_PROPOSAL.md) and [reproducibility guide](../ML_Research/ML_Engineering_Optimization/REPRODUCIBILITY_GUIDE.md)

## Engineering and verification

49 backend phase tests and five research checks passed. Browser checks covered 76 English/Bengali route combinations and four screening workflows. The lineage response now reads the manifest once. Its measured latency increased on the local benchmark. No general backend speedup is claimed. All 391 protected files, including production artifacts, raw data, previous research and the production database, matched the baseline hashes. Independent training reproduced three candidate hashes and all pooled family metrics.

[Backend changes and benchmarks](BACKEND_OPTIMIZATION_REPORT.md) · [Acceptance checks](AUTOMATED_TESTING_REPORT.md) · [Security and privacy](ML_BACKEND_SECURITY_REVIEW.md)

## Changed files and remaining work

Backend edits are scoped to `backend/app/main.py`, `backend/app/security_config.py`, `backend/app/services/lineage.py` and `backend/app/routes/appointments.py`. The research directory contains scripts, the protocol, result records, three offline bundles, figures and reports. Four engineering reports and a README entry document these changes. Existing unrelated edits were present at baseline.

Clinical and institutional review, an independently licensed or approved cohort, prospective threshold assessment and real deployment load measurements remain outstanding. No candidate has been deployed. The clinical team should review missed younger DiaBD cases and available referral capacity before setting an operating threshold. The next scientific test requires independent data with harmonized outcomes and measurement definitions. Reusing the historical holdout for further selection would weaken that test.
