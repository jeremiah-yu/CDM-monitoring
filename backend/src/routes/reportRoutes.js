import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/validate.js';
import * as reportController from '../controllers/reportController.js';

const router = Router();

router.use(protect);

router.get('/', asyncHandler(reportController.getReports));
router.get('/student/:studentId', authorize('admin', 'teacher', 'student', 'parent'), asyncHandler(reportController.generateStudentReport));
router.get('/export/csv', authorize('admin', 'teacher'), asyncHandler(reportController.exportCSV));

export default router;
