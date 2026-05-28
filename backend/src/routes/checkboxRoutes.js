import { Router } from 'express';
import { listCheckboxes, patchCheckbox, stats } from '../controllers/checkboxController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { apiRateLimit } from '../middleware/rateLimit.js';

export const checkboxRoutes = Router();

checkboxRoutes.get('/', optionalAuth, apiRateLimit, listCheckboxes);
checkboxRoutes.get('/stats', optionalAuth, apiRateLimit, stats);
checkboxRoutes.patch('/:index', requireAuth, apiRateLimit, (req, _res, next) => {
  req.body.index = req.params.index;
  next();
}, patchCheckbox);
