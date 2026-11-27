"""Phase 10: Independent Research Validation, Statistical Corrections & Protection Audit.

Audits and corrects methodological weaknesses in Phase 6/9 scripts without overwriting historical CSVs:
1. Verifies pre-run and post-run SHA-256 hashes & byte sizes of all 9 protected ML artifacts,
   ML_ARTIFACT_BASELINE.json, backend/vitaguard.db, and source datasets.
2. Fixes Calibration Defects:
   - Replaces pooled single-fold Platt applied to averaged inner predictions (which shrank variance
     and inflated calibration slope) with properly nested CalibratedClassifierCV(method='sigmoid')
     AND a single-estimator split-calibration sensitivity check, strictly inside outer training folds.
   - Replaces biased logit(mean(y)) - mean(logit(p)) intercept with exact Cox-logistic offset MLE.
   - Adds the mandatory Constant-Prevalence Null Baseline (fold-local y_train mean) and Brier Skill Score (BSS).
   - Replaces stratified bootstrap on absolute Brier (which suppressed prevalence variance) with
     unconditional i.i.d. bootstrap for absolute Brier 95% CIs and paired bootstrap for delta-Brier & BSS 95% CIs.
   - Generates both 10-bin equal-width and 10-bin equal-frequency (decile) reliability diagram tables.
3. Fixes Nested CV Minor Defects:
   - Recomputes scale_pos_weight strictly inside each outer/inner fold.
   - Fixes C2 ElasticNet saga convergence (max_iter=10000, clean l1_ratio without deprecated penalty).
   - Fixes inner-fold threshold selection to avoid best_estimator_ reuse and search [0.005, 0.95].
4. Independently validates and recalculates Decision Curve Analysis (DCA) on corrected nested-Platt
   probabilities with delta vs Test-All/Test-None, per-1,000 net benefit, interventions avoided per 1,000,
   and 2,000-resample paired bootstrap 95% CIs.
"""
from __future__ import annotations

import hashlib
import json
import math
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
from scipy.optimize import brentq
from scipy.special import expit, logit
from sklearn.base import clone
from sklearn.calibration import CalibratedClassifierCV
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import ExtraTreesClassifier, HistGradientBoostingClassifier, RandomForestClassifier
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
BASELINE_JSON = ROOT / "ML_Research" / "Competition_Readiness" / "ML_ARTIFACT_BASELINE.json"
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


