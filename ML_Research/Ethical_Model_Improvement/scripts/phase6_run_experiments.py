"""Phase 6–9 Master Experimental Runner (Strictly Training-Partition Scoped).

Executes the pre-registered research plan in EXPERIMENT_PREREGISTRATION.yaml:
- 5x5 Nested Stratified Cross-Validation across 8 bounded model families on DiaBD train (n=4,095)
- Multi-seed stability verification (seeds 42, 1042, 2042)
- Cross-fitted Platt (sigmoid) & Isotonic probability calibration audit (intercept, slope, Brier, LogLoss, ECE)
- Cost-sensitive & constrained threshold sweep + age-specific threshold hypothesis check
- Age-band, sex, and age*sex subgroup audit with minimum-count rules & feature-signal overlap (Cohen's d)
- Decision Curve Analysis (Net Benefit across threshold probabilities 0.02..0.20 on calibrated probabilities)
- Tier-2 glucose incorporation-bias / target-entanglement demonstration on training split (documented separately)
- Cleveland training-only (n=237) non-fluoroscopy ablation audit
- Saves research-only candidate pipelines & SHA-256 manifest; verifies ZERO mutation of protected files.
"""
from __future__ import annotations

import hashlib
import json
import math
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.calibration import CalibratedClassifierCV
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import ExtraTreesClassifier, HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.isotonic import IsotonicRegression
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    auc,
    average_precision_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    log_loss,
    precision_recall_curve,
    roc_auc_score,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold, train_test_split
from sklearn.naive_bayes import GaussianNB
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


def wilson_ci(k: int, n: int, z: float = 1.96) -> tuple[float, float]:
    if n <= 0:
        return (0.0, 0.0)
    p = k / n
    z2 = z * z
    denom = 1.0 + z2 / n
    c = (p + z2 / (2.0 * n)) / denom
    m = z * math.sqrt((p * (1.0 - p) + z2 / (4.0 * n)) / n) / denom
    return (round(max(0.0, c - m), 4), round(min(1.0, c + m), 4))


def paired_bootstrap_diff_ci(y: np.ndarray, s_cand: np.ndarray, s_base: np.ndarray, fn, n_boot: int = 1500, seed: int = 42) -> tuple[float, float]:
    rng = np.random.default_rng(seed)
    pos = np.where(y == 1)[0]
    neg = np.where(y == 0)[0]
    diffs = []
    for _ in range(n_boot):
        idx = np.concatenate([
            rng.choice(pos, size=len(pos), replace=True),
            rng.choice(neg, size=len(neg), replace=True),
        ])
        diffs.append(float(fn(y[idx], s_cand[idx]) - fn(y[idx], s_base[idx])))
    lo, hi = np.percentile(diffs, [2.5, 97.5])
    return (round(float(lo), 4), round(float(high := hi), 4))


def calibration_slope_intercept(y: np.ndarray, prob: np.ndarray) -> tuple[float, float]:
    clipped = np.clip(prob, 1e-5, 1.0 - 1e-5)
    logit = np.log(clipped / (1.0 - clipped)).reshape(-1, 1)
    lr = LogisticRegression(C=1e6, solver="lbfgs", max_iter=1000)
    lr.fit(logit, y)
    slope = float(lr.coef_[0, 0])
    # Calibration-in-the-large (intercept with slope fixed to 1 approximated via mean log-odds offset)
    obs_prev = np.clip(y.mean(), 1e-5, 1 - 1e-5)
    pred_mean_logit = float(np.mean(logit))
    obs_logit = math.log(obs_prev / (1.0 - obs_prev))
    cal_in_large = obs_logit - pred_mean_logit
    return (round(cal_in_large, 4), round(slope, 4))


def expected_calibration_error(y: np.ndarray, prob: np.ndarray, n_bins: int = 10) -> float:
    bins = np.linspace(0.0, 1.0, n_bins + 1)
    ece = 0.0
    n = len(y)
    for i in range(n_bins):
        mask = (prob >= bins[i]) & (prob < bins[i + 1] if i < n_bins - 1 else prob <= bins[i + 1])
        if mask.any():
            ece += (mask.sum() / n) * abs(float(y[mask].mean()) - float(prob[mask].mean()))
    return round(float(ece), 4)


def pr_auc_trap(y: np.ndarray, s: np.ndarray) -> float:
    p, r, _ = precision_recall_curve(y, s)
    return float(auc(r, p))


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


