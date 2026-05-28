import { Server } from 'socket.io';
import { corsOptions } from '../config/cors.js';
import { env } from '../config/env.js';
import { subscriber } from '../redis/client.js';
import { redisKeys } from '../redis/keys.js';
import { getUpdatesSince, setCheckboxState } from '../services/checkboxService.js';
import { checkRateLimit } from '../services/rateLimitService.js';
import { HttpError } from '../utils/httpError.js';
import { logger } from '../utils/logger.js';
import { validateCheckboxPayload } from '../utils/validators.js';
import { authenticateSocket } from './authenticateSocket.js';

export const createSocketServer = (httpServer) => {
  const io = new Server(httpServer, { cors: corsOptions, pingTimeout: 20000, pingInterval: 25000 });

  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    logger.socket('connection', socket.id, socket.user?.email || 'anonymous');
    socket.join('checkboxes:global');

    socket.on('checkbox:sync', async ({ lastSeq = 0 } = {}, callback) => {
      try {
        const updates = await getUpdatesSince(lastSeq);
        callback?.({ ok: true, updates });
      } catch (error) {
        callback?.({ ok: false, error: error.message });
      }
    });

    socket.on('checkbox:update', async (payload, callback) => {
      try {
        if (!socket.user) throw new HttpError(401, 'Login required to toggle checkboxes');
        const rate = await checkRateLimit({ scope: 'socket', id: socket.user.sub || socket.id, limit: env.socketToggleLimit });
        if (!rate.allowed) {
          socket.emit('rate_limit_exceeded', { retryAfter: rate.retryAfter, limit: rate.limit });
          return callback?.({ ok: false, error: 'Rate limit exceeded', retryAfter: rate.retryAfter });
        }
        const checkedPayload = validateCheckboxPayload(payload);
        const update = await setCheckboxState({ ...checkedPayload, user: socket.user, source: 'socket' });
        callback?.({ ok: true, update });
      } catch (error) {
        callback?.({ ok: false, error: error.message || 'Socket update failed' });
      }
    });

    socket.on('disconnect', (reason) => {
      logger.socket('disconnect', socket.id, reason);
    });
  });

  subscriber.subscribe(redisKeys.pubsub, (message) => {
    try {
      io.to('checkboxes:global').emit('checkbox:update', JSON.parse(message));
    } catch (error) {
      logger.error('Invalid pubsub checkbox payload', error.message);
    }
  });

  return io;
};
