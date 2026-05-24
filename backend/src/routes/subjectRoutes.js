import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/validate.js';
import * as subjectController from '../controllers/subjectController.js';

const router = Router();

router.use(protect);

router.get('/', asyncHandler(subjectController.getSubjects));
router.get('/:id', asyncHandler(subjectController.getSubject));
router.post('/', authorize('admin'), asyncHandler(subjectController.createSubject));
router.put('/:id', authorize('admin', 'teacher'), asyncHandler(subjectController.updateSubject));
router.delete('/:id', authorize('admin'), asyncHandler(subjectController.deleteSubject));

export default router;
