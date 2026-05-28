import http from 'http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectRedis, closeRedis } from './redis/client.js';
import { createSocketServer } from './sockets/checkboxSocket.js';
import { logger } from './utils/logger.js';

const start = async () => {
  await connectRedis();
  const app = createApp();
  const server = http.createServer(app);
  createSocketServer(server);

  server.listen(env.port, () => {
    logger.info(`API listening on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    logger.info('Shutting down');
    server.close(async () => {
      await closeRedis();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

start().catch((error) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});
