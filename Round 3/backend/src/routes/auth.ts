import { Router } from 'express';
import { register, login, resetPassword } from '../controllers/authController';
import { authRateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Apply rate limiter to all auth routes
router.use(authRateLimiter);

router.post('/register', register);
router.post('/login', login);
router.post('/reset-password', resetPassword);

export default router;
