import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signAccessToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, name: user.name, picture: user.picture },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn, issuer: '1-million-checkboxes' }
  );

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtSecret, { issuer: '1-million-checkboxes' });
