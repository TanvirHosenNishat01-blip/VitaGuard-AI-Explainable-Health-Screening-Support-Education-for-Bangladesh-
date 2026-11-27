# Preprocessing and predictor representation

Both tuned families use fold-local median imputation for continuous inputs, mode imputation for remaining inputs and scaling for numeric inputs. Cleveland categorical codes use one-hot encoding with unknown levels tolerated. Pima zero glucose, blood pressure, skin thickness, insulin and BMI map to missing. Zero pregnancies remains a valid count. DiaBD uses six observed fields plus pulse pressure and the pre-existing high-pressure indicator.

The controlled representation change adds four-knot quadratic splines to continuous inputs before scaling. Both families use the same input records, outer splits and regularization grid. Balanced class weights are compared with uniform weights. No resampling duplicates validation participants. The experiment does not isolate an independent effect for each individual preprocessing operation. [Pipeline](experiment.py)
