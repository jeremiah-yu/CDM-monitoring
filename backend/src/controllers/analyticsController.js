import Student from '../models/Student.js';
import Attendance from '../models/Attendance.js';
import Grade from '../models/Grade.js';
import RiskPrediction from '../models/RiskPrediction.js';
import Behavior from '../models/Behavior.js';
import Notification from '../models/Notification.js';
import Report from '../models/Report.js';
import Settings from '../models/Settings.js';
import User from '../models/User.js';
import { batchPredict } from '../services/aiService.js';
import {
  getBehaviorIncidents,
  getGradeTrend,
  getRecentAbsences,
  refreshStudentMetrics,
} from '../services/studentMetrics.js';

export const getDashboardStats = async (req, res) => {
  const [
    totalStudents,
    activeStudents,
    highRisk,
    mediumRisk,
    lowRisk,
    totalTeachers,
    recentAlerts,
    avgGpa,
    avgAttendance,
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: 'active' }),
    Student.countDocuments({ riskLevel: 'high', status: 'active' }),
    Student.countDocuments({ riskLevel: 'medium', status: 'active' }),
    Student.countDocuments({ riskLevel: 'low', status: 'active' }),
    User.countDocuments({ role: 'teacher', isActive: true }),
    Notification.countDocuments({ type: { $in: ['alert', 'warning'] }, createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } }),
    Student.aggregate([{ $match: { status: 'active' } }, { $group: { _id: null, avg: { $avg: '$gpa' } } }]),
    Student.aggregate([{ $match: { status: 'active' } }, { $group: { _id: null, avg: { $avg: '$attendanceRate' } } }]),
  ]);

  res.json({
    success: true,
    data: {
      totalStudents,
      activeStudents,
      riskDistribution: { high: highRisk, medium: mediumRisk, low: lowRisk, unknown: activeStudents - highRisk - mediumRisk - lowRisk },
      totalTeachers,
      recentAlerts,
      averageGpa: Math.round((avgGpa[0]?.avg || 0) * 100) / 100,
      averageAttendance: Math.round(avgAttendance[0]?.avg || 0),
    },
  });
};

