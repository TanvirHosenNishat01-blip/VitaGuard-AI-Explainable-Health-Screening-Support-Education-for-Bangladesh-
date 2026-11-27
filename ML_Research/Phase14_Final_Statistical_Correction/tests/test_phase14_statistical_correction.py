# -*- coding: utf-8 -*-
"""Phase 14 Isolated Unit Test Suite for Final Statistical Correction, Validation & Research Freeze."""
from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[3]
PHASE14_DIR = ROOT / "ML_Research" / "Phase14_Final_Statistical_Correction"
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


class TestPhase14StatisticalCorrection(unittest.TestCase):
    """Comprehensive verification tests for Phase 14 deliverables and Audits A-D."""

    REQUIRED_DELIVERABLES = [
        "PHASE14_FINAL_AUDIT_REPORT.md",
        "ece_consistency_audit.csv",
        "cv_inference_audit.csv",
        "threshold_provenance_audit.csv",
        "score_distribution_comparison.csv",
        "reproducibility_audit.json",
        "PHASE14_TEST_RESULTS.md",
        "PHASE14_CHANGELOG.md",
    ]

    def test_01_all_8_required_deliverables_and_diagnostic_figure_exist(self) -> None:
        for fname in self.REQUIRED_DELIVERABLES:
            fpath = PHASE14_DIR / fname
            self.assertTrue(fpath.exists(), f"Missing Phase 14 deliverable: {fpath}")
            self.assertGreater(fpath.stat().st_size, 300, f"Deliverable unexpectedly small: {fpath}")
        fig_path = PHASE14_DIR / "figures" / "phase14_audit_diagnostics.svg"
        self.assertTrue(fig_path.exists())
        self.assertGreater(fig_path.stat().st_size, 1000)

    def test_02_production_and_prior_phase_artifacts_100pct_unchanged(self) -> None:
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

        repro = json.loads((PHASE14_DIR / "reproducibility_audit.json").read_text(encoding="utf-8"))
        pre_db = repro["pre_execution_immutability_snapshot"]["production_db"]
        post_db = repro["post_execution_immutability_snapshot"]["production_db"]
        self.assertEqual(pre_db["sha256"], post_db["sha256"])
        self.assertEqual(pre_db["bytes"], post_db["bytes"])
        self.assertEqual(sha256_file(PROD_DB_PATH), post_db["sha256"])

        self.assertEqual(
            sha256_file(PHASE11_V1_PATH),
            "f45d4ef481c0e855812a33c1795ad52d6de3749b44fb8b7189c8dab31c2ca84d",
        )
        self.assertEqual(
            sha256_file(PHASE13_V2_PATH),
            "5b5830999f678a838f78db6953b90ef5e834744b029ba844a84127cba3d03f82",
        )

    def test_03_audit_a_ece_consistency_and_folded_normal_bias_proof(self) -> None:
        df = pd.read_csv(PHASE14_DIR / "ece_consistency_audit.csv")
        self.assertGreaterEqual(len(df), 6)
        row0 = df.iloc[0]
        self.assertEqual(float(row0["recomputed_rounded_4dp"]), 0.0005)
        self.assertFalse(bool(row0["point_estimate_inside_naive_percentile_ci95"]))
        self.assertGreater(
            float(row0["theoretical_folded_normal_l1_noise_floor"]),
            float(row0["recomputed_exact_point_estimate"]),
        )
        self.assertEqual(int(row0["n_non_empty_bins"]), 3)
        # Signed control row must be inside its 95% CI
        signed_row = df[df["ece_variant"].str.contains("Signed Calibration-in-the-Large")].iloc[0]
        self.assertTrue(bool(signed_row["point_estimate_inside_naive_percentile_ci95"]))

    def test_04_audit_b_repeated_cv_inference_and_required_wording(self) -> None:
        df = pd.read_csv(PHASE14_DIR / "cv_inference_audit.csv")
        self.assertEqual(len(df), 5)
        req_text = (
            "No statistically reliable performance difference was demonstrated under the available evaluation design. "
            "This does not establish equivalence or prove that the two feature sets perform identically."
        )
        for _, row in df.iterrows():
            self.assertEqual(str(row["required_scientific_conclusion"]), req_text)
            diffs = json.loads(str(row["fold_level_25_paired_differences_json"]))
            self.assertEqual(len(diffs), 25)
            self.assertEqual(float(row["within_repeat_train_overlap_pct"]), 75.0)
            self.assertEqual(float(row["between_repeat_val_overlap_pct"]), 20.0)

    def test_05_audit_c_threshold_provenance_and_distribution_transferability(self) -> None:
        th_df = pd.read_csv(PHASE14_DIR / "threshold_provenance_audit.csv")
        self.assertGreaterEqual(len(th_df), 10)
        all_statuses = " || ".join(th_df["validation_status"].astype(str).tolist())
        self.assertIn(
            "0.51 = INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F — NOT A CLINICAL THRESHOLD",
            all_statuses,
        )
        self.assertIn(
            "EXPLORATORY ONLY — NOT CLINICALLY VALIDATED — NOT FOR DEPLOYMENT",
            all_statuses,
        )

        dist_df = pd.read_csv(PHASE14_DIR / "score_distribution_comparison.csv")
        self.assertEqual(len(dist_df), 11)
        cal_oof = dist_df[dist_df["score_id"] == "CAL_01_PURE_5X5_OOF_PLATT"].iloc[0]
        self.assertEqual(int(cal_oof["count_ge_0_51"]), 0)
        self.assertEqual(int(cal_oof["sample_count"]), 4095)

    def test_06_audit_d_reproducibility_and_governance_strings(self) -> None:
        repro = json.loads((PHASE14_DIR / "reproducibility_audit.json").read_text(encoding="utf-8"))
        self.assertTrue(bool(repro["all_reproduction_checks_passed"]))
        self.assertEqual(
            repro["governance_status"],
            "NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED",
        )
        report_md = (PHASE14_DIR / "PHASE14_FINAL_AUDIT_REPORT.md").read_text(encoding="utf-8")
        self.assertIn("NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED", report_md)
        self.assertIn(
            "No statistically reliable performance difference was demonstrated under the available evaluation design. "
            "This does not establish equivalence or prove that the two feature sets perform identically.",
            report_md,
        )
        self.assertIn(
            "0.51 = INHERITED RESEARCH OPERATING CUTOFF — NOT INDEPENDENTLY VALIDATED FOR 7F — NOT A CLINICAL THRESHOLD",
            report_md,
        )
        self.assertIn(
            "EXPLORATORY ONLY — NOT CLINICALLY VALIDATED — NOT FOR DEPLOYMENT",
            report_md,
        )


if __name__ == "__main__":
    unittest.main()
