# 1 Million Checkboxes

A production-style full-stack real-time checkbox grid. The app renders a logical `1000 x 1000` checkbox space, stores state in Redis using a bitmap, and broadcasts changes instantly with Socket.IO.

## Folder Structure

```text
1-million-checkboxes/
  backend/
    src/
      auth/
      config/
      controllers/
      middleware/
      redis/
      routes/
      services/
      sockets/
      utils/
      app.js
      server.js
  frontend/
    src/
      components/
      hooks/
      pages/
      services/
      store/
      utils/
  docker-compose.yml
  package.json
```

## Features

- Google OAuth 2.0 / OIDC login with backend ID-token verification.
- JWT access tokens and protected mutation routes.
- Anonymous users can view; authenticated users can toggle.
- Socket.IO real-time sync with reconnect and missed-update replay.
- Redis bitmap persistence for one million checkbox states.
- Redis Pub/Sub for multi-backend broadcasting.
- Redis Stream update history for reconnect sync.
- Custom Redis-backed rate limiting for IPs, users, and sockets.
- Responsive React + Vite + Tailwind UI with virtualized rendering.
- Dark mode, loading skeletons, connection indicators, Redis health check, and socket logs.
- Docker Compose for Redis, backend, and frontend.

## Architecture

The backend is an Express API plus Socket.IO server. Redis is shared storage and coordination:

- `checkboxes:bitmap:v1`: Redis bitmap where bit `index` is the checkbox state.
- `checkboxes:seq:v1`: monotonic sequence for updates.
- `checkboxes:updates:v1`: Redis Stream used to replay missed updates.
- `checkboxes:pubsub:v1`: Redis Pub/Sub channel used across backend instances.
- `rate:*`: fixed-window counters for manual rate limits.

The frontend keeps a sparse `Map` of loaded checkbox states in Zustand. The grid is virtualized by scroll position, so only visible cells plus overscan are mounted.

## WebSocket Flow

1. Browser connects to Socket.IO with an optional JWT.
2. Server accepts anonymous connections for viewing.
3. On `checkbox:update`, server requires a valid user, validates the payload, checks socket rate limits, writes Redis bitmap, appends to Redis Stream, and publishes to Redis Pub/Sub.
4. Every backend instance receives the Pub/Sub message and emits `checkbox:update` to connected clients.
5. On reconnect, the client emits `checkbox:sync` with its last sequence and receives missed stream entries.

## OAuth Flow

1. The frontend uses Google Identity Services via `@react-oauth/google`.
2. Google returns an ID token credential to the browser.
3. The frontend posts the credential to `POST /api/auth/google`.
4. The backend verifies the token audience and signature with `google-auth-library`.
5. The backend creates a JWT access token and sets an HTTP-only cookie.
6. API and socket mutations use the JWT for authorization.

## Rate Limiting

No external rate-limit package is used. The backend increments Redis keys per fixed window:

- API per IP: `rate:api:ip:<ip>:<window>`
- API per user: `rate:api:user:<userId>:<window>`
- Socket toggle per user/socket: `rate:socket:<id>:<window>`

Each key expires slightly after the window. Exceeding limits returns HTTP `429` or emits `rate_limit_exceeded`.

## Local Setup

Create Google OAuth credentials for a web app and add `http://localhost:5173` as an authorized JavaScript origin.

```bash
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update both `.env` files with the same Google client ID. Start Redis, backend, and frontend:

```bash
docker-compose up redis
npm run dev
```

Frontend: `http://localhost:5173`

Backend: `http://localhost:4000`

Health check: `http://localhost:4000/api/health`

## Docker

Run the whole stack:

```bash
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com docker-compose up --build
```

The frontend container is served by Nginx on `http://localhost:5173`, the API runs on `http://localhost:4000`, and Redis persists data in the `redis-data` volume.

## Environment Variables

Backend:

- `NODE_ENV`
- `PORT`
- `CLIENT_ORIGIN`
- `REDIS_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `GOOGLE_CLIENT_ID`
- `COOKIE_SECURE`
- `GRID_ROWS`
- `GRID_COLS`
- `API_IP_LIMIT`
- `API_USER_LIMIT`
- `SOCKET_TOGGLE_LIMIT`
- `RATE_WINDOW_SECONDS`

Frontend:

- `VITE_API_URL`
- `VITE_GOOGLE_CLIENT_ID`
- `VITE_GRID_ROWS`
- `VITE_GRID_COLS`

## Deployment

1. Provision Redis with persistence enabled.
2. Deploy the backend with `NODE_ENV=production`, a strong `JWT_SECRET`, the production `CLIENT_ORIGIN`, and `COOKIE_SECURE=true` behind HTTPS.
3. Deploy the frontend static build from `frontend/dist`.
4. Configure Google OAuth authorized origins and redirect domains for the production frontend.
5. Scale backend instances horizontally; Redis Pub/Sub and Streams keep socket instances synchronized.

## API

- `GET /api/health`
- `POST /api/auth/google`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/checkboxes?start=0&count=1000`
- `GET /api/checkboxes/stats`
- `PATCH /api/checkboxes/:index`

## Socket Events

- `connection`
- `disconnect`
- `checkbox:update`
- `checkbox:sync`
- `rate_limit_exceeded`
