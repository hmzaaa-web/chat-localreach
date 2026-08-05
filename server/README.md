# Chat.LocalReach API

Express + MongoDB + Socket.IO backend for the frontend in `../src`.

## Local setup

1. Copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`.
2. From the project root run `npm install`.
3. Start MongoDB locally or create a MongoDB Atlas database.
4. Run `npm run server:dev`.
5. In a second terminal run `npm run dev`.

The API listens on `http://localhost:4000` and the frontend uses `VITE_API_URL`.

Avatar files are written to `server/uploads` for local development. Replace this storage adapter with S3, Cloudflare R2, or another object store before production.
