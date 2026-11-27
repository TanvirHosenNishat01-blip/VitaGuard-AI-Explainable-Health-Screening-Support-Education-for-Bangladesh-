import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
BASELINE_PATH = ROOT / "ML_Research" / "Competition_Readiness" / "ML_ARTIFACT_BASELINE.json"

PATHWAYS = {
    "diabd": {
        "id": "diabd",
        "label": "Bangladesh DiaBD screening",
        "engine": "trained_model",
        "artifact": "backend/app/ml_models/bd_diabetes.joblib",
        "shap": "local_treeshap",
        "meaning": "Uncalibrated screening score. Not a personal probability and not a diagnosis.",
        "saved": False,
    },
    "who_chart": {
        "id": "who_chart",
        "label": "WHO South Asia non-laboratory CVD chart",
        "engine": "lookup",
        "artifact": "backend/app/services/bd_cvd_chart.py",
        "shap": "none",
        "meaning": "Published chart cell for ages 40-74. Not a trained model.",
        "saved": False,
    },
    "cleveland": {
        "id": "cleveland",
        "label": "Cleveland historical heart estimate",
        "engine": "trained_model",
        "artifact": "backend/app/ml_models/cardio_model.joblib",
        "shap": "global_coefficients",
        "meaning": "Historical referral cohort. Only invented profiles can run. General-population suitability is unverified.",
        "patient_access": "synthetic_demo_only",
        "saved": False,
    },
    "pima": {
        "id": "pima",
        "label": "Pima synthetic historical demonstration",
        "engine": "trained_model",
        "artifact": "ML_Model/models/best_model.pkl",
        "shap": "restricted",
        "meaning": "Only fixed synthetic profiles can run. The historical Phoenix-area cohort included women aged 21 to 81. Outcome-conditioned insulin imputation invalidates the legacy score for personal screening.",
        "saved": False,
        "artifact_status": "HISTORICAL_COMPROMISED",
        "patient_access": "synthetic_demo_only",
    },
}


def artifact_baseline() -> dict:
    return json.loads(BASELINE_PATH.read_text(encoding="utf-8"))


def pathway_lineage(pathway: str | None = None) -> dict:
    selected = PATHWAYS.get(pathway or "")
    items = [selected] if selected else list(PATHWAYS.values())
    artifacts = {}
    if any(item["engine"] == "trained_model" for item in items):
        manifest = artifact_baseline()
        artifacts = {entry["path"]: entry for group in ("production_runtime", "research_not_loaded_by_api")
                     for entry in manifest.get(group, [])}
    rows = []
    for item in items:
        if not item:
            continue
        artifact = artifacts.get(item["artifact"]) if item["engine"] == "trained_model" else None
        rows.append({**item, "artifact_sha256": (artifact or {}).get("sha256"), "artifact_bytes": (artifact or {}).get("bytes")})
    return {
        "governance": "NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED",
        "pathways": rows,
        "limitations": [
            "Scores are screening support, not diagnoses.",
            "DiaBD is not a calibrated personal probability.",
            "Cleveland is a historical referral cohort.",
            "Pima demonstrates a compromised historical model using server-controlled synthetic profiles only.",
            "Dataset redistribution licenses remain NOT VERIFIED.",
        ],
    }
