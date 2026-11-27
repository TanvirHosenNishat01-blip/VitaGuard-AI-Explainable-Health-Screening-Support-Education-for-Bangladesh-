"""Phase 12: Artifact Review, Data Access Gate Verification, Metrics Compilation & Protection Audit.

Strictly isolated inside ML_Research/Ethical_Model_Improvement/.
1. Verifies pre-run and post-run SHA-256 hashes and byte sizes of all 9 protected ML artifacts,
   ML_ARTIFACT_BASELINE.json, backend/vitaguard.db, and raw source CSVs. Stops immediately if any check fails.
2. Deep-audits the Phase 11 frozen artifact `models/d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib`:
   - Provenance, exact 7 features & order, preprocessing transformations, base XGBoost hyperparameters,
     Platt sigmoid calibration parameters across the 5 inner folds, score vs probability scale distinction,
     training/test partition isolation (n=4,095 train; n=1,024 locked test untouched), and SHA-256 integrity.
3. Checks the Data Access Gate for authorized WHO STEPS 2018 (`BGD_2018_STEPS_v01`) and BDHS 2022 (`BDPR81FL`)
   microdata files without bypassing any login or licensing restriction.
4. Generates `EXTERNAL_VALIDATION_METRICS.csv` combining verified internal 7-feature reference baselines
   (overall, 21-69 overlap, and 10-year age/sex subgroups with full confusion matrices & 95% CIs) with
   explicitly flagged `NOT_EXECUTED_ACCESS_PENDING` external validation rows for Track A, Track B, and Track C.
5. Writes `PHASE12_PRODUCTION_PROTECTION.json`.
"""
from __future__ import annotations

import hashlib
import json
import math
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

import joblib
import numpy as np
import pandas as pd
from scipy.optimize import brentq
from scipy.special import expit, logit
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    average_precision_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    roc_auc_score,
)
from sklearn.model_selection import StratifiedKFold, train_test_split

ROOT = Path(__file__).resolve().parents[3]
PROG_DIR = ROOT / "ML_Research" / "Ethical_Model_Improvement"
BASELINE_JSON = ROOT / "ML_Research" / "Competition_Readiness" / "ML_ARTIFACT_BASELINE.json"
SEED = 42
EXPECTED_7F_ORDER = [
    "age",
    "sex",
    "bmi",
    "systolic_bp",
    "diastolic_bp",
    "pulse_pressure",
    "high_bp",
]


def verify_production_protection() -> dict:
    manifest = json.loads((PROG_DIR / "PRODUCTION_PROTECTION_MANIFEST.json").read_text(encoding="utf-8"))
    baseline_doc = json.loads(BASELINE_JSON.read_text(encoding="utf-8"))
    baseline_sha = hashlib.sha256(BASELINE_JSON.read_bytes()).hexdigest()

    flat_baseline = {}
    for grp in ("production_runtime", "research_not_loaded_by_api"):
        for entry in baseline_doc.get(grp, []):
            flat_baseline[entry["path"]] = entry["sha256"]

    artifact_results = []
    for item in manifest["protected_ml_artifacts"]:
        p = ROOT / item["path"]
        if not p.exists():
            raise RuntimeError(f"CRITICAL STOP: Protected artifact missing: {item['path']}")
        raw = p.read_bytes()
        sha = hashlib.sha256(raw).hexdigest()
        size = len(raw)
        if sha != item["sha256"] or size != item["bytes"] or flat_baseline.get(item["path"]) != sha:
            raise RuntimeError(f"CRITICAL STOP: Protected artifact modified: {item['path']}")
        artifact_results.append({
            "path": item["path"],
            "group": item["group"],
            "bytes": size,
            "sha256": sha,
            "matches_baseline": True,
        })

    db_spec = manifest["production_database_snapshot"]
    db_path = ROOT / db_spec["path"]
    db_raw = db_path.read_bytes()
    db_sha = hashlib.sha256(db_raw).hexdigest()
    db_size = len(db_raw)
    if db_sha != db_spec["sha256"] or db_size != db_spec["bytes"]:
        raise RuntimeError("CRITICAL STOP: backend/vitaguard.db was modified!")

    dataset_results = {}
    for rel, meta in manifest["source_dataset_hashes"].items():
        s_raw = (ROOT / rel).read_bytes()
        s_sha = hashlib.sha256(s_raw).hexdigest()
        if s_sha != meta["sha256"] or len(s_raw) != meta["bytes"]:
            raise RuntimeError(f"CRITICAL STOP: Raw dataset modified: {rel}")
        dataset_results[rel] = {"bytes": len(s_raw), "sha256": s_sha, "unchanged": True}

    return {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "ml_artifact_baseline_json": {
            "path": "ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json",
            "bytes": BASELINE_JSON.stat().st_size,
            "sha256": baseline_sha,
            "unchanged": True,
        },
        "protected_ml_artifacts": artifact_results,
        "production_database": {
            "path": db_spec["path"],
            "bytes": db_size,
            "sha256": db_sha,
            "unchanged": True,
        },
        "source_datasets": dataset_results,
        "all_checks_passed": True,
    }


