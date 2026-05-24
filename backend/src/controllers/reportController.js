import PDFDocument from 'pdfkit';
import Student from '../models/Student.js';
import Grade from '../models/Grade.js';
import Attendance from '../models/Attendance.js';
import RiskPrediction from '../models/RiskPrediction.js';
import Report from '../models/Report.js';
import { calculateGPA, calculateAttendanceRate } from '../services/studentMetrics.js';

export const generateStudentReport = async (req, res) => {
  const student = await Student.findById(req.params.studentId);
  if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

  const [grades, attendance, prediction] = await Promise.all([
    Grade.find({ student: student._id }).populate('subject', 'name code').sort({ createdAt: -1 }),
    Attendance.find({ student: student._id }).sort({ date: -1 }).limit(30),
    RiskPrediction.findOne({ student: student._id, isActive: true }),
  ]);

  const gpa = await calculateGPA(student._id);
  const attendanceRate = await calculateAttendanceRate(student._id);

  const reportData = {
    student: {
      name: `${student.firstName} ${student.lastName}`,
      studentId: student.studentId,
      gradeLevel: student.gradeLevel,
      department: student.department,
      gpa,
      attendanceRate,
      riskLevel: student.riskLevel,
      riskScore: student.riskScore,
    },
    grades: grades.map((g) => ({
      subject: g.subject?.name,
      score: g.score,
      type: g.gradeType,
      semester: g.semester,
    })),
    recentAttendance: attendance.map((a) => ({
      date: a.date,
      status: a.status,
    })),
    prediction: prediction
      ? {
          riskLevel: prediction.riskLevel,
          riskScore: prediction.riskScore,
          recommendations: prediction.recommendations,
        }
      : null,
    generatedAt: new Date(),
  };

  await Report.create({
    title: `Performance Report - ${student.firstName} ${student.lastName}`,
    type: 'student_performance',
    generatedBy: req.user._id,
    relatedStudent: student._id,
    format: 'json',
    data: reportData,
  });

  if (req.query.format === 'pdf') {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=report-${student.studentId}.pdf`
    );

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    doc.fontSize(20).text('Student Performance Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Name: ${reportData.student.name}`);
    doc.text(`Student ID: ${reportData.student.studentId}`);
    doc.text(`Grade Level: ${reportData.student.gradeLevel}`);
    doc.text(`Department: ${reportData.student.department}`);
    doc.text(`GPA: ${reportData.student.gpa}`);
    doc.text(`Attendance Rate: ${reportData.student.attendanceRate}%`);
    doc.text(`Risk Level: ${reportData.student.riskLevel?.toUpperCase()} (${reportData.student.riskScore})`);
    doc.moveDown();
    doc.text('Recent Grades:', { underline: true });
    reportData.grades.slice(0, 10).forEach((g) => {
      doc.text(`  ${g.subject}: ${g.score} (${g.type})`);
    });
    if (reportData.prediction?.recommendations?.length) {
      doc.moveDown();
      doc.text('Recommendations:', { underline: true });
      reportData.prediction.recommendations.forEach((r) => doc.text(`  • ${r}`));
    }
    doc.end();
    return;
  }

  res.json({ success: true, data: reportData });
};

export const exportCSV = async (req, res) => {
  const { type } = req.query;
  let csv = '';
  let filename = 'export.csv';

  if (type === 'students') {
    const students = await Student.find({ status: 'active' }).sort({ lastName: 1 });
    csv = 'Student ID,First Name,Last Name,Grade Level,Department,GPA,Attendance,Risk Level,Risk Score\n';
    students.forEach((s) => {
      csv += `${s.studentId},${s.firstName},${s.lastName},${s.gradeLevel},${s.department},${s.gpa},${s.attendanceRate},${s.riskLevel},${s.riskScore}\n`;
    });
    filename = 'students-export.csv';
  } else if (type === 'grades') {
    const grades = await Grade.find().populate('student', 'studentId firstName lastName').populate('subject', 'name');
    csv = 'Student ID,Student Name,Subject,Score,Type,Semester\n';
    grades.forEach((g) => {
      csv += `${g.student?.studentId},${g.student?.firstName} ${g.student?.lastName},${g.subject?.name},${g.score},${g.gradeType},${g.semester}\n`;
    });
    filename = 'grades-export.csv';
  } else if (type === 'attendance') {
    const records = await Attendance.find().populate('student', 'studentId firstName lastName');
    csv = 'Student ID,Student Name,Date,Status\n';
    records.forEach((r) => {
      csv += `${r.student?.studentId},${r.student?.firstName} ${r.student?.lastName},${r.date.toISOString().split('T')[0]},${r.status}\n`;
    });
    filename = 'attendance-export.csv';
  } else {
    return res.status(400).json({ success: false, message: 'Invalid export type. Use: students, grades, attendance' });
  }

  await Report.create({
    title: `CSV Export - ${type}`,
    type: 'class_summary',
    generatedBy: req.user._id,
    format: 'csv',
    data: { rowCount: csv.split('\n').length - 2 },
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
  res.send(csv);
};

export const getReports = async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { generatedBy: req.user._id };
  const reports = await Report.find(filter)
    .populate('generatedBy', 'firstName lastName')
    .populate('relatedStudent', 'firstName lastName studentId')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ success: true, data: reports });
};
