# Pre-Registered 12-Gate Model Promotion Criteria

**Document Version:** `1.0.0` (Locked prior to Phase 6 candidate execution)  
**Authority:** VitaGuard AI Model Governance & Clinical Safety Protocol

No experimental model may replace any artifact in `ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json` unless **every single one** of the 12 mandatory gates below is satisfied simultaneously.

---

## Mandatory Promotion Gates

| Gate # | Requirement | Quantitative / Operational Threshold | Failure Consequence |
| --- | --- | --- | --- |
| **Gate 1** | **Pre-Registered Nested CV Superiority** | Candidate improves outer-fold PR-AUC by `>= +0.010` OR reduces false positives by `>= 10%` at non-inferior sensitivity on `5×5` nested CV (`n = 4,095`). | Reject candidate (`RESEARCH ONLY`) |
| **Gate 2** | **Clinical Sensitivity Floor (Anti-False-Reassurance)** | Training outer-fold sensitivity must remain `>= 0.640` (baseline OOF `0.6486`), with zero increase in missed high-risk cases. | Reject immediately — accuracy gains via higher FN are prohibited |
| **Gate 3** | **False-Alarm & Referral Budget Honesty** | False-positive count must not exceed `1.05×` baseline (`<= 1,226` OOF FPs) unless explicitly justified by an approved clinical capacity study. | Reject threshold/candidate |
| **Gate 4** | **Calibration Reliability (If Probability Claimed)** | Cross-fitted calibration intercept within `[-0.15, +0.15]`, calibration slope within `[0.85, 1.15]`, and Brier score strictly lower than uncalibrated score. Otherwise output must remain labeled **`Uncalibrated Screening Index`**. | Prohibit probability wording |
| **Gate 5** | **Statistical Uncertainty Support** | Paired bootstrap 95% CI on ΔPR-AUC or ΔNet-Benefit must exclude substantial degradation, and all proportions must include Wilson 95% CIs. | Mark inconclusive (`RESEARCH ONLY`) |
| **Gate 6** | **Subgroup & Age-Stratum Audit** | Report performance across `21–40`, `41–60`, `61–80` and sex (`Female`, `Male`); flag any stratum with `n < 30` or `pos < 15` as `INSUFFICIENT EVIDENCE`; introduce no unjustified subgroup harm. | Block silent deployment; require explicit subgroup warning |
| **Gate 7** | **Decision-Analytic Value** | Positive Net Benefit over both `Test All` and `Test None` across plausible referral threshold probabilities (`5%–15%`) after cross-fitted calibration. | Do not claim clinical decision utility |
| **Gate 8** | **Independent External Cohort Validation** | Validated on a geographically/temporally independent Bangladesh cohort (e.g., approved `WHO STEPS BGD_2018` or `BDHS` biomarker microdata) — **internal CV or internal 20% holdout alone is NEVER sufficient**. | Hold at `EXTERNAL VALIDATION REQUIRED` |
| **Gate 9** | **Lawful Provenance & Redistribution Rights** | Written verification of dataset license and permission to distribute derived weights in software. | Hold at `NOT APPROVED FOR PRODUCTION` |
| **Gate 10** | **Automated Leakage & Reproducibility Pass** | `100%` pass on all 16 automated leakage, split-isolation, and seed-reproducibility checks in `tests/test_leakage_and_reproducibility.py`. | Quarantine experiment immediately |
| **Gate 11** | **Clinical Intended-Use & XAI Specification** | Documented intended use, prohibited uses, and verified explanation alignment (`TreeSHAP` / additive partial dependence / coefficients). | Block release |
| **Gate 12** | **Versioned Artifact & SHA-256 Governance** | New versioned filename, updated model card, zero silent overwrite of baseline artifacts, and formal sign-off. | Block release |

---

## Default Binding Rule

If **Gate 8 (Independent External Cohort Validation)** or **Gate 9 (Verified License)** cannot be completed within the in-repository data boundary, the mandatory final recommendation is:

> **`NO PRODUCTION MODEL REPLACEMENT RECOMMENDED — RETAIN CANDIDATES AS VERSIONED RESEARCH ARTIFACTS PENDING INDEPENDENT EXTERNAL VALIDATION.`**
