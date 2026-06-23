import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRegistration, validateLogin } from '../middleware/validationMiddleware.js';

import jwt from 'jsonwebtoken';

const router = Router();

router.post('/register', validateRegistration, authController.register);
router.post('/signup', validateRegistration, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/logout', requireAuth, authController.logout);
router.get('/me', requireAuth, authController.getMe);

router.post('/refresh', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ success: false, message: 'Refresh token required' });
  }
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET || 'your-super-secret-jwt-key');
    const token = jwt.sign({ id: decoded.id, email: decoded.email }, process.env.JWT_SECRET || 'your-super-secret-jwt-key', {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
    return res.status(200).json({ success: true, token, refreshToken });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
});

export default router;

