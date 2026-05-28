import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const client = new OAuth2Client(env.googleClientId);

export const verifyGoogleCredential = async (credential) => {
  if (!env.googleClientId) {
    throw new HttpError(500, 'Google OAuth is not configured');
  }
  if (!credential || typeof credential !== 'string') {
    throw new HttpError(400, 'Missing Google credential');
  }
  const ticket = await client.verifyIdToken({
    idToken: credential,
    audience: env.googleClientId
  });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email_verified) {
    throw new HttpError(401, 'Google account could not be verified');
  }
  return payload;
};
