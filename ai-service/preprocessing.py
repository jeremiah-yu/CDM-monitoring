"""Preprocessing utilities for student risk prediction."""

import numpy as np

FEATURE_COLUMNS = [
    'attendance_rate',
    'gpa',
    'behavior_score',
    'behavior_incidents',
    'grade_trend',
    'absences_last_month',
]

RECOMMENDATIONS = {
    'high': [
        'Schedule immediate parent-teacher meeting',
        'Enroll in tutoring program',
        'Refer to school counselor',
        'Create attendance improvement plan',
        'Assign academic mentor',
    ],
    'medium': [
        'Monitor weekly progress closely',
        'Schedule parent check-in',
        'Recommend study group participation',
        'Review subject-specific support needs',
    ],
    'low': [
        'Continue current academic support',
        'Encourage extracurricular participation',
        'Maintain regular progress check-ins',
    ],
}


def preprocess_features(data: dict) -> np.ndarray:
    """Convert input dict to feature array."""
    return np.array([[
        float(data.get('attendance_rate', 100)),
        float(data.get('gpa', 3.0)),
        float(data.get('behavior_score', 100)),
        float(data.get('behavior_incidents', 0)),
        float(data.get('grade_trend', 0) or 0),
        float(data.get('absences_last_month', 0)),
    ]])


def compute_risk_factors(data: dict) -> dict:
    """Compute individual factor impacts for explainability."""
    attendance_impact = max(0, (100 - data.get('attendance_rate', 100)) * 0.35)
    grade_impact = max(0, (3.0 - data.get('gpa', 3.0)) / 3.0 * 100 * 0.40)
    behavior_impact = max(0, (100 - data.get('behavior_score', 100)) * 0.25)

    return {
        'attendance_impact': round(attendance_impact),
        'grade_impact': round(grade_impact),
        'behavior_impact': round(behavior_impact),
    }


def risk_score_to_level(score: float) -> str:
    """Convert numeric risk score to category."""
    if score >= 60:
        return 'high'
    elif score >= 35:
        return 'medium'
    return 'low'


def get_recommendations(risk_level: str) -> list:
    """Get intervention recommendations based on risk level."""
    return RECOMMENDATIONS.get(risk_level, RECOMMENDATIONS['low'])
