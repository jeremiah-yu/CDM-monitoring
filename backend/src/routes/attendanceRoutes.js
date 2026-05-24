import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate, asyncHandler } from '../middleware/validate.js';
import { attendanceValidation, mongoIdParam } from '../validators/index.js';
import * as attendanceController from '../controllers/attendanceController.js';

const router = Router();

router.use(protect);

router.get('/', authorize('admin', 'teacher', 'student', 'parent'), asyncHandler(attendanceController.getAttendance));
router.get('/low-attendance', authorize('admin', 'teacher'), asyncHandler(attendanceController.getLowAttendanceStudents));
router.get('/stats/:studentId', authorize('admin', 'teacher', 'student', 'parent'), asyncHandler(attendanceController.getAttendanceStats));
router.post('/', authorize('admin', 'teacher'), attendanceValidation, validate, asyncHandler(attendanceController.createAttendance));
router.post('/bulk', authorize('admin', 'teacher'), asyncHandler(attendanceController.bulkCreateAttendance));
router.put('/:id', authorize('admin', 'teacher'), mongoIdParam, validate, asyncHandler(attendanceController.updateAttendance));
router.delete('/:id', authorize('admin', 'teacher'), mongoIdParam, validate, asyncHandler(attendanceController.deleteAttendance));

export default router;
