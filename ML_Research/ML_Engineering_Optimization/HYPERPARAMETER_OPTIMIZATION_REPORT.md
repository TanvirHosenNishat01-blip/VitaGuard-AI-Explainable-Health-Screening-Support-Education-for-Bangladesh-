# Regularization and weighting experiments

Each inner search scores four combinations of C (0.1 or 1) and weights (uniform or balanced) using average precision. Every outer fold evaluates each tuned family separately. The table records the spline setting selected for the final offline fit. Per-trial AP, elapsed time, outer-fold selections and thresholds are in the corresponding results JSON.

| Cohort | Selected C | Weight | Full-development research cutoff |
| --- | --- | --- | --- |
| Cleveland | 0.1 | uniform | 0.1935 |
| DiaBD | 0.1 | uniform | 0.0631 |
| Canonical Pima | 0.1 | balanced | 0.2131 |
