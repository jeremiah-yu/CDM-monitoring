import Grade from '../models/Grade.js';
import Attendance from '../models/Attendance.js';
import Behavior from '../models/Behavior.js';

export const calculateGPA = async (studentId) => {
  const grades = await Grade.find({ student: studentId }).populate('subject');
  if (grades.length === 0) return 0;

  const subjectScores = {};
  grades.forEach((g) => {
    const subId = g.subject?._id?.toString() || 'unknown';
    if (!subjectScores[subId]) subjectScores[subId] = [];
    subjectScores[subId].push((g.score / g.maxScore) * 100);
  });

  const subjectAverages = Object.values(subjectScores).map(
    (scores) => scores.reduce((a, b) => a + b, 0) / scores.length
  );

  const avgPercentage = subjectAverages.reduce((a, b) => a + b, 0) / subjectAverages.length;
  return Math.round((avgPercentage / 100) * 4 * 100) / 100;
};

export const calculateAttendanceRate = async (studentId) => {
  const records = await Attendance.find({ student: studentId });
  if (records.length === 0) return 100;

  const present = records.filter((r) => r.status === 'present' || r.status === 'late').length;
  return Math.round((present / records.length) * 100);
};

export const calculateBehaviorScore = async (studentId) => {
  const incidents = await Behavior.find({ student: studentId });
  if (incidents.length === 0) return 100;

  let score = 100;
  for (const inc of incidents) {
    if (inc.incidentType === 'positive') score += 5;
    else if (inc.incidentType === 'warning') score -= 5;
    else if (inc.incidentType === 'minor') score -= 10;
    else if (inc.incidentType === 'major') score -= 20;
    else if (inc.incidentType === 'critical') score -= 35;
  }
  return Math.max(0, Math.min(100, score));
};

export const getBehaviorIncidents = async (studentId) => {
  return Behavior.countDocuments({
    student: studentId,
    incidentType: { $in: ['warning', 'minor', 'major', 'critical'] },
  });
};

export const getGradeTrend = async (studentId) => {
  const grades = await Grade.find({ student: studentId }).sort({ createdAt: 1 });
  if (grades.length < 2) return 0;

  const mid = Math.floor(grades.length / 2);
  const firstHalf = grades.slice(0, mid);
  const secondHalf = grades.slice(mid);

  const avgFirst = firstHalf.reduce((s, g) => s + g.score, 0) / firstHalf.length;
  const avgSecond = secondHalf.reduce((s, g) => s + g.score, 0) / secondHalf.length;

  return Math.round(avgSecond - avgFirst);
};

export const getRecentAbsences = async (studentId, days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);
  return Attendance.countDocuments({
    student: studentId,
    status: 'absent',
    date: { $gte: since },
  });
};

export const refreshStudentMetrics = async (studentId, Student) => {
  const [gpa, attendanceRate, behaviorScore] = await Promise.all([
    calculateGPA(studentId),
    calculateAttendanceRate(studentId),
    calculateBehaviorScore(studentId),
  ]);

  await Student.findByIdAndUpdate(studentId, { gpa, attendanceRate, behaviorScore });
  return { gpa, attendanceRate, behaviorScore };
};
