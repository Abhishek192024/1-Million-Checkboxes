import { env } from '../config/env.js';
import { verifyGoogleCredential } from '../auth/google.js';
import { signAccessToken } from '../auth/jwt.js';
import { saveUser } from '../services/userService.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.cookieSecure,
  maxAge: 60 * 60 * 1000
};

export const googleLogin = async (req, res, next) => {
  try {
    const profile = await verifyGoogleCredential(req.body?.credential);
    const user = await saveUser(profile);
    const accessToken = signAccessToken(user);
    res.cookie('access_token', accessToken, cookieOptions);
    res.json({ accessToken, user });
  } catch (error) {
    next(error);
  }
};

export const logout = (_req, res) => {
  res.clearCookie('access_token', cookieOptions);
  res.json({ ok: true });
};

export const currentUser = (req, res) => {
  res.json({ user: req.user ? { id: req.user.sub, email: req.user.email, name: req.user.name, picture: req.user.picture } : null });
};