export const getAnalytics = async (req, res) => {
  const students = await Student.find({ status: 'active' });
  const gradeDistribution = { excellent: 0, good: 0, average: 0, poor: 0 };
  const attendanceDistribution = { excellent: 0, good: 0, warning: 0, critical: 0 };

  students.forEach((s) => {
    if (s.gpa >= 3.5) gradeDistribution.excellent++;
    else if (s.gpa >= 3.0) gradeDistribution.good++;
    else if (s.gpa >= 2.0) gradeDistribution.average++;
    else gradeDistribution.poor++;

    if (s.attendanceRate >= 95) attendanceDistribution.excellent++;
    else if (s.attendanceRate >= 85) attendanceDistribution.good++;
    else if (s.attendanceRate >= 75) attendanceDistribution.warning++;
    else attendanceDistribution.critical++;
  });

  const riskByDepartment = await Student.aggregate([
    { $match: { status: 'active' } },
    { $group: { _id: '$department', avgRisk: { $avg: '$riskScore' }, count: { $sum: 1 } } },
  ]);

  const monthlyAttendance = await Attendance.aggregate([
    { $match: { date: { $gte: new Date(Date.now() - 180 * 86400000) } } },
    {
      $group: {
        _id: { month: { $month: '$date' }, year: { $year: '$date' } },
        present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
        total: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({
    success: true,
    data: {
      gradeDistribution,
      attendanceDistribution,
      riskByDepartment,
      monthlyAttendance: monthlyAttendance.map((m) => ({
        month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
        rate: m.total ? Math.round((m.present / m.total) * 100) : 0,
      })),
      totalStudents: students.length,
    },
  });
};

export const runBatchPrediction = async (req, res) => {
  const students = await Student.find({ status: 'active' });
  const enriched = [];

  for (const student of students) {
    await refreshStudentMetrics(student._id, Student);
    const updated = await Student.findById(student._id);
    const [behaviorIncidents, gradeTrend, absencesLastMonth] = await Promise.all([
      getBehaviorIncidents(student._id),
      getGradeTrend(student._id),
      getRecentAbsences(student._id),
    ]);
    enriched.push({
      ...updated.toObject(),
      behaviorIncidents,
      gradeTrend,
      absencesLastMonth,
    });
  }

  const predictions = await batchPredict(enriched);
  const results = [];

  for (const pred of predictions) {
    const student = students.find(
      (s) => s._id.toString() === pred.student_id || s.studentId === pred.student_id
    );
    if (!student) continue;

    await RiskPrediction.updateMany({ student: student._id }, { isActive: false });
    const record = await RiskPrediction.create({
      student: student._id,
      riskScore: pred.risk_score,
      riskLevel: pred.risk_level,
      attendanceRate: student.attendanceRate,
      gpa: student.gpa,
      behaviorIncidents: pred.behavior_incidents || 0,
      behaviorScore: student.behaviorScore,
      factors: {
        attendanceImpact: pred.factors?.attendance_impact || 0,
        gradeImpact: pred.factors?.grade_impact || 0,
        behaviorImpact: pred.factors?.behavior_impact || 0,
      },
      recommendations: pred.recommendations,
      predictedBy: pred.predicted_by || 'ml_model',
    });

    await Student.findByIdAndUpdate(student._id, {
      riskLevel: pred.risk_level,
      riskScore: pred.risk_score,
    });

    if (pred.risk_level === 'high') {
      const teachers = await User.find({ role: { $in: ['teacher', 'admin'] }, isActive: true });
      for (const teacher of teachers.slice(0, 3)) {
        await Notification.create({
          recipient: teacher._id,
          title: 'High Risk Student Alert',
          message: `${student.firstName} ${student.lastName} has been flagged as high risk (score: ${pred.risk_score})`,
          type: 'alert',
          category: 'risk',
          relatedStudent: student._id,
        });
      }
    }

    results.push({ student: student._id, prediction: record });
  }

  res.json({ success: true, data: results, count: results.length });
};

export const getRiskOverview = async (req, res) => {
  const predictions = await RiskPrediction.find({ isActive: true })
    .populate('student', 'firstName lastName studentId gradeLevel department gpa attendanceRate')
    .sort({ riskScore: -1 });

  res.json({ success: true, data: predictions });
};

export const getAIInsights = async (req, res) => {
  const highRisk = await Student.find({ riskLevel: 'high', status: 'active' })
    .select('firstName lastName studentId gpa attendanceRate riskScore department')
    .limit(10);

  const lowAttendance = await Student.find({ attendanceRate: { $lt: 75 }, status: 'active' })
    .select('firstName lastName studentId attendanceRate')
    .limit(10);

  const decliningGrades = await Grade.aggregate([
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$student', latest: { $first: '$score' }, previous: { $last: '$score' }, count: { $sum: 1 } } },
    { $match: { count: { $gte: 2 }, $expr: { $lt: ['$latest', '$previous'] } } },
    { $limit: 10 },
  ]);

  const recentBehaviors = await Behavior.find({ incidentType: { $in: ['major', 'critical'] } })
    .populate('student', 'firstName lastName studentId')
    .sort({ date: -1 })
    .limit(10);

  const insights = [
    {
      type: 'risk',
      title: 'High Risk Students',
      count: highRisk.length,
      severity: 'high',
      items: highRisk,
      recommendation: 'Schedule intervention meetings for all high-risk students within 48 hours.',
    },
    {
      type: 'attendance',
      title: 'Low Attendance Alert',
      count: lowAttendance.length,
      severity: 'medium',
      items: lowAttendance,
      recommendation: 'Implement attendance improvement plans and parent notifications.',
    },
    {
      type: 'grades',
      title: 'Declining Grade Trends',
      count: decliningGrades.length,
      severity: 'medium',
      items: decliningGrades,
      recommendation: 'Assign tutoring resources to students with declining performance.',
    },
    {
      type: 'behavior',
      title: 'Recent Behavior Incidents',
      count: recentBehaviors.length,
      severity: 'high',
      items: recentBehaviors,
      recommendation: 'Refer students with major incidents to counseling services.',
    },
  ];

  res.json({ success: true, data: insights });
};

export const getSettings = async (req, res) => {
  const settings = await Settings.find();
  const config = {};
  settings.forEach((s) => { config[s.key] = s.value; });
  res.json({ success: true, data: config });
};

export const updateSettings = async (req, res) => {
  const { settings } = req.body;
  const updated = [];

  for (const [key, value] of Object.entries(settings)) {
    const setting = await Settings.findOneAndUpdate(
      { key },
      { value, updatedBy: req.user._id },
      { upsert: true, new: true }
    );
    updated.push(setting);
  }

  res.json({ success: true, data: updated });
};

export const createBehavior = async (req, res) => {
  const behavior = await Behavior.create({ ...req.body, recordedBy: req.user._id });
  await refreshStudentMetrics(req.body.student, Student);
  const populated = await Behavior.findById(behavior._id)
    .populate('student', 'firstName lastName studentId')
    .populate('recordedBy', 'firstName lastName');
  res.status(201).json({ success: true, data: populated });
};

export const getBehaviors = async (req, res) => {
  const { student } = req.query;
  const filter = student ? { student } : {};
  const behaviors = await Behavior.find(filter)
    .populate('student', 'firstName lastName studentId')
    .populate('recordedBy', 'firstName lastName')
    .sort({ date: -1 });
  res.json({ success: true, data: behaviors });
};
