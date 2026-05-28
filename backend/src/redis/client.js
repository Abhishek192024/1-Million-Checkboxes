import { createClient } from 'redis';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const redis = createClient({ url: env.redisUrl });
export const publisher = redis.duplicate();
export const subscriber = redis.duplicate();

const attachLogging = (client, name) => {
  client.on('error', (error) => logger.error(`${name} redis error`, error.message));
  client.on('connect', () => logger.info(`${name} redis connecting`));
  client.on('ready', () => logger.info(`${name} redis ready`));
};

attachLogging(redis, 'main');
attachLogging(publisher, 'publisher');
attachLogging(subscriber, 'subscriber');

export const connectRedis = async () => {
  await Promise.all([redis.connect(), publisher.connect(), subscriber.connect()]);
};

export const closeRedis = async () => {
  await Promise.allSettled([redis.quit(), publisher.quit(), subscriber.quit()]);
};