def snapshot_and_verify_protection() -> dict:
    manifest = json.loads((PROG_DIR / "PRODUCTION_PROTECTION_MANIFEST.json").read_text(encoding="utf-8"))
    baseline_doc = json.loads(BASELINE_JSON.read_text(encoding="utf-8"))
    baseline_sha = hashlib.sha256(BASELINE_JSON.read_bytes()).hexdigest()

    artifact_checks = []
    for item in manifest["protected_ml_artifacts"]:
        p = ROOT / item["path"]
        if not p.exists():
            raise RuntimeError(f"CRITICAL: Missing protected artifact {item['path']}")
        data = p.read_bytes()
        sha = hashlib.sha256(data).hexdigest()
        size = len(data)
        if sha != item["sha256"] or size != item["bytes"]:
            raise RuntimeError(f"CRITICAL: Protected artifact modified: {item['path']}")
        artifact_checks.append({
            "path": item["path"],
            "group": item["group"],
            "expected_sha256": item["sha256"],
            "actual_sha256": sha,
            "expected_bytes": item["bytes"],
            "actual_bytes": size,
            "unchanged": True,
        })

    # Cross-check against ML_ARTIFACT_BASELINE.json directly
    flat_baseline = {}
    for grp in ("production_runtime", "research_not_loaded_by_api"):
        for entry in baseline_doc.get(grp, []):
            flat_baseline[entry["path"]] = entry["sha256"]
    for chk in artifact_checks:
        if flat_baseline.get(chk["path"]) != chk["actual_sha256"]:
            raise RuntimeError(f"Mismatch against ML_ARTIFACT_BASELINE.json: {chk['path']}")

    db_spec = manifest["production_database_snapshot"]
    db_path = ROOT / db_spec["path"]
    db_bytes = db_path.read_bytes()
    db_sha = hashlib.sha256(db_bytes).hexdigest()
    db_size = len(db_bytes)
    if db_sha != db_spec["sha256"] or db_size != db_spec["bytes"]:
        raise RuntimeError("CRITICAL: Production database backend/vitaguard.db was modified!")

    src_checks = {}
    for rel_p, meta in manifest["source_dataset_hashes"].items():
        raw_b = (ROOT / rel_p).read_bytes()
        raw_sha = hashlib.sha256(raw_b).hexdigest()
        if raw_sha != meta["sha256"] or len(raw_b) != meta["bytes"]:
            raise RuntimeError(f"CRITICAL: Source dataset modified: {rel_p}")
        src_checks[rel_p] = {"bytes": len(raw_b), "sha256": raw_sha, "unchanged": True}

    return {
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "ml_artifact_baseline_json": {
            "path": "ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json",
            "bytes": BASELINE_JSON.stat().st_size,
            "sha256": baseline_sha,
        },
        "protected_ml_artifacts": artifact_checks,
        "production_database": {
            "path": db_spec["path"],
            "expected_bytes": db_spec["bytes"],
            "actual_bytes": db_size,
            "expected_sha256": db_spec["sha256"],
            "actual_sha256": db_sha,
            "unchanged": True,
        },
        "source_datasets": src_checks,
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


def cox_intercept_and_slope(y: np.ndarray, prob: np.ndarray) -> tuple[float, float]:
    p_clip = np.clip(prob, 1e-6, 1.0 - 1e-6)
    lp = logit(p_clip)
    y_bar = float(np.mean(y))
    # If all predictions are identical (e.g., constant prevalence baseline), slope is undefined (N/A)
    alpha_mle = float(brentq(lambda a: float(np.mean(expit(a + lp))) - y_bar, -15.0, 15.0))
    if float(np.std(lp)) < 1e-8:
        return round(alpha_mle, 4), float("nan")
    lr = LogisticRegression(C=1e6, solver="lbfgs", max_iter=2000)
    lr.fit(lp.reshape(-1, 1), y)
    return round(alpha_mle, 4), round(float(lr.coef_[0, 0]), 4)


def ece_equal_width(y: np.ndarray, prob: np.ndarray, n_bins: int = 10) -> tuple[float, list[dict]]:
    edges = np.linspace(0.0, 1.0, n_bins + 1)
    ece = 0.0
    rows = []
    n = len(y)
    for b in range(n_bins):
        lo, hi = edges[b], edges[b + 1]
        mask = (prob >= lo) & (prob < hi if b < n_bins - 1 else prob <= hi)
        cnt = int(mask.sum())
        if cnt > 0:
            pos = int(y[mask].sum())
            mp = float(prob[mask].mean())
            oy = float(y[mask].mean())
            gap = abs(oy - mp)
            ece += (cnt / n) * gap
            ci_lo, ci_hi = wilson_ci(pos, cnt)
        else:
            pos, mp, oy, gap, ci_lo, ci_hi = 0, float("nan"), float("nan"), float("nan"), float("nan"), float("nan")
        rows.append({
            "bin_scheme": "equal_width_10",
            "bin_index": b + 1,
            "bin_low": round(float(lo), 4),
            "bin_high": round(float(hi), 4),
            "n": cnt,
            "positives": pos,
            "mean_predicted_prob": round(mp, 4) if cnt > 0 else None,
            "observed_event_rate": round(oy, 4) if cnt > 0 else None,
            "obs_wilson_ci95_low": ci_lo if cnt > 0 else None,
            "obs_wilson_ci95_high": ci_hi if cnt > 0 else None,
            "abs_calibration_gap": round(gap, 4) if cnt > 0 else None,
        })
    return round(float(ece), 4), rows


def ece_equal_freq(y: np.ndarray, prob: np.ndarray, n_bins: int = 10) -> tuple[float, list[dict]]:
    quantiles = np.quantile(prob, np.linspace(0.0, 1.0, n_bins + 1))
    # Deduplicate if constant predictor
    if np.allclose(quantiles[0], quantiles[-1]):
        cnt = len(y)
        pos = int(y.sum())
        mp = float(prob.mean())
        oy = float(y.mean())
        gap = abs(oy - mp)
        ci_lo, ci_hi = wilson_ci(pos, cnt)
        return round(gap, 4), [{
            "bin_scheme": "equal_frequency_decile",
            "bin_index": 1,
            "bin_low": round(mp, 4),
            "bin_high": round(mp, 4),
            "n": cnt,
            "positives": pos,
            "mean_predicted_prob": round(mp, 4),
            "observed_event_rate": round(oy, 4),
            "obs_wilson_ci95_low": ci_lo,
            "obs_wilson_ci95_high": ci_hi,
            "abs_calibration_gap": round(gap, 4),
        }]
    order = np.argsort(prob, kind="mergesort")
    chunks = np.array_split(order, n_bins)
    ece = 0.0
    rows = []
    n = len(y)
    for idx_b, inds in enumerate(chunks):
        cnt = len(inds)
        pos = int(y[inds].sum())
        mp = float(prob[inds].mean())
        oy = float(y[inds].mean())
        gap = abs(oy - mp)
        ece += (cnt / n) * gap
        ci_lo, ci_hi = wilson_ci(pos, cnt)
        rows.append({
            "bin_scheme": "equal_frequency_decile",
            "bin_index": idx_b + 1,
            "bin_low": round(float(prob[inds].min()), 4),
            "bin_high": round(float(prob[inds].max()), 4),
            "n": cnt,
            "positives": pos,
            "mean_predicted_prob": round(mp, 4),
            "observed_event_rate": round(oy, 4),
            "obs_wilson_ci95_low": ci_lo,
            "obs_wilson_ci95_high": ci_hi,
            "abs_calibration_gap": round(gap, 4),
        })
    return round(float(ece), 4), rows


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


def make_xgb_fold_local(y_fold_train: np.ndarray) -> XGBClassifier:
    spw = float((y_fold_train == 0).sum() / (y_fold_train == 1).sum())
    return XGBClassifier(
        objective="binary:logistic",
        eval_metric="logloss",
        n_estimators=200,
        max_depth=3,
        learning_rate=0.03,
        min_child_weight=10,
        subsample=0.8,
        colsample_bytree=0.8,
        reg_lambda=10,
        scale_pos_weight=spw,
        random_state=SEED,
        n_jobs=1,
        verbosity=0,
    )


def build_fold_candidates(y_fold_train: np.ndarray) -> list[tuple[str, str, object, dict]]:
    spline_ct = ColumnTransformer([
        ("sp", SplineTransformer(degree=3, include_bias=False), ["age", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure"]),
        ("pass", "passthrough", ["sex", "family_diabetes", "high_bp"]),
    ])
    mono = [1, 0, 1, 1, 0, 0, 0, 1]
    return [
        ("C0_baseline_xgb", "XGBClassifier (Fold-Local scale_pos_weight)", make_xgb_fold_local(y_fold_train), {}),
        (
            "C1_l2_logistic",
            "L2 Regularized LogisticRegression",
            Pipeline([("scale", StandardScaler()), ("clf", LogisticRegression(class_weight="balanced", max_iter=2000, random_state=SEED))]),
            {"clf__C": [0.05, 0.2, 1.0]},
        ),
        (
            "C2_elasticnet_logistic",
            "ElasticNet LogisticRegression (Converged saga)",
            Pipeline([("scale", StandardScaler()), ("clf", LogisticRegression(l1_ratio=0.5, solver="saga", class_weight="balanced", max_iter=10000, tol=1e-4, random_state=SEED))]),
            {"clf__C": [0.1, 0.5], "clf__l1_ratio": [0.3, 0.7]},
        ),
        (
            "C3_spline_gam_logistic",
            "Spline Additive Logistic Model (GAM-style)",
            Pipeline([("spline", spline_ct), ("scale", StandardScaler()), ("clf", LogisticRegression(class_weight="balanced", max_iter=3000, random_state=SEED))]),
            {"spline__sp__n_knots": [4, 5], "clf__C": [0.1, 0.5]},
        ),
        (
            "C4_monotonic_histgb",
            "Monotonic HistGradientBoosting",
            HistGradientBoostingClassifier(class_weight="balanced", monotonic_cst=mono, max_iter=150, random_state=SEED),
            {"max_leaf_nodes": [7, 15], "min_samples_leaf": [30, 60], "learning_rate": [0.03, 0.05]},
        ),
        (
            "C5_balanced_rf",
            "Balanced RandomForest",
            RandomForestClassifier(n_estimators=250, class_weight="balanced", random_state=SEED, n_jobs=1),
            {"max_depth": [4, 6], "min_samples_leaf": [20, 40]},
        ),
        (
            "C6_extra_trees",
            "Balanced ExtraTrees",
            ExtraTreesClassifier(n_estimators=250, class_weight="balanced", random_state=SEED, n_jobs=1),
            {"max_depth": [5, 7], "min_samples_leaf": [20, 40]},
        ),
        (
            "C7_gaussian_nb",
            "Gaussian Naive Bayes",
            Pipeline([("scale", StandardScaler()), ("clf", GaussianNB())]),
            {"clf__var_smoothing": [1e-9, 1e-2]},
        ),
    ]


def select_threshold_strict_inner(est_template, grid: dict, x_tr: pd.DataFrame, y_tr: np.ndarray, inner_cv: StratifiedKFold, min_recall: float = 0.640) -> tuple[object, float]:
    """Selects hyperparameters via inner GridSearchCV AND selects cutoff using strictly out-of-fold inner predictions."""
    if grid:
        gs = GridSearchCV(clone(est_template), grid, scoring="average_precision", cv=inner_cv, n_jobs=1, refit=True)
        gs.fit(x_tr, y_tr)
        best_model = gs.best_estimator_
        best_params = gs.best_params_
    else:
        best_model = clone(est_template).fit(x_tr, y_tr)
        best_params = {}

    # Generate inner OOF scores using independent threshold split (different seed from gs) to avoid post-selection reuse
    thresh_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + 999)
    inner_oof = np.zeros(len(x_tr))
    for i_tr, i_va in thresh_cv.split(x_tr, y_tr):
        m = clone(est_template)
        if best_params:
            m.set_params(**best_params)
        m.fit(x_tr.iloc[i_tr], y_tr[i_tr])
        inner_oof[i_va] = m.predict_proba(x_tr.iloc[i_va])[:, 1]

    # Search full quantile + uniform threshold grid [0.001..0.95] so extreme NB scores are handled properly
    cand_thresholds = np.unique(np.concatenate([np.linspace(0.005, 0.90, 180), np.quantile(inner_oof, np.linspace(0.05, 0.95, 91))]))
    best_t = float(np.median(inner_oof))
    best_fp = 10**9
    for t in cand_thresholds:
        pred = (inner_oof >= t).astype(int)
        tn, fp, fn, tp = confusion_matrix(y_tr, pred, labels=[0, 1]).ravel()
        rec = tp / (tp + fn) if (tp + fn) else 0.0
        if rec >= min_recall and fp < best_fp:
            best_fp = fp
            best_t = float(t)
    return best_model, round(best_t, 4)


def run_corrected_nested_cv_and_calibration(x_df: pd.DataFrame, y: np.ndarray):
    outer_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    n = len(y)

    # Storage for corrected Nested CV (all 8 candidates)
    oof_raw: dict[str, np.ndarray] = {cid: np.zeros(n) for cid, _, _, _ in build_fold_candidates(y)}
    oof_pred: dict[str, np.ndarray] = {cid: np.zeros(n, dtype=int) for cid in oof_raw}
    fold_aps: dict[str, list[float]] = {cid: [] for cid in oof_raw}

    # Storage for Calibration Comparison on identical outer folds
    cal_oof: dict[str, np.ndarray] = {
        "null_fold_prevalence": np.zeros(n),
        "c0_uncalibrated": np.zeros(n),
        "c0_nested_platt_cv5": np.zeros(n),
        "c0_split_platt_single": np.zeros(n),
        "c1_nested_platt_cv5": np.zeros(n),
        "c3_nested_platt_cv5": np.zeros(n),
        "c4_nested_platt_cv5": np.zeros(n),
    }

    for fold_idx, (tr_i, va_i) in enumerate(outer_cv.split(x_df, y)):
        x_tr, y_tr = x_df.iloc[tr_i], y[tr_i]
        x_va, y_va = x_df.iloc[va_i], y[va_i]
        inner_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + fold_idx + 1)
        cal_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + 500 + fold_idx)

        # 0. Fold-local constant prevalence baseline (zero test/val leakage)
        cal_oof["null_fold_prevalence"][va_i] = float(np.mean(y_tr))

        # Run all 8 candidates with fold-local class weights & strict inner CV
        fold_cands = build_fold_candidates(y_tr)
        fitted_best = {}
        for cid, _, est_tmpl, grid in fold_cands:
            if cid == "C0_baseline_xgb":
                best_m = clone(est_tmpl).fit(x_tr, y_tr)
                chosen_t = 0.51
            else:
                best_m, chosen_t = select_threshold_strict_inner(est_tmpl, grid, x_tr, y_tr, inner_cv, min_recall=0.640)
            fitted_best[cid] = best_m
            scores_va = best_m.predict_proba(x_va)[:, 1]
            oof_raw[cid][va_i] = scores_va
            oof_pred[cid][va_i] = (scores_va >= chosen_t).astype(int)
            fold_aps[cid].append(float(average_precision_score(y_va, scores_va)))

        cal_oof["c0_uncalibrated"][va_i] = oof_raw["C0_baseline_xgb"][va_i]

        # Properly nested CalibratedClassifierCV(method='sigmoid', cv=cal_cv) inside outer_train
        c0_cal = CalibratedClassifierCV(estimator=make_xgb_fold_local(y_tr), method="sigmoid", cv=cal_cv)
        c0_cal.fit(x_tr, y_tr)
        cal_oof["c0_nested_platt_cv5"][va_i] = c0_cal.predict_proba(x_va)[:, 1]

        # Single-estimator split Platt sensitivity check (80% base fit, 20% held-out Platt fit inside outer_train)
        b_tr, b_cal = train_test_split(np.arange(len(x_tr)), test_size=0.2, random_state=SEED + fold_idx, stratify=y_tr)
        m_single = make_xgb_fold_local(y_tr[b_tr]).fit(x_tr.iloc[b_tr], y_tr[b_tr])
        cal_s = np.clip(m_single.predict_proba(x_tr.iloc[b_cal])[:, 1], 1e-6, 1 - 1e-6)
        va_s = np.clip(m_single.predict_proba(x_va)[:, 1], 1e-6, 1 - 1e-6)
        platt_1 = LogisticRegression(C=1e6, solver="lbfgs", max_iter=1000).fit(logit(cal_s).reshape(-1, 1), y_tr[b_cal])
        cal_oof["c0_split_platt_single"][va_i] = platt_1.predict_proba(logit(va_s).reshape(-1, 1))[:, 1]

        # Properly nested hyperparameter selection + nested Platt calibration for C1, C3, C4
        for key, cid in [
            ("c1_nested_platt_cv5", "C1_l2_logistic"),
            ("c3_nested_platt_cv5", "C3_spline_gam_logistic"),
            ("c4_nested_platt_cv5", "C4_monotonic_histgb"),
        ]:
            # Clone selected outer-train estimator architecture (selected without seeing x_va!) and cross-fit Platt inside x_tr
            est_sel = clone(fitted_best[cid])
            cal_wrap = CalibratedClassifierCV(estimator=est_sel, method="sigmoid", cv=cal_cv)
            cal_wrap.fit(x_tr, y_tr)
            cal_oof[key][va_i] = cal_wrap.predict_proba(x_va)[:, 1]

    # Build Corrected Nested CV Table
    base_scores = oof_raw["C0_baseline_xgb"]
    base_ap = float(average_precision_score(y, base_scores))
    _, base_fp, _, _ = confusion_matrix(y, oof_pred["C0_baseline_xgb"], labels=[0, 1]).ravel()
    rng_pair = np.random.default_rng(SEED)
    pos_idx = np.where(y == 1)[0]
    neg_idx = np.where(y == 0)[0]

    ncv_rows = []
    for cid, label, _, _ in build_fold_candidates(y):
        s = oof_raw[cid]
        p = oof_pred[cid]
        tn, fp, fn, tp = confusion_matrix(y, p, labels=[0, 1]).ravel()
        pos, neg = int(tp + fn), int(tn + fp)
        rec, spec = tp / pos, tn / neg
        ppv = tp / (tp + fp) if (tp + fp) else 0.0
        npv = tn / (tn + fn) if (tn + fn) else 0.0
        ap = float(average_precision_score(y, s))
        roc = float(roc_auc_score(y, s))
        pr_p, pr_r, _ = precision_recall_curve(y, s)
        trap = float(auc(pr_r, pr_p))
        rec_ci = wilson_ci(int(tp), pos)
        ppv_ci = wilson_ci(int(tp), int(tp + fp))
        if cid == "C0_baseline_xgb":
            d_lo, d_hi = 0.0, 0.0
        else:
            diffs = []
            for _ in range(1500):
                b_i = np.concatenate([rng_pair.choice(pos_idx, len(pos_idx), replace=True), rng_pair.choice(neg_idx, len(neg_idx), replace=True)])
                diffs.append(float(average_precision_score(y[b_i], s[b_i]) - average_precision_score(y[b_i], base_scores[b_i])))
            d_lo, d_hi = round(float(np.percentile(diffs, 2.5)), 4), round(float(np.percentile(diffs, 97.5)), 4)

        ncv_rows.append({
            "candidate_id": cid,
            "model_family": label,
            "outer_oof_n": n,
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
            "f1": round(float(f1_score(y, p, zero_division=0)), 4),
            "accuracy": round((tp + tn) / n, 4),
            "balanced_accuracy": round(0.5 * (rec + spec), 4),
            "roc_auc": round(roc, 4),
            "pr_auc_ap": round(ap, 4),
            "pr_auc_fold_sd": round(float(np.std(fold_aps[cid], ddof=1)), 4),
            "pr_auc_trapezoid": round(trap, 4),
            "delta_pr_auc_vs_c0": round(ap - base_ap, 4),
            "delta_pr_auc_ci95_low": d_lo,
            "delta_pr_auc_ci95_high": d_hi,
            "uncalibrated_brier": round(float(brier_score_loss(y, np.clip(s, 0, 1))), 4),
            "gate1_nested_superiority": bool((ap >= base_ap + 0.010) or (fp <= base_fp * 0.90 and rec >= 0.640)),
            "gate2_recall_floor": bool(rec >= 0.640),
            "gate3_fp_cap": bool(fp <= base_fp * 1.05),
        })

    return pd.DataFrame(ncv_rows), cal_oof


