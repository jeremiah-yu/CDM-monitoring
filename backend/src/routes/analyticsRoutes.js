import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/validate.js';
import * as analyticsController from '../controllers/analyticsController.js';

const router = Router();

router.use(protect);

router.get('/dashboard', asyncHandler(analyticsController.getDashboardStats));
router.get('/overview', authorize('admin', 'teacher'), asyncHandler(analyticsController.getAnalytics));
router.get('/risk-overview', authorize('admin', 'teacher'), asyncHandler(analyticsController.getRiskOverview));
router.get('/ai-insights', authorize('admin', 'teacher'), asyncHandler(analyticsController.getAIInsights));
router.post('/batch-predict', authorize('admin', 'teacher'), asyncHandler(analyticsController.runBatchPrediction));
router.get('/settings', authorize('admin'), asyncHandler(analyticsController.getSettings));
router.put('/settings', authorize('admin'), asyncHandler(analyticsController.updateSettings));
router.get('/behaviors', authorize('admin', 'teacher'), asyncHandler(analyticsController.getBehaviors));
router.post('/behaviors', authorize('admin', 'teacher'), asyncHandler(analyticsController.createBehavior));

export default router;
