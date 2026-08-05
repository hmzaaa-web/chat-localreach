# Chat.LocalReach

A responsive React + Vite frontend prototype for a private browser-first chat product built around unique IDs.

## Run it locally

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal. A first-time visitor lands on login. Create an account to enter the dashboard; the signed-in session is remembered until logout.

## Run the generated backend

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGODB_URI` and a long random `JWT_SECRET`.
3. Copy `.env.example` to `.env` in the project root.
4. Start MongoDB locally or use MongoDB Atlas.
5. Run both apps with:

```bash
npm run dev:all
```

The API runs on `http://localhost:4000`, Socket.IO runs on the same server, and the Vite client uses `VITE_API_URL=http://localhost:4000`. If `VITE_API_URL` is omitted, the UI falls back to its local browser-only preview mode.

## What works without a backend

Without `VITE_API_URL`, the prototype uses `localStorage` as a temporary account store so the requested user-specific behavior can be tested immediately:

- registration stores the exact name, email, unique ID, bio, member date, and optional profile image;
- dashboard requests and recent chats start empty for a new account and show `No new request` / `No Chat`;
- sent requests, accepted/declined requests, conversations, messages, message menus, notification popover, theme, profile edits, and logout/login are interactive;
- support, privacy, and terms pages are linked from Settings and the dashboard privacy strip;
- avatar uploads are stored as a browser data URL for preview only.

This preview mode is intentionally not secure storage. Anyone can inspect browser storage, and messages are not delivered to another user. With `VITE_API_URL` configured, the frontend uses the generated Express/MongoDB backend in `server/` instead.

## Backend handoff

The intended production stack is Node + Express + MongoDB + Socket.IO + JWT. Keep the UI components pointed at a small API client instead of coupling them directly to database logic. A practical first API surface is:

| Area | Endpoint | Purpose |
| --- | --- | --- |
| Auth | `POST /api/auth/register` | Create user after checking unique ID |
| Auth | `POST /api/auth/login` | Login with email or unique ID |
| Auth | `POST /api/auth/refresh` | Rotate an httpOnly refresh token |
| Auth | `GET /api/auth/me` | Restore the signed-in user |
| Users | `GET /api/users/:handle` | Search by unique ID |
| Users | `PATCH /api/users/me` | Update name, bio, photo, or unique ID |
| Connections | `GET /api/requests` | Load received/sent requests |
| Connections | `POST /api/requests` | Send a request by user ID |
| Connections | `PATCH /api/requests/:id` | Accept or decline a request |
| Chats | `GET /api/conversations` | Load conversation list |
| Chats | `POST /api/conversations` | Create or find a one-to-one conversation |
| Chats | `GET /api/conversations/:id/messages` | Load paginated messages |
| Messages | `POST /api/conversations/:id/messages` | Send a message or reply |
| Messages | `PATCH /api/conversations/:id/read` | Mark a conversation read |
| Messages | `DELETE /api/conversations/:conversationId/messages/:messageId` | Delete for me/everyone |
| Media | `POST /api/users/me/avatar` | Upload a profile image |

For realtime chat, authenticate the Socket.IO connection with the access token, join a room per conversation, and emit `message:new`, `message:updated`, and `message:deleted`. Store password hashes with bcrypt/argon2, keep access tokens short-lived, put refresh tokens in secure httpOnly cookies, validate every request server-side, and rate-limit auth, search, and message endpoints.

## Suggested production wiring

1. Replace the local `.env` URL with the deployed API URL and set the backend `CLIENT_URL` to the deployed frontend origin.
2. Replace local avatar disk storage with S3, Cloudflare R2, or another object store; save only the public/private object URL in MongoDB.
3. Add a refresh-token rotation flow before production. The generated local backend uses a short-lived access cookie to keep the starter implementation compact.
4. Keep the server-side unique index on `handle` and normalize handles to lowercase before reads/writes.
5. Deploy the Vite build to Vercel/Netlify and the Express + Socket.IO server to a long-running Node host. Use a managed MongoDB cluster and configure CORS for the exact frontend origin.

The browser UI should call the backend through an environment variable, for example `VITE_API_URL=https://api.example.com`, and use `credentials: 'include'` if refresh tokens are stored in secure httpOnly cookies. Do not put database credentials, JWT signing secrets, or service-role keys in Vite environment variables.

## Product boundaries in v1

This build intentionally stays focused on one-to-one text conversations. Voice/video calls, groups, stories, media sharing, typing indicators, online status, and browser notifications are left for later.
