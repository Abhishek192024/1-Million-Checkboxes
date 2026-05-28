import { env } from '../config/env.js';
import { checkRateLimit } from '../services/rateLimitService.js';

export const apiRateLimit = async (req, res, next) => {
  try {
    const ipResult = await checkRateLimit({ scope: 'api:ip', id: req.ip, limit: env.apiIpLimit });
    if (!ipResult.allowed) {
      return res.status(429).json({ error: 'Too many requests from this IP', retryAfter: ipResult.retryAfter });
    }
    if (req.user?.sub) {
      const userResult = await checkRateLimit({ scope: 'api:user', id: req.user.sub, limit: env.apiUserLimit });
      if (!userResult.allowed) {
        return res.status(429).json({ error: 'Too many requests for this user', retryAfter: userResult.retryAfter });
      }
    }
    return next();
  } catch (error) {
    return next(error);
  }
};