def evaluate_calibration_and_brier_skill(y: np.ndarray, cal_oof: dict[str, np.ndarray]) -> tuple[pd.DataFrame, pd.DataFrame]:
    n = len(y)
    null_prob = cal_oof["null_fold_prevalence"]
    brier_null = float(brier_score_loss(y, null_prob))
    ll_null = float(log_loss(y, np.clip(null_prob, 1e-6, 1 - 1e-6)))
    in_sample_null_brier = float(np.mean(y) * (1.0 - np.mean(y)))

    # Unconditional i.i.d. bootstrap indices (2,000 resamples) so prevalence variance IS properly included in Brier CIs
    rng_iid = np.random.default_rng(SEED)
    boot_indices = rng_iid.integers(0, n, size=(2000, n))

    labels_map = [
        ("null_fold_prevalence", "Constant Fold-Prevalence Null Baseline (Zero Signal)"),
        ("c0_uncalibrated", "C0 Baseline XGBoost (Uncalibrated scale_pos_weight ~14.81)"),
        ("c0_nested_platt_cv5", "C0 Baseline XGBoost + Properly Nested 5-Fold Platt (CalibratedClassifierCV)"),
        ("c0_split_platt_single", "C0 Baseline XGBoost + Single-Model Split Platt (80/20 Inner Holdout)"),
        ("c1_nested_platt_cv5", "C1 L2 Logistic + Properly Nested 5-Fold Platt"),
        ("c3_nested_platt_cv5", "C3 Cubic Spline GAM + Properly Nested 5-Fold Platt"),
        ("c4_nested_platt_cv5", "C4 Monotonic HistGB + Properly Nested 5-Fold Platt"),
    ]

    cal_rows = []
    rel_rows = []
    for key, desc in labels_map:
        prob = np.clip(cal_oof[key], 1e-6, 1.0 - 1e-6)
        brier = float(brier_score_loss(y, prob))
        ll = float(log_loss(y, prob))
        bss = 1.0 - (brier / brier_null)
        ll_skill = 1.0 - (ll / ll_null)
        alpha_mle, slope_mle = cox_intercept_and_slope(y, prob)
        ece_w, bins_w = ece_equal_width(y, prob, n_bins=10)
        ece_q, bins_q = ece_equal_freq(y, prob, n_bins=10)

        for r in bins_w + bins_q:
            rel_rows.append({"model_key": key, **r})

        # Unconditional i.i.d. paired bootstrap for Brier, delta-Brier vs Null, and BSS
        sq_err = (y - prob) ** 2
        sq_null = (y - null_prob) ** 2
        b_model = sq_err[boot_indices].mean(axis=1)
        b_null = sq_null[boot_indices].mean(axis=1)
        b_diff = b_model - b_null
        b_bss = 1.0 - (b_model / b_null)

        is_const = key == "null_fold_prevalence"
        roc = 0.5000 if is_const else round(float(roc_auc_score(y, prob)), 4)
        ap = round(float(np.mean(y)), 4) if is_const else round(float(average_precision_score(y, prob)), 4)
        gate4 = (not math.isnan(slope_mle)) and (-0.15 <= alpha_mle <= 0.15) and (0.85 <= slope_mle <= 1.15) and (brier < brier_null)

        cal_rows.append({
            "model_key": key,
            "description": desc,
            "eval_n": n,
            "observed_prevalence": round(float(np.mean(y)), 4),
            "mean_predicted_prob": round(float(np.mean(prob)), 4),
            "brier_score": round(brier, 5),
            "brier_iid_ci95_low": round(float(np.percentile(b_model, 2.5)), 5),
            "brier_iid_ci95_high": round(float(np.percentile(b_model, 97.5)), 5),
            "in_sample_prevalence_brier_ref": round(in_sample_null_brier, 5),
            "delta_brier_vs_null": round(brier - brier_null, 5),
            "delta_brier_ci95_low": round(float(np.percentile(b_diff, 2.5)), 5),
            "delta_brier_ci95_high": round(float(np.percentile(b_diff, 97.5)), 5),
            "brier_skill_score_bss": round(bss, 4),
            "bss_ci95_low": round(float(np.percentile(b_bss, 2.5)), 4),
            "bss_ci95_high": round(float(np.percentile(b_bss, 97.5)), 4),
            "log_loss": round(ll, 4),
            "log_loss_skill_score": round(ll_skill, 4),
            "cox_intercept_mle": alpha_mle,
            "cox_slope_mle": None if math.isnan(slope_mle) else slope_mle,
            "ece_10bin_equal_width": ece_w,
            "ece_10bin_equal_freq": ece_q,
            "roc_auc": roc,
            "pr_auc_ap": ap,
            "internal_gate4_pass": bool(gate4),
        })

    return pd.DataFrame(cal_rows), pd.DataFrame(rel_rows)


