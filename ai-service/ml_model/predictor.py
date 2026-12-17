from pathlib import Path
import joblib
import numpy as np
import pandas as pd

MODEL_PATH = Path(__file__).resolve().parents[2] / "alzheimers_selected_model.joblib"

_bundle = joblib.load(MODEL_PATH)
MODEL = _bundle["model"]
FEATURES = _bundle["features"]
THRESHOLD = float(_bundle["threshold"])
MODEL_NAME = _bundle.get("selected_name", "Random Forest - full")


def compute_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    """Compute the exact 7 engineered features from P733_Model.ipynb (Cell 12)."""
    fe = df.copy()

    # Blood pressure-derived features
    fe["PulsePressure"] = fe["SystolicBP"] - fe["DiastolicBP"]
    fe["MeanArterialPressure"] = (fe["SystolicBP"] + 2 * fe["DiastolicBP"]) / 3

    # Cholesterol ratios; replace zero denominator to avoid division by zero
    denominator = fe["CholesterolHDL"].replace(0, np.nan)
    fe["TotalCholesterol_HDL_Ratio"] = fe["CholesterolTotal"] / denominator
    fe["LDL_HDL_Ratio"] = fe["CholesterolLDL"] / denominator

    # Counts of recorded flags
    symptom_cols = [
        "MemoryComplaints",
        "BehavioralProblems",
        "Confusion",
        "Disorientation",
        "PersonalityChanges",
        "DifficultyCompletingTasks",
        "Forgetfulness",
    ]
    comorbidity_cols = [
        "CardiovascularDisease",
        "Diabetes",
        "Depression",
        "HeadInjury",
        "Hypertension",
    ]

    fe["SymptomBurdenCount"] = fe[symptom_cols].sum(axis=1)
    fe["ComorbidityCount"] = fe[comorbidity_cols].sum(axis=1)

    fe["AgeGroup"] = pd.cut(
        fe["Age"],
        bins=[0, 60, 70, 80, 90, np.inf],
        labels=["60_or_below", "61_70", "71_80", "81_90", "above_90"],
        right=True,
    )

    return fe


def predict_alzheimers(base_features: dict) -> dict:
    """Run the existing ML pipeline on 32 base features and return prediction + probability."""
    df = pd.DataFrame([base_features])
    fe = compute_engineered_features(df)

    # Align columns to the exact order expected by the saved model
    X = fe[FEATURES]

    prob_positive = float(MODEL.predict_proba(X)[0][1])
    prediction = 1 if prob_positive >= THRESHOLD else 0

    return {
        "prediction": prediction,
        "label": "High Risk (Screening Positive)" if prediction == 1 else "Low Risk (Screening Negative)",
        "probability": round(prob_positive, 4),
        "threshold": round(THRESHOLD, 4),
        "model_name": MODEL_NAME,
        "disclaimer": (
            "This is an experimental ML screening result for educational and research purposes only. "
            "It is not a medical diagnosis."
        ),
    }
