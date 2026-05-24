import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Subject from '../models/Subject.js';
import Attendance from '../models/Attendance.js';
import Grade from '../models/Grade.js';
import Behavior from '../models/Behavior.js';
import Notification from '../models/Notification.js';
import Settings from '../models/Settings.js';
import RiskPrediction from '../models/RiskPrediction.js';

dotenv.config();

const subjects = [
  { code: 'MATH101', name: 'Mathematics', department: 'Science', gradeLevel: '10', credits: 4 },
  { code: 'ENG101', name: 'English Literature', department: 'Humanities', gradeLevel: '10', credits: 3 },
  { code: 'SCI101', name: 'General Science', department: 'Science', gradeLevel: '10', credits: 4 },
  { code: 'HIST101', name: 'World History', department: 'Humanities', gradeLevel: '10', credits: 3 },
  { code: 'PE101', name: 'Physical Education', department: 'Sports', gradeLevel: '10', credits: 2 },
  { code: 'CS101', name: 'Computer Science', department: 'Technology', gradeLevel: '11', credits: 4 },
  { code: 'PHYS101', name: 'Physics', department: 'Science', gradeLevel: '11', credits: 4 },
  { code: 'CHEM101', name: 'Chemistry', department: 'Science', gradeLevel: '11', credits: 4 },
];

