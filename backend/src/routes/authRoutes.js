import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate, asyncHandler } from '../middleware/validate.js';
import {
  registerValidation,
  loginValidation,
} from '../validators/index.js';
import * as authController from '../controllers/authController.js';

const router = Router();

router.post('/register', registerValidation, validate, asyncHandler(authController.register));
router.post('/login', loginValidation, validate, asyncHandler(authController.login));
router.post('/forgot-password', asyncHandler(authController.forgotPassword));
router.get('/me', protect, asyncHandler(authController.getMe));
router.get('/users', protect, authorize('admin'), asyncHandler(authController.getUsers));
router.put('/users/:id', protect, authorize('admin'), asyncHandler(authController.updateUser));
router.delete('/users/:id', protect, authorize('admin'), asyncHandler(authController.deleteUser));

export default router;
