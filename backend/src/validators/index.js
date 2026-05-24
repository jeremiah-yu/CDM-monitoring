import { body, param } from 'express-validator';

export const registerValidation = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['admin', 'teacher', 'student', 'parent']),
];

export const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const studentValidation = [
  body('studentId').trim().notEmpty(),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
  body('email').isEmail(),
  body('gradeLevel').trim().notEmpty(),
  body('section').trim().notEmpty(),
  body('department').trim().notEmpty(),
];

export const attendanceValidation = [
  body('student').notEmpty().withMessage('Student is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('status').isIn(['present', 'absent', 'late', 'excused']),
];

export const gradeValidation = [
  body('student').notEmpty(),
  body('subject').notEmpty(),
  body('score').isFloat({ min: 0, max: 100 }),
  body('gradeType').isIn(['quiz', 'exam', 'assignment', 'project', 'participation', 'final']),
  body('semester').trim().notEmpty(),
  body('academicYear').trim().notEmpty(),
];

export const mongoIdParam = [param('id').isMongoId().withMessage('Invalid ID')];
