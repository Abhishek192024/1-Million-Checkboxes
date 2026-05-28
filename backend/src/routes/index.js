import { Router } from 'express';
import { authRoutes } from './authRoutes.js';
import { checkboxRoutes } from './checkboxRoutes.js';
import { health } from '../controllers/healthController.js';

export const routes = Router();

routes.get('/health', health);
routes.use('/auth', authRoutes);
routes.use('/checkboxes', checkboxRoutes);
