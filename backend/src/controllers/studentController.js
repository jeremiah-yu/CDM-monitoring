import Student from '../models/Student.js';
import { predictRisk } from '../services/aiService.js';
import {
  refreshStudentMetrics,
  getBehaviorIncidents,
  getGradeTrend,
  getRecentAbsences,
} from '../services/studentMetrics.js';
import RiskPrediction from '../models/RiskPrediction.js';

export const getStudents = async (req, res) => {
  const { search, gradeLevel, department, riskLevel, status } = req.query;
  const filter = {};

  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { studentId: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (gradeLevel) filter.gradeLevel = gradeLevel;
  if (department) filter.department = department;
  if (riskLevel) filter.riskLevel = riskLevel;
  if (status) filter.status = status;

  const students = await Student.find(filter).sort({ lastName: 1 });
  res.json({ success: true, data: students, count: students.length });
};

export const getStudent = async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  res.json({ success: true, data: student });
};

export const createStudent = async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json({ success: true, data: student });
};

export const updateStudent = async (req, res) => {
  const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  res.json({ success: true, data: student });
};

export const deleteStudent = async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
  res.json({ success: true, message: 'Student deleted' });
};

export const refreshMetrics = async (req, res) => {
  const metrics = await refreshStudentMetrics(req.params.id, Student);
  const student = await Student.findById(req.params.id);
  res.json({ success: true, data: { student, metrics } });
};

export const predictStudentRisk = async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  await refreshStudentMetrics(student._id, Student);
  const updated = await Student.findById(student._id);

  const [behaviorIncidents, gradeTrend, absencesLastMonth] = await Promise.all([
    getBehaviorIncidents(student._id),
    getGradeTrend(student._id),
    getRecentAbsences(student._id),
  ]);

  const prediction = await predictRisk({
    attendanceRate: updated.attendanceRate,
    gpa: updated.gpa,
    behaviorScore: updated.behaviorScore,
    behaviorIncidents,
    gradeTrend,
    absencesLastMonth,
  });

  await RiskPrediction.updateMany({ student: student._id }, { isActive: false });

  const riskRecord = await RiskPrediction.create({
    student: student._id,
    riskScore: prediction.risk_score,
    riskLevel: prediction.risk_level,
    attendanceRate: updated.attendanceRate,
    gpa: updated.gpa,
    behaviorIncidents,
    behaviorScore: updated.behaviorScore,
    factors: {
      attendanceImpact: prediction.factors?.attendance_impact || 0,
      gradeImpact: prediction.factors?.grade_impact || 0,
      behaviorImpact: prediction.factors?.behavior_impact || 0,
    },
    recommendations: prediction.recommendations,
    predictedBy: prediction.predictedBy,
  });

  await Student.findByIdAndUpdate(student._id, {
    riskLevel: prediction.risk_level,
    riskScore: prediction.risk_score,
  });

  res.json({ success: true, data: { prediction: riskRecord, student: updated } });
};

export const getStudentRiskHistory = async (req, res) => {
  const predictions = await RiskPrediction.find({ student: req.params.id })
    .sort({ createdAt: -1 })
    .limit(20);
  res.json({ success: true, data: predictions });
};
