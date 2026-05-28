import { redis } from '../redis/client.js';

export const health = async (_req, res) => {
  const start = Date.now();
  const pong = await redis.ping();
  res.json({ ok: true, redis: pong === 'PONG', latencyMs: Date.now() - start, uptime: process.uptime() });
};
