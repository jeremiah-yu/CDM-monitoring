import Grade from '../models/Grade.js';
import Student from '../models/Student.js';
import { refreshStudentMetrics, calculateGPA } from '../services/studentMetrics.js';

export const getGrades = async (req, res) => {
  const { student, subject, semester, academicYear } = req.query;
  const filter = {};
  if (student) filter.student = student;
  if (subject) filter.subject = subject;
  if (semester) filter.semester = semester;
  if (academicYear) filter.academicYear = academicYear;

  const grades = await Grade.find(filter)
    .populate('student', 'firstName lastName studentId gradeLevel')
    .populate('subject', 'name code')
    .populate('recordedBy', 'firstName lastName')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: grades, count: grades.length });
};

export const createGrade = async (req, res) => {
  const grade = await Grade.create({ ...req.body, recordedBy: req.user._id });
  await refreshStudentMetrics(req.body.student, Student);

  const populated = await Grade.findById(grade._id)
    .populate('student', 'firstName lastName studentId')
    .populate('subject', 'name code');

  res.status(201).json({ success: true, data: populated });
};

export const updateGrade = async (req, res) => {
  const grade = await Grade.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .populate('student', 'firstName lastName studentId')
    .populate('subject', 'name code');

  if (!grade) return res.status(404).json({ success: false, message: 'Grade not found' });
  await refreshStudentMetrics(grade.student._id, Student);
  res.json({ success: true, data: grade });
};

export const deleteGrade = async (req, res) => {
  const grade = await Grade.findByIdAndDelete(req.params.id);
  if (!grade) return res.status(404).json({ success: false, message: 'Grade not found' });
  res.json({ success: true, message: 'Grade deleted' });
};

export const getStudentGPA = async (req, res) => {
  const gpa = await calculateGPA(req.params.studentId);
  const grades = await Grade.find({ student: req.params.studentId })
    .populate('subject', 'name code')
    .sort({ createdAt: -1 });

  const subjectPerformance = {};
  grades.forEach((g) => {
    const name = g.subject?.name || 'Unknown';
    if (!subjectPerformance[name]) subjectPerformance[name] = [];
    subjectPerformance[name].push(g.score);
  });

  const analysis = Object.entries(subjectPerformance).map(([subject, scores]) => ({
    subject,
    average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    count: scores.length,
  }));

  res.json({ success: true, data: { gpa, subjectPerformance: analysis, grades } });
};

export const getGradeTrends = async (req, res) => {
  const grades = await Grade.find({ student: req.params.studentId })
    .populate('subject', 'name')
    .sort({ createdAt: 1 });

  const trends = grades.map((g) => ({
    date: g.createdAt,
    score: g.score,
    subject: g.subject?.name,
    type: g.gradeType,
  }));

  res.json({ success: true, data: trends });
};