const studentsData = [
  { studentId: 'STU-2024-001', firstName: 'Emma', lastName: 'Johnson', email: 'emma.j@school.edu', gradeLevel: '10', section: 'A', department: 'Science', gpa: 3.8, attendanceRate: 96, behaviorScore: 95, riskLevel: 'low', riskScore: 12 },
  { studentId: 'STU-2024-002', firstName: 'Liam', lastName: 'Chen', email: 'liam.c@school.edu', gradeLevel: '10', section: 'A', department: 'Science', gpa: 3.2, attendanceRate: 88, behaviorScore: 85, riskLevel: 'medium', riskScore: 42 },
  { studentId: 'STU-2024-003', firstName: 'Sophia', lastName: 'Martinez', email: 'sophia.m@school.edu', gradeLevel: '10', section: 'B', department: 'Humanities', gpa: 2.1, attendanceRate: 68, behaviorScore: 60, riskLevel: 'high', riskScore: 78 },
  { studentId: 'STU-2024-004', firstName: 'Noah', lastName: 'Williams', email: 'noah.w@school.edu', gradeLevel: '11', section: 'A', department: 'Technology', gpa: 3.5, attendanceRate: 92, behaviorScore: 90, riskLevel: 'low', riskScore: 18 },
  { studentId: 'STU-2024-005', firstName: 'Olivia', lastName: 'Brown', email: 'olivia.b@school.edu', gradeLevel: '11', section: 'A', department: 'Science', gpa: 2.8, attendanceRate: 79, behaviorScore: 75, riskLevel: 'medium', riskScore: 55 },
  { studentId: 'STU-2024-006', firstName: 'Ethan', lastName: 'Davis', email: 'ethan.d@school.edu', gradeLevel: '10', section: 'B', department: 'Sports', gpa: 1.9, attendanceRate: 62, behaviorScore: 55, riskLevel: 'high', riskScore: 85 },
  { studentId: 'STU-2024-007', firstName: 'Ava', lastName: 'Wilson', email: 'ava.w@school.edu', gradeLevel: '11', section: 'B', department: 'Humanities', gpa: 3.9, attendanceRate: 98, behaviorScore: 98, riskLevel: 'low', riskScore: 8 },
  { studentId: 'STU-2024-008', firstName: 'Mason', lastName: 'Taylor', email: 'mason.t@school.edu', gradeLevel: '10', section: 'A', department: 'Technology', gpa: 3.0, attendanceRate: 85, behaviorScore: 80, riskLevel: 'medium', riskScore: 38 },
  { studentId: 'STU-2024-009', firstName: 'Isabella', lastName: 'Anderson', email: 'isabella.a@school.edu', gradeLevel: '11', section: 'B', department: 'Science', gpa: 2.4, attendanceRate: 72, behaviorScore: 70, riskLevel: 'high', riskScore: 68 },
  { studentId: 'STU-2024-010', firstName: 'Lucas', lastName: 'Thomas', email: 'lucas.t@school.edu', gradeLevel: '10', section: 'B', department: 'Humanities', gpa: 3.6, attendanceRate: 94, behaviorScore: 92, riskLevel: 'low', riskScore: 15 },
];

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Student.deleteMany({}),
    Subject.deleteMany({}),
    Attendance.deleteMany({}),
    Grade.deleteMany({}),
    Behavior.deleteMany({}),
    Notification.deleteMany({}),
    Settings.deleteMany({}),
    RiskPrediction.deleteMany({}),
  ]);

  console.log('Creating users...');
  const admin = await User.create({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@school.edu',
    password: 'admin123',
    role: 'admin',
    department: 'Administration',
  });

  const teacher = await User.create({
    firstName: 'Sarah',
    lastName: 'Mitchell',
    email: 'teacher@school.edu',
    password: 'teacher123',
    role: 'teacher',
    department: 'Science',
  });

  const teacher2 = await User.create({
    firstName: 'James',
    lastName: 'Rodriguez',
    email: 'jrodriguez@school.edu',
    password: 'teacher123',
    role: 'teacher',
    department: 'Humanities',
  });

  console.log('Creating subjects...');
  const createdSubjects = await Subject.insertMany(
    subjects.map((s, i) => ({ ...s, teacher: i < 4 ? teacher._id : teacher2._id }))
  );

  console.log('Creating students...');
  const createdStudents = await Student.insertMany(studentsData);

  const studentUser = await User.create({
    firstName: 'Emma',
    lastName: 'Johnson',
    email: 'student@school.edu',
    password: 'student123',
    role: 'student',
    linkedStudent: createdStudents[0]._id,
  });

  await Student.findByIdAndUpdate(createdStudents[0]._id, { userAccount: studentUser._id });

  const parentUser = await User.create({
    firstName: 'Robert',
    lastName: 'Johnson',
    email: 'parent@school.edu',
    password: 'parent123',
    role: 'parent',
    linkedChildren: [createdStudents[0]._id, createdStudents[2]._id],
  });

  console.log('Creating attendance records...');
  const attendanceRecords = [];
  const today = new Date();
  for (const student of createdStudents) {
    for (let d = 30; d >= 0; d--) {
      const date = new Date(today);
      date.setDate(date.getDate() - d);
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      let status = 'present';
      if (student.attendanceRate < 75 && Math.random() < 0.3) status = 'absent';
      else if (student.attendanceRate < 85 && Math.random() < 0.15) status = 'late';
      else if (Math.random() < 0.05) status = 'absent';

      attendanceRecords.push({
        student: student._id,
        date,
        status,
        recordedBy: teacher._id,
      });
    }
  }
  await Attendance.insertMany(attendanceRecords);

  console.log('Creating grades...');
  const gradeTypes = ['quiz', 'exam', 'assignment', 'project', 'participation'];
  const gradeRecords = [];
  for (const student of createdStudents) {
    for (const subject of createdSubjects.slice(0, 5)) {
      for (let i = 0; i < 4; i++) {
        const baseScore = student.gpa * 25;
        const variance = (Math.random() - 0.5) * 20;
        gradeRecords.push({
          student: student._id,
          subject: subject._id,
          score: Math.max(0, Math.min(100, Math.round(baseScore + variance))),
          gradeType: gradeTypes[i % gradeTypes.length],
          semester: '1st Semester',
          academicYear: '2024-2025',
          recordedBy: teacher._id,
        });
      }
    }
  }
  await Grade.insertMany(gradeRecords);

  console.log('Creating behavior records...');
  const behaviors = [
    { student: createdStudents[2]._id, incidentType: 'major', description: 'Repeated tardiness and incomplete assignments', recordedBy: teacher._id },
    { student: createdStudents[2]._id, incidentType: 'warning', description: 'Disruptive behavior in class', recordedBy: teacher._id },
    { student: createdStudents[5]._id, incidentType: 'critical', description: 'Multiple unexcused absences', recordedBy: teacher._id },
    { student: createdStudents[5]._id, incidentType: 'major', description: 'Failed to submit major project', recordedBy: teacher._id },
    { student: createdStudents[0]._id, incidentType: 'positive', description: 'Outstanding performance in science fair', recordedBy: teacher._id },
    { student: createdStudents[6]._id, incidentType: 'positive', description: 'Peer tutoring volunteer', recordedBy: teacher2._id },
    { student: createdStudents[8]._id, incidentType: 'minor', description: 'Late submission of homework', recordedBy: teacher._id },
  ];
  await Behavior.insertMany(behaviors);

  console.log('Creating notifications...');
  await Notification.insertMany([
    {
      recipient: teacher._id,
      title: 'High Risk Alert: Sophia Martinez',
      message: 'Sophia Martinez has been flagged as high risk with a score of 78. Immediate intervention recommended.',
      type: 'alert',
      category: 'risk',
      relatedStudent: createdStudents[2]._id,
    },
    {
      recipient: teacher._id,
      title: 'Low Attendance Warning',
      message: 'Ethan Davis attendance has dropped below 65%. Parent notification recommended.',
      type: 'warning',
      category: 'attendance',
      relatedStudent: createdStudents[5]._id,
    },
    {
      recipient: admin._id,
      title: 'Weekly Analytics Ready',
      message: 'Institution-wide analytics report for this week is available.',
      type: 'info',
      category: 'system',
    },
    {
      recipient: parentUser._id,
      title: 'Progress Update: Emma Johnson',
      message: 'Emma is performing excellently with a GPA of 3.8 and 96% attendance.',
      type: 'success',
      category: 'grades',
      relatedStudent: createdStudents[0]._id,
    },
  ]);

  console.log('Creating settings...');
  await Settings.insertMany([
    { key: 'riskThresholdHigh', value: 60, category: 'risk' },
    { key: 'riskThresholdMedium', value: 35, category: 'risk' },
    { key: 'attendanceWarningThreshold', value: 75, category: 'attendance' },
    { key: 'gpaWarningThreshold', value: 2.0, category: 'grades' },
    { key: 'institutionName', value: 'Riverside Academy', category: 'general' },
  ]);

  console.log('Creating risk predictions...');
  for (const student of createdStudents.filter((s) => s.riskLevel !== 'unknown')) {
    await RiskPrediction.create({
      student: student._id,
      riskScore: student.riskScore,
      riskLevel: student.riskLevel,
      attendanceRate: student.attendanceRate,
      gpa: student.gpa,
      behaviorScore: student.behaviorScore,
      recommendations:
        student.riskLevel === 'high'
          ? ['Schedule parent meeting', 'Enroll in tutoring', 'Refer to counselor']
          : student.riskLevel === 'medium'
            ? ['Monitor weekly progress', 'Study group recommendation']
            : ['Continue current support'],
      isActive: true,
    });
  }

  console.log('\n=== Seed completed successfully ===');
  console.log('\nDemo accounts:');
  console.log('  Admin:   admin@school.edu / admin123');
  console.log('  Teacher: teacher@school.edu / teacher123');
  console.log('  Student: student@school.edu / student123');
  console.log('  Parent:  parent@school.edu / parent123');
  console.log(`\nCreated ${createdStudents.length} students, ${createdSubjects.length} subjects`);

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
