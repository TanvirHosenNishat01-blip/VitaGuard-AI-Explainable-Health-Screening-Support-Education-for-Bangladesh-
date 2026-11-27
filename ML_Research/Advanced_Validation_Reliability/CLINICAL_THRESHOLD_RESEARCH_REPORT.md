# Referral demand under hypothetical prevalence

| Spline cutoff | Sensitivity | Specificity | Precision | FN | FP | Younger recall | Older recall | Referrals / 1,000 at 3%, 6%, 10% |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.03 | 0.9 | 0.301 | 0.08 | 26 | 2682 | 0.623 | 0.971 | 705, 711, 719 |
| 0.05 | 0.795 | 0.522 | 0.101 | 53 | 1834 | 0.453 | 0.883 | 488, 497, 510 |
| 0.07 | 0.672 | 0.67 | 0.121 | 85 | 1266 | 0.245 | 0.782 | 340, 351, 364 |
| 0.1 | 0.471 | 0.811 | 0.144 | 137 | 724 | 0.075 | 0.573 | 197, 206, 217 |
| 0.15 | 0.185 | 0.949 | 0.198 | 211 | 195 | 0.0 | 0.233 | 55, 59, 64 |

Fixed exploratory cutoffs are applied to the same calibrated outer-fold scores from 4,094 development records. The original fold-trained F2 cutoffs ranged from 0.0638 to 0.0758. Sensitivity and false-positive rate are assumed invariant when projecting referrals per 1,000 = 1,000 × [prevalence × sensitivity + (1 − prevalence) × false-positive rate]. Changes in case mix can violate that assumption. The model does not estimate local staffing, patient outcomes or clinical costs. No clinical cutoff was chosen.
