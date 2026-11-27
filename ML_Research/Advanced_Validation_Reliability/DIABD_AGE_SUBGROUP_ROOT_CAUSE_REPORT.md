# Younger DiaBD records and missed positive labels

The earlier spline detected 13 of 53 younger positives (24.5%, Wilson 95% interval 14.9–37.6%) and 160 of 206 older positives (77.7%, 71.5–82.8%). Younger adults had lower sensitivity in all five outer folds. These intervals treat positive records as independent and condition on the fitted rules. They omit site and refitting uncertainty.

| Fold | Younger train positives / N | Younger validation TP / positives | Older train positives / N | Older validation TP / positives | Inner cutoff |
| --- | --- | --- | --- | --- | --- |
| 1 | 43 / 1448 | 1 / 10 | 164 / 1827 | 29 / 42 | 0.0758 |
| 2 | 43 / 1404 | 2 / 10 | 164 / 1871 | 33 / 42 | 0.0748 |
| 3 | 41 / 1444 | 5 / 12 | 166 / 1831 | 35 / 40 | 0.0638 |
| 4 | 41 / 1441 | 2 / 12 | 166 / 1834 | 28 / 40 | 0.0711 |
| 5 | 44 / 1443 | 3 / 9 | 164 / 1833 | 35 / 42 | 0.071 |

Among 1,795 younger records, 53 carried the positive label and 1,742 were negative (2.95% positive). Among 2,299 older records, 206 were positive and 2,093 negative (8.96%). The median score of younger positives was 0.0416 versus 0.1142 for older positives. All five trained cutoffs were above the younger positive median. Younger negatives had a median score of 0.0277 and an upper quartile of 0.0473, showing overlap. Mean scores were 0.0360 and 0.0843 in younger and older groups, respectively. Calibration slopes were 0.68 and 1.09. The younger estimate rests on only 53 positives.

The 40 missed younger positives had median BMI 21.88 and systolic BP 129 mmHg. Among 13 detected younger positives the medians were 29.02 and 140 mmHg. Raised pressure co-occurred with a positive label in 29/504 younger and 149/1,142 older records. Without raised pressure the counts were 24/1,291 and 57/1,157. Age, pressure, measurement context and recruitment may all contribute. These comparisons cannot identify a biological cause or verify the source labels.

Removing age under the same nested procedure detected 26/53 younger positives and 152/206 older positives. Overall false negatives fell from 86 to 81 while false positives rose from 1,245 to 1,521 and AP fell from 0.1466 to 0.1326. The ablation changes the fitted model, calibration and threshold together. It fails the prespecified follow-up rule. It does not justify removing age or adopting group-specific thresholds. [Protocol](protocol.md) · [Full fold records](age_results.json)
