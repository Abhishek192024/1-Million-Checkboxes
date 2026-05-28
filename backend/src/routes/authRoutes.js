import { Router } from 'express';
import { currentUser, googleLogin, logout } from '../controllers/authController.js';
import { optionalAuth } from '../middleware/auth.js';

export const authRoutes = Router();

authRoutes.post('/google', googleLogin);
authRoutes.post('/logout', logout);
authRoutes.get('/me', optionalAuth, currentUser);
