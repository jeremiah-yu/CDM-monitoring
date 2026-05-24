"""
Train the student risk prediction model using Random Forest Classifier.
Run: python train_model.py
"""

import os
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, 'data', 'training_data.csv')
MODEL_DIR = os.path.join(BASE_DIR, 'models')
MODEL_PATH = os.path.join(MODEL_DIR, 'risk_model.joblib')
SCALER_PATH = os.path.join(MODEL_DIR, 'scaler.joblib')

FEATURE_COLUMNS = [
    'attendance_rate',
    'gpa',
    'behavior_score',
    'behavior_incidents',
    'grade_trend',
    'absences_last_month',
]


def load_and_preprocess():
    """Load training data and prepare features."""
    df = pd.read_csv(DATA_PATH)
    X = df[FEATURE_COLUMNS].values
    y = df['at_risk'].values
    return X, y


def train():
    """Train Random Forest model and save artifacts."""
    os.makedirs(MODEL_DIR, exist_ok=True)

    X, y = load_and_preprocess()

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )

    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=8,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        class_weight='balanced',
    )

    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    cv_scores = cross_val_score(model, X_scaled, y, cv=5)

    print(f'Accuracy: {accuracy:.4f}')
    print(f'Cross-validation scores: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f})')
    print('\nClassification Report:')
    print(classification_report(y_test, y_pred, target_names=['Low Risk', 'At Risk']))

    joblib.dump(model, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)

    print(f'\nModel saved to {MODEL_PATH}')
    print(f'Scaler saved to {SCALER_PATH}')

    # Feature importance
    importances = model.feature_importances_
    print('\nFeature Importances:')
    for feat, imp in sorted(zip(FEATURE_COLUMNS, importances), key=lambda x: -x[1]):
        print(f'  {feat}: {imp:.4f}')


if __name__ == '__main__':
    train()
