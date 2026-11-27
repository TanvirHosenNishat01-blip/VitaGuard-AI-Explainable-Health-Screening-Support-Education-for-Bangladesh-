# Training design and estimands

The primary question was whether additive nonlinear effects improve precision–recall ranking over regularized linear effects under the same tuning budget. Logistic models limit computation and retain a tractable interpretation on small cohorts. The DiaBD tree reference provides an existing nonlinear alternative. All training used one CPU worker.

Outer validation estimates the combined selection, calibration and cutoff procedure. The final per-cohort spline bundle refits on all eligible development records for offline reproducibility. Its performance on those same records is not reported as validation. The paired bootstrap resamples predictor groups 500 times using fixed out-of-fold scores. Intervals capture conditional sampling uncertainty and omit variation from refitting folds or selecting other cohorts. [Protocol](protocol.json) · [Reproduction](REPRODUCIBILITY_GUIDE.md)
