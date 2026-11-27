# Subgroup sensitivity and operational errors

| Cohort | Group | N | Positive | Sensitivity | Precision |
| --- | --- | --- | --- | --- | --- |
| cleveland | age_under_41 | 11 | 4 | suppressed | suppressed |
| cleveland | age_41_plus | 226 | 105 | 0.943 | 0.635 |
| cleveland | sex_code_0 | 73 | 22 | 0.909 | 0.526 |
| cleveland | sex_code_1 | 164 | 87 | 0.954 | 0.675 |
| diabd | age_under_41 | 1795 | 53 | 0.245 | 0.064 |
| diabd | age_41_plus | 2299 | 206 | 0.777 | 0.132 |
| diabd | sex_code_0 | 2850 | 166 | 0.608 | 0.111 |
| diabd | sex_code_1 | 1244 | 93 | 0.774 | 0.143 |
| pima | age_under_41 | 458 | 130 | 0.915 | 0.461 |
| pima | age_41_plus | 156 | 84 | 0.988 | 0.597 |

Rates are suppressed when either outcome class has fewer than ten observations. DiaBD misses 40 of 53 positives aged 40 or younger. Low precision creates a substantial follow-up workload. Pima cannot estimate a between-sex difference in its historical female cohort. Site, socioeconomic and intersectional assessments need additional data.

[Permutation results](explanations.json) measure change in validation AP after shuffling each input within an outer fold. Correlated predictors can mask one another. Derived DiaBD fields are recomputed after perturbation. Masking insulin observations in Pima changed mean absolute raw score by approximately 0.014–0.029 across folds. These are aggregate sensitivities without causal interpretation.

The diagnostic plots show mean absolute interventional SHAP on raw spline log odds. In an additive model each transformed term can be centered on its fold-training mean and summed by source column. Reconstruction of every validation logit was checked numerically. Derived fields are separate model inputs in this attribution, so correlated fields can share credit. The permutation panel recomputes derived fields. [DiaBD](figures/diabd_diagnostics.png) · [Pima](figures/pima_diagnostics.png) · [Cleveland](figures/cleveland_diagnostics.png)
