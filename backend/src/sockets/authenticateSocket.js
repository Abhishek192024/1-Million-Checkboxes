import { verifyAccessToken } from '../auth/jwt.js';

export const authenticateSocket = (socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    socket.user = null;
    return next();
  }
  try {
    socket.user = verifyAccessToken(token);
    return next();
  } catch {
    socket.user = null;
    return next();
  }
};
