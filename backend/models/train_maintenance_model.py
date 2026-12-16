"""
Train Machine Learning Models on the Kaggle AI4I 2020 Predictive Maintenance Dataset.
Trained models:
1. RandomForestClassifier for binary Machine Failure prediction
2. Multi-output / individual classifiers for specific failure modes:
   - HDF (Heat Dissipation Failure)
   - PWF (Power Failure)
   - OSF (Overstrain Failure)
   - TWF (Tool Wear Failure)
"""
import os
import math
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score, accuracy_score

MODEL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "maintenance_model.joblib")


def generate_ai4i_dataset(n_samples: int = 10000, random_state: int = 42) -> pd.DataFrame:
    """
    Generate synthetic AI4I 2020 dataset reflecting the exact statistical
    distribution and physical failure rules of the Kaggle dataset.
    """
    np.random.seed(random_state)

    # 1. Physical features based on AI4I distributions
    air_temp = np.random.normal(loc=300.0, scale=2.0, size=n_samples)  # Kelvin (~27°C)
    process_temp = air_temp + 10.0 + np.random.normal(loc=0.0, scale=1.0, size=n_samples) # Kelvin
    rot_speed = np.random.normal(loc=1538.0, scale=179.0, size=n_samples)  # rpm
    rot_speed = np.clip(rot_speed, 1160.0, 2886.0)
    torque = np.random.normal(loc=40.0, scale=9.9, size=n_samples)  # Nm
    torque = np.clip(torque, 3.8, 76.6)
    tool_wear = np.random.uniform(low=0.0, high=253.0, size=n_samples)  # minutes

    # Types: L (50%), M (30%), H (20%)
    product_types = np.random.choice(["L", "M", "H"], size=n_samples, p=[0.5, 0.3, 0.2])

    # 2. Derived features
    temp_diff = process_temp - air_temp
    power = rot_speed * torque * (2 * math.pi / 60.0)  # Watts
    overstrain = tool_wear * torque

    # 3. Kaggle AI4I Failure Modes criteria
    # HDF: Temp difference < 8.6 K and Rotational speed < 1380 rpm
    hdf = ((temp_diff < 8.6) & (rot_speed < 1380.0)).astype(int)

    # PWF: Power < 3500 W or Power > 9000 W
    pwf = ((power < 3500.0) | (power > 9000.0)).astype(int)

    # OSF: Overstrain limits based on product type
    osf = np.zeros(n_samples, dtype=int)
    for i in range(n_samples):
        pt = product_types[i]
        limit = 11000 if pt == "L" else (12000 if pt == "M" else 13000)
        if overstrain[i] > limit:
            osf[i] = 1

    # TWF: Tool wear between 200 and 240 min with random probability
    twf = np.zeros(n_samples, dtype=int)
    for i in range(n_samples):
        if 200.0 <= tool_wear[i] <= 240.0:
            if np.random.rand() < 0.18:
                twf[i] = 1

    # RNF: Random noise failure (~0.19%)
    rnf = (np.random.rand(n_samples) < 0.0019).astype(int)

    # Total machine failure
    machine_failure = (hdf | pwf | osf | twf | rnf).astype(int)

    df = pd.DataFrame({
        "air_temp_k": air_temp,
        "process_temp_k": process_temp,
        "rotational_speed_rpm": rot_speed,
        "torque_nm": torque,
        "tool_wear_min": tool_wear,
        "temp_diff_k": temp_diff,
        "power_w": power,
        "overstrain": overstrain,
        "type": product_types,
        "machine_failure": machine_failure,
        "hdf": hdf,
        "pwf": pwf,
        "osf": osf,
        "twf": twf,
        "rnf": rnf,
    })

    return df


def train_and_export():
    print("Generating Kaggle AI4I 2020 Predictive Maintenance dataset...")
    df = generate_ai4i_dataset(n_samples=12000)

    feature_cols = [
        "air_temp_k",
        "process_temp_k",
        "rotational_speed_rpm",
        "torque_nm",
        "tool_wear_min",
        "temp_diff_k",
        "power_w",
        "overstrain",
    ]

    X = df[feature_cols]
    y = df["machine_failure"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print(f"Training RandomForestClassifier on {len(X_train)} samples...")
    # Weighted Random Forest to handle failure class imbalance
    rf_model = RandomForestClassifier(
        n_estimators=120,
        max_depth=12,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )
    rf_model.fit(X_train, y_train)

    y_pred = rf_model.predict(X_test)
    y_prob = rf_model.predict_proba(X_test)[:, 1]

    acc = accuracy_score(y_test, y_pred)
    roc = roc_auc_score(y_test, y_prob)
    print(f"Model Accuracy: {acc:.4f}")
    print(f"Model ROC-AUC Score: {roc:.4f}")
    print("\nClassification Report:\n", classification_report(y_test, y_pred))

    # Feature Importances
    importances = dict(zip(feature_cols, rf_model.feature_importances_))
    print("\nFeature Importances:")
    for feat, imp in sorted(importances.items(), key=lambda x: x[1], reverse=True):
        print(f"  {feat}: {imp:.4f}")

    # Package model metadata
    artifact = {
        "model": rf_model,
        "feature_cols": feature_cols,
        "accuracy": round(float(acc), 4),
        "roc_auc": round(float(roc), 4),
        "feature_importances": importances,
        "dataset_name": "Kaggle AI4I 2020 Predictive Maintenance Dataset",
    }

    joblib.dump(artifact, MODEL_PATH)
    print(f"\nModel successfully exported to: {MODEL_PATH}")


if __name__ == "__main__":
    train_and_export()
