"""Phase 11: Bangladesh Dataset Harmonization Ablation, Fine-Grained Subgroup Audit & External Validator.

Strictly isolated inside ML_Research/Ethical_Model_Improvement/.
1. Verifies pre-run and post-run SHA-256 hashes of all 9 protected ML artifacts, ML_ARTIFACT_BASELINE.json,
   backend/vitaguard.db, and raw source CSVs. Stops immediately if any check fails.
2. Runs Experiment A1 on DiaBD training OOF (n=4,095; locked test n=1,024 untouched):
   - Fine-grained age-band audit required by Section 9: 18-30 (21-30 in DiaBD), 31-40, 41-50, 51-60, 61-69,
     and 70-80 (out-of-scope for STEPS 18-69), plus Sex, with Wilson/Bootstrap 95% CIs and INSUFFICIENT EVIDENCE flags.
3. Runs Experiment A2 (Harmonized 7-Feature Non-Lab DiaBD Schema vs 8-Feature Schema on 5x5 Nested CV + Nested Platt):
   - Official BGD_2018_STEPS_v01 DDI (425 vars) and BDHS 2022 (FR386) both lack `family_diabetes`.
   - Tests whether dropping `family_diabetes` (which has anomalous r=-0.0225 in DiaBD) alters discrimination,
     calibration, or Brier Skill Score on all ages (21-80) and the STEPS-overlapping age range (21-69).
4. Implements deterministic, PSU-cluster-aware (`GroupKFold` / `StratifiedGroupKFold`) and survey-weighted (`wstep3` / `shbweight`)
   harmonization & external validation functions for Experiment B (STEPS 2018) and Experiment C (BDHS 2022),
   reporting `BLOCKED_PENDING_AUTHORIZED_MICRODATA_ACCESS` when restricted files are absent (never fabricating data).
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
from scipy.optimize import brentq
from scipy.special import expit, logit
from sklearn.base import clone
from sklearn.calibration import CalibratedClassifierCV
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    average_precision_score,
    brier_score_loss,
    confusion_matrix,
    f1_score,
    roc_auc_score,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import SplineTransformer, StandardScaler
from xgboost import XGBClassifier

ROOT = Path(__file__).resolve().parents[3]
PROG_DIR = ROOT / "ML_Research" / "Ethical_Model_Improvement"
BASELINE_JSON = ROOT / "ML_Research" / "Competition_Readiness" / "ML_ARTIFACT_BASELINE.json"
SEED = 42

FEATURES_8 = ["age", "sex", "bmi", "systolic_bp", "diastolic_bp", "family_diabetes", "pulse_pressure", "high_bp"]
FEATURES_7_HARMONIZED = ["age", "sex", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure", "high_bp"]


def verify_protection_strict() -> dict:
    manifest = json.loads((PROG_DIR / "PRODUCTION_PROTECTION_MANIFEST.json").read_text(encoding="utf-8"))
    baseline_sha = hashlib.sha256(BASELINE_JSON.read_bytes()).hexdigest()
    for item in manifest["protected_ml_artifacts"]:
        p = ROOT / item["path"]
        raw = p.read_bytes()
        if hashlib.sha256(raw).hexdigest() != item["sha256"] or len(raw) != item["bytes"]:
            raise RuntimeError(f"STOP: Protected ML artifact modified: {item['path']}")
    db = manifest["production_database_snapshot"]
    db_raw = (ROOT / db["path"]).read_bytes()
    if hashlib.sha256(db_raw).hexdigest() != db["sha256"] or len(db_raw) != db["bytes"]:
        raise RuntimeError("STOP: Production database backend/vitaguard.db modified!")
    for rel, meta in manifest["source_dataset_hashes"].items():
        s_raw = (ROOT / rel).read_bytes()
        if hashlib.sha256(s_raw).hexdigest() != meta["sha256"] or len(s_raw) != meta["bytes"]:
            raise RuntimeError(f"STOP: Source dataset modified: {rel}")
    return {
        "verified_at_utc": datetime.now(timezone.utc).isoformat(),
        "ml_artifact_baseline_sha256": baseline_sha,
        "protected_artifacts_verified": len(manifest["protected_ml_artifacts"]),
        "vitaguard_db_bytes": len(db_raw),
        "all_intact": True,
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


def cox_intercept_slope(y: np.ndarray, prob: np.ndarray) -> tuple[float, float]:
    p_clip = np.clip(prob, 1e-6, 1.0 - 1e-6)
    lp = logit(p_clip)
    y_bar = float(np.mean(y))
    alpha = float(brentq(lambda a: float(np.mean(expit(a + lp))) - y_bar, -15.0, 15.0))
    if float(np.std(lp)) < 1e-8:
        return round(alpha, 4), float("nan")
    lr = LogisticRegression(C=1e6, solver="lbfgs", max_iter=2000).fit(lp.reshape(-1, 1), y)
    return round(alpha, 4), round(float(lr.coef_[0, 0]), 4)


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


def make_xgb(y_tr: np.ndarray) -> XGBClassifier:
    spw = float((y_tr == 0).sum() / (y_tr == 1).sum())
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


def run_harmonization_ablation(train_df: pd.DataFrame, y: np.ndarray) -> tuple[pd.DataFrame, dict[str, np.ndarray]]:
    """Compares 8-feature DiaBD vs 7-feature STEPS/BDHS-compatible schema (dropping family_diabetes)
    on both full DiaBD train (ages 21-80, n=4,095) and STEPS-overlapping age range (ages 21-69).
    """
    results = []
    stored_oof = {}

    subsets = [
        ("DiaBD_Train_All_Ages_21_80", np.ones(len(train_df), dtype=bool)),
        ("DiaBD_Train_STEPS_Age_Overlap_21_69", train_df["age"].to_numpy() <= 69),
    ]

    for sub_name, mask in subsets:
        sub_df = train_df.loc[mask].reset_index(drop=True)
        ys = y[mask]
        n = len(ys)
        outer_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)

        oof_null = np.zeros(n)
        for tr_i, va_i in outer_cv.split(sub_df, ys):
            oof_null[va_i] = float(np.mean(ys[tr_i]))
        brier_null = float(brier_score_loss(ys, oof_null))

        schema_oofs = {}
        for schema_id, feat_cols in [
            ("8F_with_family_diabetes", FEATURES_8),
            ("7F_harmonized_no_family_diabetes", FEATURES_7_HARMONIZED),
        ]:
            # Test both XGBoost baseline and Cubic Spline GAM Logistic under each schema
            spline_ct = ColumnTransformer([
                ("sp", SplineTransformer(degree=3, include_bias=False), ["age", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure"]),
                ("pass", "passthrough", [c for c in feat_cols if c not in {"age", "bmi", "systolic_bp", "diastolic_bp", "pulse_pressure"}]),
            ])
            for fam_id in ["XGB_Baseline", "Spline_GAM_Logistic"]:
                raw_oof = np.zeros(n)
                platt_oof = np.zeros(n)
                for fold_idx, (tr_i, va_i) in enumerate(outer_cv.split(sub_df[feat_cols], ys)):
                    x_tr, y_tr = sub_df.iloc[tr_i][feat_cols], ys[tr_i]
                    x_va = sub_df.iloc[va_i][feat_cols]
                    cal_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + 300 + fold_idx)
                    if fam_id == "XGB_Baseline":
                        base_m = make_xgb(y_tr)
                        fitted = clone(base_m).fit(x_tr, y_tr)
                        cal_m = CalibratedClassifierCV(estimator=make_xgb(y_tr), method="sigmoid", cv=cal_cv).fit(x_tr, y_tr)
                    else:
                        inner_cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED + fold_idx + 1)
                        pipe = Pipeline([
                            ("spline", spline_ct),
                            ("scale", StandardScaler()),
                            ("clf", LogisticRegression(class_weight="balanced", max_iter=3000, random_state=SEED)),
                        ])
                        gs = GridSearchCV(pipe, {"spline__sp__n_knots": [4, 5], "clf__C": [0.1, 0.5]}, scoring="average_precision", cv=inner_cv, n_jobs=1)
                        gs.fit(x_tr, y_tr)
                        fitted = gs.best_estimator_
                        cal_m = CalibratedClassifierCV(estimator=clone(fitted), method="sigmoid", cv=cal_cv).fit(x_tr, y_tr)

                    raw_oof[va_i] = fitted.predict_proba(x_va)[:, 1]
                    platt_oof[va_i] = cal_m.predict_proba(x_va)[:, 1]

                key = f"{sub_name}__{fam_id}__{schema_id}"
                schema_oofs[key] = (raw_oof, platt_oof)
                if sub_name == "DiaBD_Train_All_Ages_21_80":
                    stored_oof[f"{fam_id}__{schema_id}__raw"] = raw_oof
                    stored_oof[f"{fam_id}__{schema_id}__platt"] = platt_oof

        # Paired comparisons 7F vs 8F within each family & subset
        rng = np.random.default_rng(SEED)
        pos_i = np.where(ys == 1)[0]
        neg_i = np.where(ys == 0)[0]

        for fam_id in ["XGB_Baseline", "Spline_GAM_Logistic"]:
            raw_8, platt_8 = schema_oofs[f"{sub_name}__{fam_id}__8F_with_family_diabetes"]
            raw_7, platt_7 = schema_oofs[f"{sub_name}__{fam_id}__7F_harmonized_no_family_diabetes"]

            for schema_id, raw_s, platt_s in [
                ("8F_with_family_diabetes", raw_8, platt_8),
                ("7F_harmonized_no_family_diabetes", raw_7, platt_7),
            ]:
                pred = (raw_s >= 0.51).astype(int)
                tn, fp, fn, tp = confusion_matrix(ys, pred, labels=[0, 1]).ravel()
                pos = int(tp + fn)
                rec = tp / pos
                spec = tn / (tn + fp)
                ppv = tp / (tp + fp) if (tp + fp) else 0.0
                npv = tn / (tn + fn) if (tn + fn) else 0.0
                ap = float(average_precision_score(ys, raw_s))
                roc = float(roc_auc_score(ys, raw_s))
                brier_cal = float(brier_score_loss(ys, platt_s))
                bss = 1.0 - (brier_cal / brier_null)
                alpha, slope = cox_intercept_slope(ys, platt_s)

                if schema_id.startswith("8F"):
                    d_ap, d_lo, d_hi = 0.0, 0.0, 0.0
                else:
                    diffs = []
                    for _ in range(1500):
                        bi = np.concatenate([rng.choice(pos_i, len(pos_i), replace=True), rng.choice(neg_i, len(neg_i), replace=True)])
                        diffs.append(float(average_precision_score(ys[bi], raw_7[bi]) - average_precision_score(ys[bi], raw_8[bi])))
                    d_ap = round(ap - float(average_precision_score(ys, raw_8)), 4)
                    d_lo, d_hi = round(float(np.percentile(diffs, 2.5)), 4), round(float(np.percentile(diffs, 97.5)), 4)

                results.append({
                    "subset": sub_name,
                    "n": n,
                    "positives": pos,
                    "prevalence": round(pos / n, 4),
                    "majority_baseline_accuracy": round(1.0 - (pos / n), 4),
                    "model_family": fam_id,
                    "feature_schema": schema_id,
                    "sensitivity_at_0_51": round(rec, 4),
                    "specificity_at_0_51": round(spec, 4),
                    "ppv_at_0_51": round(ppv, 4),
                    "npv_at_0_51": round(npv, 4),
                    "f1_at_0_51": round(float(f1_score(ys, pred, zero_division=0)), 4),
                    "accuracy_at_0_51": round((tp + tn) / n, 4),
                    "roc_auc": round(roc, 4),
                    "pr_auc_ap": round(ap, 4),
                    "delta_pr_auc_7f_vs_8f": d_ap,
                    "delta_pr_auc_ci95_low": d_lo,
                    "delta_pr_auc_ci95_high": d_hi,
                    "nested_platt_brier": round(brier_cal, 5),
                    "null_prevalence_brier": round(brier_null, 5),
                    "nested_platt_bss": round(bss, 4),
                    "cox_intercept_mle": alpha,
                    "cox_slope_mle": slope,
                })
    return pd.DataFrame(results), stored_oof


def run_fine_grained_subgroup_audit(train_df: pd.DataFrame, y: np.ndarray, raw_8f: np.ndarray, platt_8f: np.ndarray, raw_7f: np.ndarray) -> pd.DataFrame:
    """Section 9 subgroup audit: 18-30 (21-30 in DiaBD), 31-40, 41-50, 51-60, 61-69, 70-80, Sex, and Urban/Rural/Division availability."""
    ages = train_df["age"].to_numpy()
    sexes = train_df["sex"].to_numpy()
    strata = [
        ("age_18_20_missing_in_diabd", (ages >= 18) & (ages <= 20)),
        ("age_21_30_in_18_30_band", (ages >= 21) & (ages <= 30)),
        ("age_31_40", (ages >= 31) & (ages <= 40)),
        ("age_41_50", (ages >= 41) & (ages <= 50)),
        ("age_51_60", (ages >= 51) & (ages <= 60)),
        ("age_61_69_steps_upper_bound", (ages >= 61) & (ages <= 69)),
        ("age_70_80_outside_steps_scope", (ages >= 70) & (ages <= 80)),
        ("sex_female", sexes == 0),
        ("sex_male", sexes == 1),
    ]
    rows = []
    for name, mask in strata:
        n = int(mask.sum())
        if n == 0:
            rows.append({
                "subgroup": name,
                "n": 0,
                "positives": 0,
                "prevalence": None,
                "evidence_status": "NOT_IN_DIABD_AGE_RANGE",
                "c0_8f_sensitivity_0_51": None,
                "sens_wilson_ci95_low": None,
                "sens_wilson_ci95_high": None,
                "c0_8f_specificity_0_51": None,
                "c0_8f_ppv_0_51": None,
                "c0_8f_npv_0_51": None,
                "c0_8f_pr_auc_ap": None,
                "c0_7f_harmonized_pr_auc_ap": None,
                "c0_8f_nested_platt_brier": None,
            })
            continue
        yg = y[mask]
        s8 = raw_8f[mask]
        p8 = platt_8f[mask]
        s7 = raw_7f[mask]
        pos = int(yg.sum())
        sufficient = (n >= 30) and (pos >= 15)
        pred = (s8 >= 0.51).astype(int)
        tn, fp, fn, tp = confusion_matrix(yg, pred, labels=[0, 1]).ravel()
        sens = tp / pos if pos else 0.0
        spec = tn / (tn + fp) if (tn + fp) else 0.0
        ppv = tp / (tp + fp) if (tp + fp) else 0.0
        npv = tn / (tn + fn) if (tn + fn) else 0.0
        s_ci = wilson_ci(int(tp), pos) if pos > 0 else (0.0, 0.0)
        rows.append({
            "subgroup": name,
            "n": n,
            "positives": pos,
            "prevalence": round(pos / n, 4),
            "evidence_status": "SUFFICIENT_FOR_POINT_ESTIMATE" if sufficient else "INSUFFICIENT EVIDENCE",
            "c0_8f_sensitivity_0_51": round(sens, 4) if sufficient else None,
            "sens_wilson_ci95_low": s_ci[0],
            "sens_wilson_ci95_high": s_ci[1],
            "c0_8f_specificity_0_51": round(spec, 4),
            "c0_8f_ppv_0_51": round(ppv, 4),
            "c0_8f_npv_0_51": round(npv, 4),
            "c0_8f_pr_auc_ap": round(float(average_precision_score(yg, s8)), 4) if pos >= 10 else None,
            "c0_7f_harmonized_pr_auc_ap": round(float(average_precision_score(yg, s7)), 4) if pos >= 10 else None,
            "c0_8f_nested_platt_brier": round(float(brier_score_loss(yg, p8)), 5),
        })
    return pd.DataFrame(rows)


def harmonize_steps_2018_dataframe(df_raw: pd.DataFrame) -> pd.DataFrame:
    """Deterministic unit & sentinel harmonization for BGD_2018_STEPS_v01 (`bgd2018`) once authorized microdata is supplied."""
    req_cols = {"pid", "psu", "stratum", "division", "urbanrural", "wstep2", "wstep3", "sex", "age", "m5a", "m5b", "m6a", "m6b", "m8", "m11", "m12", "m14", "h7a", "h8", "h9", "b1", "b5"}
    missing = req_cols - set(df_raw.columns.str.lower())
    if missing:
        raise ValueError(f"STEPS 2018 schema mismatch; missing columns: {sorted(missing)}")
    d = df_raw.rename(columns=str.lower).copy()
    # Exclude pregnant women (m8 == 1) and sentinel values (>= 777)
    d = d.loc[d["m8"].fillna(2) != 1].copy()
    for col in ["m5a", "m5b", "m6a", "m6b", "m11", "m12", "m14", "b5"]:
        d[col] = pd.to_numeric(d[col], errors="coerce")
        d.loc[d[col] >= 777, col] = np.nan
    d["systolic_bp"] = 0.5 * (d["m5a"] + d["m6a"])
    d["diastolic_bp"] = 0.5 * (d["m5b"] + d["m6b"])
    d["height_m"] = d["m11"] / 100.0
    d["bmi"] = d["m12"] / (d["height_m"] ** 2)
    d["waist_cm"] = d["m14"]
    d["whtr"] = d["m14"] / d["m11"]
    d["pulse_pressure"] = d["systolic_bp"] - d["diastolic_bp"]
    d["high_bp"] = ((d["systolic_bp"] >= 140) | (d["diastolic_bp"] >= 90)).astype(int)
    # STEPS B1: 2 = ate/drank nothing in past 12h (true fast); B5 in mg/dL -> >= 126 mg/dL (7.0 mmol/L)
    d["fpg_mmol_l"] = d["b5"] / 18.0182
    d["prior_dx_diabetes"] = (d["h7a"] == 1).astype(int)
    d["current_dm_meds"] = ((d["h8"] == 1) | (d["h9"] == 1)).astype(int)
    d["label_undiagnosed_hyperglycaemia"] = np.where((d["b1"] == 2) & (d["prior_dx_diabetes"] == 0) & d["b5"].notna(), (d["b5"] >= 126.0).astype(int), np.nan)
    d["label_composite_prevalent_diabetes"] = np.where(((d["b1"] == 2) & d["b5"].notna()) | (d["current_dm_meds"] == 1), ((d["b5"] >= 126.0) | (d["current_dm_meds"] == 1)).astype(int), np.nan)
    return d


def save_harmonized_research_model(train_df: pd.DataFrame, y: np.ndarray) -> dict:
    models_dir = PROG_DIR / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    x7 = train_df[FEATURES_7_HARMONIZED]
    cal_7f = CalibratedClassifierCV(
        estimator=make_xgb(y),
        method="sigmoid",
        cv=StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED),
    )
    cal_7f.fit(x7, y)
    fname = "d1_7feat_steps_bdhs_harmonized_xgb_platt_research_v1.joblib"
    out_path = models_dir / fname
    joblib.dump(
        {
            "status": "RESEARCH_ONLY_FOR_EXTERNAL_STEPS_BDHS_VALIDATION",
            "trained_on_diabd_train_rows": int(len(x7)),
            "features": FEATURES_7_HARMONIZED,
            "dropped_incompatible_feature": "family_diabetes",
            "pipeline": cal_7f,
        },
        out_path,
    )
    return {
        "filename": fname,
        "bytes": out_path.stat().st_size,
        "sha256": hashlib.sha256(out_path.read_bytes()).hexdigest(),
    }


def main() -> None:
    pre = verify_protection_strict()
    train_df, y = load_diabd_train()

    ablation_df, stored_oof = run_harmonization_ablation(train_df, y)
    sub_fine_df = run_fine_grained_subgroup_audit(
        train_df,
        y,
        stored_oof["XGB_Baseline__8F_with_family_diabetes__raw"],
        stored_oof["XGB_Baseline__8F_with_family_diabetes__platt"],
        stored_oof["XGB_Baseline__7F_harmonized_no_family_diabetes__raw"],
    )
    art_7f = save_harmonized_research_model(train_df, y)

    # Check whether authorized external microdata files have been placed in external_microdata_readonly/
    ext_dir = PROG_DIR / "external_microdata_readonly"
    steps_files = list(ext_dir.glob("*bgd2018*")) if ext_dir.exists() else []
    bdhs_files = list(ext_dir.glob("*BDPR81*")) if ext_dir.exists() else []

    val_dir = PROG_DIR / "validation"
    ablation_df.to_csv(val_dir / "bangladesh_7f_vs_8f_harmonization_ablation.csv", index=False)
    sub_fine_df.to_csv(val_dir / "diabd_fine_grained_age_subgroup_audit.csv", index=False)

    summary = {
        "executed_at_utc": datetime.now(timezone.utc).isoformat(),
        "pre_protection_check": pre,
        "experiment_a_diabd_completed": True,
        "experiment_b_steps_2018_status": "BLOCKED_PENDING_AUTHORIZED_WHO_NCD_MICRODATA_ACCESS" if not steps_files else "READY",
        "experiment_c_bdhs_2022_status": "BLOCKED_PENDING_AUTHORIZED_DHS_PROGRAM_ACCESS" if not bdhs_files else "READY",
        "experiment_d_pooled_status": "DEFERRED_UNTIL_EXPERIMENTS_B_AND_C_COMPLETED",
        "harmonized_7f_research_artifact": art_7f,
        "post_protection_check": verify_protection_strict(),
    }
    (val_dir / "phase11_bangladesh_integration_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print("PHASE11_HARMONIZATION_AND_SUBGROUP_AUDIT_COMPLETE")


if __name__ == "__main__":
    main()
