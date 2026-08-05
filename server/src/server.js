import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { Server as SocketServer } from 'socket.io';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import requestRoutes from './routes/requests.js';
import conversationRoutes from './routes/conversations.js';
import User from './models/User.js';
import { ACCESS_COOKIE } from './middleware/auth.js';

const app = express();
const httpServer = http.createServer(app);
const port = Number(process.env.PORT || 4000);
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const uploadsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads');

app.set('trust proxy', 1);
app.set('io', null);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/uploads', express.static(uploadsDir));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 80, standardHeaders: 'draft-8', legacyHeaders: false }), authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/conversations', conversationRoutes);
app.get('/health', (_req, res) => res.json({ ok: true, service: 'chat-localreach-api' }));

app.use((error, _req, res, _next) => {
  if (error?.code === 11000) return res.status(409).json({ error: 'A record with that value already exists' });
  if (error?.name === 'MulterError' || error?.message === 'File type not allowed') return res.status(400).json({ error: 'Avatar upload failed' });
  console.error(error);
  return res.status(500).json({ error: 'Unexpected server error' });
});

const io = new SocketServer(httpServer, { cors: { origin: clientUrl, credentials: true } });
app.set('io', io);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${ACCESS_COOKIE}=`))?.split('=')[1];
    if (!token) return next(new Error('Authentication required'));
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return next(new Error('User not found'));
    socket.user = user;
    return next();
  } catch { return next(new Error('Invalid socket session')); }
});

io.on('connection', (socket) => {
  socket.join(`user:${socket.user._id}`);
  socket.on('conversation:join', (conversationId) => socket.join(`conversation:${conversationId}`));
  socket.on('conversation:leave', (conversationId) => socket.leave(`conversation:${conversationId}`));
});

async function start() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    console.error('Missing MONGODB_URI or JWT_SECRET. Copy server/.env.example to server/.env.');
    process.exitCode = 1;
    return;
  }
  await mongoose.connect(process.env.MONGODB_URI);
  httpServer.listen(port, '0.0.0.0', () => console.log(`Chat.LocalReach API listening on port ${port}`));
}

start().catch((error) => { console.error('Unable to start API', error); process.exitCode = 1; });
