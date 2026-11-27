# Reproduce the development experiment

From the repository root in PowerShell, use the backend environment and a fresh destination.

```powershell
$researchDir = 'ML_Research/ML_Engineering_Optimization'
$replayDir = Join-Path $env:TEMP ('vitaguard-replay-' + [guid]::NewGuid())
backend/venv/Scripts/python.exe "$researchDir/experiment.py" $replayDir
backend/venv/Scripts/python.exe "$researchDir/test_research.py"
Get-FileHash "$replayDir/*_offline.joblib"
```

[Environment, dependency versions and input hashes](baseline.json) · [Selection protocol](protocol.json) · [Independent replay verification](verification.json). Windows 11, Python 3.14.4, eight logical CPUs. Training uses one numerical worker. A replay reproduced each serialized bundle byte-for-byte and every pooled family metric.

Only load trusted local joblib files. Include the research directory on Python's module search path for the serialized preprocessing function. Use the bundle's ordered features, including the two DiaBD engineered fields from the repository design function. Apply its estimator, transform the positive probability to the clipped logit used in experiment.py, then apply the stored sigmoid calibrator and research cutoff.

profile_and_plot.py generates profiles and figures. explain.py generates fold-level feature perturbations. benchmark.py and slot_benchmark.py use disposable databases and accept a fresh output label. Historical before measurements were collected prior to editing the implementation.