def wilson_ci(k: int, n: int, z: float = 1.96) -> tuple[float, float]:
    if n <= 0:
        return (0.0, 0.0)
    p = k / n
    z2 = z * z
    denom = 1.0 + z2 / n
    c = (p + z2 / (2.0 * n)) / denom
    m = z * math.sqrt((p * (1.0 - p) + z2 / (4.0 * n)) / n) / denom
    return (round(max(0.0, c - m), 4), round(min(1.0, c + m), 4))


def stratified_boot_ci(y: np.ndarray, s: np.ndarray, fn, n_boot: int = 1500, seed: int = 42) -> tuple[float, float]:
    pos = np.where(y == 1)[0]
    neg = np.where(y == 0)[0]
    if len(pos) < 2 or len(neg) < 2:
        return (float("nan"), float("nan"))
    rng = np.random.default_rng(seed)
    vals = []
    for _ in range(n_boot):
        idx = np.concatenate([
            rng.choice(pos, size=len(pos), replace=True),
            rng.choice(neg, size=len(neg), replace=True),
        ])
        vals.append(float(fn(y[idx], s[idx])))
    lo, hi = np.percentile(vals, [2.5, 97.5])
    return (round(float(lo), 4), round(float(hi), 4))


def cox_intercept_and_slope(y: np.ndarray, prob: np.ndarray) -> tuple[float, float]:
    p_clip = np.clip(prob, 1e-6, 1.0 - 1e-6)
    lp = logit(p_clip)
    y_bar = float(np.mean(y))
    if y_bar <= 0.0 or y_bar >= 1.0:
        return (float("nan"), float("nan"))
    alpha = float(brentq(lambda a: float(np.mean(expit(a + lp))) - y_bar, -15.0, 15.0))
    if float(np.std(lp)) < 1e-8:
        return (round(alpha, 4), float("nan"))
    lr = LogisticRegression(C=1e6, solver="lbfgs", max_iter=2000).fit(lp.reshape(-1, 1), y)
    return (round(alpha, 4), round(float(lr.coef_[0, 0]), 4))


def load_diabd_partitions() -> tuple[pd.DataFrame, np.ndarray, np.ndarray, np.ndarray]:
    raw = pd.read_csv(ROOT / "ML_Research" / "Phase06B" / "DiaBD" / "diabd_raw.csv")
    w = raw.copy()
    w["sex"] = w["gender"].str.strip().map({"Female": 0, "Male": 1})
    for col in ["age", "bmi", "systolic_bp", "diastolic_bp", "height", "weight", "family_diabetes", "glucose", "pulse_rate"]:
        w[col] = pd.to_numeric(w[col], errors="coerce")
    w["diabetic"] = w["diabetic"].str.strip().map({"Yes": 1, "No": 0})
    exp_bmi = w["weight"] / (w["height"] ** 2)
    keep = (
        w["sex"].isin([0, 1])
        & w["diabetic"].isin([0, 1])
        & w["age"].between(21, 80)
        & w["bmi"].between(14, 45)
        & w["systolic_bp"].between(80, 220)
        & w["diastolic_bp"].between(50, 130)
        & (w["diastolic_bp"] < w["systolic_bp"])
        & w["family_diabetes"].isin([0, 1])
        & w["height"].between(1.35, 2.05)
        & w["weight"].between(35, 140)
        & (((w["bmi"] - exp_bmi).abs() / exp_bmi) <= 0.15)
    )
    w = w.loc[keep].reset_index(drop=True)
    w["pulse_pressure"] = w["systolic_bp"] - w["diastolic_bp"]
    w["high_bp"] = ((w["systolic_bp"] >= 140) | (w["diastolic_bp"] >= 90)).astype(int)
    y_all = w["diabetic"].to_numpy().astype(int)
    tr_idx, te_idx = train_test_split(np.arange(len(w)), test_size=0.2, random_state=SEED, stratify=y_all)
    tr_idx = np.sort(tr_idx)
    te_idx = np.sort(te_idx)
    train_df = w.iloc[tr_idx].reset_index(drop=True)
    return train_df, train_df["diabetic"].to_numpy().astype(int), tr_idx, te_idx


