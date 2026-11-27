# Dataset inventory and cohort eligibility

| Local table | Rows | Duplicate rows | Conflicting predictor groups |
| --- | --- | --- | --- |
| dataset/processed/test.csv | 154 | 0 | 0 |
| dataset/processed/train.csv | 614 | 0 | 0 |
| dataset/raw/diabetes.csv | 768 | 0 | 0 |
| dataset/raw/heart_cleveland_upload.csv | 297 | 0 | 0 |
| ML_Research/Phase06B/DiaBD/diabd_raw.csv | 5288 | 0 | 0 |
| ML_Research/Phase06B/Pima/pima_canonical_raw.csv | 768 | 0 | 0 |

The historical Pima table and its processed partitions were profiled for provenance. Training uses the canonical Pima table. The DiaBD cleaning policy retains 5,119 of 5,288 rows, including 324 positive labels. The Cleveland table contains 297 rows with 137 positive labels. Each cohort represents a distinct population and target.

[Column profiles](dataset_profiles.json) include missingness, zero counts, quartiles, cardinality and highly correlated pairs. A recorded zero can encode an unavailable measurement in Pima. In particular, insulin missingness changes the interpretation of its distribution. [Raw file hashes](baseline.json) identify the exact inputs.
