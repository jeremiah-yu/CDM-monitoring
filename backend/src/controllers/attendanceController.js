import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import { calculateAttendanceRate, refreshStudentMetrics } from '../services/studentMetrics.js';

export const getAttendance = async (req, res) => {
  const { student, date, startDate, endDate } = req.query;
  const filter = {};
  if (student) filter.student = student;
  if (date) {
    const d = new Date(date);
    filter.date = { $gte: new Date(d.setHours(0, 0, 0, 0)), $lte: new Date(d.setHours(23, 59, 59, 999)) };
  }
  if (startDate && endDate) {
    filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
  }

  const records = await Attendance.find(filter)
    .populate('student', 'firstName lastName studentId')
    .populate('subject', 'name code')
    .populate('recordedBy', 'firstName lastName')
    .sort({ date: -1 });

  res.json({ success: true, data: records, count: records.length });
};

export const createAttendance = async (req, res) => {
  const record = await Attendance.create({ ...req.body, recordedBy: req.user._id });
  await refreshStudentMetrics(req.body.student, Student);

  const populated = await Attendance.findById(record._id)
    .populate('student', 'firstName lastName studentId')
    .populate('subject', 'name code');

  res.status(201).json({ success: true, data: populated });
};

export const bulkCreateAttendance = async (req, res) => {
  const { records } = req.body;
  const created = [];

  for (const rec of records) {
    try {
      const record = await Attendance.findOneAndUpdate(
        { student: rec.student, date: rec.date, subject: rec.subject || null },
        { ...rec, recordedBy: req.user._id },
        { upsert: true, new: true }
      );
      created.push(record);
      await refreshStudentMetrics(rec.student, Student);
    } catch (err) {
      console.warn('Bulk attendance skip:', err.message);
    }
  }

  res.status(201).json({ success: true, data: created, count: created.length });
};

export const updateAttendance = async (req, res) => {
  const record = await Attendance.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .populate('student', 'firstName lastName studentId');

  if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
  await refreshStudentMetrics(record.student._id, Student);
  res.json({ success: true, data: record });
};

export const deleteAttendance = async (req, res) => {
  const record = await Attendance.findByIdAndDelete(req.params.id);
  if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
  res.json({ success: true, message: 'Attendance record deleted' });
};

export const getAttendanceStats = async (req, res) => {
  const { studentId } = req.params;
  const rate = await calculateAttendanceRate(studentId);
  const records = await Attendance.find({ student: studentId });

  const stats = {
    total: records.length,
    present: records.filter((r) => r.status === 'present').length,
    absent: records.filter((r) => r.status === 'absent').length,
    late: records.filter((r) => r.status === 'late').length,
    excused: records.filter((r) => r.status === 'excused').length,
    rate,
    lowAttendance: rate < 75,
  };

  res.json({ success: true, data: stats });
};

export const getLowAttendanceStudents = async (req, res) => {
  const threshold = parseInt(req.query.threshold) || 75;
  const students = await Student.find({ attendanceRate: { $lt: threshold }, status: 'active' })
    .sort({ attendanceRate: 1 });
  res.json({ success: true, data: students, count: students.length });
};
