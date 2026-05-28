import dotenv from 'dotenv';

dotenv.config();

const numberFromEnv = (name, fallback) => {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: numberFromEnv('PORT', 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  gridRows: numberFromEnv('GRID_ROWS', 1000),
  gridCols: numberFromEnv('GRID_COLS', 1000),
  apiIpLimit: numberFromEnv('API_IP_LIMIT', 240),
  apiUserLimit: numberFromEnv('API_USER_LIMIT', 600),
  socketToggleLimit: numberFromEnv('SOCKET_TOGGLE_LIMIT', 120),
  rateWindowSeconds: numberFromEnv('RATE_WINDOW_SECONDS', 60)
};

export const gridSize = env.gridRows * env.gridCols;
