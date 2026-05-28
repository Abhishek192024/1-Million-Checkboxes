import { env } from '../config/env.js';
import { redis } from '../redis/client.js';
import { redisKeys } from '../redis/keys.js';

export const checkRateLimit = async ({ scope, id, limit, windowSeconds = env.rateWindowSeconds }) => {
  const safeId = String(id || 'anonymous').replace(/[^a-zA-Z0-9:._-]/g, '_');
  const windowStart = Math.floor(Date.now() / (windowSeconds * 1000));
  const key = redisKeys.rate(scope, safeId, windowStart);
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, windowSeconds + 5);
  }
  return {
    allowed: count <= limit,
    limit,
    remaining: Math.max(0, limit - count),
    retryAfter: windowSeconds
  };
};