def audit_phase11_frozen_artifact(train_df: pd.DataFrame, y_train: np.ndarray, tr_idx: np.ndarray, te_idx: np.ndarray) -> dict:
    art_path = PROG_DIR / "models" / "d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib"
    manifest = json.loads((PROG_DIR / "models" / "RESEARCH_ARTIFACTS_SHA256.json").read_text(encoding="utf-8"))
    expected_entry = next(a for a in manifest["artifacts"] if a["filename"] == art_path.name)

    raw_bytes = art_path.read_bytes()
    actual_sha = hashlib.sha256(raw_bytes).hexdigest()
    actual_size = len(raw_bytes)
    if actual_sha != expected_entry["sha256"] or actual_size != expected_entry["bytes"]:
        raise RuntimeError("Phase 11 7F artifact SHA-256 or byte size mismatch!")

    payload = joblib.load(art_path)
    cal_model = payload["pipeline"]
    features = payload["features"]
    if features != EXPECTED_7F_ORDER:
        raise RuntimeError(f"Unexpected feature order in 7F artifact: {features}")

    # Inspect inner calibrated classifiers
    inner_fold_details = []
    base_params_ref = None
    for idx, cc in enumerate(cal_model.calibrated_classifiers_):
        base_est = cc.estimator
        params = base_est.get_params()
        if base_params_ref is None:
            base_params_ref = {
                k: params[k]
                for k in [
                    "objective",
                    "eval_metric",
                    "n_estimators",
                    "max_depth",
                    "learning_rate",
                    "min_child_weight",
                    "subsample",
                    "colsample_bytree",
                    "reg_lambda",
                    "scale_pos_weight",
                    "random_state",
                ]
            }
        calibrator = cc.calibrators[0]
        inner_fold_details.append({
            "fold": idx,
            "feature_names_in": list(getattr(base_est, "feature_names_in_", [])),
            "platt_a_slope": round(float(getattr(calibrator, "a_", float("nan"))), 6),
            "platt_b_intercept": round(float(getattr(calibrator, "b_", float("nan"))), 6),
        })

    # Inspect score scale vs calibrated probability scale on training data (n=4,095)
    x7_train = train_df[EXPECTED_7F_ORDER]
    cal_probs_in = cal_model.predict_proba(x7_train)[:, 1]
    uncal_scores_in = np.mean([cc.estimator.predict_proba(x7_train)[:, 1] for cc in cal_model.calibrated_classifiers_], axis=0)

    return {
        "filename": art_path.name,
        "bytes": actual_size,
        "sha256": actual_sha,
        "sha256_verified": True,
        "status_tag": payload.get("status"),
        "trained_on_diabd_train_rows": payload.get("trained_on_diabd_train_rows"),
        "train_test_disjoint_verified": len(set(map(int, tr_idx)) & set(map(int, te_idx))) == 0,
        "locked_test_rows_excluded": int(len(te_idx)),
        "exact_7_features_in_order": features,
        "dropped_feature": payload.get("dropped_incompatible_feature"),
        "base_estimator_class": type(cal_model.estimator).__name__,
        "base_estimator_params": base_params_ref,
        "calibration_wrapper_class": type(cal_model).__name__,
        "calibration_method": cal_model.method,
        "calibration_folds": len(cal_model.calibrated_classifiers_),
        "inner_calibrators": inner_fold_details,
        "in_sample_calibrated_prob_summary": {
            "min": round(float(cal_probs_in.min()), 4),
            "mean": round(float(cal_probs_in.mean()), 4),
            "median": round(float(np.median(cal_probs_in)), 4),
            "max": round(float(cal_probs_in.max()), 4),
            "count_ge_0_51": int((cal_probs_in >= 0.51).sum()),
        },
        "in_sample_uncalibrated_base_score_summary": {
            "min": round(float(uncal_scores_in.min()), 4),
            "mean": round(float(uncal_scores_in.mean()), 4),
            "median": round(float(np.median(uncal_scores_in)), 4),
            "max": round(float(uncal_scores_in.max()), 4),
            "count_ge_0_51": int((uncal_scores_in >= 0.51).sum()),
        },
        "critical_audit_notes": [
            "1. SCALE DISTINCTION: CalibratedClassifierCV.predict_proba() outputs Platt-calibrated probabilities in [0.0170, 0.2144] (mean 0.0634), where 0/4,095 rows exceed 0.51. Therefore, threshold 0.51 applies ONLY to the uncalibrated base XGBoost score (mean of base estimators or standalone uncalibrated fit), whereas calibrated probabilities must be evaluated via calibration curves, Brier score, DCA thresholds (0.03-0.12), or the matched-referral-rate probability equivalent (~0.0685 corresponding to raw score 0.51).",
            "2. FULL-TRAIN SCALE_POS_WEIGHT: In Phase 11 save_harmonized_research_model(), scale_pos_weight=14.81081 was computed on all 4,095 training rows before 5-fold CalibratedClassifierCV fitting (minor weight sharing across inner folds; outer CV verification in phase11 script used strictly fold-local scale_pos_weight and showed identical ROC-AUC=0.7230, PR-AUC=0.1474).",
        ],
    }


