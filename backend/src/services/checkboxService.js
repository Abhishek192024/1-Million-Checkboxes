import { gridSize } from '../config/env.js';
import { redis, publisher } from '../redis/client.js';
import { redisKeys } from '../redis/keys.js';

export const getCheckboxStates = async (start, count) => {
  const indexes = Array.from({ length: count }, (_, offset) => start + offset);
  const states = await Promise.all(indexes.map((index) => redis.getBit(redisKeys.bitmap, index)));
  return states.map((checked, offset) => ({ index: start + offset, checked: checked === 1 }));
};

export const setCheckboxState = async ({ index, checked, user, source = 'api' }) => {
  const sequence = await redis.incr(redisKeys.seq);
  await redis.setBit(redisKeys.bitmap, index, checked ? 1 : 0);
  const update = {
    seq: sequence,
    index,
    checked,
    source,
    userId: user?.sub || user?.id || null,
    userName: user?.name || null,
    updatedAt: new Date().toISOString()
  };
  await redis.xAdd(
    redisKeys.stream,
    '*',
    Object.fromEntries(Object.entries(update).map(([key, value]) => [key, String(value ?? '')])),
    { TRIM: { strategy: 'MAXLEN', strategyModifier: '~', threshold: 50000 } }
  );
  await publisher.publish(redisKeys.pubsub, JSON.stringify(update));
  return update;
};

export const getUpdatesSince = async (lastSeq = 0, limit = 1000) => {
  const entries = await redis.xRevRange(redisKeys.stream, '+', '-', { COUNT: Math.min(limit, 5000) });
  return entries
    .map((entry) => ({
      seq: Number(entry.message.seq),
      index: Number(entry.message.index),
      checked: entry.message.checked === 'true',
      source: entry.message.source,
      userId: entry.message.userId || null,
      userName: entry.message.userName || null,
      updatedAt: entry.message.updatedAt
    }))
    .filter((entry) => entry.seq > Number(lastSeq || 0))
    .sort((a, b) => a.seq - b.seq);
};

export const getStats = async () => {
  const checkedCount = await redis.bitCount(redisKeys.bitmap);
  const sequence = Number((await redis.get(redisKeys.seq)) || 0);
  return { total: gridSize, checked: checkedCount, unchecked: gridSize - checkedCount, sequence };
};
