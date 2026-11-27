# -*- coding: utf-8 -*-
"""Phase 13 Isolated Unit Test Suite for Scientific Integrity, Implementation Verification & Reproducibility."""
from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from scipy.special import expit

ROOT = Path(__file__).resolve().parents[3]
PHASE13_DIR = ROOT / "ML_Research" / "Phase13_Final_Audit"
ETHICAL_DIR = ROOT / "ML_Research" / "Ethical_Model_Improvement"
BASELINE_JSON_PATH = ROOT / "ML_Research" / "Competition_Readiness" / "ML_ARTIFACT_BASELINE.json"
PROD_DB_PATH = ROOT / "backend" / "vitaguard.db"
PHASE11_V1_PATH = ETHICAL_DIR / "models" / "d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib"
PHASE13_V2_PATH = PHASE13_DIR / "models" / "d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v2_audited.joblib"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


class TestPhase13FinalAudit(unittest.TestCase):
    """Comprehensive verification tests for Phase 13 deliverables and Critical Audits A-F."""

    REQUIRED_DELIVERABLES = [
        "PHASE13_EXECUTIVE_AUDIT.md",
        "PHASE13_ARTIFACT_PROVENANCE_AUDIT.md",
        "CALIBRATED_CLASSIFIER_IMPLEMENTATION_AUDIT.md",
        "THRESHOLD_PROVENANCE_AUDIT.md",
        "DIA_BD_STEPS_LABEL_COMPATIBILITY.md",
        "CALIBRATION_STATISTICAL_AUDIT.md",
        "METRIC_RECONCILIATION_AUDIT.md",
        "LEAKAGE_AND_REPRODUCIBILITY_AUDIT.md",
        "EXTERNAL_VALIDATION_READINESS.md",
        "PHASE13_PRODUCTION_PROTECTION.json",
        "PHASE13_REPRODUCIBILITY_MANIFEST.json",
        "PHASE13_DISCREPANCY_LOG.csv",
        "PHASE13_FINAL_RESEARCH_DECISION.md",
    ]

    def test_01_all_13_required_deliverables_exist_and_non_empty(self) -> None:
        for fname in self.REQUIRED_DELIVERABLES:
            fpath = PHASE13_DIR / fname
            self.assertTrue(fpath.exists(), f"Missing Phase 13 deliverable: {fpath}")
            self.assertGreater(fpath.stat().st_size, 250, f"Deliverable unexpectedly small: {fpath}")

    def test_02_production_protection_hashes_and_database_intact(self) -> None:
        self.assertEqual(
            sha256_file(BASELINE_JSON_PATH),
            "fc6e00d620819f47e513742281dfec2746f6a425046fe9c3c9db963f065ba0c6",
        )
        baseline_doc = json.loads(BASELINE_JSON_PATH.read_text(encoding="utf-8"))
        entries = baseline_doc["production_runtime"] + baseline_doc["research_not_loaded_by_api"]
        self.assertEqual(len(entries), 9)
        for item in entries:
            apath = ROOT / item["path"]
            self.assertEqual(sha256_file(apath), item["sha256"])
            self.assertEqual(apath.stat().st_size, int(item["bytes"]))

        self.assertEqual(PROD_DB_PATH.stat().st_size, 360448)
        self.assertEqual(
            sha256_file(PROD_DB_PATH),
            "a804e06546d0eda63f71426b35c43c64e6b6d5fb139095c3232a40dd819375c1",
        )
        self.assertEqual(
            sha256_file(PHASE11_V1_PATH),
            "f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d",
        )

    def test_03_critical_audit_a_calibrated_classifier_internals(self) -> None:
        bundle = joblib.load(PHASE11_V1_PATH)
        cal_model = bundle["pipeline"]
        self.assertEqual(len(cal_model.calibrated_classifiers_), 5)
        self.assertEqual(list(cal_model.classes_), [0, 1])

        x_dummy = pd.DataFrame(
            {
                "age": [35.0, 52.0, 64.0],
                "sex": [0, 1, 0],
                "bmi": [23.5, 28.1, 31.0],
                "systolic_bp": [120.0, 145.0, 160.0],
                "diastolic_bp": [80.0, 92.0, 95.0],
                "pulse_pressure": [40.0, 53.0, 65.0],
                "high_bp": [0, 1, 1],
            }
        )
        fold_cal_probs = []
        for cc in cal_model.calibrated_classifiers_:
            self.assertTrue(hasattr(cc, "estimator"))
            self.assertEqual(type(cc.estimator).__name__, "XGBClassifier")
            raw_p = cc.estimator.predict_proba(x_dummy)[:, 1]
            self.assertEqual(raw_p.shape, (3,))
            self.assertTrue(np.all(np.isfinite(raw_p)))
            self.assertTrue(np.all((raw_p > 0.0) & (raw_p < 1.0)))

            sig = cc.calibrators[0]
            self.assertEqual(type(sig).__name__, "_SigmoidCalibration")
            manual_p = expit(-(float(sig.a_) * np.asarray(raw_p, dtype=np.float64) + float(sig.b_)))
            cc_p = cc.predict_proba(x_dummy)[:, 1]
            self.assertLess(float(np.max(np.abs(manual_p - cc_p))), 1e-6)
            fold_cal_probs.append(cc_p)

        ens_p = np.mean(fold_cal_probs, axis=0)
        sklearn_p = cal_model.predict_proba(x_dummy)[:, 1]
        self.assertLess(float(np.max(np.abs(ens_p - sklearn_p))), 1e-14)

    def test_04_critical_audit_a_v2_audited_research_artifact(self) -> None:
        import sys
        script_dir = PHASE13_DIR / "scripts"
        if str(script_dir) not in sys.path:
            sys.path.insert(0, str(script_dir))
        import phase13_master_verification_audit as p13_mod  # noqa: F401
        sys.modules["__main__"].DynamicPosWeightXGBClassifier = p13_mod.DynamicPosWeightXGBClassifier

        self.assertTrue(PHASE13_V2_PATH.exists())
        v2 = joblib.load(PHASE13_V2_PATH)
        self.assertIn("uncalibrated_full_train_base_model", v2)
        self.assertIn("calibrated_model", v2)
        self.assertIn("pure_oof_1x5_uncalibrated_summary", v2)
        self.assertIn("pure_oof_1x5_calibrated_summary", v2)
        self.assertEqual(v2["features"], ["age", "sex", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure", "high_bp"])

    def test_05_critical_audit_b_threshold_provenance_label(self) -> None:
        th_md = (PHASE13_DIR / "THRESHOLD_PROVENANCE_AUDIT.md").read_text(encoding="utf-8")
        self.assertIn("INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F", th_md)
        self.assertIn("train_bd_diabetes.py", th_md)

    def test_06_critical_audit_c_label_compatibility_matrix(self) -> None:
        lbl_md = (PHASE13_DIR / "DIA_BD_STEPS_LABEL_COMPATIBILITY.md").read_text(encoding="utf-8")
        self.assertIn("PARTIALLY COMPATIBLE", lbl_md)
        self.assertIn("24.69%", lbl_md)
        self.assertIn("46.69%", lbl_md)

    def test_07_critical_audit_d_bootstrap_confidence_intervals(self) -> None:
        manifest = json.loads((PHASE13_DIR / "PHASE13_REPRODUCIBILITY_MANIFEST.json").read_text(encoding="utf-8"))
        audit_d = manifest["critical_audit_d_summary"]
        for key in ["c0_8f_seed_plus_300", "d1_7f_seed_plus_300", "c0_8f_seed_plus_500_phase10_convention", "d1_7f_seed_plus_500_phase10_convention"]:
            self.assertIn(key, audit_d)
            cal = audit_d[key]["platt_calibrated"]
            for ci_key in ["roc_auc_ci95", "pr_auc_ci95", "brier_ci95", "bss_pct_ci95", "cox_intercept_ci95", "cox_slope_ci95"]:
                self.assertIn(ci_key, cal)
                self.assertEqual(len(cal[ci_key]), 2)
                self.assertLess(cal[ci_key][0], cal[ci_key][1])

    def test_08_critical_audit_ef_discrepancy_log_and_metric_reconciliation(self) -> None:
        disc_df = pd.read_csv(PHASE13_DIR / "PHASE13_DISCREPANCY_LOG.csv")
        self.assertEqual(len(disc_df), 5)
        self.assertEqual(list(disc_df["Discrepancy_ID"]), ["DISC-01", "DISC-02", "DISC-03", "DISC-04", "DISC-05"])

        manifest = json.loads((PHASE13_DIR / "PHASE13_REPRODUCIBILITY_MANIFEST.json").read_text(encoding="utf-8"))
        ef = manifest["critical_audit_ef_summary"]
        self.assertEqual(ef["age_band_sum_n"], 4095)
        self.assertEqual(ef["age_band_sum_positives"], 259)
        self.assertEqual(ef["sex_stratum_sum_n"], 4095)
        self.assertEqual(ef["sex_stratum_sum_positives"], 259)


if __name__ == "__main__":
    unittest.main()
