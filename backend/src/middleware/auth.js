import { verifyAccessToken } from '../auth/jwt.js';
import { HttpError } from '../utils/httpError.js';

const extractBearer = (header = '') => {
  const [scheme, token] = header.split(' ');
  return scheme === 'Bearer' ? token : null;
};

export const optionalAuth = (req, _res, next) => {
  const token = extractBearer(req.headers.authorization) || req.cookies?.access_token;
  if (!token) return next();
  try {
    req.user = verifyAccessToken(token);
  } catch {
    req.user = null;
  }
  return next();
};

export const requireAuth = (req, _res, next) => {
  const token = extractBearer(req.headers.authorization) || req.cookies?.access_token;
  if (!token) return next(new HttpError(401, 'Authentication required'));
  try {
    req.user = verifyAccessToken(token);
    return next();
  } catch {
    return next(new HttpError(401, 'Invalid or expired token'));
  }
};
