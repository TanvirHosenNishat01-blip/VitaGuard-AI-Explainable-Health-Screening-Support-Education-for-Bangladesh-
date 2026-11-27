"""Phase 9: Exact Biostatistical Calibration MLE, Bootstrap CI, and Multi-Seed Stability Audit.

Supplements Phase 6 outputs with:
1. Exact Cox-offset Maximum Likelihood Calibration-in-the-Large (solving mean(sigmoid(alpha + logit(p))) = mean(y),
   avoiding Jensen's inequality bias of mean(logit(p))) and Calibration Slope with 95% bootstrap CIs.
2. Regularized multi-seed (42, 1042, 2042) 5-fold OOF PR-AUC & ROC-AUC stability across top model families.
3. Versioned candidate configurations manifest in models/CANDIDATE_CONFIGURATIONS_v1.json.
4. Verification that all 9 protected ML artifacts and backend/vitaguard.db remain 100% unchanged.
"""
from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
from scipy.optimize import brentq
from scipy.special import expit, logit
from sklearn.base import clone
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.isotonic import IsotonicRegression
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, brier_score_loss, log_loss, roc_auc_score
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import SplineTransformer, StandardScaler
from xgboost import XGBClassifier

ROOT = Path(__file__).resolve().parents[3]
PROG_DIR = ROOT / "ML_Research" / "Ethical_Model_Improvement"
SEED = 42
FEATURES = [
    "age",
    "sex",
    "bmi",
    "systolic_bp",
    "diastolic_bp",
    "family_diabetes",
    "pulse_pressure",
    "high_bp",
]


def verify_protected() -> None:
    manifest = json.loads((PROG_DIR / "PRODUCTION_PROTECTION_MANIFEST.json").read_text(encoding="utf-8"))
    for item in manifest["protected_ml_artifacts"]:
        h = hashlib.sha256((ROOT / item["path"]).read_bytes()).hexdigest()
        if h != item["sha256"]:
            raise RuntimeError(f"Protected artifact mutated: {item['path']}")
    db = manifest["production_database_snapshot"]
    if db["exists"]:
        if hashlib.sha256((ROOT / db["path"]).read_bytes()).hexdigest() != db["sha256"]:
            raise RuntimeError("Production DB mutated!")


def cox_calibration_mle(y: np.ndarray, prob: np.ndarray) -> tuple[float, float]:
    """Exact Van Calster / Steyerberg Cox-logistic calibration-in-the-large (offset slope=1) and calibration slope."""
    p_clip = np.clip(prob, 1e-6, 1.0 - 1e-6)
    lp = logit(p_clip)
    y_bar = float(np.mean(y))
    alpha_mle = float(brentq(lambda a: float(np.mean(expit(a + lp))) - y_bar, -15.0, 15.0))
    lr = LogisticRegression(C=1e6, solver="lbfgs", max_iter=1000)
    lr.fit(lp.reshape(-1, 1), y)
    slope_mle = float(lr.coef_[0, 0])
    return round(alpha_mle, 4), round(slope_mle, 4)


def stratified_boot_ci(y: np.ndarray, s: np.ndarray, fn, n_boot: int = 2000, seed: int = 42) -> tuple[float, float]:
    rng = np.random.default_rng(seed)
    pos = np.where(y == 1)[0]
    neg = np.where(y == 0)[0]
    vals = np.empty(n_boot, dtype=float)
    for b in range(n_boot):
        idx = np.concatenate([
            rng.choice(pos, size=len(pos), replace=True),
            rng.choice(neg, size=len(neg), replace=True),
        ])
        vals[b] = float(fn(y[idx], s[idx]))
    lo, hi = np.percentile(vals, [2.5, 97.5])
    return round(float(lo), 4), round(float(hi), 4)


def load_diabd_train() -> tuple[pd.DataFrame, np.ndarray]:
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
    tr_idx, _ = train_test_split(np.arange(len(w)), test_size=0.2, random_state=SEED, stratify=y_all)
    tr_idx = np.sort(tr_idx)
    train = w.iloc[tr_idx].reset_index(drop=True)
    return train, train["diabetic"].to_numpy().astype(int)


