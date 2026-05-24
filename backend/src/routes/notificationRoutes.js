import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/validate.js';
import * as notificationController from '../controllers/notificationController.js';

const router = Router();

router.use(protect);

router.get('/', asyncHandler(notificationController.getNotifications));
router.post('/', authorize('admin', 'teacher'), asyncHandler(notificationController.createNotification));
router.put('/:id/read', asyncHandler(notificationController.markAsRead));
router.put('/read-all', asyncHandler(notificationController.markAllAsRead));
router.delete('/:id', asyncHandler(notificationController.deleteNotification));
router.post('/simulate-email', authorize('admin', 'teacher'), asyncHandler(notificationController.simulateEmail));

export default router;
