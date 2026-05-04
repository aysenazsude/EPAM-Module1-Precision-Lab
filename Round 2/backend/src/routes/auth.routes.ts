import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';

import { register, login, forgotPassword, resetPassword, getMe } from '../controllers/auth.controller';
import { validate } from '../middleware/validate.middleware';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// ─── Rate limiters ───────────────────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Shared validators ────────────────────────────────────────────────────────
const emailValidator = body('email')
  .trim()
  .isEmail()
  .withMessage('A valid email is required')
  .normalizeEmail();

const passwordValidator = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[0-9]/)
  .withMessage('Password must contain at least one number');

// ─── Routes ───────────────────────────────────────────────────────────────────

// POST /api/auth/register
router.post(
  '/register',
  authLimiter,
  [emailValidator, passwordValidator],
  validate,
  register,
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  [emailValidator, body('password').notEmpty().withMessage('Password is required')],
  validate,
  login,
);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  authLimiter,
  [emailValidator],
  validate,
  forgotPassword,
);

// POST /api/auth/reset-password
router.post(
  '/reset-password',
  authLimiter,
  [
    body('token').notEmpty().withMessage('Reset token is required'),
    passwordValidator,
  ],
  validate,
  resetPassword,
);

// GET /api/auth/me  (protected)
router.get('/me', authenticate, getMe);

export default router;
