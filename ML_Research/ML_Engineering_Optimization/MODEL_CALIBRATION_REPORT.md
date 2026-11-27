# Probability reliability on held-out development folds

| Cohort (spline) | Raw Brier | Sigmoid Brier | ECE (10 bins) | Slope | Intercept |
| --- | --- | --- | --- | --- | --- |
| cleveland | 0.1358 | 0.1357 | 0.0144 | 1.0174 | -0.0172 |
| diabd | 0.1177 | 0.0568 | 0.0082 | 1.0663 | 0.164 |
| pima | 0.1584 | 0.1501 | 0.0389 | 1.0237 | 0.0201 |

Sigmoid mapping was fitted on inner out-of-fold logits. Evaluation uses the outer folds. ECE summarizes ten approximately equal-count bins and depends on binning. Each cohort has reliability plots and bin counts. A lower internal Brier score cannot establish calibration after a change in prevalence, instruments or recruitment. The F2 threshold emphasizes sensitivity and needs prospective cost and capacity assessment.
