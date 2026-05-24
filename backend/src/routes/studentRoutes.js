import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate, asyncHandler } from '../middleware/validate.js';
import { studentValidation, mongoIdParam } from '../validators/index.js';
import * as studentController from '../controllers/studentController.js';

const router = Router();

router.use(protect);

router.get('/', authorize('admin', 'teacher', 'parent'), asyncHandler(studentController.getStudents));
router.get('/:id', authorize('admin', 'teacher', 'student', 'parent'), mongoIdParam, validate, asyncHandler(studentController.getStudent));
router.post('/', authorize('admin', 'teacher'), studentValidation, validate, asyncHandler(studentController.createStudent));
router.put('/:id', authorize('admin', 'teacher'), mongoIdParam, validate, asyncHandler(studentController.updateStudent));
router.delete('/:id', authorize('admin'), mongoIdParam, validate, asyncHandler(studentController.deleteStudent));
router.post('/:id/refresh-metrics', authorize('admin', 'teacher'), mongoIdParam, validate, asyncHandler(studentController.refreshMetrics));
router.post('/:id/predict', authorize('admin', 'teacher'), mongoIdParam, validate, asyncHandler(studentController.predictStudentRisk));
router.get('/:id/risk-history', authorize('admin', 'teacher'), mongoIdParam, validate, asyncHandler(studentController.getStudentRiskHistory));

export default router;
