import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate, asyncHandler } from '../middleware/validate.js';
import { gradeValidation, mongoIdParam } from '../validators/index.js';
import * as gradeController from '../controllers/gradeController.js';

const router = Router();

router.use(protect);

router.get('/', authorize('admin', 'teacher', 'student', 'parent'), asyncHandler(gradeController.getGrades));
router.get('/student/:studentId/gpa', authorize('admin', 'teacher', 'student', 'parent'), asyncHandler(gradeController.getStudentGPA));
router.get('/student/:studentId/trends', authorize('admin', 'teacher', 'student', 'parent'), asyncHandler(gradeController.getGradeTrends));
router.post('/', authorize('admin', 'teacher'), gradeValidation, validate, asyncHandler(gradeController.createGrade));
router.put('/:id', authorize('admin', 'teacher'), mongoIdParam, validate, asyncHandler(gradeController.updateGrade));
router.delete('/:id', authorize('admin', 'teacher'), mongoIdParam, validate, asyncHandler(gradeController.deleteGrade));

export default router;
