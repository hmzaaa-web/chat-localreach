import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import User from '../models/User.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const uploadsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const search = req.query.search?.trim().toLowerCase();
    const filter = search ? { _id: { $ne: req.user._id }, $or: [{ handle: { $regex: search, $options: 'i' } }, { name: { $regex: search, $options: 'i' } }] } : { _id: { $ne: req.user._id } };
    const users = await User.find(filter).sort({ createdAt: -1 }).limit(25);
    const userIds = users.map((user) => user._id);
    const relationships = await ConnectionRequest.find({
      $or: [
        { from: req.user._id, to: { $in: userIds } },
        { from: { $in: userIds }, to: req.user._id },
      ],
      status: { $in: ['pending', 'accepted'] },
    }).select('from to status').lean();
    const statusByUserId = new Map();
    relationships.forEach((relationship) => {
      const otherId = relationship.from.toString() === req.user._id.toString() ? relationship.to.toString() : relationship.from.toString();
      const status = relationship.status === 'accepted'
        ? 'connected'
        : relationship.from.toString() === req.user._id.toString() ? 'pending_sent' : 'pending_received';
      statusByUserId.set(otherId, status);
    });
    return res.json({ users: users.map((user) => ({ ...user.toPublicJSON(), connectionStatus: statusByUserId.get(user._id.toString()) || 'none' })) });
  } catch (error) { return next(error); }
});

router.get('/:handle', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findOne({ handle: req.params.handle.toLowerCase().replace(/^@/, '') });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: user.toPublicJSON() });
  } catch (error) { return next(error); }
});

router.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const updates = {};
    if (typeof req.body.name === 'string' && req.body.name.trim()) updates.name = req.body.name.trim();
    if (typeof req.body.bio === 'string') updates.bio = req.body.bio.trim().slice(0, 280);
    if (typeof req.body.handle === 'string') updates.handle = req.body.handle.trim().replace(/^@/, '').toLowerCase();
    if (updates.handle && !/^[a-z0-9._-]+$/.test(updates.handle)) return res.status(400).json({ error: 'Invalid unique ID' });
    if (updates.handle && updates.handle !== req.user.handle) {
      const conflict = await User.exists({ handle: updates.handle, _id: { $ne: req.user._id } });
      if (conflict) return res.status(409).json({ error: 'Unique ID is already in use' });
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    return res.json({ user: user.toPublicJSON() });
  } catch (error) { return next(error); }
});

router.post('/me/avatar', requireAuth, upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'A valid image is required' });
    const baseUrl = process.env.API_PUBLIC_URL || `http://localhost:${process.env.PORT || 4000}`;
    const avatarUrl = `${baseUrl}/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(req.user._id, { avatarUrl }, { new: true });
    return res.json({ user: user.toPublicJSON() });
  } catch (error) { return next(error); }
});

export default router;
