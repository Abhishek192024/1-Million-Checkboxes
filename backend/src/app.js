import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import { corsOptions } from './config/cors.js';
import { routes } from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export const createApp = () => {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '32kb' }));
  app.use(cookieParser());
  app.use(morgan('combined'));
  app.use('/api', routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
};
