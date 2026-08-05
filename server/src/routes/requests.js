import { Router } from 'express';
import User from '../models/User.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function publicRequest(request) {
  return { id: request._id.toString(), from: request.from?.toPublicJSON?.() || request.from, to: request.to?.toPublicJSON?.() || request.to, status: request.status, createdAt: request.createdAt };
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const [received, sent] = await Promise.all([
      ConnectionRequest.find({ to: req.user._id, status: 'pending' }).populate('from').sort({ createdAt: -1 }),
      ConnectionRequest.find({ from: req.user._id, status: 'pending' }).populate('to').sort({ createdAt: -1 }),
    ]);
    return res.json({ received: received.map(publicRequest), sent: sent.map(publicRequest) });
  } catch (error) { return next(error); }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const handle = req.body.handle?.trim().replace(/^@/, '').toLowerCase();
    const target = await User.findOne({ handle });
    if (!target) return res.status(404).json({ error: 'User not found' });
    if (target._id.equals(req.user._id)) return res.status(400).json({ error: 'You cannot connect with yourself' });
    const existing = await ConnectionRequest.findOne({ from: req.user._id, to: target._id, status: 'pending' });
    if (existing) return res.status(409).json({ error: 'Request already sent' });
    const request = await ConnectionRequest.create({ from: req.user._id, to: target._id });
    await request.populate(['from', 'to']);
    req.app.get('io').to(`user:${target._id}`).emit('request:new', publicRequest(request));
    return res.status(201).json({ request: publicRequest(request) });
  } catch (error) { return next(error); }
});

router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const decision = req.body.decision;
    if (!['accepted', 'declined'].includes(decision)) return res.status(400).json({ error: 'Decision must be accepted or declined' });
    const request = await ConnectionRequest.findOne({ _id: req.params.id, to: req.user._id, status: 'pending' }).populate(['from', 'to']);
    if (!request) return res.status(404).json({ error: 'Request not found' });
    request.status = decision;
    await request.save();
    req.app.get('io').to(`user:${request.from._id}`).emit('request:updated', publicRequest(request));
    return res.json({ request: publicRequest(request) });
  } catch (error) { return next(error); }
});

export default router;