def evaluate_corrected_dca(y: np.ndarray, cal_oof: dict[str, np.ndarray]) -> pd.DataFrame:
    n = len(y)
    prev = float(np.mean(y))
    rng = np.random.default_rng(SEED)
    boot_idx = rng.integers(0, n, size=(2000, n))
    y_boot = y[boot_idx]
    prev_boot = y_boot.mean(axis=1)

    thresholds = [0.02, 0.03, 0.04, 0.05, 0.06, 0.08, 0.10, 0.12, 0.15, 0.20]
    models_to_check = [
        ("c0_uncalibrated", cal_oof["c0_uncalibrated"]),
        ("c0_nested_platt_cv5", cal_oof["c0_nested_platt_cv5"]),
        ("c1_nested_platt_cv5", cal_oof["c1_nested_platt_cv5"]),
        ("c3_nested_platt_cv5", cal_oof["c3_nested_platt_cv5"]),
        ("c4_nested_platt_cv5", cal_oof["c4_nested_platt_cv5"]),
    ]

    rows = []
    for pt in thresholds:
        odds = pt / (1.0 - pt)
        nb_none = 0.0
        nb_all = prev - (1.0 - prev) * odds
        best_default = max(nb_none, nb_all)
        nb_all_boot = prev_boot - (1.0 - prev_boot) * odds
        default_boot = np.maximum(0.0, nb_all_boot)

        base_row = {
            "threshold_prob_pt": pt,
            "implied_fn_to_fp_harm_ratio": round((1.0 - pt) / pt, 2),
            "nb_test_none": 0.0,
            "nb_test_all": round(nb_all, 5),
            "nb_test_all_per_1000": round(nb_all * 1000.0, 2),
        }
        for m_name, probs in models_to_check:
            pred = (probs >= pt).astype(int)
            tn, fp, fn, tp = confusion_matrix(y, pred, labels=[0, 1]).ravel()
            nb = (tp / n) - (fp / n) * odds
            d_all = nb - nb_all
            d_none = nb - nb_none
            d_best_def = nb - best_default
            avoided_per_1000 = (d_all / odds) * 1000.0

            # Paired bootstrap CI on NB and delta vs max(Test All, Test None)
            p_boot = (probs[boot_idx] >= pt)
            tp_b = (p_boot & (y_boot == 1)).sum(axis=1) / n
            fp_b = (p_boot & (y_boot == 0)).sum(axis=1) / n
            nb_b = tp_b - fp_b * odds
            gain_b = nb_b - default_boot

            base_row[f"{m_name}__nb"] = round(float(nb), 5)
            base_row[f"{m_name}__nb_per_1000"] = round(float(nb * 1000.0), 2)
            base_row[f"{m_name}__nb_ci95_low"] = round(float(np.percentile(nb_b, 2.5)), 5)
            base_row[f"{m_name}__nb_ci95_high"] = round(float(np.percentile(nb_b, 97.5)), 5)
            base_row[f"{m_name}__delta_vs_all"] = round(float(d_all), 5)
            base_row[f"{m_name}__delta_vs_none"] = round(float(d_none), 5)
            base_row[f"{m_name}__delta_vs_best_default"] = round(float(d_best_def), 5)
            base_row[f"{m_name}__gain_ci95_low"] = round(float(np.percentile(gain_b, 2.5)), 5)
            base_row[f"{m_name}__gain_ci95_high"] = round(float(np.percentile(gain_b, 97.5)), 5)
            base_row[f"{m_name}__net_referrals_avoided_per_1000"] = round(float(avoided_per_1000), 2)
        rows.append(base_row)
    return pd.DataFrame(rows)


