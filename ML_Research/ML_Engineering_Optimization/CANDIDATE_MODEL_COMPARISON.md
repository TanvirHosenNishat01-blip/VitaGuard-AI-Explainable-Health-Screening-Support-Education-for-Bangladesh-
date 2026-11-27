# Development validation by pathway

## cleveland

| Family | AP | ROC AUC | Brier | Precision | Recall | FP | FN |
| --- | --- | --- | --- | --- | --- | --- | --- |
| dummy | 0.4552 | 0.4916 | 0.2484 | undefined | 0.0 | 0 | 109 |
| reference | 0.8755 | 0.883 | 0.1391 | 0.8056 | 0.7982 | 21 | 22 |
| linear | 0.8905 | 0.8964 | 0.1274 | 0.6516 | 0.9266 | 54 | 8 |
| spline | 0.8776 | 0.8852 | 0.1357 | 0.6398 | 0.945 | 58 | 6 |

Paired 95% interval for spline minus linear AP [-0.0288, 0.0028]. [Fold and threshold records](results/cleveland.json)

## diabd

| Family | AP | ROC AUC | Brier | Precision | Recall | FP | FN |
| --- | --- | --- | --- | --- | --- | --- | --- |
| dummy | 0.0631 | 0.4985 | 0.0593 | undefined | 0.0 | 0 | 259 |
| reference | 0.1434 | 0.7269 | 0.1861 | 0.131 | 0.6525 | 1121 | 90 |
| linear | 0.1386 | 0.7161 | 0.0571 | 0.1208 | 0.6332 | 1194 | 95 |
| spline | 0.1466 | 0.7243 | 0.0568 | 0.122 | 0.668 | 1245 | 86 |

Paired 95% interval for spline minus linear AP [-0.0089, 0.0236]. [Fold and threshold records](results/diabd.json)

## pima

| Family | AP | ROC AUC | Brier | Precision | Recall | FP | FN |
| --- | --- | --- | --- | --- | --- | --- | --- |
| dummy | 0.3477 | 0.4981 | 0.2271 | undefined | 0.0 | 0 | 214 |
| linear | 0.7063 | 0.8385 | 0.1535 | 0.4662 | 0.9673 | 237 | 7 |
| spline | 0.7009 | 0.8505 | 0.1501 | 0.5088 | 0.9439 | 195 | 12 |

Paired 95% interval for spline minus linear AP [-0.0368, 0.0306]. [Fold and threshold records](results/pima.json)
