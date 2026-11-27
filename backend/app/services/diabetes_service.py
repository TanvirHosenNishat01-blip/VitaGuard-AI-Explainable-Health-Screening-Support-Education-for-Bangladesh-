"""Historical Pima model, available only for fixed, invented teaching examples."""
from functools import lru_cache
from pathlib import Path
from types import MappingProxyType

import joblib
import pandas as pd

MODEL_DIR = Path(__file__).resolve().parents[3] / "ML_Model" / "models"
FEATURES = ("Pregnancies", "Glucose", "BloodPressure", "SkinThickness", "Insulin",
            "BMI", "DiabetesPedigreeFunction", "Age")
SYNTHETIC_PROFILES = MappingProxyType({
    "example_a": (1, 105, 68, 18, 85, 23.0, 0.32, 29),
    "example_b": (3, 155, 82, 32, 160, 32.5, 0.55, 52),
})


@lru_cache(maxsize=1)
def _artifacts():
    return tuple(joblib.load(MODEL_DIR / name)
                 for name in ("best_model.pkl", "imputer.pkl", "scaler.pkl"))


def run_synthetic_profile(profile_id: str) -> dict:
    values = SYNTHETIC_PROFILES[profile_id]
    model, imputer, scaler = _artifacts()
    frame = pd.DataFrame([values], columns=FEATURES)
    imputed = pd.DataFrame(imputer.transform(frame), columns=FEATURES)
    transformed = scaler.transform(imputed)
    score = float(model.predict_proba(transformed)[0, 1])
    return {"profile_id": profile_id, "demo_score": round(100 * score, 2),
            "research_only": True, "saved": False}
