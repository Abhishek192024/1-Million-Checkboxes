import { redis } from '../redis/client.js';
import { redisKeys } from '../redis/keys.js';

export const saveUser = async (profile) => {
  const user = {
    id: profile.sub,
    email: profile.email,
    name: profile.name,
    picture: profile.picture
  };
  await redis.set(redisKeys.user(user.id), JSON.stringify(user), { EX: 60 * 60 * 24 * 30 });
  return user;
};

export const getUserById = async (id) => {
  if (!id) return null;
  const raw = await redis.get(redisKeys.user(id));
  return raw ? JSON.parse(raw) : null;
};