def build_regularized_models(pos_weight: float) -> dict[str, object]:
    spline_ct = ColumnTransformer([
        ("sp", SplineTransformer(n_knots=4, degree=3, include_bias=False), ["age", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure"]),
        ("pass", "passthrough", ["sex", "family_diabetes", "high_bp"]),
    ])
    mono = [1, 0, 1, 1, 0, 0, 0, 1]
    return {
        "C0_baseline_xgb": XGBClassifier(
            objective="binary:logistic",
            eval_metric="logloss",
            n_estimators=200,
            max_depth=3,
            learning_rate=0.03,
            min_child_weight=10,
            subsample=0.8,
            colsample_bytree=0.8,
            reg_lambda=10,
            scale_pos_weight=pos_weight,
            random_state=SEED,
            n_jobs=1,
            verbosity=0,
        ),
        "C1_l2_logistic_reg": Pipeline([
            ("scale", StandardScaler()),
            ("clf", LogisticRegression(C=0.1, class_weight="balanced", max_iter=2000, random_state=SEED)),
        ]),
        "C3_spline_gam_reg": Pipeline([
            ("spline", spline_ct),
            ("scale", StandardScaler()),
            ("clf", LogisticRegression(C=0.1, class_weight="balanced", max_iter=2000, random_state=SEED)),
        ]),
        "C4_monotonic_histgb_reg": HistGradientBoostingClassifier(
            class_weight="balanced",
            monotonic_cst=mono,
            max_leaf_nodes=7,
            min_samples_leaf=60,
            learning_rate=0.03,
            max_iter=150,
            random_state=SEED,
        ),
    }


def main() -> None:
    verify_protected()
    train_df, y = load_diabd_train()
    x_df = train_df[FEATURES]
    pos_weight = float((y == 0).sum() / (y == 1).sum())
    reg_models = build_regularized_models(pos_weight)

    # 1. Exact Cox-MLE calibration verification on 5-fold cross-fitted OOF predictions
    outer_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    cox_cal_records = []
    for cid, est in reg_models.items():
        raw_oof = np.zeros(len(x_df))
        platt_oof = np.zeros(len(x_df))
        iso_oof = np.zeros(len(x_df))
        for fold_idx, (tr_i, va_i) in enumerate(outer_cv.split(x_df, y)):
            x_tr, y_tr = x_df.iloc[tr_i], y[tr_i]
            x_va = x_df.iloc[va_i]
            m_fold = clone(est).fit(x_tr, y_tr)
            raw_oof[va_i] = m_fold.predict_proba(x_va)[:, 1]

            inner_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + 200 + fold_idx)
            in_raw = np.zeros(len(x_tr))
            in_models = []
            for i_tr, i_va in inner_cv.split(x_tr, y_tr):
                mi = clone(est).fit(x_tr.iloc[i_tr], y_tr[i_tr])
                in_raw[i_va] = mi.predict_proba(x_tr.iloc[i_va])[:, 1]
                in_models.append(mi)
            va_avg = np.mean([mi.predict_proba(x_va)[:, 1] for mi in in_models], axis=0)

            platt = LogisticRegression(C=1e6, solver="lbfgs", max_iter=1000)
            platt.fit(logit(np.clip(in_raw, 1e-5, 1 - 1e-5)).reshape(-1, 1), y_tr)
            platt_oof[va_i] = platt.predict_proba(logit(np.clip(va_avg, 1e-5, 1 - 1e-5)).reshape(-1, 1))[:, 1]

            iso = IsotonicRegression(out_of_bounds="clip").fit(in_raw, y_tr)
            iso_oof[va_i] = iso.transform(va_avg)

        for method, probs in [("uncalibrated", raw_oof), ("platt_sigmoid", platt_oof), ("isotonic", iso_oof)]:
            alpha_mle, slope_mle = cox_calibration_mle(y, probs)
            ap_ci = stratified_boot_ci(y, probs, average_precision_score, n_boot=2000, seed=SEED)
            roc_ci = stratified_boot_ci(y, probs, roc_auc_score, n_boot=2000, seed=SEED)
            brier_ci = stratified_boot_ci(y, np.clip(probs, 0, 1), brier_score_loss, n_boot=2000, seed=SEED)
            gate4_mle_pass = (-0.15 <= alpha_mle <= 0.15) and (0.85 <= slope_mle <= 1.15)
            cox_cal_records.append({
                "candidate_id": cid,
                "calibration_method": method,
                "mean_predicted_prob": round(float(np.mean(probs)), 4),
                "observed_prevalence": round(float(np.mean(y)), 4),
                "cox_calibration_in_the_large_mle": alpha_mle,
                "calibration_slope_mle": slope_mle,
                "brier_score": round(float(brier_score_loss(y, np.clip(probs, 0, 1))), 4),
                "brier_ci95_low": brier_ci[0],
                "brier_ci95_high": brier_ci[1],
                "log_loss": round(float(log_loss(y, np.clip(probs, 1e-6, 1 - 1e-6))), 4),
                "pr_auc_ap": round(float(average_precision_score(y, probs)), 4),
                "pr_auc_ci95_low": ap_ci[0],
                "pr_auc_ci95_high": ap_ci[1],
                "roc_auc": round(float(roc_auc_score(y, probs)), 4),
                "roc_auc_ci95_low": roc_ci[0],
                "roc_auc_ci95_high": roc_ci[1],
                "gate4_cox_mle_pass": bool(gate4_mle_pass),
            })

    # 2. Regularized multi-seed stability across seeds [42, 1042, 2042]
    stability = {}
    for cid, est in reg_models.items():
        aps, rocs = [], []
        for s in [42, 1042, 2042]:
            skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=s)
            oof = np.zeros(len(x_df))
            for f_tr, f_va in skf.split(x_df, y):
                oof[f_va] = clone(est).fit(x_df.iloc[f_tr], y[f_tr]).predict_proba(x_df.iloc[f_va])[:, 1]
            aps.append(round(float(average_precision_score(y, oof)), 4))
            rocs.append(round(float(roc_auc_score(y, oof)), 4))
        stability[cid] = {
            "seeds": [42, 1042, 2042],
            "pr_auc_ap_per_seed": aps,
            "pr_auc_mean": round(float(np.mean(aps)), 4),
            "pr_auc_sd": round(float(np.std(aps, ddof=1)), 4),
            "roc_auc_per_seed": rocs,
            "roc_auc_mean": round(float(np.mean(rocs)), 4),
            "roc_auc_sd": round(float(np.std(rocs, ddof=1)), 4),
        }

    cox_df = pd.DataFrame(cox_cal_records)
    cox_df.to_csv(PROG_DIR / "validation" / "cox_calibration_and_bootstrap_ci.csv", index=False)

    stat_summary = {
        "audited_at_utc": datetime.now(timezone.utc).isoformat(),
        "cox_mle_note": "Cox-logistic offset MLE solves mean(expit(alpha + logit(p))) = mean(y), avoiding Jensen's inequality bias inherent in logit(mean(y)) - mean(logit(p)).",
        "regularized_multi_seed_stability": stability,
        "cox_calibration_records": cox_cal_records,
    }
    (PROG_DIR / "validation" / "statistical_audit_summary.json").write_text(json.dumps(stat_summary, indent=2), encoding="utf-8")

    # 3. Versioned candidate configurations manifest in models/
    config_manifest = {
        "schema_version": "1.0.0",
        "program_id": "VITAGUARD-ETHICAL-ML-2026-V1",
        "governance_status": "RESEARCH_ONLY_NOT_APPROVED_FOR_PRODUCTION",
        "feature_allowlist": FEATURES,
        "candidates": {
            "c0_platt_calibrated_research_v1": {
                "base_estimator": "XGBClassifier(n_estimators=200, max_depth=3, learning_rate=0.03, min_child_weight=10, subsample=0.8, colsample_bytree=0.8, reg_lambda=10, scale_pos_weight=14.8108, random_state=42)",
                "calibration_wrapper": "CalibratedClassifierCV(method='sigmoid', cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=42))",
                "training_rows": 4095,
                "locked_test_touched": False,
            },
            "c3_spline_gam_platt_research_v1": {
                "base_estimator": "Pipeline([ColumnTransformer(SplineTransformer(degree=3, include_bias=False) on continuous + passthrough binary), StandardScaler(), LogisticRegression(class_weight='balanced', max_iter=2000, random_state=42)])",
                "calibration_wrapper": "CalibratedClassifierCV(method='sigmoid', cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=42))",
                "training_rows": 4095,
                "locked_test_touched": False,
            },
            "c4_monotonic_histgb_platt_research_v1": {
                "base_estimator": "HistGradientBoostingClassifier(class_weight='balanced', monotonic_cst=[1,0,1,1,0,0,0,1], max_iter=150, random_state=42)",
                "calibration_wrapper": "CalibratedClassifierCV(method='sigmoid', cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=42))",
                "training_rows": 4095,
                "locked_test_touched": False,
            },
        },
    }
    (PROG_DIR / "models" / "CANDIDATE_CONFIGURATIONS_v1.json").write_text(json.dumps(config_manifest, indent=2), encoding="utf-8")

    verify_protected()
    print("PHASE9_STATISTICAL_AUDIT_COMPLETE")


if __name__ == "__main__":
    main()