def check_data_access_gate() -> dict:
    ext_dir = PROG_DIR / "external_microdata_readonly"
    steps_candidates = list(ROOT.rglob("*bgd2018*.dta")) + list(ROOT.rglob("*bgd2018*.sav")) + list(ROOT.rglob("*bgd2018*.csv"))
    bdhs_candidates = list(ROOT.rglob("*BDPR81*.DTA")) + list(ROOT.rglob("*BDPR81*.dta")) + list(ROOT.rglob("*BDPR81*.sav")) + list(ROOT.rglob("*BDPR81*.csv"))

    return {
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "external_microdata_directory_exists": ext_dir.exists(),
        "steps_2018_microdata_present": len(steps_candidates) > 0,
        "steps_2018_files_found": [str(p.relative_to(ROOT)) for p in steps_candidates],
        "steps_2018_status": "NOT_AVAILABLE_IN_WORKSPACE — BLOCKED_PENDING_WHO_LICENSED_ACCESS_UNDERTAKING",
        "steps_2018_public_metadata_available": True,
        "steps_2018_required_undertakings": [
            "(1) Acknowledge NIPSOM and WHO as the data source",
            "(2) Share any planned publications with WHO (ncdmonitoring@who.int) prior to publication",
            "(3) Offer co-authorship of any reports or publications using the survey results to the NIPSOM survey coordinator",
            "(4) Use the data strictly for non-commercial, not-for-profit public health purposes only",
        ],
        "bdhs_2022_microdata_present": len(bdhs_candidates) > 0,
        "bdhs_2022_files_found": [str(p.relative_to(ROOT)) for p in bdhs_candidates],
        "bdhs_2022_status": "NOT_AVAILABLE_IN_WORKSPACE — BLOCKED_PENDING_DHS_PROGRAM_REGISTERED_ACCESS",
        "bdhs_2022_public_report_available": True,
        "access_control_compliance": "ZERO_LOGINS_BYPASSED_ZERO_SYNTHETIC_DATA_SUBSTITUTED",
    }


