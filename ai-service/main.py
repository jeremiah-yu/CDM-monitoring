"""
AI Risk Prediction Microservice
FastAPI service for student academic risk assessment.
"""

import os
import joblib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import numpy as np

from contextlib import asynccontextmanager

from preprocessing import (
    preprocess_features,
    compute_risk_factors,
    risk_score_to_level,
    get_recommendations,
    FEATURE_COLUMNS,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'models', 'risk_model.joblib')
SCALER_PATH = os.path.join(BASE_DIR, 'models', 'scaler.joblib')

model = None
scaler = None


def load_model():
    global model, scaler
    if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        print('ML model loaded successfully')
    else:
        print('Model not found. Run train_model.py first. Using rule-based fallback.')


@asynccontextmanager
async def lifespan(app):
    load_model()
    yield


app = FastAPI(
    title='Academic Risk Prediction API',
    description='ML-based student early warning system',
    version='1.0.0',
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

class StudentFeatures(BaseModel):
    attendance_rate: float = Field(..., ge=0, le=100)
    gpa: float = Field(..., ge=0, le=4)
    behavior_score: float = Field(..., ge=0, le=100)
    behavior_incidents: int = Field(default=0, ge=0)
    grade_trend: Optional[float] = Field(default=0)
    absences_last_month: int = Field(default=0, ge=0)


class BatchPredictionRequest(BaseModel):
    students: list[dict]


def rule_based_predict(data: dict) -> dict:
    """Fallback rule-based prediction when ML model unavailable."""
    factors = compute_risk_factors(data)
    risk_score = min(100, sum(factors.values()))
    risk_level = risk_score_to_level(risk_score)

    return {
        'risk_score': round(risk_score),
        'risk_level': risk_level,
        'probability': round(risk_score / 100, 4),
        'factors': factors,
        'recommendations': get_recommendations(risk_level),
        'predicted_by': 'rule_based',
    }


def ml_predict(data: dict) -> dict:
    """Predict using trained ML model."""
    features = preprocess_features(data)
    features_scaled = scaler.transform(features)

    prediction = model.predict(features_scaled)[0]
    probabilities = model.predict_proba(features_scaled)[0]

    # Risk score: probability of being at-risk scaled to 0-100
    risk_score = round(probabilities[1] * 100) if len(probabilities) > 1 else round(probabilities[0] * 100)

    # Adjust score based on feature severity
    factors = compute_risk_factors(data)
    combined_score = min(100, round(risk_score * 0.7 + sum(factors.values()) * 0.3))
    risk_level = risk_score_to_level(combined_score)

    return {
        'risk_score': combined_score,
        'risk_level': risk_level,
        'probability': round(float(probabilities[1] if len(probabilities) > 1 else probabilities[0]), 4),
        'factors': factors,
        'recommendations': get_recommendations(risk_level),
        'predicted_by': 'ml_model',
        'ml_prediction': int(prediction),
    }


@app.get('/')
async def root():
    return {
        'service': 'Academic Risk Prediction API',
        'version': '1.0.0',
        'model_loaded': model is not None,
        'endpoints': ['/predict', '/predict/batch', '/health', '/model/info'],
    }


@app.get('/health')
async def health():
    return {
        'status': 'healthy',
        'model_loaded': model is not None,
    }


@app.get('/model/info')
async def model_info():
    info = {
        'model_type': 'RandomForestClassifier' if model else 'rule_based_fallback',
        'features': FEATURE_COLUMNS,
        'risk_levels': ['low', 'medium', 'high'],
        'thresholds': {'high': 60, 'medium': 35, 'low': 0},
    }
    if model:
        info['feature_importances'] = dict(
            zip(FEATURE_COLUMNS, model.feature_importances_.tolist())
        )
    return info


@app.post('/predict')
async def predict(features: StudentFeatures):
    data = features.model_dump()

    if model and scaler:
        result = ml_predict(data)
    else:
        result = rule_based_predict(data)

    return result


@app.post('/predict/batch')
async def predict_batch(request: BatchPredictionRequest):
    predictions = []

    for student in request.students:
        data = {
            'attendance_rate': student.get('attendance_rate', 100),
            'gpa': student.get('gpa', 3.0),
            'behavior_score': student.get('behavior_score', 100),
            'behavior_incidents': student.get('behavior_incidents', 0),
            'grade_trend': student.get('grade_trend', 0),
            'absences_last_month': student.get('absences_last_month', 0),
        }

        if model and scaler:
            result = ml_predict(data)
        else:
            result = rule_based_predict(data)

        predictions.append({
            'student_id': student.get('student_id'),
            **result,
        })

    return {'predictions': predictions, 'count': len(predictions)}


if __name__ == '__main__':
    import uvicorn
    port = int(os.getenv('PORT', 8000))
    uvicorn.run('main:app', host='0.0.0.0', port=port, reload=True)