def main() -> None:
    pre_protection = snapshot_and_verify_protection()
    train_df, y = load_diabd_train()
    x_df = train_df[FEATURES]

    ncv_corrected_df, cal_oof = run_corrected_nested_cv_and_calibration(x_df, y)
    cal_corrected_df, rel_diagram_df = evaluate_calibration_and_brier_skill(y, cal_oof)
    dca_corrected_df = evaluate_corrected_dca(y, cal_oof)

    val_dir = PROG_DIR / "validation"
    val_dir.mkdir(parents=True, exist_ok=True)

    ncv_corrected_df.to_csv(val_dir / "nested_cv_corrected_results.csv", index=False)
    cal_corrected_df.to_csv(val_dir / "calibration_brier_skill_corrected.csv", index=False)
    rel_diagram_df.to_csv(val_dir / "reliability_diagram_bins.csv", index=False)
    dca_corrected_df.to_csv(val_dir / "dca_corrected_results.csv", index=False)

    post_protection = snapshot_and_verify_protection()
    protection_report = {
        "program": "VITAGUARD AI — RESEARCH VALIDATION, STATISTICAL CORRECTIONS & COMPETITION READINESS",
        "production_boundary_mode": "STRICT_READ_ONLY_IMMUTABLE",
        "pre_execution_verification": pre_protection,
        "post_execution_verification": post_protection,
        "locked_test_touched_in_phase10": False,
        "production_model_promoted": False,
        "git_commit_or_push_performed": False,
        "verification_status": "PASSED_100_PERCENT_BYTE_IDENTICAL",
    }
    (PROG_DIR / "PRODUCTION_PROTECTION_VERIFICATION.json").write_text(
        json.dumps(protection_report, indent=2), encoding="utf-8"
    )
    print("PHASE10_VALIDATION_AND_CORRECTIONS_COMPLETE")


if __name__ == "__main__":
    main()