def build_candidates(pos_weight: float) -> list[tuple[str, str, object, dict]]:
    spline_ct = ColumnTransformer([
        ("sp", SplineTransformer(degree=3, include_bias=False), ["age", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure"]),
        ("pass", "passthrough", ["sex", "family_diabetes", "high_bp"]),
    ])
    # Monotonic constraints aligned to FEATURES order: age(+1), sex(0), bmi(+1), sbp(+1), dbp(0), fam(0), pp(0), high_bp(+1)
    mono = [1, 0, 1, 1, 0, 0, 0, 1]
    return [
        (
            "C0_baseline_xgb",
            "XGBClassifier (Published Baseline)",
            XGBClassifier(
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
            {},
        ),
        (
            "C1_l2_logistic",
            "L2 Regularized LogisticRegression",
            Pipeline([
                ("scale", StandardScaler()),
                ("clf", LogisticRegression(class_weight="balanced", max_iter=2000, random_state=SEED)),
            ]),
            {"clf__C": [0.05, 0.2, 1.0]},
        ),
        (
            "C2_elasticnet_logistic",
            "ElasticNet LogisticRegression",
            Pipeline([
                ("scale", StandardScaler()),
                ("clf", LogisticRegression(penalty="elasticnet", solver="saga", class_weight="balanced", max_iter=3000, random_state=SEED)),
            ]),
            {"clf__C": [0.1, 0.5], "clf__l1_ratio": [0.3, 0.7]},
        ),
        (
            "C3_spline_gam_logistic",
            "Spline Additive Logistic Model (GAM-style)",
            Pipeline([
                ("spline", spline_ct),
                ("scale", StandardScaler()),
                ("clf", LogisticRegression(class_weight="balanced", max_iter=2000, random_state=SEED)),
            ]),
            {"spline__sp__n_knots": [4, 5], "clf__C": [0.1, 0.5]},
        ),
        (
            "C4_monotonic_histgb",
            "Monotonic HistGradientBoosting",
            HistGradientBoostingClassifier(
                class_weight="balanced",
                monotonic_cst=mono,
                max_iter=150,
                random_state=SEED,
            ),
            {"max_leaf_nodes": [7, 15], "min_samples_leaf": [30, 60], "learning_rate": [0.03, 0.05]},
        ),
        (
            "C5_balanced_rf",
            "Balanced RandomForest",
            RandomForestClassifier(
                n_estimators=250,
                class_weight="balanced",
                random_state=SEED,
                n_jobs=1,
            ),
            {"max_depth": [4, 6], "min_samples_leaf": [20, 40]},
        ),
        (
            "C6_extra_trees",
            "Balanced ExtraTrees",
            ExtraTreesClassifier(
                n_estimators=250,
                class_weight="balanced",
                random_state=SEED,
                n_jobs=1,
            ),
            {"max_depth": [5, 7], "min_samples_leaf": [20, 40]},
        ),
        (
            "C7_gaussian_nb",
            "Gaussian Naive Bayes",
            Pipeline([
                ("scale", StandardScaler()),
                ("clf", GaussianNB()),
            ]),
            {"clf__var_smoothing": [1e-9, 1e-2]},
        ),
    ]


def select_threshold_for_recall_floor(y_inner: np.ndarray, scores_inner: np.ndarray, min_recall: float = 0.640) -> float:
    grid = np.linspace(0.15, 0.85, 141)
    best_t = 0.50
    best_fp = 10**9
    for t in grid:
        pred = (scores_inner >= t).astype(int)
        tn, fp, fn, tp = confusion_matrix(y_inner, pred, labels=[0, 1]).ravel()
        rec = tp / (tp + fn) if (tp + fn) else 0.0
        if rec >= min_recall and fp < best_fp:
            best_fp = fp
            best_t = float(t)
    return round(best_t, 4)


def run_nested_cv(x_df: pd.DataFrame, y: np.ndarray, pos_weight: float) -> tuple[pd.DataFrame, dict[str, np.ndarray]]:
    outer_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    candidates = build_candidates(pos_weight)
    oof_store: dict[str, np.ndarray] = {}
    oof_thresh_preds: dict[str, np.ndarray] = {}
    fold_pr_aucs: dict[str, list[float]] = {}

    for cid, label, base_est, grid in candidates:
        print(f"[Nested CV] Running {cid}...", flush=True)
        oof_prob = np.zeros(len(x_df))
        oof_pred = np.zeros(len(x_df), dtype=int)
        fold_aps = []
        for fold_idx, (tr_i, va_i) in enumerate(outer_cv.split(x_df, y)):
            x_tr, y_tr = x_df.iloc[tr_i], y[tr_i]
            x_va, y_va = x_df.iloc[va_i], y[va_i]
            inner_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + fold_idx + 1)
            if grid:
                search = GridSearchCV(
                    estimator=clone(base_est),
                    param_grid=grid,
                    scoring="average_precision",
                    cv=inner_cv,
                    n_jobs=1,
                    refit=True,
                )
                search.fit(x_tr, y_tr)
                chosen = search.best_estimator_
            else:
                chosen = clone(base_est)
                chosen.fit(x_tr, y_tr)

            # Inner OOF threshold selection (never touching x_va/y_va!)
            if cid == "C0_baseline_xgb":
                chosen_t = 0.51
            else:
                inner_oof = np.zeros(len(x_tr))
                for i_tr, i_va in inner_cv.split(x_tr, y_tr):
                    m_in = clone(chosen)
                    m_in.fit(x_tr.iloc[i_tr], y_tr[i_tr])
                    inner_oof[i_va] = m_in.predict_proba(x_tr.iloc[i_va])[:, 1]
                chosen_t = select_threshold_for_recall_floor(y_tr, inner_oof, min_recall=0.640)

            va_scores = chosen.predict_proba(x_va)[:, 1]
            oof_prob[va_i] = va_scores
            oof_pred[va_i] = (va_scores >= chosen_t).astype(int)
            fold_aps.append(float(average_precision_score(y_va, va_scores)))

        oof_store[cid] = oof_prob
        oof_thresh_preds[cid] = oof_pred
        fold_pr_aucs[cid] = fold_aps

    base_scores = oof_store["C0_baseline_xgb"]
    base_tn, base_fp, base_fn, base_tp = confusion_matrix(y, oof_thresh_preds["C0_baseline_xgb"], labels=[0, 1]).ravel()
    base_ap = float(average_precision_score(y, base_scores))

    rows = []
    for cid, label, _, _ in candidates:
        scores = oof_store[cid]
        preds = oof_thresh_preds[cid]
        tn, fp, fn, tp = confusion_matrix(y, preds, labels=[0, 1]).ravel()
        pos = int(tp + fn)
        neg = int(tn + fp)
        rec = tp / pos
        spec = tn / neg
        ppv = tp / (tp + fp) if (tp + fp) else 0.0
        npv = tn / (tn + fn) if (tn + fn) else 0.0
        ap = float(average_precision_score(y, scores))
        roc = float(roc_auc_score(y, scores))
        rec_ci = wilson_ci(int(tp), pos)
        ppv_ci = wilson_ci(int(tp), int(tp + fp))
        d_ap_ci = (0.0, 0.0) if cid == "C0_baseline_xgb" else paired_bootstrap_diff_ci(y, scores, base_scores, average_precision_score)
        gate1_pass = (ap >= base_ap + 0.010) or (fp <= base_fp * 0.90 and rec >= 0.640)
        gate2_pass = rec >= 0.640
        gate3_pass = fp <= base_fp * 1.05
        rows.append({
            "candidate_id": cid,
            "model_family": label,
            "outer_oof_n": int(len(y)),
            "positives": pos,
            "tp": int(tp),
            "fp": int(fp),
            "fn": int(fn),
            "tn": int(tn),
            "sensitivity": round(rec, 4),
            "sensitivity_ci95_low": rec_ci[0],
            "sensitivity_ci95_high": rec_ci[1],
            "specificity": round(spec, 4),
            "ppv": round(ppv, 4),
            "ppv_ci95_low": ppv_ci[0],
            "ppv_ci95_high": ppv_ci[1],
            "npv": round(npv, 4),
            "f1": round(float(f1_score(y, preds, zero_division=0)), 4),
            "accuracy": round((tp + tn) / len(y), 4),
            "balanced_accuracy": round(0.5 * (rec + spec), 4),
            "roc_auc": round(roc, 4),
            "pr_auc_ap": round(ap, 4),
            "pr_auc_fold_sd": round(float(np.std(fold_pr_aucs[cid], ddof=1)), 4),
            "pr_auc_trapezoid": round(pr_auc_trap(y, scores), 4),
            "delta_pr_auc_vs_c0": round(ap - base_ap, 4),
            "delta_pr_auc_ci95_low": d_ap_ci[0],
            "delta_pr_auc_ci95_high": d_ap_ci[1],
            "uncalibrated_brier": round(float(brier_score_loss(y, np.clip(scores, 0, 1))), 4),
            "gate1_nested_superiority": bool(gate1_pass),
            "gate2_recall_floor": bool(gate2_pass),
            "gate3_fp_cap": bool(gate3_pass),
        })
    return pd.DataFrame(rows), oof_store


def run_calibration_audit(x_df: pd.DataFrame, y: np.ndarray, pos_weight: float) -> tuple[pd.DataFrame, dict[str, np.ndarray]]:
    outer_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    selected = [item for item in build_candidates(pos_weight) if item[0] in {"C0_baseline_xgb", "C3_spline_gam_logistic", "C4_monotonic_histgb"}]
    cal_rows = []
    cal_oof_store: dict[str, np.ndarray] = {}

    for cid, label, base_est, grid in selected:
        raw_oof = np.zeros(len(x_df))
        platt_oof = np.zeros(len(x_df))
        iso_oof = np.zeros(len(x_df))

        for fold_idx, (tr_i, va_i) in enumerate(outer_cv.split(x_df, y)):
            x_tr, y_tr = x_df.iloc[tr_i], y[tr_i]
            x_va = x_df.iloc[va_i]
            inner_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + 100 + fold_idx)
            if grid:
                gs = GridSearchCV(clone(base_est), grid, scoring="average_precision", cv=inner_cv, n_jobs=1)
                gs.fit(x_tr, y_tr)
                best_est = gs.best_estimator_
            else:
                best_est = clone(base_est)
                best_est.fit(x_tr, y_tr)

            raw_va = best_est.predict_proba(x_va)[:, 1]
            raw_oof[va_i] = raw_va

            # Cross-fitted inner OOF predictions strictly inside x_tr for fitting Platt & Isotonic calibrators
            inner_raw = np.zeros(len(x_tr))
            inner_models = []
            for i_tr, i_va in inner_cv.split(x_tr, y_tr):
                m_i = clone(best_est)
                m_i.fit(x_tr.iloc[i_tr], y_tr[i_tr])
                inner_raw[i_va] = m_i.predict_proba(x_tr.iloc[i_va])[:, 1]
                inner_models.append(m_i)

            avg_va = np.mean([m_i.predict_proba(x_va)[:, 1] for m_i in inner_models], axis=0)

            # Platt scaling on logit of inner OOF scores
            in_clip = np.clip(inner_raw, 1e-5, 1 - 1e-5)
            va_clip = np.clip(avg_va, 1e-5, 1 - 1e-5)
            platt = LogisticRegression(C=1e6, solver="lbfgs", max_iter=1000)
            platt.fit(np.log(in_clip / (1 - in_clip)).reshape(-1, 1), y_tr)
            platt_oof[va_i] = platt.predict_proba(np.log(va_clip / (1 - va_clip)).reshape(-1, 1))[:, 1]

            # Isotonic regression on inner OOF scores
            iso = IsotonicRegression(out_of_bounds="clip")
            iso.fit(inner_raw, y_tr)
            iso_oof[va_i] = iso.transform(avg_va)

        for method_name, probs in [("uncalibrated", raw_oof), ("platt_sigmoid", platt_oof), ("isotonic", iso_oof)]:
            key = f"{cid}__{method_name}"
            cal_oof_store[key] = probs
            intercept, slope = calibration_slope_intercept(y, probs)
            brier = float(brier_score_loss(y, np.clip(probs, 0, 1)))
            ll = float(log_loss(y, np.clip(probs, 1e-6, 1 - 1e-6)))
            ece = expected_calibration_error(y, probs, n_bins=10)
            gate4_pass = (-0.15 <= intercept <= 0.15) and (0.85 <= slope <= 1.15)
            cal_rows.append({
                "candidate_id": cid,
                "model_family": label,
                "calibration_method": method_name,
                "mean_predicted_prob": round(float(np.mean(probs)), 4),
                "observed_prevalence": round(float(np.mean(y)), 4),
                "brier_score": round(brier, 4),
                "log_loss": round(ll, 4),
                "ece_10bin": ece,
                "calibration_in_the_large": intercept,
                "calibration_slope": slope,
                "pr_auc_ap": round(float(average_precision_score(y, probs)), 4),
                "roc_auc": round(float(roc_auc_score(y, probs)), 4),
                "gate4_calibration_pass": bool(gate4_pass),
            })
    return pd.DataFrame(cal_rows), cal_oof_store


def run_threshold_and_dca(y: np.ndarray, ages: np.ndarray, raw_c0: np.ndarray, platt_c0: np.ndarray, platt_c3: np.ndarray, platt_c4: np.ndarray) -> tuple[pd.DataFrame, pd.DataFrame]:
    t_rows = []
    # 1. Standard threshold sweep on uncalibrated C0
    for t in [0.30, 0.40, 0.45, 0.51, 0.55, 0.60, 0.70]:
        pred = (raw_c0 >= t).astype(int)
        tn, fp, fn, tp = confusion_matrix(y, pred, labels=[0, 1]).ravel()
        t_rows.append({
            "policy_type": "uncalibrated_c0_global_cutoff",
            "threshold_spec": f"score >= {t:.2f}",
            "assumed_fn_fp_cost_ratio": "N/A (score cutoff)",
            "referrals": int(tp + fp),
            "referral_rate": round((tp + fp) / len(y), 4),
            "tp": int(tp),
            "fp": int(fp),
            "fn": int(fn),
            "tn": int(tn),
            "sensitivity": round(tp / (tp + fn), 4),
            "specificity": round(tn / (tn + fp), 4),
            "ppv": round(tp / (tp + fp), 4) if (tp + fp) else 0.0,
            "npv": round(tn / (tn + fn), 4) if (tn + fn) else 0.0,
        })

    # 2. Cost-sensitive Bayes-optimal thresholds on Platt-calibrated C0: p* = 1 / (1 + C_FN/C_FP)
    for cost_ratio in [5, 10, 15, 20]:
        p_star = 1.0 / (1.0 + cost_ratio)
        pred = (platt_c0 >= p_star).astype(int)
        tn, fp, fn, tp = confusion_matrix(y, pred, labels=[0, 1]).ravel()
        t_rows.append({
            "policy_type": "calibrated_c0_cost_sensitive",
            "threshold_spec": f"cal_prob >= {p_star:.4f}",
            "assumed_fn_fp_cost_ratio": f"{cost_ratio}:1 (assumption)",
            "referrals": int(tp + fp),
            "referral_rate": round((tp + fp) / len(y), 4),
            "tp": int(tp),
            "fp": int(fp),
            "fn": int(fn),
            "tn": int(tn),
            "sensitivity": round(tp / (tp + fn), 4),
            "specificity": round(tn / (tn + fp), 4),
            "ppv": round(tp / (tp + fp), 4) if (tp + fp) else 0.0,
            "npv": round(tn / (tn + fn), 4) if (tn + fn) else 0.0,
        })

    # 3. Age-stratified threshold research hypothesis check (lowering 21-40 cutoff to 0.32 vs global 0.51)
    age_pred = np.where(ages <= 40, raw_c0 >= 0.32, raw_c0 >= 0.51).astype(int)
    tn, fp, fn, tp = confusion_matrix(y, age_pred, labels=[0, 1]).ravel()
    t_rows.append({
        "policy_type": "research_age_specific_cutoff_hypothesis",
        "threshold_spec": "age<=40: 0.32; age>40: 0.51",
        "assumed_fn_fp_cost_ratio": "Exploratory subgroup hypothesis",
        "referrals": int(tp + fp),
        "referral_rate": round((tp + fp) / len(y), 4),
        "tp": int(tp),
        "fp": int(fp),
        "fn": int(fn),
        "tn": int(tn),
        "sensitivity": round(tp / (tp + fn), 4),
        "specificity": round(tn / (tn + fp), 4),
        "ppv": round(tp / (tp + fp), 4) if (tp + fp) else 0.0,
        "npv": round(tn / (tn + fn), 4) if (tn + fn) else 0.0,
    })

    # 4. Decision Curve Analysis across calibrated probability thresholds pt
    dca_rows = []
    n = len(y)
    prev = float(y.mean())
    for pt in [0.02, 0.04, 0.06, 0.08, 0.10, 0.12, 0.15, 0.20]:
        odds = pt / (1.0 - pt)
        nb_none = 0.0
        nb_all = prev - (1.0 - prev) * odds
        row = {
            "threshold_probability_pt": pt,
            "nb_test_none": round(nb_none, 5),
            "nb_test_all": round(nb_all, 5),
        }
        for m_key, probs in [
            ("uncalibrated_c0_invalid_prob", raw_c0),
            ("platt_c0_baseline", platt_c0),
            ("platt_c3_spline_gam", platt_c3),
            ("platt_c4_monotonic_histgb", platt_c4),
        ]:
            pred = (probs >= pt).astype(int)
            tn, fp, fn, tp = confusion_matrix(y, pred, labels=[0, 1]).ravel()
            nb = (tp / n) - (fp / n) * odds
            row[f"nb_{m_key}"] = round(float(nb), 5)
        dca_rows.append(row)

    return pd.DataFrame(t_rows), pd.DataFrame(dca_rows)


def run_subgroup_and_young_adult_audit(train_df: pd.DataFrame, y: np.ndarray, c0_raw: np.ndarray, c0_platt: np.ndarray, c4_raw: np.ndarray) -> tuple[pd.DataFrame, dict]:
    ages = train_df["age"].to_numpy()
    sexes = train_df["sex"].to_numpy()
    groups = [
        ("age_21_40", (ages >= 21) & (ages <= 40)),
        ("age_41_60", (ages >= 41) & (ages <= 60)),
        ("age_61_80", (ages >= 61) & (ages <= 80)),
        ("sex_female", sexes == 0),
        ("sex_male", sexes == 1),
        ("age_21_40_female", (ages <= 40) & (sexes == 0)),
        ("age_21_40_male", (ages <= 40) & (sexes == 1)),
        ("age_41_60_female", (ages >= 41) & (ages <= 60) & (sexes == 0)),
        ("age_41_60_male", (ages >= 41) & (ages <= 60) & (sexes == 1)),
        ("age_61_80_female", (ages >= 61) & (sexes == 0)),
        ("age_61_80_male", (ages >= 61) & (sexes == 1)),
    ]
    rows = []
    for g_name, mask in groups:
        yg = y[mask]
        sg = c0_raw[mask]
        pg = c0_platt[mask]
        mg = c4_raw[mask]
        n = int(len(yg))
        pos = int(yg.sum())
        sufficient = (n >= 30) and (pos >= 15)
        pred = (sg >= 0.51).astype(int)
        tn, fp, fn, tp = confusion_matrix(yg, pred, labels=[0, 1]).ravel()
        sens = tp / pos if pos else 0.0
        spec = tn / (tn + fp) if (tn + fp) else 0.0
        ppv = tp / (tp + fp) if (tp + fp) else 0.0
        npv = tn / (tn + fn) if (tn + fn) else 0.0
        s_ci = wilson_ci(int(tp), pos)
        rows.append({
            "subgroup": g_name,
            "n": n,
            "positives": pos,
            "prevalence": round(pos / n, 4) if n else 0.0,
            "evidence_status": "SUFFICIENT_FOR_POINT_ESTIMATE" if sufficient else "INSUFFICIENT EVIDENCE",
            "c0_sensitivity_at_0_51": round(sens, 4) if sufficient else None,
            "c0_sens_ci95_low": s_ci[0],
            "c0_sens_ci95_high": s_ci[1],
            "c0_specificity_at_0_51": round(spec, 4),
            "c0_ppv_at_0_51": round(ppv, 4),
            "c0_npv_at_0_51": round(npv, 4),
            "c0_pr_auc_ap": round(float(average_precision_score(yg, sg)), 4) if pos >= 5 else None,
            "c4_monotonic_pr_auc_ap": round(float(average_precision_score(yg, mg)), 4) if pos >= 5 else None,
            "c0_platt_brier": round(float(brier_score_loss(yg, pg)), 4),
            "c0_platt_mean_prob": round(float(np.mean(pg)), 4),
        })

    # Feature-overlap Cohen's d inside 21-40 vs 41-60
    signal_overlap = {}
    for b_label, mask in [("21_40", ages <= 40), ("41_60", (ages >= 41) & (ages <= 60))]:
        sub = train_df.loc[mask]
        ys = y[mask]
        band_d = {}
        for feat in ["age", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure", "glucose"]:
            p_vals = sub.loc[ys == 1, feat].to_numpy()
            n_vals = sub.loc[ys == 0, feat].to_numpy()
            pooled = math.sqrt(((len(p_vals) - 1) * np.var(p_vals, ddof=1) + (len(n_vals) - 1) * np.var(n_vals, ddof=1)) / (len(p_vals) + len(n_vals) - 2))
            cohen_d = (float(np.mean(p_vals)) - float(np.mean(n_vals))) / pooled if pooled > 0 else 0.0
            band_d[feat] = {
                "pos_mean": round(float(np.mean(p_vals)), 2),
                "neg_mean": round(float(np.mean(n_vals)), 2),
                "cohens_d": round(cohen_d, 4),
            }
        signal_overlap[b_label] = band_d
    return pd.DataFrame(rows), signal_overlap


def run_stability_and_cardio_audits(train_df: pd.DataFrame, y: np.ndarray, pos_weight: float) -> dict:
    # 1. Multi-seed CV stability on DiaBD train
    seed_aps = {"C0_baseline_xgb": [], "C3_spline_gam_logistic": [], "C4_monotonic_histgb": []}
    cands = {c[0]: c[2] for c in build_candidates(pos_weight) if c[0] in seed_aps}
    for s in [42, 1042, 2042]:
        skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=s)
        for cid, est in cands.items():
            oof = np.zeros(len(train_df))
            for f_tr, f_va in skf.split(train_df[FEATURES], y):
                m = clone(est)
                m.fit(train_df.iloc[f_tr][FEATURES], y[f_tr])
                oof[f_va] = m.predict_proba(train_df.iloc[f_va][FEATURES])[:, 1]
            seed_aps[cid].append(round(float(average_precision_score(y, oof)), 4))

    # 2. Tier-2 Target-Entanglement Demonstration on DiaBD Train OOF (Glucose included ONLY as a separate Tier-2 check)
    skf42 = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    tier2_feats = FEATURES + ["glucose"]
    oof_t2 = np.zeros(len(train_df))
    for f_tr, f_va in skf42.split(train_df[tier2_feats], y):
        m2 = Pipeline([("s", StandardScaler()), ("c", LogisticRegression(class_weight="balanced", C=0.5, max_iter=2000, random_state=SEED))])
        m2.fit(train_df.iloc[f_tr][tier2_feats], y[f_tr])
        oof_t2[f_va] = m2.predict_proba(train_df.iloc[f_va][tier2_feats])[:, 1]
    tier2_demo = {
        "pr_auc_ap": round(float(average_precision_score(y, oof_t2)), 4),
        "roc_auc": round(float(roc_auc_score(y, oof_t2)), 4),
        "entanglement_warning": "DiaBD glucose was likely used in defining or recording the diabetic label in smart-health-kit camps; apparent gain includes incorporation bias unless validated against an independent HbA1c/OGTT reference.",
    }

    # 3. Cleveland Training-Partition (n=237) Non-Fluoroscopy Ablation
    cardio = pd.read_csv(ROOT / "dataset" / "raw" / "heart_cleveland_upload.csv")
    c_all_feats = ["age", "sex", "cp", "trestbps", "chol", "fbs", "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal"]
    c_prim_feats = ["age", "sex", "trestbps", "chol", "fbs"]  # realistic primary-care subset without stress ECG/fluoroscopy/thallium
    cy = cardio["condition"].to_numpy().astype(int)
    c_tr, _ = train_test_split(np.arange(len(cardio)), test_size=0.2, random_state=SEED, stratify=cy)
    c_tr = np.sort(c_tr)
    c_train = cardio.iloc[c_tr].reset_index(drop=True)
    cy_tr = cy[c_tr]
    c_skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    cardio_ablation = {}
    for label, cols in [("full_13_referral_features", c_all_feats), ("primary_care_5_non_fluoroscopy", c_prim_feats)]:
        oof_c = np.zeros(len(c_train))
        for f_tr, f_va in c_skf.split(c_train[cols], cy_tr):
            pipe = Pipeline([("s", StandardScaler()), ("m", LogisticRegression(class_weight="balanced", max_iter=1000, random_state=SEED))])
            pipe.fit(c_train.iloc[f_tr][cols], cy_tr[f_tr])
            oof_c[f_va] = pipe.predict_proba(c_train.iloc[f_va][cols])[:, 1]
        pred_c = (oof_c >= 0.50).astype(int)
        tn, fp, fn, tp = confusion_matrix(cy_tr, pred_c, labels=[0, 1]).ravel()
        cardio_ablation[label] = {
            "n_train": int(len(cy_tr)),
            "features": cols,
            "roc_auc": round(float(roc_auc_score(cy_tr, oof_c)), 4),
            "pr_auc_ap": round(float(average_precision_score(cy_tr, oof_c)), 4),
            "sensitivity": round(tp / (tp + fn), 4),
            "specificity": round(tn / (tn + fp), 4),
            "brier": round(float(brier_score_loss(cy_tr, oof_c)), 4),
        }

    return {
        "multi_seed_pr_auc_stability": seed_aps,
        "tier2_glucose_entanglement_check": tier2_demo,
        "cleveland_training_ablation": cardio_ablation,
    }


def save_research_artifacts(x_df: pd.DataFrame, y: np.ndarray, pos_weight: float) -> dict:
    models_dir = PROG_DIR / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    cands = {c[0]: c[2] for c in build_candidates(pos_weight)}

    # Fit research-only calibrated wrappers strictly on DiaBD training split (n=4,095)
    saved = []
    for fname, base in [
        ("c0_platt_calibrated_research_v1.joblib", cands["C0_baseline_xgb"]),
        ("c3_spline_gam_platt_research_v1.joblib", cands["C3_spline_gam_logistic"]),
        ("c4_monotonic_histgb_platt_research_v1.joblib", cands["C4_monotonic_histgb"]),
    ]:
        cal = CalibratedClassifierCV(
            estimator=clone(base),
            method="sigmoid",
            cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED),
        )
        cal.fit(x_df, y)
        payload = {
            "status": "RESEARCH_ONLY_NOT_APPROVED_FOR_PRODUCTION",
            "trained_on_rows": int(len(x_df)),
            "features": FEATURES,
            "pipeline": cal,
        }
        out_path = models_dir / fname
        joblib.dump(payload, out_path)
        saved.append({
            "filename": fname,
            "bytes": out_path.stat().st_size,
            "sha256": hashlib.sha256(out_path.read_bytes()).hexdigest(),
            "status": "RESEARCH ONLY — EXTERNAL VALIDATION REQUIRED",
        })
    manifest = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "governance": "RESEARCH ONLY — NOT APPROVED FOR PRODUCTION",
        "artifacts": saved,
    }
    (models_dir / "RESEARCH_ARTIFACTS_SHA256.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


def main() -> None:
    verify_protected()
    train_df, y = load_diabd_train()
    x_df = train_df[FEATURES]
    pos_weight = float((y == 0).sum() / (y == 1).sum())

    nested_df, oof_store = run_nested_cv(x_df, y, pos_weight)
    cal_df, cal_store = run_calibration_audit(x_df, y, pos_weight)
    thresh_df, dca_df = run_threshold_and_dca(
        y,
        train_df["age"].to_numpy(),
        oof_store["C0_baseline_xgb"],
        cal_store["C0_baseline_xgb__platt_sigmoid"],
        cal_store["C3_spline_gam_logistic__platt_sigmoid"],
        cal_store["C4_monotonic_histgb__platt_sigmoid"],
    )
    sub_df, signal_overlap = run_subgroup_and_young_adult_audit(
        train_df,
        y,
        oof_store["C0_baseline_xgb"],
        cal_store["C0_baseline_xgb__platt_sigmoid"],
        oof_store["C4_monotonic_histgb"],
    )
    extra_audits = run_stability_and_cardio_audits(train_df, y, pos_weight)
    art_manifest = save_research_artifacts(x_df, y, pos_weight)

    (PROG_DIR / "dia_bd").mkdir(parents=True, exist_ok=True)
    (PROG_DIR / "validation").mkdir(parents=True, exist_ok=True)

    nested_df.to_csv(PROG_DIR / "dia_bd" / "nested_cv_results.csv", index=False)
    cal_df.to_csv(PROG_DIR / "dia_bd" / "calibration_results.csv", index=False)
    thresh_df.to_csv(PROG_DIR / "dia_bd" / "threshold_analysis.csv", index=False)
    sub_df.to_csv(PROG_DIR / "dia_bd" / "subgroup_audit.csv", index=False)
    dca_df.to_csv(PROG_DIR / "validation" / "decision_curve_table.csv", index=False)

    summary_payload = {
        "completed_at_utc": datetime.now(timezone.utc).isoformat(),
        "young_adult_feature_signal_overlap": signal_overlap,
        "extra_audits": extra_audits,
        "research_artifacts": art_manifest,
    }
    (PROG_DIR / "dia_bd" / "experiment_summary.json").write_text(json.dumps(summary_payload, indent=2), encoding="utf-8")

    verify_protected()
    print("PHASE6_EXPERIMENTS_COMPLETE")


if __name__ == "__main__":
    main()