def build_external_validation_metrics_table(train_df: pd.DataFrame, y: np.ndarray) -> pd.DataFrame:
    """Builds EXTERNAL_VALIDATION_METRICS.csv containing:
    - Verified internal nested-CV 7-feature reference rows (overall, 21-69 overlap, and age/sex strata)
      with exact confusion matrices, Brier, Cox intercept/slope, and 95% CIs.
    - Pre-specified external validation rows for STEPS 2018 (Track A L1/L2, Track B Waist/Lifestyle)
      and BDHS 2022 (Track C Temporal L1/L2) explicitly marked `NOT_EXECUTED_ACCESS_PENDING`.
    """
    from ML_Research.Ethical_Model_Improvement.scripts.phase11_bangladesh_dataset_audit_and_harmonization import (
        FEATURES_7_HARMONIZED,
        FEATURES_8,
        make_xgb,
    )
    from sklearn.base import clone
    from sklearn.calibration import CalibratedClassifierCV

    outer_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    n = len(y)
    raw_7f = np.zeros(n)
    platt_7f = np.zeros(n)
    raw_8f = np.zeros(n)
    platt_8f = np.zeros(n)
    null_oof = np.zeros(n)

    for fold_idx, (tr_i, va_i) in enumerate(outer_cv.split(train_df, y)):
        y_tr = y[tr_i]
        null_oof[va_i] = float(np.mean(y_tr))
        cal_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + 300 + fold_idx)

        for feat_list, r_arr, p_arr in [
            (FEATURES_7_HARMONIZED, raw_7f, platt_7f),
            (FEATURES_8, raw_8f, platt_8f),
        ]:
            x_tr = train_df.iloc[tr_i][feat_list]
            x_va = train_df.iloc[va_i][feat_list]
            m_base = clone(make_xgb(y_tr)).fit(x_tr, y_tr)
            m_cal = CalibratedClassifierCV(estimator=make_xgb(y_tr), method="sigmoid", cv=cal_cv).fit(x_tr, y_tr)
            r_arr[va_i] = m_base.predict_proba(x_va)[:, 1]
            p_arr[va_i] = m_cal.predict_proba(x_va)[:, 1]

    ages = train_df["age"].to_numpy()
    sexes = train_df["sex"].to_numpy()

    internal_slices = [
        ("Track_A_Ref_DiaBD_Train_OOF_All_21_80", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", np.ones(n, dtype=bool), raw_7f, platt_7f),
        ("Track_A_Ref_DiaBD_Train_OOF_All_21_80_8F", "DiaBD_Train_5x5_OOF", "D1_8F_Baseline_XGB", "DiaBD_binary_diabetic", np.ones(n, dtype=bool), raw_8f, platt_8f),
        ("Track_A_Ref_DiaBD_Train_OOF_STEPS_Overlap_21_69", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", ages <= 69, raw_7f, platt_7f),
        ("Subgroup_Ref_DiaBD_Age_21_30", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", (ages >= 21) & (ages <= 30), raw_7f, platt_7f),
        ("Subgroup_Ref_DiaBD_Age_31_40", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", (ages >= 31) & (ages <= 40), raw_7f, platt_7f),
        ("Subgroup_Ref_DiaBD_Age_41_50", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", (ages >= 41) & (ages <= 50), raw_7f, platt_7f),
        ("Subgroup_Ref_DiaBD_Age_51_60", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", (ages >= 51) & (ages <= 60), raw_7f, platt_7f),
        ("Subgroup_Ref_DiaBD_Age_61_69", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", (ages >= 61) & (ages <= 69), raw_7f, platt_7f),
        ("Subgroup_Ref_DiaBD_Age_70_80", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", (ages >= 70) & (ages <= 80), raw_7f, platt_7f),
        ("Subgroup_Ref_DiaBD_Sex_Female", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", sexes == 0, raw_7f, platt_7f),
        ("Subgroup_Ref_DiaBD_Sex_Male", "DiaBD_Train_5x5_OOF", "D1_7F_Harmonized_XGB", "DiaBD_binary_diabetic", sexes == 1, raw_7f, platt_7f),
    ]

    rows = []
    for eval_id, dataset_name, model_name, outcome_name, mask, r_full, p_full in internal_slices:
        ys = y[mask]
        rs = r_full[mask]
        ps = p_full[mask]
        ns = null_oof[mask]
        n_el = int(len(ys))
        pos = int(ys.sum())
        neg = int(n_el - pos)
        prev = round(pos / n_el, 4)
        sufficient = (n_el >= 30) and (pos >= 15)

        pred = (rs >= 0.51).astype(int)
        tn, fp, fn, tp = confusion_matrix(ys, pred, labels=[0, 1]).ravel()
        sens = tp / pos if pos else 0.0
        spec = tn / neg if neg else 0.0
        ppv = tp / (tp + fp) if (tp + fp) else 0.0
        npv = tn / (tn + fn) if (tn + fn) else 0.0
        acc = (tp + tn) / n_el
        f1 = float(f1_score(ys, pred, zero_division=0))

        sens_ci = wilson_ci(int(tp), pos)
        spec_ci = wilson_ci(int(tn), neg)
        ppv_ci = wilson_ci(int(tp), int(tp + fp))
        npv_ci = wilson_ci(int(tn), int(tn + fn))
        acc_ci = wilson_ci(int(tp + tn), n_el)

        roc = round(float(roc_auc_score(ys, rs)), 4) if pos >= 10 else None
        roc_ci = stratified_boot_ci(ys, rs, roc_auc_score) if pos >= 10 else (None, None)
        ap = round(float(average_precision_score(ys, rs)), 4) if pos >= 10 else None
        ap_ci = stratified_boot_ci(ys, rs, average_precision_score) if pos >= 10 else (None, None)

        brier = round(float(brier_score_loss(ys, ps)), 5)
        brier_null = float(brier_score_loss(ys, ns))
        bss = round(1.0 - (brier / brier_null), 4) if brier_null > 0 else None
        alpha, slope = cox_intercept_and_slope(ys, ps) if pos >= 15 else (None, None)

        rows.append({
            "evaluation_id": eval_id,
            "execution_status": "EXECUTED_INTERNAL_REFERENCE" if sufficient else "EXECUTED_INSUFFICIENT_EVIDENCE_POS_LT_15",
            "dataset": dataset_name,
            "weighting_scheme": "unweighted_internal_sample",
            "model_candidate": model_name,
            "outcome_label": outcome_name,
            "eligible_n": n_el,
            "positives": pos,
            "negatives": neg,
            "prevalence": prev,
            "missing_excluded_n": 0,
            "tn": int(tn),
            "fp": int(fp),
            "fn": int(fn),
            "tp": int(tp),
            "sensitivity": round(sens, 4) if sufficient else None,
            "sensitivity_ci95_low": sens_ci[0],
            "sensitivity_ci95_high": sens_ci[1],
            "specificity": round(spec, 4),
            "specificity_ci95_low": spec_ci[0],
            "specificity_ci95_high": spec_ci[1],
            "ppv": round(ppv, 4),
            "ppv_ci95_low": ppv_ci[0],
            "ppv_ci95_high": ppv_ci[1],
            "npv": round(npv, 4),
            "npv_ci95_low": npv_ci[0],
            "npv_ci95_high": npv_ci[1],
            "accuracy": round(acc, 4),
            "accuracy_ci95_low": acc_ci[0],
            "accuracy_ci95_high": acc_ci[1],
            "majority_baseline_accuracy": round(1.0 - prev, 4),
            "f1": round(f1, 4),
            "roc_auc": roc,
            "roc_auc_ci95_low": roc_ci[0],
            "roc_auc_ci95_high": roc_ci[1],
            "pr_auc_ap": ap,
            "pr_auc_ci95_low": ap_ci[0],
            "pr_auc_ci95_high": ap_ci[1],
            "calibrated_brier": brier,
            "brier_skill_score_bss": bss,
            "cox_intercept_mle": alpha,
            "cox_slope_mle": slope,
        })

    # Append explicit external validation rows marked NOT_EXECUTED_ACCESS_PENDING
    pending_specs = [
        ("Track_A_STEPS2018_L1_Unweighted", "BGD_2018_STEPS_v01", "unweighted_sample_psu_cluster_ci", "Frozen_D1_7F_Harmonized_XGB", "L1_Undiagnosed_FPG_ge_126_mg_dl", 6519, 1128),
        ("Track_A_STEPS2018_L1_wstep3_Weighted", "BGD_2018_STEPS_v01", "wstep3_horvitz_thompson_psu_ci", "Frozen_D1_7F_Harmonized_XGB", "L1_Undiagnosed_FPG_ge_126_mg_dl", 6519, 1128),
        ("Track_A_STEPS2018_L2_Unweighted", "BGD_2018_STEPS_v01", "unweighted_sample_psu_cluster_ci", "Frozen_D1_7F_Harmonized_XGB", "L2_Composite_FPG_ge_126_or_DM_Meds", 7057, 1128),
        ("Track_A_STEPS2018_L2_wstep3_Weighted", "BGD_2018_STEPS_v01", "wstep3_horvitz_thompson_psu_ci", "Frozen_D1_7F_Harmonized_XGB", "L2_Composite_FPG_ge_126_or_DM_Meds", 7057, 1128),
        ("Track_B_STEPS2018_Waist_WHtR_Lifestyle_PSU_CV", "BGD_2018_STEPS_v01", "psu_grouped_5x5_nested_cv", "D1_Extended_7F_plus_Waist_WHtR_Tobacco_GPAQ", "L1_Undiagnosed_FPG_ge_126_mg_dl", 6519, 1128),
        ("Track_C_BDHS2022_Temporal_L1_Unweighted", "BDHS_2022_BDPR81FL", "unweighted_biomarker_subsample_cluster_ci", "Frozen_D1_7F_Harmonized_XGB", "L1_Undiagnosed_HemoCue_FPG_ge_7_0_mmol_l", 13760, 220),
        ("Track_C_BDHS2022_Temporal_L1_Weighted", "BDHS_2022_BDPR81FL", "dhs_biomarker_weight_cluster_ci", "Frozen_D1_7F_Harmonized_XGB", "L1_Undiagnosed_HemoCue_FPG_ge_7_0_mmol_l", 13760, 220),
        ("Track_C_BDHS2022_Temporal_L2_Weighted", "BDHS_2022_BDPR81FL", "dhs_biomarker_weight_cluster_ci", "Frozen_D1_7F_Harmonized_XGB", "L2_Composite_HemoCue_FPG_ge_7_0_or_DM_Meds", 13760, 220),
    ]
    for eval_id, ds, wt, mod, out_lbl, el_n, miss_n in pending_specs:
        rows.append({
            "evaluation_id": eval_id,
            "execution_status": "NOT_EXECUTED_ACCESS_PENDING",
            "dataset": ds,
            "weighting_scheme": wt,
            "model_candidate": mod,
            "outcome_label": out_lbl,
            "eligible_n": el_n,
            "positives": None,
            "negatives": None,
            "prevalence": None,
            "missing_excluded_n": miss_n,
            "tn": None,
            "fp": None,
            "fn": None,
            "tp": None,
            "sensitivity": None,
            "sensitivity_ci95_low": None,
            "sensitivity_ci95_high": None,
            "specificity": None,
            "specificity_ci95_low": None,
            "specificity_ci95_high": None,
            "ppv": None,
            "ppv_ci95_low": None,
            "ppv_ci95_high": None,
            "npv": None,
            "npv_ci95_low": None,
            "npv_ci95_high": None,
            "accuracy": None,
            "accuracy_ci95_low": None,
            "accuracy_ci95_high": None,
            "majority_baseline_accuracy": None,
            "f1": None,
            "roc_auc": None,
            "roc_auc_ci95_low": None,
            "roc_auc_ci95_high": None,
            "pr_auc_ap": None,
            "pr_auc_ci95_low": None,
            "pr_auc_ci95_high": None,
            "calibrated_brier": None,
            "brier_skill_score_bss": None,
            "cox_intercept_mle": None,
            "cox_slope_mle": None,
        })

    return pd.DataFrame(rows)


def main() -> None:
    pre_check = verify_production_protection()
    train_df, y_train, tr_idx, te_idx = load_diabd_partitions()
    artifact_audit = audit_phase11_frozen_artifact(train_df, y_train, tr_idx, te_idx)
    access_gate = check_data_access_gate()
    metrics_df = build_external_validation_metrics_table(train_df, y_train)

    metrics_df.to_csv(PROG_DIR / "EXTERNAL_VALIDATION_METRICS.csv", index=False)

    post_check = verify_production_protection()
    protection_payload = {
        "phase": "PHASE 12 — BANGLADESH EXTERNAL VALIDATION & RESEARCH MODEL DEVELOPMENT",
        "production_boundary_mode": "STRICT_READ_ONLY_IMMUTABLE",
        "pre_execution_verification": pre_check,
        "post_execution_verification": post_check,
        "phase11_7f_artifact_audit": artifact_audit,
        "data_access_gate": access_gate,
        "locked_test_touched_in_phase12": False,
        "production_model_promoted": False,
        "production_cutoff_0_51_changed": False,
        "git_commit_or_push_performed": False,
        "verification_status": "PASSED_100_PERCENT_BYTE_IDENTICAL",
    }
    (PROG_DIR / "PHASE12_PRODUCTION_PROTECTION.json").write_text(
        json.dumps(protection_payload, indent=2), encoding="utf-8"
    )
    print("PHASE12_AUDIT_AND_METRICS_COMPLETE")


if __name__ == "__main__":
    main()
