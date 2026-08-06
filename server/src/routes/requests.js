import { Router } from 'express';
import User from '../models/User.js';
import ConnectionRequest from '../models/ConnectionRequest.js';
import Conversation from '../models/Conversation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function publicRequest(request) {
  return { id: request._id.toString(), from: request.from?.toPublicJSON?.() || request.from, to: request.to?.toPublicJSON?.() || request.to, status: request.status, createdAt: request.createdAt };
}

function publicConversation(conversation, userId) {
  const other = conversation.participants.find((participant) => !participant._id.equals(userId));
  return {
    id: conversation._id.toString(),
    person: other?.toPublicJSON?.() || other,
    unread: conversation.unreadBy?.get(userId.toString()) || 0,
    lastMessage: null,
  };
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
    const existing = await ConnectionRequest.findOne({
      status: { $in: ['pending', 'accepted'] },
      $or: [
        { from: req.user._id, to: target._id },
        { from: target._id, to: req.user._id },
      ],
    });
    if (existing?.status === 'accepted') return res.status(409).json({ error: 'You are already connected' });
    if (existing?.from.equals(req.user._id)) return res.status(409).json({ error: 'Request already sent' });
    if (existing) return res.status(409).json({ error: 'This person has already sent you a request' });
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
    let conversation = null;
    if (decision === 'accepted') {
      conversation = await Conversation.findOne({
        participants: { $all: [request.from._id, request.to._id] },
        $expr: { $eq: [{ $size: '$participants' }, 2] },
      }).sort({ lastMessageAt: -1, updatedAt: -1 }).populate('participants');
      if (!conversation) {
        conversation = await Conversation.create({ participants: [request.from._id, request.to._id], unreadBy: new Map() });
        conversation = await conversation.populate('participants');
      }
    }
    req.app.get('io').to(`user:${request.from._id}`).emit('request:updated', publicRequest(request));
    return res.json({ request: publicRequest(request), conversation: conversation ? publicConversation(conversation, req.user._id) : null });
  } catch (error) { return next(error); }
});

export default router;
