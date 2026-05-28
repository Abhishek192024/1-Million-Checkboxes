export const redisKeys = {
  bitmap: 'checkboxes:bitmap:v1',
  seq: 'checkboxes:seq:v1',
  stream: 'checkboxes:updates:v1',
  pubsub: 'checkboxes:pubsub:v1',
  rate: (scope, id, windowStart) => `rate:${scope}:${id}:${windowStart}`,
  user: (id) => `users:google:${id}`
};
