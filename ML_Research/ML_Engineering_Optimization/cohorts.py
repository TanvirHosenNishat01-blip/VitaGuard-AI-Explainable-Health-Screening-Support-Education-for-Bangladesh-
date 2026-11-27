"""Fixed parsing operations shared by offline research training and inference."""
from pathlib import Path
import sys

import pandas as pd
import numpy as np
from sklearn.preprocessing import FunctionTransformer
from sklearn.model_selection import train_test_split

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from train_bd_diabetes import clean, design, MODEL_FEATURES

FILES = {
    "diabd": "ML_Research/Phase06B/DiaBD/diabd_raw.csv",
    "pima": "ML_Research/Phase06B/Pima/pima_canonical_raw.csv",
    "cleveland": "dataset/raw/heart_cleveland_upload.csv",
}
TARGET = {"diabd": "diabetic", "pima": "Outcome", "cleveland": "condition"}
CONTINUOUS = {"diabd": ["age", "bmi", "systolic_bp", "diastolic_bp"],
              "pima": ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI", "DiabetesPedigreeFunction", "Age"],
              "cleveland": ["age", "trestbps", "chol", "thalach", "oldpeak"]}
ZERO_MISSING = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]


def clean_measurements(inputs):
    copy = inputs.copy()
    for column in ZERO_MISSING:
        if column in copy:
            copy[column] = copy[column].replace(0, np.nan)
    return copy


def cohort(name):
    frame = pd.read_csv(ROOT / FILES[name])
    if name == "diabd":
        frame = clean(frame)
        features = design(frame, MODEL_FEATURES)
    else:
        features = frame.drop(columns=TARGET[name])
    labels = frame[TARGET[name]].astype(int)
    assert sorted(labels.unique()) == [0, 1]
    development, historical = train_test_split(np.arange(len(labels)), test_size=0.2, random_state=42, stratify=labels)
    groups = pd.util.hash_pandas_object(clean_measurements(features), index=False)
    keep = ~groups.iloc[development].isin(groups.iloc[historical]).to_numpy()
    retained = np.sort(development[keep])
    return (features.iloc[retained].reset_index(drop=True), labels.iloc[retained].to_numpy(),
            groups.iloc[retained].to_numpy(), {"clean_rows": len(labels), "positive": int(labels.sum()),
            "historical_rows_excluded": len(historical), "train_feature_matches_excluded": int((~keep).sum())})
