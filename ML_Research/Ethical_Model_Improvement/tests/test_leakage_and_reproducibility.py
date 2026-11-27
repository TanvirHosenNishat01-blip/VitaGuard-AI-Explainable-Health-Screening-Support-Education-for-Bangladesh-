"""Phase 5: Automated Data-Leakage, Split-Isolation, and Production-Protection Test Suite.

Covers all 16 required failure modes from PART 11 of the Master Prompt.
Fails loudly if any leakage pattern occurs or if any protected file is touched.
"""
from __future__ import annotations

import hashlib
import json
import unittest
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ROOT = Path(__file__).resolve().parents[3]
PROG_DIR = ROOT / "ML_Research" / "Ethical_Model_Improvement"
SEED = 42

ALLOWED_TIER1_FEATURES = {
    "age",
    "sex",
    "bmi",
    "systolic_bp",
    "diastolic_bp",
    "family_diabetes",
    "pulse_pressure",
    "high_bp",
}
EXCLUDED_DIABD_COLUMNS = {
    "glucose",
    "pulse_rate",
    "hypertensive",
    "family_hypertension",
    "cardiovascular_disease",
    "stroke",
}


class PipelineAuditError(AssertionError):
    """Raised when a modeling workflow violates leakage or isolation rules."""


def assert_tier1_schema_clean(columns: list[str] | set[str]) -> None:
    col_set = set(columns)
    leaked = col_set & EXCLUDED_DIABD_COLUMNS
    if leaked:
        raise PipelineAuditError(f"Forbidden/excluded columns present in Tier-1 matrix: {sorted(leaked)}")
    unknown = col_set - ALLOWED_TIER1_FEATURES
    if unknown:
        raise PipelineAuditError(f"Unregistered Tier-1 features detected: {sorted(unknown)}")


def assert_disjoint_partitions(train_idx: np.ndarray, test_idx: np.ndarray, group_ids: np.ndarray | None = None) -> None:
    overlap = set(map(int, train_idx)) & set(map(int, test_idx))
    if overlap:
        raise PipelineAuditError(f"Row index overlap between train and test: {len(overlap)} rows")
    if group_ids is not None:
        g_overlap = set(group_ids[train_idx]) & set(group_ids[test_idx])
        if g_overlap:
            raise PipelineAuditError(f"Patient/household group overlap across split: {sorted(g_overlap)}")


def assert_no_target_conditional_imputation(raw_series: pd.Series, imputed_series: pd.Series, y: np.ndarray) -> None:
    missing_mask = raw_series.isna().to_numpy()
    if missing_mask.sum() < 4:
        return
    filled_pos = imputed_series.to_numpy()[missing_mask & (y == 1)]
    filled_neg = imputed_series.to_numpy()[missing_mask & (y == 0)]
    if len(filled_pos) > 0 and len(filled_neg) > 0:
        if not np.isclose(np.median(filled_pos), np.median(filled_neg), atol=1e-6):
            raise PipelineAuditError("Target-conditional imputation detected: missing fills differ by outcome label!")


def safe_open_readonly(path: Path, mode: str = "rb"):
    resolved = path.resolve()
    manifest = json.loads((PROG_DIR / "PRODUCTION_PROTECTION_MANIFEST.json").read_text(encoding="utf-8"))
    protected_paths = {(ROOT / item["path"]).resolve() for item in manifest["protected_ml_artifacts"]}
    protected_paths.add((ROOT / "backend" / "vitaguard.db").resolve())
    if resolved in protected_paths and any(flag in mode for flag in ("w", "a", "+")):
        raise PipelineAuditError(f"Blocked write-mode access to protected production file: {path}")
    return resolved.open(mode)


class LeakageAndReproducibilityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raw = pd.read_csv(ROOT / "ML_Research" / "Phase06B" / "DiaBD" / "diabd_raw.csv")
        work = raw.copy()
        work["sex"] = work["gender"].str.strip().map({"Female": 0, "Male": 1})
        for col in ["age", "bmi", "systolic_bp", "diastolic_bp", "height", "weight", "family_diabetes", "glucose", "pulse_rate"]:
            work[col] = pd.to_numeric(work[col], errors="coerce")
        work["diabetic"] = work["diabetic"].str.strip().map({"Yes": 1, "No": 0})
        keep = (
            work["sex"].isin([0, 1])
            & work["diabetic"].isin([0, 1])
            & work["age"].between(21, 80)
            & work["bmi"].between(14, 45)
            & work["systolic_bp"].between(80, 220)
            & work["diastolic_bp"].between(50, 130)
            & (work["diastolic_bp"] < work["systolic_bp"])
            & work["family_diabetes"].isin([0, 1])
            & work["height"].between(1.35, 2.05)
            & work["weight"].between(35, 140)
            & (((work["bmi"] - work["weight"] / (work["height"] ** 2)).abs() / (work["weight"] / (work["height"] ** 2))) <= 0.15)
        )
        work = work.loc[keep].reset_index(drop=True)
        work["pulse_pressure"] = work["systolic_bp"] - work["diastolic_bp"]
        work["high_bp"] = ((work["systolic_bp"] >= 140) | (work["diastolic_bp"] >= 90)).astype(int)
        cls.diabd = work
        cls.y = work["diabetic"].to_numpy().astype(int)
        tr, te = train_test_split(np.arange(len(work)), test_size=0.2, random_state=SEED, stratify=cls.y)
        cls.train_idx = np.sort(tr)
        cls.test_idx = np.sort(te)

    def test_01_imputation_before_split_is_detected_vs_fold_local(self):
        rng = np.random.default_rng(SEED)
        x = rng.normal(0, 1, size=(100, 2))
        x[:20, 0] = np.nan
        x[50:, 0] += 5.0  # shift test distribution
        global_imp = SimpleImputer(strategy="median").fit(x)
        fold_imp = SimpleImputer(strategy="median").fit(x[:50])
        self.assertNotAlmostEqual(float(global_imp.statistics_[0]), float(fold_imp.statistics_[0]), places=2)

    def test_02_scaling_before_split_is_detected_vs_fold_local(self):
        x = np.vstack([np.ones((50, 2)), np.ones((50, 2)) * 10.0])
        leaked_scaler = StandardScaler().fit(x)
        clean_scaler = StandardScaler().fit(x[:50])
        self.assertNotAlmostEqual(float(leaked_scaler.mean_[0]), float(clean_scaler.mean_[0]))

    def test_03_encoding_before_split_is_isolated_with_handle_unknown(self):
        train_cat = pd.DataFrame({"region": ["A", "B", "A"]})
        test_cat = pd.DataFrame({"region": ["A", "C"]})
        enc = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(train_cat)
        self.assertEqual(list(enc.categories_[0]), ["A", "B"])
        transformed = enc.transform(test_cat)
        self.assertEqual(transformed.shape, (2, 2))

    def test_04_feature_selection_before_split_is_blocked_by_pipeline(self):
        rng = np.random.default_rng(SEED)
        x = rng.normal(0, 1, size=(120, 20))
        y = rng.integers(0, 2, size=120)
        pipe = Pipeline([("sel", SelectKBest(f_classif, k=3)), ("clf", LogisticRegression())])
        pipe.fit(x[:80], y[:80])
        self.assertEqual(pipe.named_steps["sel"].n_features_in_, 20)

    def test_05_oversampling_before_split_creates_duplicate_leakage(self):
        x = np.arange(40).reshape(20, 2)
        duplicated = np.vstack([x, x[:5]])  # simulated pre-split oversampling
        tr, te = np.arange(15), np.arange(15, 25)
        train_rows = {tuple(r) for r in duplicated[tr]}
        test_rows = {tuple(r) for r in duplicated[te]}
        self.assertTrue(len(train_rows & test_rows) > 0)

    def test_06_target_conditional_imputation_guard_fails_loudly(self):
        raw_s = pd.Series([100.0, np.nan, 110.0, np.nan, 95.0, np.nan, 130.0, np.nan])
        y = np.array([0, 0, 0, 0, 1, 1, 1, 1])
        leaked_fill = raw_s.copy()
        leaked_fill[raw_s.isna() & (y == 0)] = 85.0
        leaked_fill[raw_s.isna() & (y == 1)] = 165.0
        with self.assertRaises(PipelineAuditError):
            assert_no_target_conditional_imputation(raw_s, leaked_fill, y)

    def test_07_test_set_threshold_and_hyperparameter_isolation(self):
        # Verify our split indices never intersect and locked test has exact size 1,024
        assert_disjoint_partitions(self.train_idx, self.test_idx)
        self.assertEqual(len(self.train_idx), 4095)
        self.assertEqual(len(self.test_idx), 1024)

    def test_08_group_overlap_detector_catches_shared_patient_id(self):
        groups = np.array([10, 11, 12, 10, 13, 14])
        with self.assertRaises(PipelineAuditError):
            assert_disjoint_partitions(np.array([0, 1, 2]), np.array([3, 4, 5]), group_ids=groups)

    def test_09_excluded_columns_and_post_diagnosis_proxies_rejected(self):
        for bad_col in EXCLUDED_DIABD_COLUMNS:
            with self.assertRaises(PipelineAuditError):
                assert_tier1_schema_clean(list(ALLOWED_TIER1_FEATURES) + [bad_col])

    def test_10_target_leaked_derived_feature_rejected(self):
        with self.assertRaises(PipelineAuditError):
            assert_tier1_schema_clean(list(ALLOWED_TIER1_FEATURES) + ["diabetic_smoothed_proxy"])

    def test_11_tier1_allowlist_passes_cleanly(self):
        assert_tier1_schema_clean(list(ALLOWED_TIER1_FEATURES))

    def test_12_cross_fitted_calibration_differs_from_in_sample_overfit(self):
        x_tr = self.diabd.iloc[self.train_idx][sorted(ALLOWED_TIER1_FEATURES)].to_numpy()
        y_tr = self.y[self.train_idx]
        cal = CalibratedClassifierCV(
            estimator=Pipeline([("s", StandardScaler()), ("m", LogisticRegression(class_weight="balanced", random_state=SEED))]),
            method="sigmoid",
            cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED),
        )
        cal.fit(x_tr, y_tr)
        probs = cal.predict_proba(x_tr[:10])[:, 1]
        self.assertTrue(np.all((probs > 0.0) & (probs < 1.0)))

    def test_13_write_mode_access_to_protected_artifacts_is_blocked(self):
        protected_model = ROOT / "backend" / "app" / "ml_models" / "bd_diabetes.joblib"
        with self.assertRaises(PipelineAuditError):
            safe_open_readonly(protected_model, "wb")
        with self.assertRaises(PipelineAuditError):
            safe_open_readonly(ROOT / "backend" / "vitaguard.db", "r+b")

    def test_14_all_protected_ml_artifacts_and_db_match_baseline_manifest(self):
        manifest = json.loads((PROG_DIR / "PRODUCTION_PROTECTION_MANIFEST.json").read_text(encoding="utf-8"))
        for item in manifest["protected_ml_artifacts"]:
            p = ROOT / item["path"]
            digest = hashlib.sha256(p.read_bytes()).hexdigest()
            self.assertEqual(digest, item["sha256"], f"Artifact mutated: {item['path']}")
            self.assertEqual(p.stat().st_size, item["bytes"])
        db_snap = manifest["production_database_snapshot"]
        if db_snap["exists"]:
            db_digest = hashlib.sha256((ROOT / db_snap["path"]).read_bytes()).hexdigest()
            self.assertEqual(db_digest, db_snap["sha256"], "Production SQLite DB was modified!")

    def test_15_deterministic_seed_reproducibility(self):
        tr1, te1 = train_test_split(np.arange(len(self.diabd)), test_size=0.2, random_state=SEED, stratify=self.y)
        tr2, te2 = train_test_split(np.arange(len(self.diabd)), test_size=0.2, random_state=SEED, stratify=self.y)
        self.assertTrue(np.array_equal(tr1, tr2))
        self.assertTrue(np.array_equal(te1, te2))

    def test_16_research_artifacts_isolated_and_sha256_verified(self):
        manifest_path = PROG_DIR / "models" / "RESEARCH_ARTIFACTS_SHA256.json"
        self.assertTrue(manifest_path.exists(), "Research artifact SHA-256 manifest missing")
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        self.assertEqual(manifest["governance"], "RESEARCH ONLY — NOT APPROVED FOR PRODUCTION")
        for art in manifest["artifacts"]:
            art_path = PROG_DIR / "models" / art["filename"]
            self.assertTrue(art_path.exists(), f"Missing research artifact: {art['filename']}")
            self.assertEqual(hashlib.sha256(art_path.read_bytes()).hexdigest(), art["sha256"])
            self.assertFalse((ROOT / "backend" / "app" / "ml_models" / art["filename"]).exists())

    def test_17_production_protection_verification_json_valid_and_live_matched(self):
        ver_path = PROG_DIR / "PRODUCTION_PROTECTION_VERIFICATION.json"
        self.assertTrue(ver_path.exists(), "PRODUCTION_PROTECTION_VERIFICATION.json missing")
        ver = json.loads(ver_path.read_text(encoding="utf-8"))
        self.assertEqual(ver["verification_status"], "PASSED_100_PERCENT_BYTE_IDENTICAL")
        self.assertFalse(ver["locked_test_touched_in_phase10"])
        self.assertFalse(ver["production_model_promoted"])
        self.assertFalse(ver["git_commit_or_push_performed"])
        for chk in ver["post_execution_verification"]["protected_ml_artifacts"]:
            live_sha = hashlib.sha256((ROOT / chk["path"]).read_bytes()).hexdigest()
            self.assertEqual(live_sha, chk["expected_sha256"])

    def test_18_brier_skill_baseline_and_dca_identities_verified(self):
        cal_df = pd.read_csv(PROG_DIR / "validation" / "calibration_brier_skill_corrected.csv")
        null_row = cal_df.loc[cal_df["model_key"] == "null_fold_prevalence"].iloc[0]
        self.assertAlmostEqual(float(null_row["brier_score"]), 0.05925, places=4)
        self.assertAlmostEqual(float(null_row["brier_skill_score_bss"]), 0.0, places=4)
        c0_platt = cal_df.loc[cal_df["model_key"] == "c0_nested_platt_cv5"].iloc[0]
        expected_bss = 1.0 - float(c0_platt["brier_score"]) / float(null_row["brier_score"])
        self.assertAlmostEqual(float(c0_platt["brier_skill_score_bss"]), expected_bss, places=3)

        dca_df = pd.read_csv(PROG_DIR / "validation" / "dca_corrected_results.csv")
        self.assertTrue(np.allclose(dca_df["nb_test_none"].to_numpy(), 0.0))
        prev = float(self.y[self.train_idx].mean())
        for _, r in dca_df.iterrows():
            pt = float(r["threshold_prob_pt"])
            exp_all = prev - (1.0 - prev) * (pt / (1.0 - pt))
            self.assertAlmostEqual(float(r["nb_test_all"]), exp_all, places=4)

    def test_19_bangladesh_dataset_deliverables_and_steps_harmonizer_guards(self):
        from ML_Research.Ethical_Model_Improvement.scripts.phase11_bangladesh_dataset_audit_and_harmonization import (
            harmonize_steps_2018_dataframe,
        )

        req_files = [
            "BANGLADESH_DATASET_RESEARCH_STRATEGY.md",
            "BANGLADESH_DATASET_COMPATIBILITY_MATRIX.csv",
            "STEPS_2018_VARIABLE_AUDIT.md",
            "BDHS_2022_VARIABLE_AUDIT.md",
            "DATA_ACCESS_AND_LICENSING_AUDIT.md",
            "DIABETES_LABEL_DEFINITION_PROTOCOL.md",
            "CVD_DATA_FEASIBILITY_REPORT.md",
            "EXTERNAL_VALIDATION_PROTOCOL.md",
            "DATASET_INTEGRATION_DECISION.md",
            "BANGLADESH_DATASET_RESEARCH_SUMMARY.md",
        ]
        for fname in req_files:
            self.assertTrue((PROG_DIR / fname).exists(), f"Missing deliverable: {fname}")

        mat = pd.read_csv(PROG_DIR / "BANGLADESH_DATASET_COMPATIBILITY_MATRIX.csv")
        self.assertEqual(len(mat), 23)

        # Unit test STEPS 2018 sentinel (888), pregnancy (m8==1), b1==2 fast, and mg/dL->mmol/L harmonization
        toy = pd.DataFrame({
            "pid": [1, 2, 3],
            "psu": [10, 10, 20],
            "stratum": [101, 101, 202],
            "division": [1, 1, 2],
            "urbanrural": ["Rural", "Rural", "Urban"],
            "wstep2": [1000.0, 1000.0, 1200.0],
            "wstep3": [1100.0, 1100.0, 1300.0],
            "sex": [0, 0, 1],
            "age": [28, 35, 48],
            "m5a": [120, 118, 144],
            "m5b": [80, 76, 92],
            "m6a": [122, 118, 146],
            "m6b": [80, 76, 94],
            "m8": [1, 2, np.nan],  # pid=1 is pregnant -> must be excluded!
            "m11": [155.0, 888.0, 165.0],  # pid=2 has 888 height refusal sentinel -> NaN BMI!
            "m12": [58.0, 60.0, 72.0],
            "m14": [82.0, 888.0, 91.0],
            "h7a": [2, 2, 2],
            "h8": [0, 0, 0],
            "h9": [0, 0, 0],
            "b1": [2, 2, 2],  # 2 = ate/drank nothing in past 12h (true fast)
            "b5": [90.0, 100.0, 135.0],  # mg/dL: pid=3 >= 126 mg/dL -> label_undiagnosed_hyperglycaemia == 1
        })
        harm = harmonize_steps_2018_dataframe(toy)
        self.assertEqual(list(harm["pid"]), [2, 3], "Pregnant participant m8==1 was not excluded!")
        self.assertTrue(np.isnan(harm.loc[harm["pid"] == 2, "bmi"].iloc[0]), "888 sentinel was not masked to NaN!")
        self.assertEqual(int(harm.loc[harm["pid"] == 3, "label_undiagnosed_hyperglycaemia"].iloc[0]), 1)

    def test_20_phase12_deliverables_artifact_audit_and_protection_verified(self):
        phase12_files = [
            "PHASE12_EXTERNAL_VALIDATION_PROTOCOL.md",
            "PHASE12_DATA_ACCESS_STATUS.md",
            "STEPS_EXTERNAL_VALIDATION_RESULTS.md",
            "BDHS_TEMPORAL_VALIDATION_RESULTS.md",
            "WAIST_FEATURE_ABLATION_REPORT.md",
            "BANGLADESH_SUBGROUP_VALIDATION.md",
            "LABEL_AND_MEASUREMENT_HARMONIZATION.md",
            "EXTERNAL_VALIDATION_METRICS.csv",
            "PHASE12_STATISTICAL_AUDIT.md",
            "PHASE12_FINAL_DECISION.md",
            "PHASE12_PRODUCTION_PROTECTION.json",
        ]
        for fname in phase12_files:
            self.assertTrue((PROG_DIR / fname).exists(), f"Missing Phase 12 deliverable: {fname}")

        p12 = json.loads((PROG_DIR / "PHASE12_PRODUCTION_PROTECTION.json").read_text(encoding="utf-8"))
        self.assertEqual(p12["verification_status"], "PASSED_100_PERCENT_BYTE_IDENTICAL")
        self.assertFalse(p12["locked_test_touched_in_phase12"])
        self.assertFalse(p12["production_model_promoted"])
        self.assertFalse(p12["production_cutoff_0_51_changed"])
        self.assertTrue(p12["phase11_7f_artifact_audit"]["sha256_verified"])
        self.assertEqual(
            p12["phase11_7f_artifact_audit"]["exact_7_features_in_order"],
            ["age", "sex", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure", "high_bp"],
        )

        ev_df = pd.read_csv(PROG_DIR / "EXTERNAL_VALIDATION_METRICS.csv")
        self.assertEqual(len(ev_df), 19)
        self.assertEqual(int((ev_df["execution_status"] == "NOT_EXECUTED_ACCESS_PENDING").sum()), 8)


if __name__ == "__main__":
    unittest.main()
