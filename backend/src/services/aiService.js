import axios from 'axios';
import { config } from '../config/env.js';

const RECOMMENDATIONS = {
  high: [
    'Schedule immediate parent-teacher meeting',
    'Enroll in tutoring program',
    'Refer to school counselor',
    'Create attendance improvement plan',
    'Assign academic mentor',
  ],
  medium: [
    'Monitor weekly progress closely',
    'Schedule parent check-in',
    'Recommend study group participation',
    'Review subject-specific support needs',
  ],
  low: [
    'Continue current academic support',
    'Encourage extracurricular participation',
    'Maintain regular progress check-ins',
  ],
};

export const getRecommendations = (riskLevel) => RECOMMENDATIONS[riskLevel] || RECOMMENDATIONS.low;

export const predictRisk = async (studentData) => {
  try {
    const response = await axios.post(`${config.aiServiceUrl}/predict`, {
      attendance_rate: studentData.attendanceRate,
      gpa: studentData.gpa,
      behavior_score: studentData.behaviorScore,
      behavior_incidents: studentData.behaviorIncidents || 0,
      grade_trend: studentData.gradeTrend || 0,
      absences_last_month: studentData.absencesLastMonth || 0,
    }, { timeout: 10000 });

    return {
      ...response.data,
      recommendations: response.data.recommendations || getRecommendations(response.data.risk_level),
      predictedBy: 'ml_model',
    };
  } catch (error) {
    console.warn('AI service unavailable, using rule-based fallback:', error.message);
    return ruleBasedPrediction(studentData);
  }
};

export const ruleBasedPrediction = (data) => {
  const attendanceWeight = 0.35;
  const gradeWeight = 0.40;
  const behaviorWeight = 0.25;

  const attendanceImpact = Math.max(0, 100 - data.attendanceRate) * attendanceWeight;
  const gradeImpact = Math.max(0, (3.0 - data.gpa) / 3.0 * 100) * gradeWeight;
  const behaviorImpact = Math.max(0, 100 - data.behaviorScore) * behaviorWeight;

  const riskScore = Math.min(100, Math.round(attendanceImpact + gradeImpact + behaviorImpact));

  let riskLevel = 'low';
  if (riskScore >= 60) riskLevel = 'high';
  else if (riskScore >= 35) riskLevel = 'medium';

  return {
    risk_score: riskScore,
    risk_level: riskLevel,
    factors: {
      attendance_impact: Math.round(attendanceImpact),
      grade_impact: Math.round(gradeImpact),
      behavior_impact: Math.round(behaviorImpact),
    },
    recommendations: getRecommendations(riskLevel),
    predictedBy: 'rule_based',
  };
};

export const batchPredict = async (studentsData) => {
  try {
    const response = await axios.post(`${config.aiServiceUrl}/predict/batch`, {
      students: studentsData.map((s) => ({
        student_id: s.studentId || s._id?.toString(),
        attendance_rate: s.attendanceRate,
        gpa: s.gpa,
        behavior_score: s.behaviorScore,
        behavior_incidents: s.behaviorIncidents || 0,
        grade_trend: s.gradeTrend || 0,
        absences_last_month: s.absencesLastMonth || 0,
      })),
    }, { timeout: 30000 });
    return response.data.predictions;
  } catch (error) {
    console.warn('Batch AI unavailable, using rule-based:', error.message);
    return studentsData.map((s) => ({
      student_id: s.studentId || s._id?.toString(),
      ...ruleBasedPrediction(s),
    }));
  }
};
